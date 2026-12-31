-- phone-kit runtime (VISE Luau). MIT OR Apache-2.0.
--
-- LOCAL PATCH for InstaVice (phone-kit 0.3.0, modified; see docs/PHONE_KIT_PATCH.md):
--   * A handset that leaves the hand while an app is open no longer throws. The runtime
--     waits for the handset, follows a new handset, and closes cleanly.
--   * give_back stops waiting for the screen swap after GIVE_BACK_MAX seconds and always
--     frees our render target, so the phone's controls are never left blocked.
--   * Switching apps frees the old app's frames at once.
-- Original: https://github.com/dazacode/phone-kit (0.3.0).
--
-- Puts a tile on the iFruit home screen for each phone-kit app, and while one is open draws
-- the web host's newest frame on the handset's own screen (a render target swapped in for the
-- phone's, then given back). The d-pad, A, B, X and Y go to the page instead of the game.
-- The way a render target is put on the handset was worked out by vise-trailer
-- (bagelshootingvertigo) and Palmshift (Piixell); this is our own code for it.
--
-- Game calls from pages (`phone.call(fn, ...)`): the runtime answers the built-in ones below;
-- any other is emitted as a `phone_kit.call` event {id, app, fn, args} for a mod's own script,
-- which answers with vise.events.emit("phone_kit.reply", {id = id, ok = true, v = value}).
-- `phone.emit(name, v)` in a page arrives as `phone_kit.app` {app, name, v}; a script sends
-- an event to the open page with vise.events.emit("phone_kit.to_page", {name = ..., v = ...}).

local D = require("ui_kit_draw")
local N = vise.native
local phone = vise.gameui.phone

local VERSION = "0.3.0"
local W, H = 690, 1206
local RT_FORMAT = 28 -- what Palmshift and vise-trailer allocate with
local MAX_TILES = 8 -- VISE's limit for added tiles
local KEEP_FRAMES = 2 -- frames kept loaded behind the newest
local WARM_DRAWS = 3 -- draws into a new render target before it goes on the handset
local CALL_TIMEOUT = 5
-- The game draws a frame or two behind scripts: after the phone has its own screen back, ours and
-- the last frames stay alive this long before they are freed, and controls stay blocked this long
-- after an app closes so the button that closed it does not also reach the phone.
local SETTLE = 0.5
local BLOCK_AFTER = 0.3
-- Local patch: bounds for a handset that is missing or does not give the screen back.
local HANDSET_WAIT = 1.5 -- seconds the handset may take to reach the hand after the tile is pressed
local HANDSET_GONE = 1.5 -- seconds the handset may be missing while the phone says it is open
local GIVE_BACK_MAX = 1.5 -- seconds give_back waits for the game to report the old screen again

-- Controls the phone's own screens and the player react to, taken from the game while an app
-- is open (the list Palmshift found).
local BLOCK = {
	0x911CB09E, 0x0DC15ADD, 0x6319DB71, 0x4403F97F, 0xB1DA5574, 0x05CA7C52,
	0xAD7FCC5B, 0x1AF81D9E, 0xA65EBAB4, 0x65F9EC5B, 0x82A9B758, 0xDEB34313,
	0x43DBF61F, 0x37933367, 0xC7B5340A, 0x308588E6, 0x22A3B800, 0x156F7119,
	0xD596CFB0, 0x771D6E13, 0x7C0162C0, 0x4CF871D0,
}
local PAD = {
	{ "DPAD_UP", "up" }, { "DPAD_DOWN", "down" }, { "DPAD_LEFT", "left" }, { "DPAD_RIGHT", "right" },
	{ "A", "a" }, { "B", "b" }, { "X", "x" }, { "Y", "y" },
}

local REPEAT_DELAY, REPEAT_EVERY = 0.35, 0.07 -- a held d-pad button repeats, like a menu list
local held = {} -- d-pad button -> time of its next repeat

local function log(s: string) vise.log("[phone-kit] " .. s) end
local function to_host(msg) vise.events.emit("phone_kit.to_host", msg) end
local function call(name: string, sig: string, ...) return N.call(name, sig, ...) end
local function valid(e) return type(e) == "string" and N.handle_valid(e) end

-- ---- state ----------------------------------------------------------------------------
local apps = {} -- id -> {label, icon, tile, icon_key}
local tile_app = {} -- tile id -> app id
local host_ok = true
local hello_at = -1

local open_app: string? = nil -- the app on screen
local opened_at = 0
local closing = false
local block_until = 0
local handset_missing_at = 0 -- local patch: when the handset was first missing for the open app
local frames = {} -- loaded frames, oldest first: {key, name, seq}
local unreleased = {} -- picture keys VISE refused to release yet
local newest_seq = 0

local rt = { id = nil, entity = nil, original = nil, attached = false, confirmed = false, draws = 0, restoring = false }
local calls = {} -- id -> {app, at}: calls waiting for another script's answer
local queued = {} -- built-in calls to run on the next tick (natives only work inside vise.on_tick)

-- ---- pictures -------------------------------------------------------------------------
local function release(key: string)
	local ok, done = pcall(vise.gameui.picture_release, key)
	if not (ok and done == true) then table.insert(unreleased, key) end
end

local function retry_releases()
	if #unreleased == 0 then return end
	local still = unreleased
	unreleased = {}
	for _, key in still do release(key) end
end

local function drop_frames()
	for _, f in frames do release(f.key) end
	frames = {}
end

local function on_frame(path: string, seq: number)
	if not open_app or seq <= newest_seq then return end
	newest_seq = seq
	local name = "pk_frame_" .. seq
	local ok, key, why = pcall(vise.gameui.picture_load, path, name)
	if not ok or type(key) ~= "string" then
		log("frame " .. seq .. " not loaded: " .. tostring(if ok then why else key))
		return
	end
	for _, f in frames do
		if f.key == key then return end -- VISE gave back a cached picture: keep the one we have
	end
	table.insert(frames, { key = key, name = name, seq = seq })
	while #frames > KEEP_FRAMES + 1 do
		release(table.remove(frames, 1).key)
	end
end

-- ---- the handset's screen -------------------------------------------------------------
local function handset()
	local ped = call("PLAYER::PLAYER_PED_ID", "->h")
	if not valid(ped) then return nil end
	local model = call("MOBILE::_GET_MOBILE_PHONE_MODEL_FOR_PED", "h->u32", ped)
	if type(model) ~= "number" or model == 0 then return nil end
	for _, native in { "ENTITY::_GET_ENTITY_ATTACHED_TO_PED_RIGHT_HAND", "ENTITY::_GET_ENTITY_ATTACHED_TO_PED_LEFT_HAND" } do
		local e = call(native, "h->h", ped)
		if valid(e) and call("ENTITY::GET_ENTITY_MODEL", "h->u32", e) == model then return e end
	end
	return nil
end

local function screen_of(e) return call("HUD::_GET_ENTITY_RENDER_TARGET_ID", "h,i32->i32", e, 0) end
local function set_screen(e, id) return call("GRAPHICS::_UPDATE_RENDER_TARGET_ON_ENTITY", "h,i32,i32->i32", e, 0, id) end

-- Local patch: put an entity's own screen back once, ignoring errors (the entity may be gone).
local function put_screen_back(entity, original)
	if type(original) ~= "number" or original <= 0 then return end
	if not valid(entity) then return end
	local ok, cur = pcall(screen_of, entity)
	if not ok or cur == original then return end
	if cur == rt.id or type(cur) ~= "number" or cur <= 0 then pcall(set_screen, entity, original) end
end

-- Gives the phone its own screen back and frees ours. True when done (the game can take a few
-- ticks to report the swap back; until then this is called again). Local patch: the wait is
-- bounded by GIVE_BACK_MAX and every call is protected, so a closed or missing handset can
-- never leave the phone's controls blocked.
local function give_back(): boolean
	if not rt.id then return true end
	local now = vise.time.clock()
	if not rt.give_back_at then rt.give_back_at = now end
	local expired = now - rt.give_back_at >= GIVE_BACK_MAX
	if rt.attached and valid(rt.entity) then
		local ok, cur = pcall(screen_of, rt.entity)
		if ok and not rt.restoring and (cur == rt.id or cur == rt.original or type(cur) ~= "number" or cur <= 0) then
			pcall(set_screen, rt.entity, rt.original)
			rt.restoring = true
			ok, cur = pcall(screen_of, rt.entity)
		end
		if ok and rt.restoring and cur ~= rt.original and not expired then return false end
	end
	if not rt.settle then rt.settle = now + SETTLE end
	if now < rt.settle and not expired then return false end
	pcall(call, "GRAPHICS::_DEALLOCATE_RENDER_TARGET", "i32->", rt.id)
	rt = { id = nil, entity = nil, original = nil, attached = false, confirmed = false, draws = 0, restoring = false }
	return true
end

local function draw_page()
	local f = frames[#frames]
	if f then
		D.image(f :: any, 0, 0, D.width(), D.height())
	else
		D.rect(0, 0, D.width(), D.height(), { 11, 11, 12, 1 })
	end
end

-- Snapmatic+ Live. The world is drawn by one owned game camera. No frame capture or network.
-- One durable payment record per character. Browser calls report cumulative eligible views,
-- never a deposit delta. Live gifts originate only inside the in-game audience simulation.
local Revenue={}
do
 local V=require("vise_helpers")
 local function actor()
  local hash=call("PLAYER::_GET_PLAYER_CHARACTER_HASH","i32->u32",0)%4294967296
  if hash==0x072B3FF4 then return "j" elseif hash==0xD058819F then return "l" end
  return "?"
 end
 local offers={
  vapid={75,350},
  bean={250,500},
  sprunk={500,850},
  burger={750,1050},
  bravado={1000,1500},
  albany={1500,1850},
  narcos={2000,2200},
  manatees={2500,2700},
  pfister={3500,3400},
  invetero={5000,4500},
  grotti={7500,6800},
  crowex={10000,9500},
  icegem={10000,9500},
  pegassi={15000,13000},
  progen={25000,20000},
  snapmatic={50000,25000},
  dazed={100000,15000}
 }
 local function unpackDeals(raw)
  local slots,total={},0
  if raw~="" then
   for _,entry in string.split(raw,";") do
    local name,n,target,at,photo=entry:match("^([a-z]+):(%d+):(%d+):(%d+):([a-f0-9]+)$")
    if not name or not offers[name] or slots[name] or #photo~=24 or tonumber(n)<1 then error("Unreadable sponsorship") end
    slots[name]={round=tonumber(n),target=tonumber(target),at=tonumber(at),photo=photo}
    total+=tonumber(n)*offers[name][2]
   end
  end
  return slots,total
 end
 local function packDeals(slots)
  local list={}
  for name,x in slots do
   table.insert(list,string.format("%s:%d:%.0f:%.0f:%s",name,x.round,x.target,x.at,x.photo))
  end
  table.sort(list)
  return table.concat(list,";")
 end
 local function persist(d)
  local line=string.format("%.0f,%.0f,%.0f,%.0f,%.0f,%.0f",d.views,d.tips,d.paid,d.lock,d.last,d.gifts)
  if d.deals~="" then line..="|"..d.deals end
  if not vise.storage.set(d.key,line) or vise.storage.get(d.key)~=line then error("Earnings save failed") end
 end
 local function read(k)
  if k~="j" and k~="l" then error("Unknown creator") end
  local key="creator8_"..k
  local line=vise.storage.get(key)
  if line==nil then line="0,0,0,0,0,0" end
  local parts=string.split(line,"|")
  if #parts>2 then error("Unknown earnings format") end
  local deals=parts[2] or ""
  local slots,total=unpackDeals(deals)
  local v,t,p,l,a,g=string.match(parts[1],"^(%d+),(%d+),(%d+),(%d+),(%d+),(%d+)$")
  if not g then error("Earnings record unreadable") end
  return {key=key,slots=slots,sponsored=total,deals=deals,views=tonumber(v),tips=tonumber(t),paid=tonumber(p),lock=tonumber(l),last=tonumber(a),gifts=tonumber(g)}
 end
 local function post(k,views,gift,job,claim)
  if open_app~="snapplus" or type(views)~="number" or views<0 or views%1~=0 or views>9e12 then error("Invalid view count") end
  local d=read(k)
  local prev=d.views
  d.views=math.max(views,d.views)
  if gift>0 then d.gifts+=1 d.tips+=gift end
  local earned=math.floor(d.views/100)+d.tips+d.sponsored
  local accepted=false
  if job then
   local spec=offers[job.name]
   if not spec or type(job.round)~="number" or job.round%1~=0 or job.round<1 or type(job.at)~="number" or job.at<1 or job.at>9e12 or job.at%1~=0 then error("Invalid campaign") end
   if type(job.photo)~="string" or #job.photo~=24 or not job.photo:match("^[a-f0-9]+$") or type(job.image)~="string" or not job.image:match("^"..k.."%d+_%d+$") then error("Invalid camera photo") end
   local past=d.slots[job.name]
   local lastRound=if past then past.round else 0
   if job.round==lastRound+1 then
    if type(job.fans)~="number" or job.fans<spec[1] or (past and job.at-past.at<86400000) then error("Campaign not unlocked") end
    for _,v in d.slots do if v.photo==job.photo then error("Photo already sponsored") end end
    earned+=spec[2] d.sponsored+=spec[2]
    d.slots[job.name]={round=job.round,target=earned,at=job.at,photo=job.photo}
    d.deals=packDeals(d.slots)
    accepted=true
   elseif job.round~=lastRound or not past or past.photo~=job.photo then error("Campaign already settled") end
  end
  local owed=earned-d.paid
  if owed<0 then error("Invalid balance") end
  local function receipt(state,sent)
   return {deals=d.deals,sponsored=d.sponsored,views=d.views,tips=d.tips,gifts=d.gifts,earned=earned,paid=d.paid,pending=earned-d.paid,
    state=state,sent=sent or 0,last=d.last,owner=k}
  end
  if prev~=d.views or gift>0 or accepted then persist(d) end
  if accepted then log("Sponsored post | "..job.name.." fee=$"..offers[job.name][2]) end
  -- A sync, tip or campaign can only increase the saved Snapmatic+ balance.
  if d.lock>0 then return receipt("review") end
  if actor()~=k then return receipt("switch") end
  if not claim or owed==0 then return receipt("ready") end
  -- Confirmations are bound to the paid totals the player reviewed. A repeated
  -- RPC cannot spend more, even after new views arrive or BuckMe only fits part.
  if d.paid~=claim.paid or claim.amount>owed then return receipt("changed") end
  local ped=call("PLAYER::PLAYER_PED_ID","->h")
  if not valid(ped) or call("ENTITY::IS_ENTITY_DEAD","h->b",ped) or not V.get_inventory_id_from_ped(ped) then return receipt("waiting") end
  local avail,room=V.get_bank_room()
  if not avail then return receipt("waiting") end
  if room<=0 then return receipt("full") end
  local amount=math.min(room,claim.amount)
  -- Stage the amount before the native transaction. Never auto-replay an ambiguous write.
  d.lock=amount
  persist(d)
  local ok,got=V.credit_bank_account(amount)
  if not ok then
   d.lock=0 persist(d)
   return receipt("waiting")
  end
  if type(got)~="number" or got<0 or got>amount or got%1~=0 then return receipt("review") end
  d.lock=0
  d.paid+=got
  if got>0 then d.last=got end
  persist(d)
  log(string.format("Manual BuckMe withdrawal %s | credited=$%.0f balance=$%.0f",k,got,earned-d.paid))
  return receipt(if got==claim.amount then "ready" elseif got==room then "full" else "waiting",got)
 end
 function Revenue.withdraw(k,paid,amount)
  if closing or type(paid)~="number" or paid<0 or paid%1~=0 or type(amount)~="number" or amount<1 or amount%1~=0 then
   error("Invalid withdrawal")
  end
  return post(k,0,0,nil,{paid=paid,amount=amount})
 end
 function Revenue.partners(k) return read(k).slots end
 function Revenue.sync(k,views) return post(k,views,0) end
 function Revenue.sponsor(k,name,round,at,photo,image,fans)
  return post(k,0,0,{name=name,round=round,at=at,photo=photo,image=image,fans=fans})
 end
 function Revenue.donate(s,amount)
  local ok,r=pcall(post,s.account,0,amount)
  if not ok then log("Tip unavailable: "..tostring(r)) return false end
  s.tips+=amount
  return true
 end
end
local Broadcast = {}
do
local session = nil
local ui, input = vise.ui, vise.input
local restorePending = false
local guests = {"Kai Cenat","IShowSpeed","Duke Dennis","Fanum","Agent 00","Adin Ross","YourRAGE"}
-- Use the active character's settled campaigns, independently of the other profile.
local pageNames={weeknd="The Weeknd",dre="Dr. Dre",franklin="Franklin Clinton",drequan="Dre’Quan Priest",sexyy="Sexyy Red",kodak="Kodak Black",future="DWNPLY",dazed="DAZED",snapmatic="Snapmatic",ronaldo="Cristiano Ronaldo",messi="Lionel Messi",selena="Selena Gomez",kylie="Kylie Jenner",rock="Dwayne Johnson",ariana="Ariana Grande",kim="Kim Kardashian",bey="Beyoncé",khloe="Khloé Kardashian",bieber="Justin Bieber",kendall="Kendall Jenner",taylor="Taylor Swift",kohli="Virat Kohli",neymar="Neymar",jlo="Jennifer Lopez",kourt="Kourtney Kardashian",miley="Miley Cyrus",katy="Katy Perry",zendaya="Zendaya",hart="Kevin Hart",cardi="Cardi B",demi="Demi Lovato",rihanna="Rihanna",drake="Drake",chris="Chris Brown",mbappe="Kylian Mbappé",ellen="Ellen DeGeneres",billie="Billie Eilish",modi="Narendra Modi",lisa="Lisa",vin="Vin Diesel",gal="Gal Gadot",shakira="Shakira",kai="Kai Cenat",speed="IShowSpeed",adin="Adin Ross",mrbeast="MrBeast",ksi="KSI",marques="Marques Brownlee",migos="Migos Archive",quavo="Quavo",offset="Offset",takeoff="Takeoff Archive",mahomes="Patrick Mahomes",lamar="Lamar Jackson",odell="Odell Beckham Jr.",lebron="LeBron James",curry="Stephen Curry",durant="Kevin Durant",vapid="Vapid",grotti="Grotti",icegem="Ice Gem",crowex="Crowex",bravado="Bravado",progen="Progen",albany="Albany",invetero="Invetero",pfister="Pfister",pegassi="Pegassi",bean="Bean Machine",burger="Burger Shot",sprunk="Sprunk",manatees="Vice City Manatees",narcos="Vice City Narcos"}
local guestThresholds={weeknd=25000,dre=25000,franklin=25000,drequan=25000,sexyy=25000,kodak=25000,future=25000,ronaldo=50000,messi=50000,selena=50000,kylie=50000,rock=50000,ariana=50000,kim=50000,bey=50000,khloe=50000,bieber=50000,kendall=50000,taylor=50000,kohli=50000,neymar=50000,jlo=50000,kourt=50000,miley=50000,katy=50000,zendaya=50000,hart=50000,cardi=50000,demi=50000,rihanna=50000,drake=50000,chris=50000,mbappe=50000,ellen=50000,billie=50000,modi=50000,lisa=50000,vin=50000,gal=50000,shakira=50000,kai=25000,speed=25000,adin=10000,mrbeast=50000,ksi=25000,marques=10000,migos=25000,quavo=25000,offset=25000,takeoff=10000,mahomes=25000,lamar=10000,odell=10000,lebron=50000,curry=50000,durant=25000}
local function pickGuests(k,fans,mutual)
 local people,partners,known,selected,used={},{},{},{},{}
 local ok,paid=pcall(Revenue.partners,k)
 if ok then
  for id in paid do
   if pageNames[id] and not guestThresholds[id] then table.insert(partners,pageNames[id]) end
  end
 end
 local friends={}
 if type(mutual)=="string" and #mutual<=640 then
  for id in string.gmatch(mutual,"[a-z]+") do
   if guestThresholds[id] then friends[id]=true end
  end
 end
 for id,minFans in guestThresholds do
  if friends[id] then table.insert(known,pageNames[id]) end
  if friends[id] or fans>=minFans then table.insert(people,pageNames[id]) end
 end
 -- Keep the original surprise guests, including on small accounts.
 for _,name in guests do if not table.find(people,name) then table.insert(people,name) end end
 local function take(pool)
  while #pool>0 do
   local name=table.remove(pool,math.random(#pool))
   if not used[name] then
    used[name]=true
    table.insert(selected,name)
    return
   end
  end
 end
 take(partners)
 take(known)
 for _,name in partners do table.insert(people,name) end
 while #selected<3 and #people>0 do take(people) end
 return selected
end
local guestChat={
 "Can we get a look around?", "Got the notification and had to stop in.", "The chat is flying tonight.",
 "Who else caught that last post?", "We see you, Vice City!", "Hold that angle for a second.",
 "How long are you live for?", "Where are we heading next?", "That would make a great photo."
}

local first = string.split("mari tony ari gio renee zay jules dev cruz marii luis kiki aj liv theo zo diaz max zara jess ale nico aaron omar will rey kiara rae wes sami cam jade tae eric lucas lina bri drew isa elena brooke roman ken desi kia coco cass nova skye nelly milo"," ")
local tag = string.split("keys tides onfilm outside vc 305 district 786 raw local ride sunset east jpg waves glow neon world daily zone bay villa rooftop vice visuals motion inmiami studio drift lux night archives kicks fastlane view live wrld club midnight"," ")
local chat = {
 "First live I've caught all week","Where's everyone watching from?","Wait I know that spot","When are we getting the next post?",
 "Vice City checking in","Who's here from Explore?","We made it to the live","Someone save this one","What's the move tonight?",
 "Had to stop scrolling for this","I just got the notification","Chat is moving fast","Just followed you","You should go live more",
 "Are we going for a drive?","Here from the Keys","Who else is in the city?","Do a car tour next","How long are you staying on?",
 "Let me get a shoutout","Finally caught one!","Take us along for the ride","Can we get a house tour?","Drop a pic after this",
 "What did I miss?","Been here since day one","305 in here","Just sent this to the group chat","Love the energy in here"
}
local function npc(s)
 local name
 for _=1,20 do
  name=first[math.random(#first)].."."..tag[math.random(#tag)]
  if not s.used[name] and name~=s.owner then break end
 end
 s.used[name]=true
 table.insert(s.pool,name)
 if #s.pool>40 then s.used[table.remove(s.pool,1)]=nil end
 return name
end
local function message(s,who,text,verified)
 table.insert(s.messages,{who=who,text=text,vip=verified,at=s.t})
 while #s.messages>4 do table.remove(s.messages,1) end
end
local function audience(s)
 if s.t<s.next then return end
 s.next=s.t+math.random(13,25)/10
 local gained=math.random(1,4)+math.floor(math.min(s.t/35,1)*s.reach*math.random())
 local lost=math.floor(s.viewers*math.random(2,12)/100)
 if s.t>=s.guestAt and #s.guests>0 then
  local who=table.remove(s.guests,math.random(#s.guests))
  table.insert(s.joined,who)
  s.guestAt=s.t+math.random(18,30)
  message(s,who,"joined your live",true)
  if math.random()<.73 then table.insert(s.guestLines,{name=who,due=s.t+math.random(4,11)}) end
  gained+=math.random(15,42)
  s.next=s.t+2.8
  log("Live | simulated guest "..who.." joined")
 elseif s.t>=s.tipAt and #s.pool>=1 then
  local amount=({2,3,5,5,10,10,15,20,25,50,100})[math.random(if s.fans>=10000 then 11 elseif s.fans>=1000 then 10 else 8)]
  local who=s.pool[math.random(#s.pool)]
  s.tipAt=s.t+math.random(13,27)
  if Revenue.donate(s,amount) then
   message(s,"@"..who,"Donated $"..amount,false)
   s.messages[#s.messages].gift=true
   s.next=s.t+2.5
  end
 elseif s.guestLines[1] and s.guestLines[1].due<=s.t then
  local guest=table.remove(s.guestLines,1)
  message(s,guest.name,guestChat[math.random(#guestChat)],true)
  s.next=s.t+2.5
 elseif #s.pool<2 or math.random()<.36 then
  message(s,"@"..npc(s),"joined",false)
 else
  local author=if math.random()<.48 then s.pool[math.random(#s.pool)] else npc(s)
  if #s.lines==0 then s.lines=table.clone(chat) end
  local line=table.remove(s.lines,math.random(#s.lines))
  if not s.flipLine and s.rear and s.t>4 then line="Show us a little more to the left" s.flipLine=true end
  message(s,"@"..author,line,false)
 end
 s.viewers=math.max(1,s.viewers+gained-lost)
 s.peak=math.max(s.peak,s.viewers)
 s.likes+=math.random(0,math.max(2,math.ceil(s.viewers*.18)))
 if s.t>=s.followAt then
  s.follows+=math.random(1,math.max(1,math.ceil(s.viewers*.035)))
  s.followAt=s.t+math.random(10,21)
 end
end
local function snapshot(s,why)
 return {id=s.id,tips=s.tips,sec=math.floor(s.t),peak=s.peak,viewers=s.viewers,likes=s.likes,follows=s.follows,
  guests=table.concat(s.joined,"|"),reason=why or "",rear=s.rear}
end
local function report(s,why)
 to_host({t="event",name="snap.ended",v=snapshot(s,why)})
end
local function stop(why,notify)
 local s=session
 if not s then return end
 session=nil
 if s.cam then
  -- Never destroy another mod's camera, alter the ped, or change streaming focus.
  if s.render then
   local ok,err=pcall(call,"CAMERA::RENDER_SCRIPT_CAMS","b,b,i32,b,b,i32->",false,false,0,true,false,0)
   if not ok then log("Live restore: "..tostring(err)) end
  end
  pcall(call,"CAMERA::SET_CAM_ACTIVE","i32,b->",s.cam,false)
  pcall(call,"CAMERA::DESTROY_CAM","i32,b->",s.cam,false)
 end
 log(string.format("Live ended | %s | %ds peak=%d guests=%d follows=%d",why,s.t,s.peak,#s.joined,s.follows))
 if notify then report(s,why) end
 return snapshot(s,why)
end
Broadcast.stop=stop
local function axis(name)
 local ok,v=pcall(input.pad_axis,name)
 if not ok or type(v)~="number" or math.abs(v)<.18 then return 0 end
 return math.sign(v)*(math.abs(v)-.18)/.82
end
local function isDown(vk,pad)
 return if input.is_key_down(vk) or input.pad_is_down(pad) then 1 else 0
end
local function pose(s,dt)
 local x,y,z=call("ENTITY::GET_ENTITY_COORDS","h,b->v3",s.ped,true)
 local dx,dy=call("ENTITY::GET_ENTITY_FORWARD_VECTOR","h->v3",s.ped)
 local yaw=math.atan2(-dx,dy)
 local h=axis("RX")+isDown(39,"DPAD_RIGHT")-isDown(37,"DPAD_LEFT")
 local v=axis("RY")+isDown(38,"DPAD_UP")-isDown(40,"DPAD_DOWN")
 local sweep=if s.rear then 2.60 else .87
 s.pan=math.clamp(s.pan-math.clamp(h,-1,1)*dt*(if s.rear then 1.75 else .96),-sweep,sweep)
 s.tilt=math.clamp(s.tilt+math.clamp(v,-1,1)*dt*.84,-.60,.60)
 local a=yaw+s.pan
 local dist=if s.rear then .44 else .84
 local az=if s.rear then yaw else a
 -- Entity origin is around waist level. Keep the viewpoint just above the held handset.
 local height=if s.rear then .655 else .76
 return x-math.sin(az)*dist,y+math.cos(az)*dist,z+height,
  (if s.rear then -.04 else -.215)+s.tilt,if s.rear then a else a+math.pi
end
local function begin(id,owner,fans,rear,k,mutual)
 if k~="j" and k~="l" then error("Select your profile") end
 if open_app~="snapplus" or session or closing then error("Live unavailable") end
 if type(id)~="string" or #id>36 or type(owner)~="string" or #owner>22 or not owner:match("^[%w_.]+$") or type(fans)~="number" then error("Invalid profile") end
 local ped=call("PLAYER::PLAYER_PED_ID","->h")
 if not valid(ped) or call("ENTITY::IS_ENTITY_DEAD","h->b",ped) or valid(call("PED::GET_VEHICLE_PED_IS_USING","h,b->h",ped,false)) then error("Stand on foot to go live") end
 if not ui.available() then error("VISE overlay is off") end
 local now=vise.time.clock()
 local s={id=id,owner=owner,account=k,tips=0,tipAt=5,ped=ped,pan=0,tilt=0,rear=rear==true,render=false,
  fans=fans,viewers=math.min(30000,math.floor(math.max(0,fans)^.74*.04)),likes=0,peak=0,follows=0,t=0,next=.24,guestAt=math.random(7,10),
  followAt=13,reach=math.clamp(math.floor(math.sqrt(math.max(0,fans))*.34+math.max(0,fans)*.00065),2,30000),
  messages={},used={},joined={},pool={},guests=pickGuests(k,fans,mutual),guestLines={},lines={},last=now,ping=now,miss=0}
 local x,y,z,pitch,yaw=pose(s,0)
 local handle=call("CAMERA::CREATE_CAMERA_WITH_PARAMS","u32,v3,v3,f32,b,i32->i32",
  vise.joaat("DEFAULT_SCRIPTED_CAMERA"),x,y,z,pitch,0,yaw,56,false,2)
 if type(handle)~="number" or handle==0 or handle==-1 then error("Camera unavailable") end
 s.cam=handle
 session=s
 local ok,err=pcall(function()
  if not call("CAMERA::DOES_CAM_EXIST","i32->b",handle) then error("Camera unavailable") end
  call("CAMERA::SET_CAM_ACTIVE","i32,b->",handle,true)
  s.render=true
  call("CAMERA::RENDER_SCRIPT_CAMS","b,b,i32,b,b,i32->",true,false,0,true,false,0)
 end)
 if not ok then stop("camera failed",false) error(tostring(err)) end
 restorePending=false
 log("Live started | game camera "..(if s.rear then "world" else "selfie"))
 return snapshot(s)
end
function Broadcast.bind(api)
 api["snap.earn"]=Revenue.sync
 api["snap.withdraw"]=Revenue.withdraw
 api["snap.sponsor"]=Revenue.sponsor
 api["snap.liveStart"]=begin
 api["snap.livePing"]=function(id)
  if session and session.id==id then session.ping=vise.time.clock() return snapshot(session) end
  return false
 end
 api["snap.liveEnd"]=function(id)
  if session and session.id==id then return stop("ended",false) end
  return false
 end
end
local function run(s)
 local now=vise.time.clock()
 local dt=math.clamp(now-s.last,0,.2)
 s.last=now
 if restorePending or now-s.ping>12 or s.uiFailed then stop("interrupted",true) return end
 if not valid(s.ped) or call("PLAYER::PLAYER_PED_ID","->h")~=s.ped or call("ENTITY::IS_ENTITY_DEAD","h->b",s.ped) then stop("character unavailable",true) return end
 if input.pad_just_pressed("B") or input.just_pressed(8) or input.just_pressed(27) then stop("ended",true) return end
 if input.pad_just_pressed("X") or input.just_pressed(0x46) then
  s.rear=not s.rear s.pan=0 s.tilt=0
  log("Live flip | "..(if s.rear then "world" else "selfie"))
 end
 if input.pad_just_pressed("Y") or input.just_pressed(0x48) then s.hide=not s.hide end
 local x,y,z,pitch,yaw=pose(s,dt)
 call("CAMERA::SET_CAM_COORD","i32,v3,b->",s.cam,x,y,z,false)
 call("CAMERA::SET_CAM_ROT","i32,v3,i32,b->",s.cam,pitch,0,yaw,2,false)
 if call("CAMERA::IS_CAM_RENDERING","i32->b",s.cam) then
  if not s.ready then log("Live | camera rendering confirmed") s.ready=true end
  s.miss=0
 else
  s.miss+=dt
  if s.miss>1.7 then stop("camera unavailable",true) end
  return
 end
 s.t+=dt
 audience(s)
end
function Broadcast.tick()
 local s=session
 if not s then return false end
 local ok,err=pcall(run,s)
 if not ok then log("Live error "..tostring(err)) stop("camera unavailable",true) end
 return true
end
vise.events.on("vise.mods.restore_all",function() restorePending=true end)
-- Full-screen live chrome is independent of the handset texture and game HUD layers.
local function textWidth(str)
 local w=ui.measure_text(str)
 return if type(w)=="number" and w>0 then w else #str*8
end
local function badge(x,y)
 local function stroke(a,b,c,d)
  ui.draw_line(x+a,y+b,x+c,y+d,1,.92,.69,1,1.65)
 end
 for i=0,15 do
  local k=i*math.pi/8
  local k2=(i+1)*math.pi/8
  local r=if i%2==0 then 9.4 else 7.7
  stroke(r*math.cos(k),r*math.sin(k),(17.1-r)*math.cos(k2),(17.1-r)*math.sin(k2))
 end
 stroke(-4,0,-1,3) stroke(-1,3,4,-3)
end
local function hud(s)
 local w,h=ui.viewport_size()
 if not w or not h or w<380 or h<240 then return end
 local pad=math.floor(math.min(w,h)*.04)
 local x,y=pad,pad
 local _,th=ui.measure_text("Live")
 th=if type(th)=="number" and th>0 then th else 16
 local row=th+18
 local function panel(px,py,width,height)
  ui.draw_rect(px,py,width,height,.055,.049,.075,.82,math.min(17,height/2))
 end
 local function label(px,py,str) ui.draw_text(px,py,str,1,.99,.96,1) end
 local live="LIVE   "..string.format("%02d:%02d",math.floor(s.t/60),math.floor(s.t%60))
 local lw=39+textWidth(live)
 ui.draw_rect(x,y,lw,row,.90,.072,.255,.98,12)
 ui.draw_rect(x+12,y+row/2-4,8,8,1,1,1,.76+.23*math.sin(s.t*4),4)
 label(x+27,y+9,live)
 local name="@"..s.owner
 local nw=textWidth(name)+28+(if s.fans>=10000 then 25 else 0)
 if w>780 then
  panel(x+lw+6,y,nw,row)
  label(x+lw+20,y+9,name)
  if s.fans>=10000 then badge(x+lw+nw-18,y+row/2) end
 end
 local metrics=string.format("%d watching    %d likes    $%d gifts",s.viewers,s.likes,s.tips)
 local mw=textWidth(metrics)+32
 panel(w-pad-mw,y,mw,row)
 label(w-pad-mw+16,y+9,metrics)
 local controls=if w<840 then "X / F  Flip     B / Backspace  End" else
  (if s.rear then "WORLD" else "SELFIE").."     Stick / Arrows  Aim      X / F  Flip      Y / H  "..(if s.hide then "Show" else "Hide").." chat      B / Backspace  End"
 local cw=textWidth(controls)+34
 panel((w-cw)/2,h-pad-row,cw,row)
 label((w-cw)/2+17,h-pad-row+9,controls)
 if s.hide then return end
 local dy=th*2+22
 local base=math.min(h-pad-row-12,h*.79)
 local limit=math.clamp(math.floor((base-y-row-14)/(dy+6)),0,4)
 for i=1,math.min(limit,#s.messages) do
  local msg=s.messages[#s.messages-i+1]
  local age=s.t-msg.at
  local mx=x-math.max(0,1-age*5)^2*22
  local my=base-i*(dy+6)
  local tw=textWidth(msg.who)
  local wide=math.max(tw+(if msg.vip then 27 else 0),textWidth(msg.text))+38
  panel(mx,my,wide,dy)
  if msg.gift then
   ui.draw_rect(mx+1,my+10,3,dy-20,.18,1,.54,1,2)
   ui.draw_text(mx+16,my+9,msg.who,.42,1,.74,1)
  elseif msg.vip then
   ui.draw_rect(mx+1,my+10,3,dy-20,1,.76,.26,1,2)
   badge(mx+16+tw+16,my+9+th/2)
   ui.draw_text(mx+16,my+9,msg.who,1,.88,.52,1)
  else
   ui.draw_text(mx+16,my+9,msg.who,1,.68,.77,1)
  end
  label(mx+16,my+th+13,msg.text)
 end
 if s.likes>0 then
  for i=1,3 do
   local t=(s.t*.4+i/3)%1
   local px=w-pad-20+math.sin(t*7+i)*9
   local py=base-t*math.min(190,h*.25)
   local function part(a,b,c,d)
    ui.draw_line(px+a,py+b,px+c,py+d,1,.19+.15*i,.43+.10*i,1-t,3)
   end
   part(0,7,-8,-2) part(-8,-2,-6,-7) part(-6,-7,-3,-7) part(-3,-7,0,-4)
   part(0,-4,3,-7) part(3,-7,6,-7) part(6,-7,8,-2) part(8,-2,0,7)
  end
 end
 if not s.hud then s.hud=true log("Live | HUD drawn") end
end
ui.on_hud(function()
 local s=session
 if s and not s.uiFailed then
  local ok,err=pcall(hud,s)
  if not ok then s.uiFailed=true log("Live HUD error "..tostring(err)) end
 end
end)
end

local close: (string) -> ()

local function render(dt: number)
	local now = vise.time.clock()
	local ok_h, e = pcall(handset)
	if not ok_h then e = nil end
	if not e then
		if not rt.id then
			-- The handset can take a moment to reach the hand after the tile is pressed.
			if now - opened_at < HANDSET_WAIT then return end
			close("the phone is not in the player's hand")
			return
		end
		-- Local patch: the handset can leave the hand while an app is open (the phone is put
		-- away, an interior starts, a new handset is made). Do not throw: wait a moment for
		-- it, then close cleanly.
		if not phone.is_open() then
			close("phone put away")
			return
		end
		if handset_missing_at == 0 then handset_missing_at = now end
		if now - handset_missing_at < HANDSET_GONE then return end
		close("the phone is not in the player's hand")
		return
	end
	handset_missing_at = 0
	if rt.id and rt.entity and rt.entity ~= e then
		-- Local patch: the game made a new handset (for example after the phone was put away
		-- and taken out again). Put the old handset's screen back, then swap the new one's.
		if rt.attached and valid(rt.entity) then put_screen_back(rt.entity, rt.original) end
		rt.entity, rt.attached, rt.confirmed, rt.restoring = e, false, false, false
	end
	if not rt.id then
		local id = call("GRAPHICS::_ALLOCATE_RENDER_TARGET", "i32,i32,i32,b->i32", W, H, RT_FORMAT, false)
		if type(id) ~= "number" or id <= 0 then error("no render target") end
		rt.id, rt.entity = id, e
	end
	if rt.draws >= WARM_DRAWS then
		if not rt.attached then
			local orig = screen_of(e)
			if orig == rt.id then
				-- Local patch: the new handset already shows our render target.
				if type(rt.original) ~= "number" or rt.original <= 0 or rt.original == rt.id then error("the phone has no screen to swap") end
				rt.attached, rt.confirmed = true, true
			else
				if type(orig) ~= "number" or orig <= 0 then error("the phone has no screen to swap") end
				rt.original, rt.attached = orig, true
				set_screen(e, rt.id)
			end
		else
			local screen = screen_of(e)
			if screen == rt.id then
				rt.confirmed = true
			elseif rt.confirmed then
				error("the game took the phone's screen back")
			end
		end
	end
	local default = call("HUD::GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID", "->i32")
	D.begin_frame(dt)
	if D.backend() ~= "game" then
		D.end_frame()
		error("VISE's game drawing is not available")
	end
	local ow, oh = D.width(), D.height()
	D.set_screen(W, H)
	call("HUD::SET_TEXT_RENDER_ID", "i32->", rt.id)
	local ok, err = pcall(draw_page)
	call("HUD::SET_TEXT_RENDER_ID", "i32->", default)
	D.set_screen(ow, oh)
	D.end_frame()
	if not ok then error(err) end
	rt.draws += 1
end

-- ---- opening and closing --------------------------------------------------------------
close = function(reason: string)
	if not open_app then return end
	log("closed " .. open_app .. " (" .. reason .. ")")
	to_host({ t = "close" })
	open_app = nil
	closing = true
	block_until = vise.time.clock() + BLOCK_AFTER
	handset_missing_at = 0
	if rt.id then rt.give_back_at = nil end
	for id, c in calls do calls[id] = nil end
	queued = {}
end

local function open(id: string)
	if open_app == id then return end
	if open_app then
		close("another app")
		drop_frames() -- local patch: the old app's frames go at once (the tick never sees closing)
	end
	if not host_ok then
		pcall(vise.gameui.notice, "tip", "phone-kit", "The web host is not running. See phone_kit_host.log.", nil, 5)
		return
	end
	open_app, newest_seq, closing, opened_at = id, 0, false, vise.time.clock()
	handset_missing_at = 0
	to_host({ t = "open", app = id })
	log("opened " .. id)
end

-- ---- game calls -----------------------------------------------------------------------
-- Snapmatic+ patch. Only the Snapmatic+ app may access this local backup.
-- Use small ASCII chunks for phone-kit event limits. Commit after all chunks arrive.
local builtin = {}
Broadcast.bind(builtin)
local pending = {}
local PART = 1600
local function account(k)
	if open_app ~= "snapplus" or (k ~= "j" and k ~= "l") then error("account unavailable") end
	return "snapplus_" .. k
end
builtin["snap.owner"] = function()
	if open_app ~= "snapplus" then error("app unavailable") end
	local ok, v = pcall(call, "PLAYER::_GET_PLAYER_CHARACTER_HASH", "i32->u32", 0)
	if ok and type(v) == "number" then
		v = v % 4294967296
		if v == 0x072B3FF4 then return "j" end
		if v == 0xD058819F then return "l" end
	end
	return "?"
end
builtin["snap.read"] = function(k, i)
	local data = vise.storage.get(account(k))
	if type(data) ~= "string" then return "" end
	if type(i) ~= "number" or i < 1 or i > 19 or i%1 ~= 0 then error("invalid index") end
	return data:sub((i-1)*PART+1,i*PART)
end
local function persistLegacy(key,k,revision,raw)
 local function parse(s)
  if type(s)~="string" then return nil,nil end
  return s:match('^{"v":1,"key":"([jl])","rev":(%d+),')
 end
 local who,stamp=parse(raw)
 if who~=k or tonumber(stamp)~=revision or revision<1 or revision>9007199254740991 then error("invalid owner or revision") end
 local previous=vise.storage.get(key)
 local old,rev=parse(previous)
 if old and (old~=k or tonumber(rev)>=revision) then error("stale backup") end
 local ok=vise.storage.set(key,raw)
 return ok and vise.storage.get(key)==raw
end

builtin["snap.write"] = function(k, revision, i, count, data)
	local key = account(k)
	if type(data) ~= "string" or #data > PART or type(i) ~= "number" or type(count) ~= "number" or i%1~=0 or count%1~=0 or i<1 or i>count or count>18 or type(revision)~="number" then error("invalid part") end
	if i == 1 then pending[k] = {revision=revision,count=count,pieces={}} end
	local p = pending[k]
	if not p or count ~= p.count or revision ~= p.revision or i ~= #p.pieces+1 then error("save interrupted") end
	table.insert(p.pieces, data)
	if i ~= count then return true end
	pending[k] = nil
	local raw = table.concat(p.pieces)
	if #raw > 25600 or raw:sub(1,1) ~= "{" or raw:sub(-1) ~= "}" then error("invalid backup") end
	return persistLegacy(key,k,revision,raw)
end
-- Independent backup slots. The descriptor is written last, after readback.
do
 local flight = {}
 local function name(k,slot)
  if slot~=0 and slot~=1 then error("invalid slot") end
  return account(k).."_p"..slot
 end
 local function get(key)
  local s=vise.storage.get(key)
  if s==nil then return "" end
  if type(s)~="string" then error("bad storage") end
  return s
 end
 local function put(key,s)
  if not vise.storage.set(key,s) or get(key)~=s then error("backup failed") end
 end
 local function revision(key)
  local h=get(key)
  if h=="" then return 0 end
  return tonumber(h:match("^2:[jl]:(%d+):")) or error("unsupported backup")
 end
 builtin["snap.volumeRead"]=function(k,slot,i)
  local key=name(k,slot)
  if type(i)~="number" or i%1~=0 or i<0 or i>120 then error("invalid index") end
  if i==0 then return get(key) end
  local offset=((i-1)%15)*PART
  return get(key.."_"..math.floor((i-1)/15)):sub(offset+1,offset+PART)
 end
 builtin["snap.volumeWrite"]=function(k,slot,head,i,data)
  local key=name(k,slot)
  if type(head)~="string" or #head>80 then error("invalid descriptor") end
  local role,r,n=head:match("^2:([jl]):(%d+):(%d+):%x%x%x%x%x%x%x%x$")
  local rev,size=tonumber(r),tonumber(n)
  if role~=k or not rev or rev>9007199254740991 or not size or size<1 or size>192000 then error("invalid backup") end
  local total=math.ceil(size/PART)
  if type(i)~="number" or i%1~=0 or i<1 or i>total or type(data)~="string" or #data~=math.min(PART,size-(i-1)*PART) or data:find("[^%w+/=]") then error("invalid fragment") end
  if i==1 then
   local a,b=revision(key),revision(name(k,1-slot))
   if rev<=math.max(a,b) or (a>0 and b==0) then error("stale or unsafe write") end
   flight[k]={key=key,head=head,index=1,parts={}}
  end
  local p=flight[k]
  if not p or p.head~=head or p.key~=key or p.index~=i then error("out of order") end
  table.insert(p.parts,data)
  p.index+=1
  if i~=total then return true end
  flight[k]=nil
  for j=1,total,15 do
   put(key.."_"..math.floor((j-1)/15),table.concat(p.parts,"",j,math.min(total,j+14)))
  end
  put(key,head)
  return true
 end
end

builtin["snap.status"] = function(roll, posts, event)
	if open_app ~= "snapplus" then return false end
	if type(roll)=="number" and type(posts)=="number" and (event=="ready" or event=="post" or event=="edit" or event=="refresh" or event=="reply" or event=="scroll" or event=="npcs") then
		log("Snapmatic+ standalone "..event.." | photos="..roll..(if event=="scroll" then " feed_items=" elseif event=="npcs" then " screenshot_posts=" else " posts=")..posts)
	end
	return true
end


builtin["clock"] = function()
	return {
		hour = call("CLOCK::GET_CLOCK_HOURS", "->i32"),
		minute = call("CLOCK::GET_CLOCK_MINUTES", "->i32"),
	}
end
builtin["notify"] = function(text)
	local ok, err = vise.gameui.notice("tip", apps[open_app or ""] and apps[open_app or ""].label or "phone-kit", tostring(text), nil, 5)
	if type(ok) ~= "number" then error(tostring(err)) end
	return true
end
builtin["phone.version"] = function() return VERSION end

local function run_queued()
	if #queued == 0 then return end
	local list = queued
	queued = {}
	for _, c in list do
		local ok, v = pcall(builtin[c.fn], table.unpack(c.args))
		if not ok then
			v = (tostring(v):gsub("^.-:%d+: ", ""))
			log(c.fn .. " failed: " .. v)
		end
		to_host({ t = "reply", id = c.id, ok = ok, v = v })
	end
end

local function on_call(msg)
	local id, fn = msg.id, msg.fn
	if type(id) ~= "number" or type(fn) ~= "string" or msg.app ~= open_app then return end
	if builtin[fn] then
		-- Event handlers run outside the script tick, where game natives can't be called: run it there.
		table.insert(queued, { id = id, fn = fn, args = if type(msg.args) == "table" then msg.args else {} })
	else
		calls[id] = { app = open_app, at = vise.time.clock() }
		vise.events.emit("phone_kit.call", { id = id, app = msg.app, fn = fn, args = msg.args })
	end
end

-- ---- tiles ----------------------------------------------------------------------------
local function register(list)
	for _, a in list do
		if type(a.id) == "string" and not apps[a.id] then
			local count = 0
			for _ in apps do count += 1 end
			if count >= MAX_TILES then
				log("no room for " .. a.id .. " (VISE adds at most " .. MAX_TILES .. " tiles)")
				continue
			end
			local icon_key = nil
			if type(a.icon) == "string" then
				local ok, key = pcall(vise.gameui.picture_load, a.icon, (if a.id == "snapplus" then "pk_circle_" else "pk_icon_") .. a.id)
				if ok and type(key) == "string" then icon_key = key end
			end
			local tile, err = phone.app_add("pk_" .. a.id, tostring(a.label), icon_key)
			if type(tile) ~= "number" then
				log("tile for " .. a.id .. " refused: " .. tostring(err))
				if icon_key then release(icon_key) end
				continue
			end
			apps[a.id] = { label = tostring(a.label), tile = tile, icon_key = icon_key }
			tile_app[tile] = a.id
			log("app " .. a.id .. " on the home screen")
		end
	end
end

-- ---- events from the host and other scripts --------------------------------------------
vise.events.on("phone_kit.host", function(msg)
	if type(msg) ~= "table" then return end
	local t = msg.t
	if t == "frame" and type(msg.path) == "string" and type(msg.seq) == "number" then
		on_frame(msg.path, msg.seq)
	elseif t == "apps" and type(msg.list) == "table" then
		host_ok = true
		register(msg.list)
	elseif t == "call" then
		on_call(msg)
	elseif t == "exit" then
		if msg.why then log("app " .. tostring(msg.app) .. " could not open: " .. tostring(msg.why)) end
		close("left the app")
	elseif t == "emit" then
		vise.events.emit("phone_kit.app", { app = msg.app, name = msg.name, v = msg.v })
	elseif t == "gone" then
		host_ok = false
		close("the web host stopped")
		log("the web host stopped; see phone_kit_host.log")
	end
end)

vise.events.on("phone_kit.reply", function(msg)
	if type(msg) ~= "table" or type(msg.id) ~= "number" or not calls[msg.id] then return end
	calls[msg.id] = nil
	to_host({ t = "reply", id = msg.id, ok = msg.ok == true, v = msg.v })
end)

vise.events.on("phone_kit.to_page", function(msg)
	if open_app and type(msg) == "table" and type(msg.name) == "string" then
		to_host({ t = "event", name = msg.name, v = msg.v })
	end
end)

-- ---- the tick -------------------------------------------------------------------------
-- Analog feed stepping. The page ignores this event in forms and in detail views.
local lastDirection, repeatAt = "", 0
local function snapScroll(t)
	if open_app ~= "snapplus" then return end
	local good, y = pcall(vise.input.pad_axis, "LY")
	local dir = ""
	if good and type(y) == "number" then
		if y > 0.58 then dir = "up" elseif y < -0.58 then dir = "down" end
	end
	if dir ~= "" and (dir ~= lastDirection or t >= repeatAt) then
		to_host({t="event",name="snap.move",v=dir})
		repeatAt = t + (if dir == lastDirection then 0.27 else 0.42)
	end
	lastDirection = dir
	for _, pair in {{"LB","left"},{"RB","right"}} do
		local ok, pressed = pcall(vise.input.pad_just_pressed, pair[1])
		if ok and pressed then to_host({t="event",name="snap.move",v=pair[2]}) end
	end
end

local function tick(dt: number)
	retry_releases()
	if closing or open_app~="snapplus" then Broadcast.stop("phone closed",false) end
	if hello_at < 0 or (next(apps) == nil and host_ok and vise.time.clock() - hello_at > 10) then
		hello_at = vise.time.clock()
		to_host({ t = "hello" })
	end
	if not N.available() then
		if open_app then close("game not available") end
		return
	end
	local polled = {}
	for tile, id in tile_app do
		local n = phone.app_poll(tile) -- always read, so a press while closing is not kept for later
		if type(n) == "number" and n > 0 then polled[id] = true end
	end
	if closing or vise.time.clock() < block_until then
		for _, c in BLOCK do call("PAD::DISABLE_CONTROL_ACTION", "i32,u32,b->", 0, c, false) end
	end
	if closing then
		local okb, done = pcall(give_back)
		if not okb or done then
			if not okb then
				-- Local patch: never leave the phone's controls blocked if give_back fails.
				log("give_back failed: " .. tostring(done))
				if rt.id then pcall(call, "GRAPHICS::_DEALLOCATE_RENDER_TARGET", "i32->", rt.id) end
				rt = { id = nil, entity = nil, original = nil, attached = false, confirmed = false, draws = 0, restoring = false }
			end
			closing = false
			drop_frames() -- only now: the game may have been drawing the last one until the screen went back
		end
		return
	end
	if phone.is_open() then
		for id in polled do open(id) break end
	end
	if not open_app then return end
	if not phone.is_open() then
		close("phone put away")
		return
	end
	for _, c in BLOCK do call("PAD::DISABLE_CONTROL_ACTION", "i32,u32,b->", 0, c, false) end
	local t = vise.time.clock()
 if Broadcast.tick() then
  held={}
  run_queued()
  render(dt)
  return
 end
 for i, p in PAD do
		local ok, down = pcall(vise.input.pad_just_pressed, p[1])
		if ok and down then
			to_host({ t = "pad", b = p[2] })
			if i <= 4 then held[p[1]] = t + REPEAT_DELAY end
		elseif i <= 4 and held[p[1]] then
			local ok2, still = pcall(vise.input.pad_is_down, p[1])
			if not (ok2 and still) then
				held[p[1]] = nil
			elseif t >= held[p[1]] then
				held[p[1]] = t + REPEAT_EVERY
				to_host({ t = "pad", b = p[2], r = true })
			end
		end
	end
	snapScroll(t)
	run_queued()
	local now = vise.time.clock()
	for id, c in calls do
		if now - c.at > CALL_TIMEOUT then
			calls[id] = nil
			to_host({ t = "reply", id = id, ok = false, v = "no script answered" })
		end
	end
	render(dt)
end

local last_error = nil
vise.on_tick(function(dt)
	local ok, err = pcall(tick, dt or 1 / 30)
	if not ok then
		if open_app then
			close("error: " .. tostring(err))
		elseif err ~= last_error then
			log(tostring(err))
		end
		last_error = err
	end
end)

vise.on_unload(function(reason)
 Broadcast.stop("unload",false)
	if open_app then close("unloading") end
	pcall(give_back)
	drop_frames()
	retry_releases()
	if reason ~= "shutdown" then
		for tile in tile_app do pcall(phone.app_remove, tile) end
		for _, a in apps do
			if a.icon_key then pcall(vise.gameui.picture_release, a.icon_key) end
		end
	end
end)

log(VERSION .. " loaded | Snapmatic+ Wallet 24")






