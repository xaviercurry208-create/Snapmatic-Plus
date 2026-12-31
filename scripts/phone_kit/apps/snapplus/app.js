'use strict';
const $=s=>document.querySelector(s), root=$('#root'), pk=window.phone;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['#d52655','#1167c4','#8246c7','#057665','#a9490b','#242839'];
const filters=['Original','Sunset','Chrome','Noir','Lagoon'];
const plain=o=>JSON.stringify(o).replace(/[^\x20-\x7e]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
const format=n=>n>=1000000?(n/1000000).toFixed(1)+'M':n>=10000?(n/1000).toFixed(1)+'K':n.toLocaleString('en-US');
const validId=id=>/^[jl]\d{1,10}_\d{10,20}$/.test(id);
const paths={
 tag:'M3 3h9l9 9-9 9-9-9zM9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',
 cast:'M5 4a10.6 10.6 0 0 0 0 16M19 4a10.6 10.6 0 0 1 0 16M8 7a6.5 6.5 0 0 0 0 10M16 7a6.5 6.5 0 0 1 0 10M14.25 12a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0',
 views:'M2 12S5.5 5.5 12 5.5 22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 home:'M3 12q0-2 2-4l5-4q2-1.5 4 0l5 4q2 2 2 4l-.8 7q-.1 2-2 2h-2q-1 0-1-1v-1a3.2 3.2 0 0 0-6.4 0v1q0 1-1 1h-2q-1.9 0-2-2Z',
 eye:'M2 12Q12-5 22 12Q12 29 2 12Zm6 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0m3 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 plusbox:'M8 3h8q5 0 5 5v8q0 5-5 5H8q-5 0-5-5V8q0-5 5-5Zm4 4v10M7 12h10',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2Z',
 heart:'M12 21 3.3 11C-1.5 4.6 6.8.1 12 7.2 17.2.1 25.5 4.6 20.7 11Z',
 plus:'M12 4v16M4 12h16',
 back:'m15 5-7 7 7 7',
 check:'m4 12 5 5L20 6',
 pin:'m8 4 12 0-2 3v5l3 4H6l3-4V7ZM13.5 16v6',
 map:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 chat:'M4 10q0-7 7-7h3q7 0 7 7v3q0 8-8 8l-5-1-6 .5Q4 18 4 14Z',
 bookmark:'M6 3H18V21l-6-4-6 4Z',
 peopleTag:'M9.5 4 12 1.6 14.5 4H19a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM15 10.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6.5 20.5v-1a5.5 4 0 0 1 11 0v1',
 reshare:'m16 2 4 4-4 4M4 12V9a3 3 0 0 1 3-3h13M8 22l-4-4 4-4m12-2v3a3 3 0 0 1-3 3H4',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 edit:'M4 20l4-1L21 6l-3-3L5 16Zm11-14 3 3M12 20h9',
 camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 refresh:'M21 10a9 9 0 1 0-2 8 M21 4v6h-6',
 trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 menu:'M4 6h16M4 12h16M4 18h16',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm6 3q2 3 4 0',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 key:'M2 5h20v14H2Zm3 4h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8',
 more:'M4 12h1m6 0h1m6 0h1'
};
const icon=(n,size=22,fill=false)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill-rule="evenodd" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${n==='more'?3.8:1.55}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
const btn=(act,body,cls='',title='')=>`<button data-act="${h(act)}" class="${cls}"${title?' aria-label="'+h(title)+'"':''}>${body}</button>`;
const small=(act,n,title)=>btn(act,icon(n),'square',title);
const img=(id,cls='',f=0)=>HomeSales.entries.has(id)?HomeSales.art(HomeSales.entries.get(id),cls):Cover.entries.has(id)?Cover.art(Cover.entries.get(id),cls):Ballot.entries.has(id)?Vine.art(Ballot.entries.get(id),cls):campaigns.has(id)?campaignPhoto(id,cls):shots.has(id)?photoWindow(id,cls):validId(id)?`<img draggable="false" class="${cls} fx${f|0}" src="gallery/${id}.jpg" alt="Phone photo">`:'';
const initials=s=>Array.from(s||'?')[0].toUpperCase();
const stamp=t=>{const s=Math.max(0,(Date.now()-t)/1000);return s<60?'Just now':s<3600?Math.floor(s/60)+'m':s<86400?Math.floor(s/3600)+'h':new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const avatar=(p,cls='')=>p.brand?emblem(p,cls):`<span class="avatar ${cls}">${img(p.avatar)||h(initials(p.name))}</span>`;
const fanface=s=>`<span class="fan" style="--hue:${(s.charCodeAt(0)*17+s.length*31)%360}">${h(initials(s))}</span>`;
// Original campaign copy, local photo library and simulated public pages.
const labels=[
 ['crowex','Crowex','crowex','CX','#164c3a','Watches','style',9203633,'THE AMBASSADOR','Two metals. One crown. Meet the Ambassador in gold and steel.',3809175,'AFTER HOURS','Last table at the club. First tee time tomorrow.'],
 ['icegem','Ice Gem','icegem','IG','#102e58','Diamonds & Watches','watches',
  710301,'The watch case','Two million of you. 💎 Which one are you taking home from our Vice City case?',
  710302,'Pick your watch','A, B, C or D? Drop your pick in the comments. We’re torn between A and C.',
  710303,'Skeleton dial','A skeleton dial under the showroom lights. Tag @icegem to show us what’s on your wrist.'],
 ['pfister','Pfister','pfister','PF','#242935','Performance cars','cars',700026,'TOP DOWN','Cab down. Radio up. Tonight belongs to the Comet.',700027,'ON THE GRID','Growler at the Vice City meet. The first row fills up fast.'],
 ['grotti','Grotti','grotti','G','#aa1519','Italian motors','cars',700240,'CHEETAH 95','Pop-up headlights, white paint and a night on Shore Drive.',700119,'VICE BLUE','A blue Cheetah in the morning sun. Which color would you take?'],
 ['vapid','Vapid','vapid','V','#224479','Classic cars','cars',700255,'GANADO','Parked by the ocean. Ready for the coast road.',700291,'STANIER','Two tones, four doors and all the neon in Vice City.'],
 ['pegassi','Pegassi','pegassi','P','#a97816','Supercars','cars',700118,'TEMPESTA','You might want to check your mirrors. The Tempesta is on patrol.'],
 ['albany','Albany','albany','A','#0b5258','Custom cars','cars',700122,'MAÑANA','Gold wheels shining all the way across the bay.',700123,'BUCCANEER','Low and slow on the waterfront. Green suits this Buccaneer.'],
 ['progen','Progen','progen','PR','#ed571c','Motorsport','cars',700120,'EMERUS','First light on the waterfront. The Emerus came dressed in orange.'],
 ['invetero','Invetero','invetero','IV','#822141','Sports cars','cars',700121,'COQUETTE','Pink paint and green flames. Vice City built this Coquette.'],
 ['bravado','Bravado','bravado','B','#762329','American muscle','cars',700018,'BANSHEE','Blue with a white stripe. The Banshee still draws a crowd.',700034,'HELLFIRE','Meet us under the palms when the sun goes down.'],
 ['sprunk','Sprunk','sprunk','S!','#147335','Soft drinks','food',4045205,'ICE COLD','Put some shade on the patio and some Sprunk on ice.',9996446,'EXTRA LIME','More fizz, more lime. How cold can you go?'],
 ['manatees','Vice City Manatees','vcmanatees','VC','#006f78','Pro football','life',36573287,'GAME DAY','Home field. Loud crowd. See you at kickoff, Vice City.',28239821,'UNDER THE LIGHTS','Pads on. Lights up. Friday practice is open to the fans.'],
 ['narcos','Vice City Narcos','vcnarcos','VN','#6e2781','Pro basketball','life',18460191,'HOME COURT','Sunset shootaround starts at six. Who has next?',10649712,'CITY LEAGUE','Three on three. Bring your squad to the beach courts.'],
 ['bean','Bean Machine','beanmachine','BM','#75412d','Coffee shops','food',17733760,'CARAMEL DROP','Your 3 p.m. break just got a salted caramel upgrade.',18263135,'SLOW BREW','Steeped overnight. Gone by lunch. Cold brew is back.'],
 ['burger','Burger Shot','burgershot','BS','#c03c19','Fast food','food',12325079,'DOUBLE STACK','Two patties and a midnight craving. Our drive-thru is open.',21820165,'THE CLASSIC','Extra cheese. No sharing. Grab one on your way to the game.']
];
labels.push(['snapmatic','Snapmatic','snapmatic','S','#eb404d','Photo community','travel',730001,'CITY LIGHT','One skyline, a million angles. Show us the view from your side of the bay.',730002,'UNDER THE PALMS','Take the long way home. Tag @snapmatic for a chance to be featured.']);
// DAZED is an in-world business & culture desk. Its ladder is read-only.
// Campaign IDs never depend on the player, the current standings or the time.
const Dazed=(()=>{
 const id='dazed';
 const editions=[
  [740101,'Print','The resale rush','A magazine becomes a collectible. What makes one cover worth chasing?',
   'A stack of the GTA VI edition of DAZED',
   'At the newsstand, every copy costs the same. At the collector’s counter, a clean spine, an intact sticker sheet and the right cover can set one copy apart. The real test of a hot issue comes weeks later, when the last unopened copy changes hands.'],
  [740102,'Brand power','Sticker economics','Why would a brand give away its best ad space?',
   'An open DAZED issue with its Vice City sticker page',
   'A billboard rents space by the month. A sticker stays on a board or a guitar case until the owner peels it off. The catch for a brand is getting someone to choose it in the first place. Our pick from the sheet is the little purple heart.'],
  [740103,'Real estate','How hotels sell a view','One night in the penthouse can sell the next booking.',
   'The printed Grand Theft Auto VI opening spread in DAZED',
   'The High Life Hotel gets a full page in this issue. Around Vice City, hotels are learning to sell the camera angle along with the room. A neon sign in the right place puts the hotel name into every rooftop shot, long after checkout.']
 ];
 const issue=[
 [
  740107,
  "Culture",
  "Cover story",
  "Power for two",
  "Who gets the booking when the couple is the brand?",
  "Two guests outside the High Life Hotel",
  "One hotel sign, two faces and a single booking. A couple can draw two audiences to the same campaign. The tricky part comes at the negotiating table, when the hotel wants both names but has budgeted for one.",
  "50% 4%",
  [
   "That hotel sign deserves its own credit.",
   "I want the shirt.",
   "Double the talent, double the rate.",
   "That neon looks unreal.",
   "Who shot this cover?"
  ]
 ],
 [
  740110,
  "Culture",
  "Music",
  "A crowd of cameras",
  "How a rooftop show travels farther than a tour.",
  "Two performers on a car surrounded by phones",
  "Look at the edges of the frame. Each phone has a different angle on the same hook. Before the artists climb down, a dozen little premieres are already playing out across Vice City.",
  "50% 50%",
  [
   "I can see my phone on the left.",
   "Drop the rooftop cut.",
   "You had to be there.",
   "That beat was shaking the windows.",
   "The view from the car must be wild."
  ]
 ],
 [
  740104,
  "Style",
  "New Idols",
  "North West",
  "Blue hair, a pink cover and a collar made of keys.",
  "North West on the pink New Idols cover of DAZED",
  "Which detail did you see first? The color gets the cover noticed from across the shop. The keys make you pick up a copy. Look closely and you can see how each one catches the light. Cover photography by Gus Van Sant.",
  "50% 15%",
  [
   "The keys are such a cool idea.",
   "I picked this cover for the colors.",
   "Who put that collar together?",
   "My favorite New Idols cover.",
   "That shade of blue is everything."
  ]
 ],
 [
  740105,
  "Business",
  "Custom cars",
  "The price of a finish",
  "What goes into that turquoise paint job?",
  "A driver in a custom turquoise car",
  "A custom paint shop has to sell its work twice. The owner gets a color that changes in the sun. The shop gets a rolling sample that people will stop at a red light to ask about.",
  "50% 72%",
  [
   "That flake looks like it’s moving.",
   "What shop did this?",
   "Perfect color for Vice City.",
   "I need to see this in daylight.",
   "The gold trim makes it."
  ]
 ],
 [
  740108,
  "Style",
  "Tailoring",
  "A suit for sunset",
  "Why the mint jacket comes out at golden hour.",
  "A portrait in a light green jacket with tinted glasses",
  "In a tailor’s shop, the mint jacket looks almost white. Take it outside near sunset and the green comes through. For a shop selling summer suits, the last hour of daylight can be the best showroom in town.",
  "50% 27%",
  [
   "The frames make this look.",
   "That jacket has summer written all over it.",
   "What color are those lenses?",
   "Saving this for my tailor.",
   "The palms in the back are perfect."
  ]
 ],
 [
  740106,
  "Style",
  "Nightlife",
  "Chrome after dark",
  "Silver fabric takes on the color of the club.",
  "A nighttime street portrait with a dog beside a car",
  "The dress looks blue on one side of the street and violet on the other. Stylists scouting a night shoot have a reason to walk the route first. One change of pavement can give them a second look.",
  "50% 3%",
  [
   "The dog stole the shot.",
   "That silver is picking up every light.",
   "Who styled this?",
   "Love the purple lighting.",
   "Both ready for the camera."
  ]
 ],
 [
  740111,
  "Business",
  "Backstage",
  "Before the spotlight",
  "Who gets paid before an artist takes the stage?",
  "An artist having his hair styled backstage",
  "Before the doors open, the dressing room is already in business. The stylist works to a call time, the photographer needs a few minutes and the artist still has a sound check. Every minute of delay costs somebody money.",
  "50% 38%",
  [
   "Give the stylist a credit.",
   "My favorite part of tour photos.",
   "The mirror tells a whole other story.",
   "We need more behind the scenes.",
   "That room looks busy."
  ]
 ],
 [
  740112,
  "Culture",
  "Live shows",
  "Behind the curtain",
  "What makes a club night worth a return trip?",
  "Three performers framed by red stage curtains",
  "A guest appearance can fill a room once. Getting people back takes a reliable house show, a host who knows the regulars and a little mystery about who might step through those curtains.",
  "50% 22%",
  [
   "The red velvet is a classic.",
   "Front row next time.",
   "I remember this night.",
   "Bring that hat back.",
   "Who’s on the bill next week?"
  ]
 ],
 [
  740113,
  "Style",
  "Street style",
  "White on white",
  "The smallest details in a one-color look.",
  "Streetwear and white sunglasses against a brick wall",
  "White frames, bright hoops and a fine chain give this outfit three different edges against the brick. A close look at the accessories explains why eyewear labels like a street portrait more than a product shot.",
  "50% 0%",
  [
   "I’ve been looking for those frames.",
   "The earrings tie it together.",
   "That wall is all over my feed.",
   "I need the full outfit details.",
   "White sneakers were the right call."
  ]
 ],
 [
  740109,
  "Business",
  "On the water",
  "The floating office",
  "Some deals start a mile from the nearest desk.",
  "A guest on a boat checks his phone",
  "For a charter operator, a boat can double as a private meeting room. The most important line on a client’s itinerary might be a quiet stretch of water with enough phone signal to close a deal.",
  "50% 12%",
  [
   "I’d take that meeting.",
   "Who makes that shirt?",
   "The light off the water is incredible.",
   "What marina is this?",
   "The cuffs match the stitching."
  ]
 ],
 [
  740114,
  "Style",
  "Accessories",
  "Packed for two",
  "A weekend bag gets a starring role.",
  "A couple with a leather bag beside a motorcycle",
  "There’s a reason a luggage campaign puts a bag next to a bike. You can judge the size against the wheel, see how the leather falls when it’s full and picture a trip before you’ve even seen the destination.",
  "50% 2%",
  [
   "How much can you fit in that bag?",
   "Road trip season.",
   "The leather looks so good.",
   "I’m here for the bike.",
   "This looks like a movie poster."
  ]
 ],
 [
  740115,
  "Business",
  "Small business",
  "The last table",
  "Why a pool hall keeps its lights on late.",
  "Two players at a pool table under red lights",
  "The last open table can keep a whole group in the room. For a pool hall owner, the decision to stay open another hour comes down to table fees and drink orders weighed against another hour of payroll.",
  "50% 0%",
  [
   "Who’s breaking first?",
   "Best table in the room.",
   "I want a rematch.",
   "That place stays open all night.",
   "The red lights are a nice touch."
  ]
 ]
];
 const extras=new Map(issue.map(([seed,section,,,,,,position,comments])=>[seed,{section,position,comments,no:seed-740100}]));
 editions.unshift(...issue.map(([seed,,desk,title,caption,alt,body])=>[seed,desk,title,caption,alt,body]));
 labels.push([id,'DAZED','dazed','D','#181619','Business & culture','life',
  ...editions.flatMap(([seed,,title,caption])=>[seed,title,caption])]);
 const bySeed=new Map(editions.map(([seed,desk,title,caption,alt,body],index)=>
  [seed,{desk,title,caption,alt,body,no:String(seed-740100).padStart(2,'0')}]));
 function art(p,cls){
  const e=bySeed.get(p.seed);
  if(extras.has(p.seed))return portrait(p,cls,e);
  return '<span class="campaign dzPrint dz'+e.no+' '+cls+'">'+
   '<span class="dzPhoto"><img src="press/'+p.seed+'.jpg" alt="'+h(e.alt)+'" draggable="false"></span>'+
   '<span class="dzDeck"><span class="dzDesk">'+h(e.desk)+'<span>DAZED &nbsp; / &nbsp; '+e.no+'</span></span>'+
   '<strong>'+h(e.title)+'</strong></span></span>';
 }
 function logo(cls){
  return '<span class="brandMark dzLogo '+cls+'" aria-hidden="true"><svg viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg"><text x="50" y="33" text-anchor="middle" fill="currentColor" font-size="36" letter-spacing="-1.8" font-family="Arial Black,Arial,sans-serif" font-weight="1000" textLength="95" lengthAdjust="spacingAndGlyphs">DAZED</text></svg></span>';
 }
 function read(p){
  if(p.cover)return Cover.story(p)+listButton(true);
  if(p.brand!==id||p.spotlight||!bySeed.has(p.seed))return '';
  const entry=bySeed.get(p.seed);
  return '<div class="dzRead">'+h(entry.body)+'</div>'+listButton(true);
 }
 function standings(){
  const players=[{player:owner,profile:u.profile,followers:Social.stats(u).fans}];
  if(peerProfile&&(peers.length||peerFans>0))players.push({player:owner==='j'?'l':'j',profile:peerProfile,followers:peerFans});
  return [...creators.values(),...players].sort((a,b)=>b.followers-a.followers||(a.id||a.player).localeCompare(b.id||b.player));
 }
 function listButton(compact=false){
  const rank=standings().findIndex(row=>row.player===owner)+1;
  return btn('dazedList','<span><small>DAZED &nbsp; / &nbsp; RANKINGS</small><strong>The Creator 10</strong></span>'+
   '<span class="dzSelf">You’re #'+rank+icon('arrow',17)+'</span>','dzBanner'+(compact?' compact':''),'The Creator 10 · Your rank is '+rank);
 }
 function panel(){
  const d=u.deals?.dazed;
  const action=d?(d.posted?'View receipt':d.accepted?'Choose a photo':'View $15,000 offer'):'';
  return listButton()+(action?btn('dm:dazed',icon('mail',16)+' City Portfolio <b>'+action+'</b>'+icon('arrow',14),'dzDeal'):'');
 }
 function screen(){
  const list=standings(),pos=list.findIndex(x=>x.player===owner);
  function row(p,i){
   const person=p.profile||p, mine=p.player===owner;
   const target=p.player?'winnerProfile:'+p.player:'showcase:'+p.id;
   return btn(target,'<i>'+String(i+1).padStart(2,'0')+'</i>'+avatar(person)+
    '<span class="dzPerson"><b>'+h(person.name)+'</b><span>@'+h(person.handle)+'</span></span>'+
    '<strong>'+format(p.followers)+'</strong>','dzRank'+(mine?' mine':''), (i+1)+'. '+person.name+' · '+number(p.followers)+' followers');
  }
  return header('DAZED')+'<main class="dzList"><div class="dzMast"><small>DAZED &nbsp; / &nbsp; SNAPMATIC+</small><h1>The Creator 10</h1>'+
   '<p>The most followed people on Snapmatic+. Select a name to visit their profile.</p></div>'+
   Cover.link()+
   (pos>=10?'<div class="dzCol">Your rank<span>Followers</span></div>'+row(list[pos],pos):'')+
   '<div class="dzCol">Top 10<span>Followers</span></div>'+list.slice(0,10).map(row).join('')+
   '<p class="hint">Ranked by in-game followers when you open this list. Brand accounts are excluded.</p></main>';
 }
 const readerMail={
  740101:['I bought two so I could frame one.','Every shop on my block sold out.','Keeping my copy sealed.','Anyone seen these in the Keys?','I still have the first issue.','That cover belongs on a wall.','I’d trade for a clean copy.'],
  740102:['I put the purple heart on my phone.','Still trying to peel the palm tree off.','Vice City in pink is the one.','Mine went straight on my board.','Saving the whole sheet.','I need the black and pink logo.','Make these into patches next.'],
  740103:['That neon sign is the whole reason I booked.','The lobby is worth a look too.','Do the rooftop at sunrise next.','A balcony over the beach wins every time.','My whole camera roll is from this place.','Any rooms left for the weekend?','The view from the other side is even better.']
 };
 for(const [seed,story] of extras)readerMail[seed]=story.comments;
 function replies(p){
  if(p.cover)return Social.messages(p).map((r,i)=>({...r,text:Cover.replies[i]}));
  const messages=Social.messages(p),mail=p.brand===id&&!p.spotlight&&readerMail[p.seed];
  if(!mail)return messages;
  return messages.slice(0,mail.length).map((c,i)=>({...c,text:mail[i]}));
 }
 const sections=['All','Business','Style','Culture'];
 let selected='All';
 function choose(name){if(sections.includes(name))selected=name}
 function body(page){
  const matches=page.posts.filter(key=>{
   const seed=campaigns.get(key).seed;
   const group=extras.get(seed)?.section||'Business';
   return selected==='All'||group===selected;
  });
  const chips=sections.map(name=>btn('dazedFilter:'+name,name==='All'?'All 15':name,'vineTab'+(name===selected?' selected':''))).join('');
  const photos=matches.map(key=>btn('post:'+key,art(campaigns.get(key),'')+'<p>'+h(getPost(key).caption)+'</p>'+PhotoTags.byline(getPost(key)),'campaignBtn dzArticle','Read '+campaigns.get(key).heading)).join('');
  const partners=selected==='All'?placements(page.id):'';
  return '<div class="vineTabs dzTabs">'+chips+'</div>'+photos+(partners?'<div class="listTitle"><b>Community reposts</b></div>'+partners:'');
 }
 function portrait(p,cls,story){
  const e=extras.get(p.seed);
  return '<span class="campaign dzPrint dzPhotoStory '+cls+(e.no===4?' dzCover':'')+(e.no===10?' dzWide':'')+'" style="--at:'+e.position+'">'+
   '<span class="dzPhoto"><img src="press/'+p.seed+'.png" alt="'+h(story.alt)+'" draggable="false" loading="lazy" decoding="async"></span>'+
   '<span class="dzDeck"><span class="dzDesk">'+h(story.desk)+'<span>DAZED &nbsp; / &nbsp; '+String(e.no).padStart(2,'0')+'</span></span>'+
   '<strong>'+h(story.title)+'</strong></span></span>';
 }
 return {id,art,logo,panel,read,screen,standings,replies,choose,body};
})();
// The names and asking prices are a snapshot of Homestead's local listings.
// The photo library is illustrative. No ownership or game economy writes.
const Homestead=(()=>{
 const listings=[
  [
    760501,
    "Star Island Mansion",
    "$1,000,000",
    "Island living",
    "Look for the white terraces behind the palms. Which floor would you take for the primary suite?",
    [
      "The top floor, no question.",
      "That wall of palms sold me.",
      "How long is the drive downtown?",
      "I’d give the whole top floor to my studio.",
      "Can we see the kitchen next?"
    ]
  ],
  [
    760502,
    "Ocean Beach Condo",
    "$65,000",
    "City apartment",
    "A first set of keys in Ocean Beach for under $70K. Would you trade a backyard for a balcony up here?",
    [
      "Balcony every time.",
      "What floor is the unit on?",
      "Saving this for my first place.",
      "I’d put a little table out there for coffee.",
      "That’s less than I paid for my car."
    ]
  ],
  [
    760503,
    "Leaf Links Mansion",
    "$475,000",
    "Poolside",
    "Life at Leaf Links starts in the courtyard. The glass doors slide back and the whole house opens onto the pool.",
    [
      "That low roofline is perfect.",
      "Room for a putting green too?",
      "I’d swim every morning.",
      "Can we see this place lit up at night?",
      "The courtyard is my favorite part."
    ]
  ],
  [
    760504,
    "Capri Mansion",
    "$650,000",
    "Private dock",
    "Pull up by boat. Our favorite view of Capri Mansion is the one you get from across the water.",
    [
      "Does the dock have power?",
      "That’s a whole vacation at home.",
      "The boat would cost me more than the house.",
      "I’d take the bedroom above the terrace.",
      "How deep is that channel?"
    ]
  ],
  [
    760505,
    "Cecilia's Mansion",
    "$2,500,000",
    "Interior tour",
    "A double-height living room gives the afternoon light somewhere to go. What would you hang above the fireplace?",
    [
      "One giant painting.",
      "That staircase deserves a closer look.",
      "Please show the rest of this house.",
      "Nothing. Leave the wall clean.",
      "A framed shot of the Vice City skyline."
    ]
  ],
  [
    760506,
    "Lake Bonner House",
    "$260,000",
    "Lakeside",
    "A little farther from the city, a lot closer to the water. Save this one if you’d rather wake up to a quiet lake.",
    [
      "This is my kind of neighborhood.",
      "I’d bring the kayaks.",
      "Is there a path around the lake?",
      "Imagine sunrise right there.",
      "Quiet mornings are worth the drive."
    ]
  ],
  [
    760507,
    "Vespucci Mansion",
    "$850,000",
    "Waterfront",
    "The palms frame the view all the way to the water at Vespucci. We’d put the breakfast table right by those windows.",
    [
      "I’d never close those curtains.",
      "Can you show the view from upstairs?",
      "That lawn is immaculate.",
      "I’d put my office by the windows.",
      "My dog would love that yard."
    ]
  ],
  [
    760508,
    "Booty Bang Mansion",
    "$3,000,000",
    "Signature estate",
    "The water is the first thing you see when you walk in. Inside one of the priciest homes in the Homestead book.",
    [
      "I’d sit and watch the water for hours.",
      "I need a full tour.",
      "That view is the whole point.",
      "How many bedrooms does this one have?",
      "I’m saving up for this one."
    ]
  ]
];
 const cards=new Map(listings.map(([seed,name,price,kind,caption,mail])=>[seed,{name,price,kind,caption,mail}]));
 labels.push(['homestead','Homestead','homestead','H','#12564f','Real estate','property',
   ...listings.flatMap(([seed,name,price,kind,caption])=>[seed,name,caption])]);
 function emblem(cls){
  return '<span class="brandMark homesteadMark '+cls+'" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M4 18 20 5l16 13M10 16v16h6V22h8v10h6V16" stroke="currentColor" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="20" cy="15" r="2.4" fill="currentColor"/></svg></span>';
 }
 function art(p,cls){
  const r=cards.get(p.seed);
  return '<span class="campaign estatePhoto '+cls+'"><img src="press/'+p.seed+'.jpg" draggable="false" alt="'+h(r.name+' · '+r.price)+'">'+
   '<span class="estateOverlay"><span class="estateStamp">Homestead</span><span class="estateType">'+h(r.kind)+'</span>'+
   '<strong>'+h(r.name)+'</strong><span class="estatePrice">'+h(r.price)+'</span></span></span>';
 }
 function bind(posts){
  for(const [seed,r] of cards){
   const p=posts.get('ad-'+seed);
   p.n=r.mail.length;p.place=r.name;
   p.max=10500+(seed*12971)%30000;
  }
 }
 function replies(p){return Social.messages(p).map((r,i)=>({...r,text:cards.get(p.seed)?.mail[i]||r.text}))}
 function bio(){return '<p class="estateBio">Homes across Leonida · '+cards.size+' featured listings<br>Check Homestead for availability. Some photos are illustrative.</p>'}
 return {art,emblem,bind,bio,replies};
})();
// Optional local sale journal. The reader writes only confirmed purchases.
// Resolve handles at display time. The character who opens the phone can differ
// from the buyer, and either account can change its handle.
const HomeSales=(()=>{
 const entries=new Map();
 const comments=['Congratulations on the keys!','I need the house tour.','When’s the housewarming?','That’s a big move. Congrats!','Show us the view from inside.','New address, new chapter.'];
 const fallback={d320f240:760501,'255caea2':760502,b577b050:760503,'7dbeff7e':760504,ceca0002:760505,a3291a6f:760506,'7778f46e':760507,ba660001:760508};
 const handle=p=>'@'+(p.taggedPlayer===owner?u.profile:peerProfile).handle;
 const posts=()=>[...entries.values()].sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id));
 function record(line){
  const m=/^([0-9]{10,11})\t([a-f0-9]{8})\t([jl])\t([0-9]{1,12})\t([01])\t([^\x00-\x1f\x7f]{1,240})$/.exec(line);
  if(!m)return;
  const [,when,key,actor,amount,pic,raw]=m,place=raw.trim(),time=+when*1000;
  if(!place||time>Date.now()+5000)return;
  const id='sold-'+key+'-'+when;
  const seed=((parseInt(key,16)^Number(when))>>>0)%2147483646+1;
  const original=fallback[key]||(/apartment|condo/i.test(place)?760502:/mansion/i.test(place)?760501:760506);
  return {id,photo:id,sale:true,homeKey:key,housePhoto:pic==='1',original,amount:+amount,taggedPlayer:actor,
   brand:'homestead',creator:brands.get('homestead'),verified:true,guest:true,place,topic:'property',filter:0,
   get caption(){return 'SOLD to '+handle(this)+'! Welcome home to '+place+'.'},
   time,seed,max:8200+seed%15400,n:comments.length,fans:0,liked:false,saved:false,hearts:[],replies:[]};
 }
 async function restore(){
  entries.clear();
  try{
   const r=await fetch('sales/sold.txt?t='+Date.now(),{cache:'no-store'});
   if(!r.ok)return;
   const lines=(await r.text()).split(/\r?\n/);
   if(lines.shift()!=='# Snapmatic+ Homestead 1')return;
   for(const line of lines){
    const p=record(line);
    if(p&&!entries.has(p.id))entries.set(p.id,p);
   }
  }catch{} // The app works without the reader or Homestead.
  outside.push(...posts());
 }
 function art(p,cls){
  const stock='press/'+p.original+'.jpg';
  const src=p.housePhoto?'sales/'+p.homeKey+'.jpg':stock;
  const title=p.place.length>23?' longName':'';
  return '<span class="campaign estatePhoto soldPhoto '+cls+'"><img src="'+src+'" data-house-fallback="'+stock+'" alt="'+h(p.place+' sold to '+handle(p))+'" draggable="false">'+
   '<span class="soldSeal">SOLD</span><span class="estateOverlay"><span class="estateStamp">Homestead</span>'+
   '<span class="estateType">'+(p.amount?cash(p.amount):'Keys delivered')+'</span><strong class="soldHome'+title+'">'+h(p.place)+'</strong>'+
   '<span class="newOwner">'+icon('home',16)+' '+h(handle(p))+'</span></span></span>';
 }
 document.addEventListener('error',e=>{
  const im=e.target;
  if(im?.dataset?.houseFallback){const stock=im.dataset.houseFallback;delete im.dataset.houseFallback;im.src=stock}
 },true);
 function panel(){
  if(!entries.size)return '';
  return '<div class="listTitle"><b>Recent sales</b><span>'+entries.size+' sold</span></div>'+
   posts().map(p=>btn('post:'+p.id,art(p,'')+'<p>'+h(p.caption)+'</p>','campaignBtn closing',p.caption)).join('');
 }
 function mix(ads){
  if(!entries.size)return;
  const list=posts(),sold=new Set(list.map(p=>p.place.toLowerCase()));
  // Keep original listings available in the archive without advertising them again in Home.
  for(let i=ads.length-1;i>=0;i--)if(ads[i].brand==='homestead'&&sold.has(ads[i].place.toLowerCase()))ads.splice(i,1);
  list.forEach((p,i)=>ads.splice((Date.now()-p.time<86400000?0:10)+i*6,0,p));
 }
 function replies(p){return Social.messages(p).map((r,i)=>({...r,text:comments[(p.seed+i)%comments.length]}))}
 return {entries,restore,art,panel,mix,replies};
})();
const campaigns=new Map(),brands=new Map();
for(const [id,name,handle,mark,color,city,topic,...photos] of labels){
 const page={id,name,handle,mark,color,city,topic,brand:true,followers:id==='dazed'?12500000:id==='snapmatic'?600000000:id==='icegem'?2000000:80000+(photos[0]%1788403),posts:[]};
 brands.set(id,page);
 for(let i=0;i<photos.length;i+=3){
  const [photo,heading,caption]=photos.slice(i,i+3);
  if(!photo)continue;
  const key='ad-'+photo;
  campaigns.set(key,{brand:id,id:key,photo:key,seed:photo,creator:page,heading,caption,topic,
   max:id==='dazed'?86200+(photo*7919)%48001:4500+photo%55000,n:id==='dazed'?(photo>740103?5:7):6+photo%9,place:'Vice City',filter:0,guest:true,verified:true,fans:0});
  page.posts.push(key);
 }
}
Homestead.bind(campaigns);
// Offline fan pages. The figures and post captions are fictional.
const creators=new Map();
const faces=[
 ['kai','Kai Cenat','kaicenat','Streamers',18200000, 'Chat, which fit wins? The red hood or the stripes?', 'An old mic check from the camera roll.'],
 ['speed','IShowSpeed','ishowspeed','Streamers',36400000, 'New city, same jersey. Where should the next stream start?', 'How fast do you think I got out of this ring?'],
 ['adin','Adin Ross','adinross','Streamers',8300000, 'Somebody just told me how long the last stream was.', 'One drink before we queue up again.'],
 ['mrbeast','MrBeast','mrbeast','YouTube',62400000, 'One camera. A whole city. What should the challenge be?', 'The hardest part was keeping a straight face.'],
 ['ksi','KSI','ksi','YouTube',13100000, 'When the whole room knows what you’re about to say.', 'I can still hear this crowd.'],
 ['marques','Marques Brownlee','mkbhd','YouTube',7100000, 'Testing portrait mode. Check the edges of the hoodie.', 'What’s one phone feature you’d never give up?'],
 ['migos','Migos','migos','Hip-hop',14700000, 'From the tour archives. Three mics under the festival lights.', 'A frame from the front row. Which show did you catch?'],
 ['quavo','Quavo','quavohuncho','Hip-hop',24500000, 'Suit and tie. Keep the shades on.', 'Stage lights hitting the lenses.'],
 ['offset','Offset','offsetyrn','Hip-hop',21900000, 'All black with a little ice.', 'The crowd took over halfway through the set.'],
 ['takeoff','Takeoff','yrntakeoff','Hip-hop',9200000, 'From the archive. Takeoff on stage with Migos in 2017.', 'Festival lights and a moment on the mic.'],
 ['mahomes','Patrick Mahomes','patrickmahomes','NFL',7600000, 'Walkthrough before the stadium fills up.', 'The view from the parade bus never gets old.'],
 ['lamar','Lamar Jackson','new_era8','NFL',5000000, 'Traded the jersey for a jacket today.', 'Pause it here. Who’s open?'],
 ['odell','Odell Beckham Jr.','obj','NFL',17800000, 'Which pair of gloves are we bringing out Sunday?', 'Eyes on the ball all the way down.'],
 ['lebron','LeBron James','kingjames','Basketball',152500000, 'Reading the floor before the first dribble.', 'A little chalk before tipoff.'],
 ['curry','Stephen Curry','stephencurry30','Basketball',58300000, 'USA across the chest. A jersey worth keeping.', 'How far back would you guard this shot?'],
 ['durant','Kevin Durant','easymoneysniper','Basketball',13800000, 'One more run in the USA jersey.', 'Sometimes the best shot is right at the rim.']
];
const mediaFiles={"adin0":"adin0.png","adin1":"adin1.png","curry0":"curry0.jpg","curry1":"curry1.jpg","durant0":"durant0.jpg","durant1":"durant1.jpg","kai0":"kai0.jpg","kai1":"kai1.jpg","ksi0":"ksi0.png","ksi1":"ksi1.png","lamar0":"lamar0.jpg","lamar1":"lamar1.jpg","lebron0":"lebron0.jpg","lebron1":"lebron1.jpg","mahomes0":"mahomes0.jpg","mahomes1":"mahomes1.jpg","marques0":"marques0.jpg","marques1":"marques1.jpg","migos0":"migos0.jpg","migos1":"migos1.jpg","mrbeast0":"mrbeast0.jpg","mrbeast1":"mrbeast1.jpg","odell0":"odell0.jpg","odell1":"odell1.jpg","offset0":"offset0.jpg","offset1":"offset1.jpg","quavo0":"quavo0.jpg","quavo1":"quavo1.jpg","speed0":"speed0.jpg","speed1":"speed1.jpg","takeoff0":"takeoff0.jpg","takeoff1":"takeoff1.jpg"};
faces.push(...[["ronaldo","Cristiano Ronaldo","cristiano","Football",679300000,"Match lights on. Time to warm up.","A few frames from the Madrid days."],["messi","Lionel Messi","leomessi","Football",515300000,"Walking out in the number ten.","Found this one from a night in Barcelona."],["selena","Selena Gomez","selenagomez","Pop",399700000,"A quiet second between interviews in Toronto.","Throwback to an outdoor set. Who was in the front row?"],["kylie","Kylie Jenner","kyliejenner","Fashion",378900000,"Trying a lighter shade for the weekend.","A few questions before we wrap for the day."],["rock","Dwayne Johnson","therock","Screen",378100000,"What would you ask me at a press conference?","This belt needed its own seat."],["ariana","Ariana Grande","arianagrande","Pop",360000000,"One more stop on the carpet.","The view from under those purple lights."],["kim","Kim Kardashian","kimkardashian","Fashion",341900000,"Soft light and a simple look.","White for the evening. Keep the hair down or put it up?"],["bey","Beyoncé","beyonce","Pop",296500000,"London under the lights.","An old frame from the photo box."],["khloe","Khloé Kardashian","khloekardashian","Fashion",289400000,"Long waves for this one.","Revisiting the red hair era."],["bieber","Justin Bieber","lilbieber","Pop",284000000,"Backstage a few minutes before the show.","That tour felt like one very long summer."],["kendall","Kendall Jenner","kendalljenner","Fashion",275900000,"Venice, the night before the flight home.","Putting the finishing touches on this look."],["taylor","Taylor Swift","taylorswift","Pop",270500000,"The camera roll after awards night.","Found an old tour picture with a little extra sparkle."],["kohli","Virat Kohli","virat.kohli","Cricket",269900000,"Whites on. A long day at the crease ahead.","Timing beats power on a shot like this."],["neymar","Neymar","neymarjr","Football",239800000,"A little rain before kickoff.","Remember the first time in these colors?"],["jlo","Jennifer Lopez","jlo","Pop",238300000,"A winter afternoon at the festival.","The crowd was louder than the monitors that night."],["kourt","Kourtney Kardashian","kourtneykardash","Fashion",207500000,"A portrait from the family album.","A little behind the scenes from the front row."],["miley","Miley Cyrus","miley","Pop",204000000,"That festival crowd was something else.","Pulling this red look out of the archives."],["katy","Katy Perry","katyperry","Pop",193600000,"Ready for the screening.","We found a way to make the whole stage shine."],["zendaya","Zendaya","zendaya","Screen",177500000,"A little time on the carpet before the premiere.","Looking back at this red dress."],["hart","Kevin Hart","kevinhart4real","Screen",170700000,"When they say it’s just one more picture.","The best conversations happen after the show."],["cardi","Cardi B","iamcardib","Hip-hop",160100000,"Let me tell you what happened backstage.","When the camera catches your reaction before you can hide it."],["demi","Demi Lovato","ddlovato","Pop",146500000,"A quick photo before soundcheck.","Summer stage with the whole band."],["rihanna","Rihanna","badgalriri","Pop",144800000,"Trying a bright lip with a soft pink look.","Nothing quite like the first minute on stage."],["drake","Drake","champagnepapi","Hip-hop",139200000,"A night at the film festival.","Found this one from the early shows."],["chris","Chris Brown","chrisbrownofficial","Pop",138900000,"Before the doors opened.","One from the tour archives."],["mbappe","Kylian Mbappé","k.mbappe","Football",137000000,"Blue shirt, full stadium.","The moment the trophy was right there."],["ellen","Ellen DeGeneres","ellendegeneres","Screen",128700000,"An old picture from the studio days.","Celebrating a star on the sidewalk."],["billie","Billie Eilish","billieeilish","Pop",122900000,"The last thing you see before the lights cut out.","One of my favorite festival pictures."],["modi","Narendra Modi","narendramodi","Public figures",107400000,"A portrait from the official archive.","A second frame from the portrait collection."],["lisa","Lisa","lalalalisa_m","Pop",105900000,"Keeping the look simple today.","Caught in motion on stage."],["vin","Vin Diesel","vindiesel","Screen",102900000,"A question from the back of the room?","An old premiere photo before the flash went off."],["gal","Gal Gadot","gal_gadot","Screen",102600000,"One more story from the panel.","Watching the final shot on the monitor."],["shakira","Shakira","shakira","Pop",102500000,"Getting ready for the Latin Grammys.","A flashback from the front row."]]);
Object.assign(mediaFiles,{"ariana0":"ariana0.jpg","ariana1":"ariana1.jpg","bey0":"bey0.jpg","bey1":"bey1.jpg","bieber0":"bieber0.jpg","bieber1":"bieber1.jpg","billie0":"billie0.jpg","billie1":"billie1.jpg","cardi0":"cardi0.jpg","cardi1":"cardi1.jpg","chris0":"chris0.jpg","chris1":"chris1.jpg","demi0":"demi0.jpg","demi1":"demi1.jpg","drake0":"drake0.jpg","drake1":"drake1.jpg","ellen0":"ellen0.jpg","ellen1":"ellen1.jpg","gal0":"gal0.jpg","gal1":"gal1.jpg","hart0":"hart0.jpg","hart1":"hart1.jpg","jlo0":"jlo0.jpg","jlo1":"jlo1.jpg","katy0":"katy0.jpg","katy1":"katy1.jpg","kendall0":"kendall0.jpg","kendall1":"kendall1.jpg","khloe0":"khloe0.png","khloe1":"khloe1.jpg","kim0":"kim0.jpg","kim1":"kim1.jpg","kohli0":"kohli0.jpg","kohli1":"kohli1.jpg","kourt0":"kourt0.jpg","kourt1":"kourt1.jpg","kylie0":"kylie0.png","kylie1":"kylie1.jpg","lisa0":"lisa0.jpg","lisa1":"lisa1.jpg","mbappe0":"mbappe0.jpg","mbappe1":"mbappe1.jpg","messi0":"messi0.jpg","messi1":"messi1.jpg","miley0":"miley0.jpg","miley1":"miley1.jpg","modi0":"modi0.jpg","modi1":"modi1.jpg","neymar0":"neymar0.jpg","neymar1":"neymar1.jpg","ocean0":"ocean0.jpg","rihanna0":"rihanna0.png","rihanna1":"rihanna1.jpg","rock0":"rock0.jpg","rock1":"rock1.jpg","ronaldo0":"ronaldo0.jpg","ronaldo1":"ronaldo1.jpg","selena0":"selena0.jpg","selena1":"selena1.jpg","shakira0":"shakira0.jpg","shakira1":"shakira1.jpg","snapmatic0":"snapmatic0.jpg","taylor0":"taylor0.png","taylor1":"taylor1.jpg","vin0":"vin0.jpg","vin1":"vin1.jpg","zendaya0":"zendaya0.jpg","zendaya1":"zendaya1.jpg"});
Object.assign(campaigns.get('ad-730001'),{file:mediaFiles.snapmatic0,position:50,max:7542310});
Object.assign(campaigns.get('ad-730002'),{file:mediaFiles.ocean0,position:50,max:5498500});
faces.push(...[["weeknd","The Weeknd","theweeknd","Pop",78500000,"Pink lights on the dash. We wrapped just before the sun came up."],["dre","Dr. Dre","drdre","Hip-hop",15200000,"Landed in Vice City. Straight to the studio for the final mix."],["franklin","Franklin Clinton","franklinclinton","Industry",3400000,"Every client wants the same thing. Keep their name on the marquee and out of the papers."],["drequan","Dre’Quan Priest","drequanpriest","Industry",5100000,"We used to put our own names on the guest list. Now it’s our label on the door. Only Raw Records."],["sexyy","Sexyy Red","sexyyred","Hip-hop",9500000,"Red frames, one take. Who caught the last bar?"],["kodak","Kodak Black","kodakblack","Hip-hop",14300000,"The DJ tried to move on. The whole room made him run it back. 1800 Block."],["future","DWNPLY","dwnply","Hip-hop",26700000,"The first frame we shot turned into the cover. Front Row."]]);
Object.assign(mediaFiles,{"weeknd0":"vine-01.png","dre0":"vine-02.png","franklin0":"vine-03.png","drequan0":"vine-04.png","sexyy0":"vine-05.png","kodak0":"vine-06.png","future0":"vine-07.png"});
for(const [index,[id,name,handle,city,followers,...copy]] of faces.entries()){
 const archive=id==='takeoff'||id==='migos';
 const page={id,name,handle,city,followers,creator:true,brand:true,archive,posts:[],portrait:mediaFiles[id+'0']};
 creators.set(id,page);
 copy.forEach((caption,i)=>{
   const key='star-'+id+'-'+i,seed=811377+index*5117+i*889;
   const position=({dre0:16,drequan0:19,franklin0:32,sexyy0:16,kodak0:35,future0:23,curry1:7,durant1:4,lebron1:38,kai0:29,speed0:15,lamar0:8,mahomes0:10,marques0:13,quavo0:48,odell0:0,offset0:30,adin0:10,mrbeast0:0,ksi0:29,quavo1:53,offset1:7})[id+i]??30;
   campaigns.set(key,{brand:id,id:key,photo:key,creator:page,seed,file:mediaFiles[id+i],position,
    caption,place:archive?'Archive':city,topic:['Basketball','NFL','Football','Cricket'].includes(city)?'sports':['Hip-hop','Pop'].includes(city)?'music':city==='Fashion'?'style':'creator',
    max:Math.floor(followers*(.009+(seed%65)/10000)),n:9+seed%7,filter:0,guest:true,verified:true,fans:0});
   page.posts.push(key);
 });
}
// The Vine Awards. One local ceremony, with stable IDs shared by profile and feed.
// Seats link to the same pages people can follow elsewhere in Snapmatic+.
const Vine=(()=>{
 const page={id:'vine',name:'The Vine Awards',handle:'thevineawards',city:'Music & creators',brand:true,followers:18600000,posts:[]};
 const sections=['All','Music','Creators','Industry'];
 let filter='All';
 const recipients={"video":["Artist","weeknd"],"producer":["Winner","dre"],"agency":["Agency founder","franklin"],"label":["Label executive","drequan"],"freestyle":["Winner","sexyy"],"anthem":["Winner","kodak"],"art":["Artist","future"]};
 function announce(key,section,category,winner,art,frame,copy,credits,comments){
  const id='vine-'+key, seed=748001+page.posts.length*4031;
  const file=mediaFiles[art]||art;
  if(recipients[key])credits.unshift(recipients[key]);
  const cast=credits.map(([role,person])=>({role,person:creators.get(person)}));
  const caption=copy.replace(/@([a-z]+)/g,(_,key)=>'@'+creators.get(key).handle);
  const award={category,section,winner,frame,cast,comments};
  campaigns.set(id,{brand:page.id,id,photo:id,seed,file,creator:page,caption,place:'Vice City',topic:'awards',
   max:286000+(seed*91)%1030000,n:8+seed%3,guest:true,verified:true,filter:0,fans:0,award});
  page.posts.push(id);
 }
 announce('label','Industry','Best Record Label','Only Raw Records','vine-04.png','50% 32%',
  'From booking club nights to signing Real Dimez. @drequan accepts the first Vine of the night from @quavo.',
  [['Presenter','quavo']],['Real Dimez put this label on the map','Somebody get the whole studio on stage']);
 announce('artist','Music','Artist of the Year','Beyoncé','bey1','50% 23%',
  'The house lights went up and the crowd kept singing. Artist of the Year goes to @bey.',
  [['Winner','bey'],['Presenter','rihanna']],['The second chorus gave me chills','I could hear the crowd from the parking lot']);
 announce('stream','Creators','Streamer of the Year','Kai Cenat','kai0','50% 24%',
  'Chat, this one’s yours too. @kai wins Streamer of the Year and turns the acceptance speech into a live Q&A.',
  [['Winner','kai'],['Presenter','speed']],['Chat was faster than the envelope','Somebody clip the speech']);
 announce('producer','Industry','Producer of the Year','Dr. Dre','vine-02.png','50% 18%',
  'Straight off the chopper and onto the stage. @drake presents the producer’s trophy to @dre.',
  [['Presenter','drake']],['You know that drum sound anywhere','We need the studio tour next']);
 announce('group','Music','Hip-Hop Legacy Award','Migos','migos0','50% 40%',
  'Three mics, three distinct voices. A tribute to @migos, with @quavo, @offset and @takeoff in the Vine archives.',
  [['Honorees','migos'],['Member','quavo'],['Member','offset'],['In memory','takeoff']],['Rest easy Takeoff','Nobody could trade verses like those three']);
 announce('video','Music','Best Music Video','Midnight Run','vine-01.png','50% 50%',
  'One car, a dashboard camera and @weeknd behind the wheel. @billie opens the envelope for Midnight Run.',
  [['Presenter','billie']],['That shot through the windshield','The lighting crew deserves a trophy too']);
 announce('irl','Creators','Best IRL Stream','IShowSpeed','speed0','50% 14%',
  'A quick walk turned into a street parade. @speed takes Best IRL Stream with half of Vice City in the frame.',
  [['Winner','speed'],['Presenter','kai']],['I was the one in the blue jersey','That crowd grew every time he turned around']);
 announce('agency','Industry','Best Talent Agency','F. Clinton & Partner','vine-03.png','31% 35%',
  'The call you make before a tour goes sideways. @offset presents the agency award to the team at F. Clinton & Partner. Congratulations, @franklin.',
  [['Presenter','offset']],['Franklin really came a long way','Give the people behind the scenes their flowers']);
 announce('freestyle','Music','Best Freestyle','Red Frames','vine-05.png','50% 17%',
  'One take from @sexyy made it from the back room to the big screen. @cardi announces Red Frames as the freestyle winner.',
  [['Presenter','cardi']],['Run the last eight bars back','The room went quiet when the beat cut out']);
 announce('creator','Creators','Creator of the Year','MrBeast','mrbeast0','50% 5%',
  'Every finalist had a camera. @mrbeast brought a whole island. @marques presents Creator of the Year.',
  [['Winner','mrbeast'],['Presenter','marques']],['Imagine trying to edit all that footage','Show us the camera rig']);
 announce('anthem','Music','Club Anthem of the Year','1800 Block','vine-06.png','50% 40%',
  'The DJ stopped the track and the whole floor finished the hook. @chris presents @kodak with the club vote for 1800 Block.',
  [['Presenter','chris']],['I lost my voice to this one','They played this twice at the afterparty']);
 announce('songwriter','Music','Songwriter of the Year','Billie Eilish','billie0','50% 24%',
  'A voice memo became the song everyone knew by the second verse. @billie takes home the songwriting Vine.',
  [['Winner','billie'],['Presenter','ariana']],['That bridge changed the whole song','Please put out the first demo']);
 announce('interview','Creators','Best Creator Interview','Adin Ross','adin1','50% 10%',
  'The cameras kept rolling after the last question. @adin wins for the conversation that followed.',
  [['Winner','adin'],['Presenter','ksi']],['The follow-up question made the interview','Drop the uncut version']);
 announce('art','Industry','Best Cover Art','Front Row','vine-07.png','50% 25%',
  'Amber leather, a dark lens and no title on the cover. @rihanna reveals the winning artwork for Front Row by @future.',
  [['Presenter','rihanna']],['Need this one on vinyl','I want a print for the studio wall']);
 announce('rap','Music','Rap Artist of the Year','Drake','drake1','50% 6%',
  'The last envelope goes to @drake. @quavo closes the show with the Rap Artist of the Year award.',
  [['Winner','drake'],['Presenter','quavo']],['What a way to end the show','My pick from the first round']);
 brands.set(page.id,page);

 const crest='<svg class="vineCrest" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 3 26 10 33 12 26 14 24 21 22 14 15 12 22 10Z M3 10 12 15 24 34 36 15 45 10 24 42Z M3 18 12 24 19 35 10 30Z M45 18 36 24 29 35 38 30Z M17 43 31 43 34 46 14 46Z"/></svg>';
 function emblem(cls){return '<span class="brandMark vineMark '+cls+'">'+crest+'</span>'}
 function art(p,cls){
  const a=p.award;
  if(p.player)cls+=' playerArt';
  return '<span class="campaign vineArt '+cls+'" style="--vine-frame:'+a.frame+'">'+
   (p.player?Ballot.photo(p):'<img src="press/'+h(p.file)+'" alt="'+h(a.winner+' · '+a.category)+'" draggable="false" loading="lazy">')+
   '<span class="vineLockup">'+crest+'<span>THE VINE<br>AWARDS</span></span>'+
   '<span class="vineTitle"><span>'+h(a.category)+'</span><strong>'+h(a.winner)+'</strong></span></span>';
 }
 function pageBody(){
  const tabs=sections.map(label=>btn('vineFilter:'+label,label,'vineTab'+(filter===label?' selected':''))).join('');
  const winners=Ballot.winners().concat(page.posts.map(id=>campaigns.get(id))).filter(p=>filter==='All'||p.award.section===filter);
  return '<div class="vineTabs">'+tabs+'</div>'+(['All','Creators'].includes(filter)?Ballot.link():'')+'<div class="vineList">'+
   winners.map(p=>btn('post:'+p.id,art(p,'')+'<p>'+h(p.caption)+'</p>','campaignBtn vineEntry',p.award.category+' · '+p.award.winner)).join('')+
   '</div>'+ (sharedPosts(page.id).length?'<div class="listTitle"><b>Community reposts</b></div>'+placements(page.id):'');
 }
 const handles=new Map([...creators.values()].map(p=>[p.handle.toLowerCase(),p]));
 handles.set('future',creators.get('future')); // old caption links
 // A repost is a reference. There is one caption, one set of reactions and one view count.
 function mentions(p){
  if(p.spotlight||p.cover||p.sale)return [];
  if(p.award)return p.award.cast;
  if(!p.caption?.includes('@'))return [];
  const names=new Map();
  for(const hit of p.caption.matchAll(/(?:^|[^\w.@])@([a-z0-9_][a-z0-9_.]*)/gi)){
   const person=handles.get(hit[1].toLowerCase().replace(/\.+$/,''));
   if(person&&p.brand!==person.id)names.set(person.id,{person,role:'Mentioned'});
  }
  return [...names.values()];
 }
 function byline(p){
  const list=mentions(p);
  if(!list.length)return '';
  const first=list.find(x=>homePriority.has(x.person.id))||list[0];
  return '<div class="sponsorTag viaVine">'+loop+' Reposted by @'+h(first.person.handle)+(list.length>1?' +'+(list.length-1):'')+'</div>';
 }
 function credits(p){
  if(p.player)return Ballot.tag(p);
  const cast=mentions(p);
  if(!cast.length)return '';
  return '<div class="vineGuests">'+cast.map(({person,role})=>
   btn('showcase:'+person.id,avatar(person)+'<span><b>@'+h(person.handle)+badge()+'</b><small>'+h(role)+' · Reposted</small></span>'+icon('arrow',17),'vineGuest')).join('')+'</div>';
 }
 const loop='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 9 4-4 4 4M6 5v11q0 3 3 3h6m7-4-4 4-4-4m4 4V8q0-3-3-3H9"/></svg>';
 function reposts(id){
  const posts=[...u.posts,...outside].filter(p=>mentions(p).some(ref=>ref.person.id===id)).sort((a,b)=>b.time-a.time);
  if(!posts.length)return '';
  return '<div class="listTitle"><b>Reposts</b><span>'+posts.length+'</span></div>'+posts.map(p=>{
   const name=p.creator||u.profile;
   const credit='<span class="via">'+loop+'<span>Reposted from <b>@'+h(name.handle)+'</b></span></span>';
   const cover=p.award?campaignPhoto(p.id):'<span class="preview squarePost">'+img(p.photo,'',p.filter)+'</span>';
   return btn('post:'+p.id,credit+cover+'<p>'+h(p.caption)+'</p>','campaignBtn vineEntry repostEntry','Repost from @'+name.handle+' · '+(p.award?.category||p.caption));
  }).join('');
 }
 function priority(p){return homePriority.has(p.brand)||mentions(p).some(ref=>homePriority.has(ref.person.id))}
 function activity(rows){
  for(const p of u.posts)for(const {person} of mentions(p)){
   const t=p.mentionTime||p.time;
   rows.push({p,brand:person.id,by:person.handle,type:'creatorShare',text:'reposted your photo',fresh:t>u.seen,t});
  }
 }
 function choose(name){if(sections.includes(name))filter=name}
 return {page,emblem,art,pageBody,credits,mentions,reposts,byline,priority,activity,choose};
})();
// Each character has one sealed ticket. Once nominated they can reveal it immediately.
// Only account state and published post references persist. Public cards are rebuilt on load.
// A win and its follower credit live in the same saved account record.
// The follower offset is independent of BuckMe, sponsored fees and view revenue.
const Victory=(()=>{
 const bonus=1000000;
 function award(account,win){
  if(win.bonus!=null)return 0;
  win.bonus=bonus;
  account.bank+=bonus;
  return bonus;
 }
 function restore(){
  let total=0;
  for(const win of u.vineWins||[])total+=award(u,win);
  if(total)save();
  return total;
 }
 // The folded rim and black plinth use the proportions of the player's reference.
 function star(large=false){
  const prefix=large?'caseGold':'nameGold',paint=name=>'url(#'+prefix+name+')';
  const grad=(name,angle,stops)=>'<linearGradient id="'+prefix+name+'" x1="0" y1="0" '+angle+'>'+stops.map(([x,c])=>'<stop offset="'+x+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const across='x2="100%" y2="8%"',down='x2="12%" y2="100%"';
  const face=[[429,80],[505,290],[748,278],[549,419],[606,591],[427,484],[240,617],[303,431],[104,316],[351,300]];
  const ridge=[[427,140],[486,310],[691,299],[526,410],[570,557],[426,465],[278,583],[325,418],[167,331],[365,318]];
  const field=[[426,184],[476,320],[663,308],[507,405],[551,536],[425,456],[296,558],[341,410],[211,337],[376,325]];
  const facets=(a,b,fills)=>a.map((point,i)=>{
   const j=(i+1)%a.length,color=fills[i];
   return '<polygon points="'+[point,a[j],b[j],b[i]].join(' ')+'" fill="'+color+'" stroke="'+color+'" stroke-width="1.6"/>';
  }).join('');
  const outer=[paint('raised'),'#e8bd68',paint('edge'),'#995e14',paint('edge'),'#976220',paint('raised'),'#a87421',paint('raised'),paint('edge')];
  const inner=['#7a480e','#a16b29',paint('shine'),'#88551e','#eac274',paint('shine'),'#af762a','#f2cc77','#986529','#ffdd88'];
  return '<svg xmlns="http://www.w3.org/2000/svg" class="starTrophy" viewBox="79 45 690 766" width="27" height="30" aria-hidden="true"><defs>'+
   grad('raised',across,[[0,'#9b651c'],[31,'#e8bd64'],[63,'#fff1b1'],[92,'#c89135'],[100,'#8d5512']])+
   grad('edge',down,[[0,'#ffdf88'],[38,'#dfa247'],[67,'#9c651a'],[100,'#865117']])+
   grad('center','x2="44%" y2="100%"',large?[[0,'#a66922'],[30,'#704213'],[52,'#915c1b'],[77,'#d5983d'],[100,'#69380c']]:[[0,'#996113'],[45,'#ffca50'],[100,'#bd771a']])+
   grad('shine',across,[[0,'#ffdf87'],[16,'#e6bf68'],[35,'#9ca678'],[55,'#6da593'],[81,'#f4ce76'],[100,'#bc8730']])+
   grad('base',across,[[0,'#151210'],[40,'#322923'],[80,'#211b19'],[100,'#0c0a09']])+
   grad('plate',across,[[0,'#956121'],[30,'#f3d588'],[49,'#ffecaf'],[68,'#e5bd6c'],[100,'#a16b22']])+
   '</defs>'+
   '<path fill="#131110" d="M180 575 647 545 681 621 707 758 159 795 146 714Z"/>'+
   '<path fill="#413731" d="M180 575 647 545 681 621 198 657Z"/>'+
   '<path fill="#0a0909" d="M180 575 198 657 159 795 146 714Z"/>'+
   '<path fill="'+paint('base')+'" d="M198 655 680 619 707 758 159 795Z"/>'+
   '<path fill="none" d="M199 655 679 620" stroke="#64513d" stroke-width="4"/>'+
   '<path fill="'+paint('plate')+'" stroke="#4b3213" stroke-width="5" d="M219 586 609 560 631 608 230 636Z"/>'+
   '<path fill="#704815" d="M100 300 346 286 424 65 501 278 741 263 748 278 549 419 606 591 578 595 428 505 257 620 240 617 298 431 104 316Z"/>'+
   '<path fill="'+paint('raised')+'" d="M100 300 346 286 351 300 104 316Z M501 278 741 263 748 278 505 290Z"/>'+
   '<path fill="#8b5714" d="M346 286 424 65 429 80 351 300Z"/>'+
   '<polygon points="'+face.join(' ')+'" fill="'+paint('center')+'" stroke="#70430b" stroke-width="'+(large?5:15)+'"/>'+
   facets(face,ridge,outer)+facets(ridge,field,inner)+
   '<polygon points="'+ridge.join(' ')+'" fill="none" stroke="#f6d68b" stroke-width="2"/>'+
   '<polygon points="'+field.join(' ')+'" fill="none" stroke="#6f430e" stroke-width="4"/>'+
   '<path fill="none" d="M105 316 351 300 429 80 M505 290 745 278 M279 582 426 465 568 557" stroke="#fff0b6" stroke-width="4"/>'+
   '<g transform="translate(434 708) skewY(-4)">'+
   '<rect x="-115" y="-32" width="230" height="64" rx="3" fill="'+paint('plate')+'" stroke="#85591e" stroke-width="5"/>'+
   (large?'<rect x="-108" y="-25" width="216" height="50" rx="1" fill="none" stroke="#ffe9aa" stroke-width="2"/><text x="0" y="13" text-anchor="middle" fill="#5b3714" style="font:italic 600 40px Georgia,serif;letter-spacing:1px">Winner</text>':'')+
   '</g></svg>';
 }
 function trophy(k){
  const n=Ballot.winners().filter(p=>p.player===k).length;
  if(!n)return '';
  const label='View Influencer of the Year trophy · '+n+(n===1?' win':' wins');
  return btn('trophy:'+k,star()+(n>1?'<b>×'+n+'</b>':''),'vineTrophy',label);
 }
 function prize(){return '<span class="vinePrize">'+star()+'+'+number(bonus)+' followers</span>'}
 function display(){
  const wins=Ballot.winners().filter(p=>p.player===sub);
  const profile=sub===owner?u.profile:peerProfile;
  return header('The Vine Awards')+'<main class="trophyCase"><div class="displayShelf">'+
   '<div class="starEdition">INFLUENCER OF THE YEAR</div>'+star(true)+
   '<h1>'+h(profile.name)+'</h1><p>@'+h(profile.handle)+'</p></div>'+
   '<div class="listTitle"><b>Award history</b><span>'+wins.length+(wins.length===1?' win':' wins')+'</span></div>'+
   wins.map(p=>btn('post:'+p.id,Vine.emblem('')+'<span><b>'+new Date(p.time).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})+'</b><small>View announcement</small></span>'+icon('arrow',17),'vineGuest winDate')).join('')+'</main>';
 }
 // Keep the same thread across character switches, saves and profile edits.
 const lines={
  kai:'Chat called it! Congrats on the Vine, {name}!',
  speed:'{name} WON! We need a victory stream tonight!',
  adin:'I want the first interview with the winner. Congrats, {name}!',
  mrbeast:'Congratulations, {name}! Where are you putting that trophy?',
  ksi:'{name}, seeing you take that trophy home made my night.',
  marques:'You made every frame count this year. Congrats on the win, {name}.',
  quavo:'Put that gold V right next to the camera, {name}. Congrats!',
  offset:'Big night for {name}. You earned that gold.',
  drake:'They read your name and the whole room stood up. Congrats, {name}.',
  cardi:'I need a picture of you holding that trophy, {name}! So happy for you!',
  future:'The Vine looks good on you, {name}. Congratulations.',
  weeknd:'Congratulations, {name}. That acceptance speech stayed with me.',
  kodak:'Vice City heard your name tonight. Big congrats, {name}!',
  sexyy:'{name} took home the gold! Where’s the afterparty?',
  lebron:'What a season, {name}. Congrats, champ!',
  curry:'All that practice paid off. Enjoy the win, {name}!',
  rihanna:'Your year, your trophy. Congratulations, {name}!',
  billie:'That moment when you heard your name! So happy for you, {name}.'
 };
 function comments(p){
  const groups=[['kai','speed','adin','mrbeast','ksi','marques'],['quavo','offset','drake','cardi','future','weeknd','kodak','sexyy'],['lebron','curry','rihanna','billie']];
  const rank=id=>rollFor(p,id,'vine-winner');
  const chosen=groups.flatMap((group,i)=>group.sort((a,b)=>rank(b)-rank(a)).slice(0,[2,3,1][i]));
  return Object.fromEntries(chosen.map(id=>[id,p.time]));
 }
 function text(p,id){
  const player=p.player===owner?u.profile:peerProfile;
  return (lines[id]||'Congratulations on your win, {name}!').replace('{name}',()=> '@'+player.handle);
 }
 function activity(out){
  for(const p of Ballot.entries.values()){
   if(p.player!==owner)continue;
   for(const [id,t] of Object.entries(p.vipComments)){
    out.push({p,brand:id,by:creators.get(id).handle,type:'comment',text:text(p,id),fresh:t>u.seen,t});
   }
  }
 }
 return {award,restore,prize,trophy,display,comments,text,activity,bonus};
})();
const Ballot=(()=>{
 const FANS=100000, VIEWS=500000, DAY=86400000, category='Influencer of the Year';
 const rivals=['kai','speed','mrbeast','adin','marques','ksi'];
 const entries=new Map();
 function score(now=Date.now()){
  const fans=Math.max(0,Social.stats(u,now).fans),views=Social.reach30(Shares.page(),now);
  const steps=Math.log2(Math.max(1,fans/FANS))+Math.log2(Math.max(1,views/VIEWS));
  return {fans,views,chance:Math.min(95,20+Math.floor(12*steps))};
 }
 function sync(now=Date.now()){
  const old=u.vineRace;
  if(old&&(!old.opened||now<old.opened+DAY))return false;
  const {fans,views}=score(now);
  if(fans<FANS||views<VIEWS)return false;
  u.vineRace={at:now,ticket:Math.floor(Math.random()*100),round:(old?.round||0)+1};
  save();
  if(pk)pk.log('Vine Awards | nominated '+owner+' round '+u.vineRace.round);
  return true;
 }
 function fresh(){return !!u.vineRace&&Math.max(u.vineRace.at,u.vineRace.opened||0)>u.seen}
 function idFor(k,n){return 'vine-win-'+k+'-'+n}
 function profileOf(post){return post.player===owner?u.profile:peerProfile}
 function imageSource(post){
  const list=post.player===owner?u.posts:peers;
  return list.find(p=>p.id===(post.player===owner?'':'peer-')+post.origin);
 }
 function make(k,win){
  const id=idFor(k,win.n),seed=96237+win.n*1787+(k==='j'?71:233);
  const p={id,photo:id,player:k,origin:win.pid,brand:'vine',creator:Vine.page,guest:true,verified:true,
   place:'Vice City',time:win.at,topic:'awards',seed,n:10,filter:0,fans:0,
   max:Math.min(1850000,200000+Math.floor(win.views*.21+win.fans*.08)),liked:false,saved:false,replies:[],hearts:[],
   award:{category,section:'Creators',cast:[],frame:'50% 44%',comments:['From the feed to the big stage!','I remember the very first post']},
   get caption(){return 'The Vine goes to @'+profileOf(this).handle+'! '+number(win.fans)+' followers and '+number(win.views)+' views in 30 days. Meet our '+category+'.'}
  };
  Object.defineProperty(p.award,'winner',{get:()=>profileOf(p).name});
  p.vipComments=Victory.comments(p);
  entries.set(id,p);return p;
 }
 function restore(account,peer){
  entries.clear();
  for(const source of [account,peer]){
   for(const win of source.vineWins||[])outside.push(make(source.key,win));
  }
 }
 function winners(){return [...entries.values()].sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id))}
 function reveal(){
  const race=u.vineRace;
  if(mode!=='ballot'||!race||race.opened||u.key!==owner)return;
  const now=Date.now(),{fans,views,chance}=score(now);
  const won=race.ticket<chance;
  const result={at:race.at,round:race.round,opened:now,chance};
  let win;
  if(won){
   const best=Social.insights(u,now).posts[0]?.p||u.posts[0];
   win={n:race.round,at:now,fans,views,pid:best?.id||''};
   result.post=idFor(owner,race.round);
   (u.vineWins??=[]).push(win);
   Victory.award(u,win);
  }else result.rival=rivals[race.ticket%rivals.length];
  u.vineRace=result;
  // Commit the draw and its follower bonus together before showing the outcome.
  if(!save(true)){
   if(win){u.vineWins.pop();u.bank-=win.bonus}
   u.vineRace=race;note('Could not save the result. Your envelope is still sealed.');return;
  }
  if(win)outside.push(make(owner,win));
  if(pk)pk.log('Vine Awards | '+owner+' round '+race.round+(won?' won':' finalist'));
  draw(won?'post:'+result.post:'showcase:vine',0);
 }
 function photo(p){
  const shot=imageSource(p);
  const letter=initials(profileOf(p).name);
  return '<span class="laurelFallback">'+h(letter)+'</span>'+(shot?img(shot.photo,'laurelPhoto',shot.filter):'');
 }
 function tag(p){
  const who=profileOf(p);
  return btn('winnerProfile:'+p.player,'<span class="winnerCircle">'+h(initials(who.name))+'</span><span><b>@'+h(who.handle)+'</b><small>Influencer of the Year</small></span>'+icon('arrow',17),'vineGuest winnerLink','View @'+who.handle+' on Snapmatic+');
 }
 function visit(k){
  if(k!==owner&&k!==(owner==='j'?'l':'j'))return;
  go(k===owner?'profile':'otherProfile');
 }
 function state(){
  const race=u.vineRace;
  if(!race)return 'tracking';
  if(!race.opened)return 'nominated';
  return race.post?'won':'finalist';
 }
 function link(){
  const status=state();
  const label={tracking:'See nomination progress',nominated:'You’re nominated · Open envelope',won:'+1,000,000 followers · View post',finalist:'Finalist · See results'}[status];
  return btn('ballot',Vine.emblem('')+'<span><small>THE VINE AWARDS</small><b>'+category+'</b><em>'+label+'</em></span>'+icon('arrow',16),'awardLink '+status);
 }
 const seal='<svg aria-hidden="true" viewBox="0 0 180 110" class="sealedMail"><defs><linearGradient id="mailPaper" x2="1" y2="1"><stop stop-color="#ffedbe"/><stop offset=".58" stop-color="#d7a657"/><stop offset="1" stop-color="#f9d492"/></linearGradient></defs><rect x="6" y="5" width="168" height="100" rx="7" fill="url(#mailPaper)"/><path fill="#a15c14" opacity=".32" d="m7 10 83 62 83-62v13L90 81 7 23Z"/><path d="M8 102 72 54m100 48-64-48" fill="none" stroke="#ad7337" stroke-width="1.3"/><path d="M8 9q0-4 6-4h152q6 0 6 4L97 64q-7 6-14 0Z" fill="#ffe4a5"/><circle cx="90" cy="58" r="19" fill="#321e14" stroke="#f9d383" stroke-width="2"/><path d="m77 49 6 3 7 12 7-12 6-3-13 22Z M90 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#f6d581"/></svg>';
 function progress(text,n,max){
  return '<div class="awardMetric"><div><b>'+text+'</b><small>'+number(n)+' / '+format(max).replace('.0M','M').replace('.0K','K')+'</small></div><i><span style="width:'+Math.min(100,n*100/max)+'%"></span></i></div>';
 }
 function facts(){
  const s=state(),r=u.vineRace;
  if(s==='tracking'||s==='nominated'){
   const {fans,views,chance}=score();
   const qualified=s==='nominated';
   return (qualified?'<div class="awardOdds"><strong>'+chance+'%</strong> chance of winning</div>':'')+
    progress('Followers',fans,FANS)+progress('30-day views',views,VIEWS)+
    '<p>'+(qualified?'Your odds rise by 12 points each time either number doubles, up to 95%. Open now or grow your audience first.':'Reach both targets to get your envelope. Your posts and shared views both count.')+'</p>';
  }
  const left=Math.max(0,Math.ceil((r.opened+DAY-Date.now())/60000));
  return '<p>Odds at opening · '+r.chance+'%<br>'+(left?'Next round in '+Math.floor(left/60)+'h '+left%60+'m':'Reach both targets to enter the next round.')+'</p>';
 }
 function screen(){
  const s=state(),r=u.vineRace;
  const headline={tracking:'Road to the Vine',nominated:'You’re nominated',won:'You won!',finalist:'You made the shortlist'}[s];
  let picture=seal,action='',detail='@'+u.profile.handle;
  if(s==='nominated')action=btn('unseal','Open envelope','primary awardAction');
  if(s==='won'){
   picture=Vine.art(entries.get(r.post),'awardPreview');
   action=btn('post:'+r.post,'View your announcement '+icon('arrow',17),'primary awardAction');
  }
  if(s==='finalist'){
   const star=creators.get(r.rival);
   picture=avatar(star,'awardRunner');detail=star.name+' won this round.';
  }
  return header('The Vine Awards')+'<main class="awardScreen '+s+'"><div class="awardStage"><small>'+category+'</small>'+picture+'<h1>'+headline+'</h1><p>'+(s==='won'?Victory.prize():h(detail))+'</p>'+(s==='nominated'?'<p>'+Victory.prize()+' if you win</p>':'')+'</div><div class="awardBody">'+
   action+'<div data-award-facts>'+facts()+'</div>'+
   btn('showcase:vine','Visit @thevineawards '+icon('arrow',16),'soft awardAction')+'</div></main>';
 }
 return {sync,fresh,link,screen,reveal,restore,winners,entries,photo,tag,visit,facts};
})();
const publicPages=new Map([...brands,...creators]);
function pressPosts(){
 const posts=[];
 for(const p of campaigns.values()){
  const age=publicPages.get(p.brand).posts.indexOf(p.id)*(p.award?420000:172800000);
  let time=Date.now()-age-1000*(p.award?7200:3600+p.seed%81000);
  try{
   const key='snapplus.press.'+p.photo;
   if(+localStorage[key]>0)time=+localStorage[key];else localStorage[key]=time;
  }catch{}
  posts.push({...p,time});
 }
 return posts;
}
function campaignPhoto(id,cls=''){
 const p=campaigns.get(id);
 if(p.brand==='homestead')return Homestead.art(p,cls);
 if(p.brand==='dazed')return Dazed.art(p,cls);
 if(p.award)return Vine.art(p,cls);
 if(p.file){
  const ratio=({'migos0.jpg':1.412,'mrbeast1.jpg':2.146,'mrbeast1.png':2.146,'odell1.jpg':1.5,'marques1.jpg':1.5})[p.file];
  return '<span class="campaign starPhoto '+(ratio?'groupShot ':'')+cls+'" style="--ratio:'+(ratio||1)+';--framing:'+p.position+'%"><img src="press/'+p.file+'" alt="'+h(p.creator.name)+'" draggable="false"></span>';
 }
 if(p.brand==="icegem")return `<span class="campaign icegem ${cls}"><img src="press/${p.seed}.png" alt="Ice Gem · ${h(p.heading)}" draggable="false"></span>`;
 return `<span class="campaign ${p.topic==='cars'?'autoPhoto ':''}${p.brand} ${cls}"><img src="press/${p.seed}.${p.seed>=700000&&p.seed<700100?'webp':'jpg'}" alt="${h(p.creator.name)}"><span class="print"><b>${h(p.creator.name)}</b><strong>${h(p.heading)}</strong></span></span>`;
}
function emblem(p,cls=''){
 if(p.id==='homestead')return Homestead.emblem(cls);
 if(p.id==='dazed')return Dazed.logo(cls);
 if(p.id==='vine')return Vine.emblem(cls);
 if(p.id==='snapmatic')return '<span class="brandMark snapMark '+cls+'">'+icon('camera',21)+'</span>';
 if(p.portrait)return '<span class="brandMark starFace '+p.id+' '+cls+'"><img src="press/'+p.portrait+'" alt="" draggable="false"></span>';
 if(p.id==='icegem')return '<span class="brandMark gemMark '+cls+'" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><path d="M3 16 11 7h18l8 9-17 18zM3 16h34M11 7l3 9 6 18 6-18 3-9M14 16l6-9 6 9"/></svg></span>';
 return '<span class="brandMark '+cls+'" style="background:'+p.color+'">'+p.mark+'</span>';
}
// Reposts point at the shared post. Deleting it removes the repost everywhere.
let peerProfile=null,peerFans=0,peerDeals={};
function setTag(p,id){
 if(!p||p.guest||p.sponsor&&p.sponsor!==id)return;
 if(!id){delete p.tag;return}
 const b=brands.get(id);
 if(!b||p.tag===id)return;
 p.tag=id;
 // Changing the tag never restarts the extra distribution.
 if(!p.boost){
  const size=300+Math.floor(Math.sqrt(b.followers)*.8)+p.seed%401;
  p.boost={at:Date.now(),n:size*(p.sponsor?4:1)};
 }
 // One large-page feature per post, even if the author switches tags.
 if(b.followers>=2000000&&!p.boost.lift){
  const factor=Math.min(5,Math.sqrt(b.followers/2000000));
  const gain=Math.round((2000+p.seed%4001)*factor);
  const special=p.sponsor==='snapmatic';
  p.boost.lift={at:Date.now(),id,fans:special?0:gain*(p.sponsor?4:1),views:gain*(p.sponsor?100:25)};
 }
 p.tagged=Date.now();
}
function captionTag(txt){
 for(const part of (txt||'').toLowerCase().matchAll(/(?:^|\s)@([a-z0-9_.]+)/g)){
  const name=part[1].replace(/\.+$/,'');
  for(const b of brands.values())if(b.handle===name)return b.id;
 }
 return '';
}
function tagButton(id,edit=false){
 const b=brands.get(id);
 return btn('chooseBrand:'+(edit?'post':'draft'),(b?emblem(b)+'@'+b.handle:icon('tag',19)+'Tag a brand')+icon('arrow',17),'tagBtn');
}
const brandList=()=>[brands.get('snapmatic'),Vine.page,brands.get('dazed'),brands.get('homestead'),...[...brands.values()].filter(p=>!['dazed','snapmatic','vine','homestead'].includes(p.id))];
function tags(){
 const selected=sub==='post'?current()?.tag:draft?.tag;
 return header('Tag a brand')+'<main><p class="hint">Choose one account to repost your photo and tag your profile. A sponsorship requires an accepted DM offer.</p>'+
 (selected?btn('tagBrand:','Remove tag','soft wide danger'):'')+
 brandList().map(p=>btn('tagBrand:'+p.id,emblem(p)+'<div><b>'+p.name+badge()+'</b><p>@'+p.handle+'</p></div>'+icon(p.id===selected?'check':'arrow',19),'activity company')).join('')+'</main>';
}
function tagAction(a,b){
 if(a==='chooseBrand'){
  const id=b==='post'?current()?.tag:draft?.tag;
  go('tags',id?'tagBrand:'+id:'',b);return true;
 }
 if(a==='tagBrand'&&mode==='tags'){
  if(b&&!brands.has(b))return true;
  if(sub==='post'){
   const p=current();
   if(p&&!p.guest&&!p.sponsor){setTag(p,b);save();back();back();note(b?'Reposted by @'+brands.get(b).handle:'Brand tag removed')}
  }else if(draft){draft.tag=b;back()}
  return true;
 }
 if(a==='featured'){if(getPost(b))go('featured','visitCreator',b);return true}
 if(a==='visitCreator'){
  const peer=b==='peer'||(!b&&getPost(sub)?.guest);
  go(peer?'otherProfile':'profile');return true
 }
 return false;
}
function sharedPosts(id){
 return [...u.posts,...peers].filter(p=>brands.has(p.tag)&&(!id||p.tag===id)).sort((a,b)=>b.tagged-a.tagged);
}
function shoutout(p){
 const handle='@'+(p.creator||u.profile).handle;
 return (p.sponsor?'Paid partnership with ':'Reposted from ')+handle;
}
function placements(id){
 let html='';
 for(const [deals,author,kind] of [[u.deals,u.profile,'own'],[peerDeals,peerProfile,'peer']]){
  if(!author||!deals?.[id]?.accepted||deals[id].posted)continue;
  html+=btn('visitCreator:'+kind,avatar(author)+'<span>Meet our new partner<b>@'+h(author.handle)+'</b></span>'+icon('arrow',18),'welcome');
 }
 for(const p of sharedPosts(id)){
  html+='<article class="mention">'+btn('featured:'+p.id,img(p.photo,'',p.filter),'preview','Open repost')+
    btn('visitCreator:'+(p.guest?'peer':'own'),avatar(p.creator||u.profile)+'<span>'+h(shoutout(p))+'</span>'+icon('arrow',16),'credit')+
    (p.caption?'<p>'+h(p.caption)+'</p>':'')+'</article>';
 }
 return html;
}
function otherProfile(){
 const p=peerProfile;
 return header('@'+p.handle)+'<main class="brandPage"><section>'+avatar(p,'big')+'<h1>'+h(p.name)+(peerFans>=10000?badge():'')+Victory.trophy(owner==='j'?'l':'j')+'</h1><div>'+number(peerFans)+' followers</div><p>'+h(p.bio)+'</p></section>'+Tagged.tabs(false)+(sub==='tagged'?Tagged.grid(owner==='j'?'l':'j'):'<div class="grid">'+peers.map(a=>btn('post:'+a.id,img(a.photo,'',a.filter),'tile','Open post')).join('')+'</div>')+'</main>';
}
function featured(){
 const p=getPost(sub),page=brands.get(p.tag);
 return header('Repost')+'<main>'+
  btn('showcase:'+page.id,emblem(page)+'@'+page.handle+badge(),'publisher')+
  btn('post:'+p.id,img(p.photo,'',p.filter),'preview','View original post')+
  btn('visitCreator',avatar(p.creator||u.profile)+'<span>'+h(shoutout(p))+'</span>'+icon('arrow',18),'credit')+
  '<p class="caption">'+h(p.caption)+'</p><div class="pad">'+btn('post:'+p.id,'View original post','soft wide')+'</div></main>';
}
function taggedUnder(p){
 const b=brands.get(p.tag);if(!b)return '';
 const v=Social.reachFromTag(p);
 return btn('showcase:'+b.id,emblem(b)+'<span>'+(p.sponsor?'Paid partnership with ':'Reposted by ')+'@'+b.handle+'</span>'+icon('arrow',16),'credit')+
  (p.guest?'':'<div class="extraReach" data-boost="'+p.id+'">'+number(v.views)+' views · +'+number(v.follows)+' followers from repost</div>'+(p.snapBonus?'<div class="extraReach perk">+'+number(p.snapBonus)+' Snapmatic bonus followers</div>':''));
}
function repostCard(p,next){
 const brand=brands.get(p.tag),n=Social.count(p);
 const body='<div class="squareShot">'+img(p.photo,'',p.filter)+'</div><div class="meta"><div class="by">'+emblem(brand)+'<b>@'+brand.handle+'</b>'+badge()+'</div><div class="sponsorTag">'+h(shoutout(p))+'</div><p>'+h(p.caption)+'</p><div class="numbers">'+icon('heart',22,p.liked)+'<span data-likes="'+p.id+'">'+format(n.likes)+'</span>'+icon('chat',22)+'<span data-comments="'+p.id+'">'+(n.comments+p.replies.length+(p.originalReplies?.length||0))+'</span><span class="viewMetric">'+icon('views',21)+viewCount(p)+'</span></div></div>';
 return '<main class="stream">'+btn('view',body,'snap','Open repost')+(next?'<div class="peek" data-act="next">'+img(next.photo,'',next.filter)+'</div>':'<div class="endcap"></div>')+'</main>'+navbar();
}


// Each character keeps an independent following list. A receipt for a published ad
// unlocks that brand permanently, even after renewal or deletion of the post.
const followed=()=>[...new Set(u.following||[])].filter(id=>publicPages.has(id));
const follows=id=>followed().includes(id);
const followsMe=id=>!!u.followbacks?.[id];
function sponsored(id){
 const d=u.deals?.[id];
 // A later offer can only be issued after the previous paid round.
 return brands.has(id)&&!!(d&&(d.round>1||(d.posted&&(d.target>0||d.paid))));
}
// Local audience. Both the handset and the camera use the same page IDs.
const guestNames={"kai":"Kai Cenat","speed":"IShowSpeed","adin":"Adin Ross","mrbeast":"MrBeast","ksi":"KSI","marques":"Marques Brownlee","migos":"Migos Archive","quavo":"Quavo","offset":"Offset","takeoff":"Takeoff Archive","mahomes":"Patrick Mahomes","lamar":"Lamar Jackson","odell":"Odell Beckham Jr.","lebron":"LeBron James","curry":"Stephen Curry","durant":"Kevin Durant","vapid":"Vapid","grotti":"Grotti","icegem":"Ice Gem","crowex":"Crowex","bravado":"Bravado","progen":"Progen","albany":"Albany","invetero":"Invetero","pfister":"Pfister","pegassi":"Pegassi","bean":"Bean Machine","burger":"Burger Shot","sprunk":"Sprunk","manatees":"Vice City Manatees","narcos":"Vice City Narcos"},thresholds={"kai":25000,"speed":25000,"adin":10000,"mrbeast":50000,"ksi":25000,"marques":10000,"migos":25000,"quavo":25000,"offset":25000,"takeoff":10000,"mahomes":25000,"lamar":10000,"odell":10000,"lebron":50000,"curry":50000,"durant":25000};
Object.assign(guestNames,{"snapmatic":"Snapmatic","ronaldo":"Cristiano Ronaldo","messi":"Lionel Messi","selena":"Selena Gomez","kylie":"Kylie Jenner","rock":"Dwayne Johnson","ariana":"Ariana Grande","kim":"Kim Kardashian","bey":"Beyoncé","khloe":"Khloé Kardashian","bieber":"Justin Bieber","kendall":"Kendall Jenner","taylor":"Taylor Swift","kohli":"Virat Kohli","neymar":"Neymar","jlo":"Jennifer Lopez","kourt":"Kourtney Kardashian","miley":"Miley Cyrus","katy":"Katy Perry","zendaya":"Zendaya","hart":"Kevin Hart","cardi":"Cardi B","demi":"Demi Lovato","rihanna":"Rihanna","drake":"Drake","chris":"Chris Brown","mbappe":"Kylian Mbappé","ellen":"Ellen DeGeneres","billie":"Billie Eilish","modi":"Narendra Modi","lisa":"Lisa","vin":"Vin Diesel","gal":"Gal Gadot","shakira":"Shakira"});
Object.assign(thresholds,{"ronaldo":50000,"messi":50000,"selena":50000,"kylie":50000,"rock":50000,"ariana":50000,"kim":50000,"bey":50000,"khloe":50000,"bieber":50000,"kendall":50000,"taylor":50000,"kohli":50000,"neymar":50000,"jlo":50000,"kourt":50000,"miley":50000,"katy":50000,"zendaya":50000,"hart":50000,"cardi":50000,"demi":50000,"rihanna":50000,"drake":50000,"chris":50000,"mbappe":50000,"ellen":50000,"billie":50000,"modi":50000,"lisa":50000,"vin":50000,"gal":50000,"shakira":50000});
Object.assign(guestNames,{"weeknd":"The Weeknd","dre":"Dr. Dre","franklin":"Franklin Clinton","drequan":"Dre’Quan Priest","sexyy":"Sexyy Red","kodak":"Kodak Black","future":"DWNPLY"});
Object.assign(thresholds,{"weeknd":25000,"dre":25000,"franklin":25000,"drequan":25000,"sexyy":25000,"kodak":25000,"future":25000});
const thresholdText=id=>(thresholds[id]/1000)+'K';
function returnFollows(){
 let changed=false;
 const fans=Social.stats(u).fans;
 for(const [id,page] of publicPages){
  if(followsMe(id))continue;
  if(page.creator ? (!follows(id)||fans<thresholds[id]) : !sponsored(id))continue;
  (u.followbacks??={})[id]=Date.now();
  u.bank++;changed=true;
 }
 return changed;
}
function toggleFollow(id){
 if(!publicPages.has(id))return;
 const adding=!follows(id);
 u.following=adding?[id,...followed()]:followed().filter(x=>x!==id);
 const before=followsMe(id);
 returnFollows();save();
 draw('follow:'+id,$('main').scrollTop);
 if(!before&&followsMe(id))note('@'+publicPages.get(id).handle+' followed you back');
 else if(!adding)note('Unfollowed @'+publicPages.get(id).handle,1200);
}
function visitor(name){
 const id=Object.keys(guestNames).find(id=>guestNames[id]===name);
 return '<div>'+(id?emblem(publicPages.get(id)):fanface(name))+h(name)+badge()+'</div>';
}
function followHint(p){
 if(p.id==='vine')return 'Music, creators and the people behind the scenes';
 if(followsMe(p.id))return 'Follows you';
 if(p.id==='dazed')return 'Tag @dazed for a feature';
 if(p.id==='homestead')return 'Tag @homestead for a feature';
 if(!p.creator)return p.id==='icegem'?'Tag @icegem for a feature':'Follows after a sponsored ad';
 const prefix=p.archive?'Fan archive · ':'';
 if(Social.stats(u).fans>=thresholds[p.id])return prefix+'Follow for a follow back';
 return prefix+'Follows back at '+thresholdText(p.id);
}
// Independent, repeatable rolls per photo. Opening the app cannot reroll a post.
function rollFor(p,id,channel){
 let n=p.seed>>>0;
 for(const ch of id+channel)n=(Math.imul(n,1664525)+1013904223+ch.charCodeAt(0))>>>0;
 return n/4294967296;
}
const remarks={
 homestead:['That view would make a great listing photo.','You caught the light just right.','We love seeing the neighborhood through your lens.'],
 dazed:['We’re saving this one for the next issue.','That photo deserves a full page.','Love the perspective. Who’s behind the camera?'],
 Industry:['Good eye for detail.','Keep this one in the portfolio.','That’s a cover shot.','This needs a bigger audience.'],
 Football:['Incredible timing','What a shot','This deserves a replay'],Cricket:['Caught it perfectly','Top shot','Love this angle'],Pop:['Album cover energy','That light is beautiful','Love the mood'],Screen:['Straight out of a film','That framing!','Who’s behind the camera?'],Fashion:['The colors work so well together','Every detail counts','I love this look'],'Public figures':['Wonderful photograph','Great view','Beautiful colors'],snapmatic:['A new favorite from our community','Love how you framed this one','So good to see your work in the feed'],
 Streamers:['Chat needs the story behind this one.','Where was this taken?','This would make a great stream intro.','You going live from there next?','I had to stop scrolling for this.'],
 YouTube:['What did you shoot this on?','That framing is clean.','This could be a thumbnail.','Show us the setup next time.','The light in this shot is perfect.'],
 'Hip-hop':['Album cover energy.','That belongs on a poster.','The whole frame goes hard.','Keep this one in the archive.','This shot has its own soundtrack.'],
 NFL:['You got a whole highlight reel in here.','That’s a keeper.','Putting on for the city.','This is going in the group chat.','Need more of these on my feed.'],
 Basketball:['You don’t miss.','I’d frame this one.','That angle is different.','Big game energy right here.','You made this look easy.'],
 partner:['Our team keeps coming back to this one.','Love seeing your side of Vice City.','Always fun working with you.','Sending this to the rest of the team.','That shot deserves a spot on the wall.','Where are you shooting next?'],
 cars:['That angle really shows off the lines.','We need to see this one on the road.','Love the way the light hits the paint.'],
 watches:['That dial catches the light just right.','The details came through beautifully.','This belongs in the showroom.'],
 food:['You just made the whole team hungry.','We’re saving this one for lunch.','That’s a good-looking order.'],
 team:['See you on game day.','The whole team loves this one.','Great shot. You’re on the highlight reel.'],
 grotti:['That’s the angle we wanted for the Grotti shoot.','We saved this one for the Grotti team.'],
 vapid:['Now that’s a Vapid shot. Thanks for taking us along.','The Vapid crew picked this one for the garage wall.'],
 sprunk:['That’s how we like our Sprunk. Ice cold.','Who’s up for another round of Sprunk?']
};
function commentFrom(p,id){
 if(p.player&&p.award)return Victory.text(p,id);
 const page=publicPages.get(id);
 const group=page.creator?page.city:p.sponsor===id?
  (remarks[id]?id:id==='crowex'||id==='icegem'?'watches':page.topic==='life'?'team':page.topic):'partner';
 const options=remarks[group]||remarks.partner;
 return options[Math.floor(rollFor(p,id,'words')*options.length)];
}
function verifiedReplies(p){
 return Object.keys(p.vipComments||{}).filter(id=>publicPages.has(id)).map(id=>{
  const page=publicPages.get(id),key='vip-'+id,liked=p.hearts.includes(key);
  return '<div class="comment publicReply">'+emblem(page)+'<div>'+
   btn('showcase:'+id,'@'+h(page.handle)+badge(),'commentName')+'<p>'+h(commentFrom(p,id))+'</p>'+
   btn('respond:'+id,'Reply','link')+'</div>'+btn('heart:'+key,icon('heart',17,liked),'push '+(liked?'liked':''),'Like comment')+'</div>';
 }).join('');
}
function socialVisits(now=Date.now()){
 let dirty=false;
 const partners=[...brands.keys()].filter(sponsored);
 const fans=Social.stats(u).fans;
 const stars=[...creators.keys()].filter(id=>followsMe(id)||fans>=thresholds[id]);
 const react=(p,id,talk)=>{
  if(!p.brandReacts?.[id]){(p.brandReacts??={})[id]=now;dirty=true}
  if(talk&&!p.vipComments?.[id]){(p.vipComments??={})[id]=now;dirty=true}
 };
 // Credit past ads without publishing anything again or resubmitting a payout.
 for(const id of partners){
  const ad=u.posts.find(p=>p.sponsor===id&&p.time<=now-6500);
  if(ad)react(ad,id,true);
 }
 for(const [i,p] of u.posts.slice(0,12).entries()){
  const age=now-p.time;
  if(p.guest||age<12000||(i>0&&age>7*86400000))continue;
  const play=(ids,slot,chance,talkChance)=>{
   const pool=ids.filter(id=>id!==p.sponsor);
   if(!pool.length||rollFor(p,slot,'chance')>chance)return;
   // Prefer mutuals and the accounts mentioned by this post.
   const score=id=>rollFor(p,id,'priority')+(followsMe(id) ? .48 : 0)+(p.tag===id ? .25 : 0);
   const id=pool.sort((a,b)=>score(b)-score(a))[0];
   if(!id)return;
   const delay=12000+Math.floor(rollFor(p,id,'delay')*75000);
   if(age<delay)return;
   const talk=age>delay+8000+rollFor(p,id,'reply')*55000&&rollFor(p,id,'speak')<talkChance;
   react(p,id,talk);
  };
  play(stars,'stars',i===0 ? .8 : .57,.54);
  play(partners,'partners',i===0 ? .76 : .56,.58);
 }
 return dirty;
}

function pageRow(p){
 const text=followsMe(p.id)?'Follows you':follows(p.id)?'Following':p.creator?thresholdText(p.id):'';
 return btn('showcase:'+p.id,emblem(p)+'<div><b>'+h(p.name)+badge()+'</b><p>@'+h(p.handle)+'</p></div>'+
   (text?'<small class="accountStatus">'+text+'</small>':'')+icon('arrow',16),'activity company accountRow');
}
function directory(){
 const mine=mode==='following',fans=mode==='followers',stars=mode==='creators';
 const heading=mine?'Following':fans?'Followers':stars?'Influencers':'Brands & teams';
 const links='<div class="findPages">'+btn('partners','Brands & teams','soft')+btn('creators','Influencers','soft')+'</div>';
 let body='';
 if(mine||fans){
  const ids=mine?followed():Object.keys(u.followbacks||{}).filter(id=>publicPages.has(id)).sort((a,b)=>u.followbacks[b]-u.followbacks[a]);
  body=links+'<div class="listTitle"><b>'+(mine?'Following':'Verified followers')+'</b><span>'+number(ids.length)+'</span></div>'+
   ids.map(id=>pageRow(publicPages.get(id))).join('')+
   '<p class="hint">'+(mine?(ids.length?'Posts from these pages appear first on Home after your own.':'Open a brand or influencer page and select Follow to add it here.'):'Sponsors follow after a confirmed ad. Follow an influencer and reach the follower count shown on their page for a follow back.')+'</p>';
  if(fans)body+='<p class="hint">'+number(Social.stats(u).fans)+' total followers, including your local audience.</p>';
 }else if(stars){
  body='<p class="gateHelp">Follow a page and it follows you back when you reach the count shown.</p>';
  for(const name of new Set([...creators.values()].map(p=>p.city))){
   body+='<div class="listTitle"><b>'+h(name)+'</b></div>'+[...creators.values()].filter(p=>p.city===name).map(pageRow).join('');
  }
 }else body=brandList().map(pageRow).join('');
 return header(heading)+ '<main class="directory">'+body+'</main>';
}
function communityOffer(){
 const d=u.deals?.snapmatic;
 const prompt=d?.bonus?'+'+number(d.bonus)+' followers earned':'+100K–900K followers';
 const subline=!d?'Unlock at 50K followers':d.posted?'View receipt':d.accepted?'Choose your photo':'View $25,000 offer';
 const body='<span><b>'+prompt+'</b><small>'+subline+'</small></span>';
 return d?btn('dm:snapmatic',body+icon('arrow',19),'snapDeal'):'<div class="snapDeal locked">'+body+'</div>';
}
function showcase(){
 const p=publicPages.get(sub),added=follows(p.id),mutual=followsMe(p.id);
 const title=p.creator?(p.archive?'Music archive':p.city):p.city;
 const hint=followHint(p);
 const action=btn('follow:'+p.id,icon(added?'check':'plus',17)+(added?'Following':'Follow'),added?'followingNow':'primary',added?'Unfollow @'+p.handle:'Follow @'+p.handle);
 const count=['icegem','snapmatic'].includes(p.id)?number(p.followers):format(p.followers);
 return header(title)+'<main class="brandPage publicPage"><section>'+emblem(p,'large')+
  '<div><h1>'+h(p.name)+badge()+'</h1><p>@'+h(p.handle)+' · '+count+' followers</p></div></section>'+
  '<div class="connection">'+action+'<span class="'+(mutual?'mutual':'')+'">'+h(hint)+'</span></div>'+
  (p.id==='snapmatic'?communityOffer():'')+
  (p.id==='homestead'?Homestead.bio()+HomeSales.panel():'')+
  (p.id==='dazed'?Dazed.panel():'')+
  (p.id==='dazed'?Cover.panel():'')+Spotlight.panel(p.id)+
  (p.id==='dazed'?Dazed.body(p)+'</main>':p.id==='vine'?Vine.pageBody()+'</main>':(p.creator?Vine.reposts(p.id):'')+
  '<div class="listTitle"><b>'+(p.id==='homestead'?(HomeSales.entries.size?'Property archive':'Properties'):'Posts')+'</b><span>'+h(p.creator?p.city:p.id==='homestead'?'Leonida':'Vice City')+'</span></div>'+
  (p.creator?'':placements(p.id))+p.posts.map(id=>btn('post:'+id,campaignPhoto(id)+'<p>'+h(getPost(id).caption)+'</p>','campaignBtn')).join('')+'</main>');
}
function brandFollowEvent(a){
 const p=publicPages.get(a.brand);
 return btn('showcase:'+a.brand,emblem(p)+'<div><b>@'+h(p.handle)+badge()+'</b><p>'+(p.creator?'Followed you back':'Started following you after your ad')+'</p></div>'+icon('arrow',16),'activity company '+(a.fresh?'fresh':''));
}
function myCounts(total){
 const cell=(key,title,n,action)=>{
  const body='<b data-stat="'+key+'">'+format(n)+'</b>'+title;
  return action?btn(action,body,'statButton',title):'<div>'+body+'</div>';
 };
 return cell('posts','Posts',u.posts.length)+cell('fans','Followers',total.fans,'followers')+cell('following','Following',followed().length,'following');
}

function syncSocial(){
 const joined=returnFollows(),visits=socialVisits();
 if(joined||visits)save();
 return joined||visits;
}
function spotLikes(){
 if(!active||!u)return;
 const fans=Social.stats(u).fans;
 if(fans<1000)return;
 let dirty=false;
 const now=Date.now();
 for(const [i,p] of u.posts.entries()){
  if(now-p.time<9000||p.guest)continue;
  const ranked=labels.map((r,j)=>{
   const match=r[6]===p.topic||p.caption.toLowerCase().includes(r[2])||p.caption.toLowerCase().includes(r[1].toLowerCase());
   return {id:r[0],score:(match?100:0)+((p.seed*13+j*37)%101)};
  }).sort((x,y)=>y.score-x.score);
  const available=[1000,5000,10000,25000].filter(t=>fans>=t).length;
  const n=Math.min(available,Math.max(i===0?1:0,(p.seed%5)<available?1+Math.floor(p.seed/11)%available:0));
  const received=p.brandReacts||{};
  if(Object.keys(received).length>=n)continue;
  for(let j=0;j<n;j++){
   const id=ranked[j].id;
   if(!received[id]&&now-p.time>9000+j*20000){received[id]=now;p.brandReacts=received;dirty=true}
  }
 }
 if(dirty)save();
}
function notifications(){
 const featured=[];
 for(const [id,t] of Object.entries(u.followbacks||{})){
  if(publicPages.has(id))featured.push({brand:id,type:'brandFollow',fresh:t>u.seen,t});
 }
 for(const p of u.posts)if(brands.has(p.tag))featured.push({p,brand:p.tag,by:brands.get(p.tag).handle,type:'repost',text:p.sponsor?'featured your paid partnership':'reposted your photo and tagged you',fresh:p.tagged>u.seen,t:p.tagged});
 for(const p of u.posts)for(const [id,t] of Object.entries(p.brandReacts||{})){
  const page=publicPages.get(id);
  if(page)featured.push({p,brand:id,by:page.handle,type:'like',text:'liked your post',fresh:t>u.seen,t});
 }
 for(const p of u.posts)for(const [id,t] of Object.entries(p.vipComments||{})){
  const page=publicPages.get(id);
  if(page)featured.push({p,brand:id,by:page.handle,type:'comment',text:commentFrom(p,id),fresh:t>u.seen,t});
 }
 Vine.activity(featured);
  Spotlight.activity(featured);
 PhotoTags.activity(featured);
 Victory.activity(featured);
 const rank={brandFollow:3,comment:2,creatorShare:1,repost:1,like:0};
 return featured.sort((a,b)=>Math.floor(b.t/1000)-Math.floor(a.t/1000)||rank[b.type]-rank[a.type]||b.t-a.t).concat(Social.news(u)).sort((a,b)=>Number(b.fresh)-Number(a.fresh));
}
function endorsements(p){
 const pages=Object.keys(p.brandReacts||{}).map(k=>publicPages.get(k)).filter(Boolean);
 return pages.map(b=>btn('showcase:'+b.id,emblem(b)+'Liked by @'+b.handle+badge(),'endorsed')).join('');
}
const cash=n=>'$'+number(n);
let payout=null,request=0;
// Only a distinct published post creates additional views. A brand repost is a
// reference to its original, whose reach is already part of Social.views.
// A feature is a new post by a follower. Keep a reference to the published
// source and a frozen audience, not a second photo or sponsorship transaction.
const Spotlight=(()=>{
 const minute=60000, capacity=24;
 let peer, retryAt=0;
 const captions={
  creator:[
   'Had to put this one on my page. Go show $ some love.',
   'I stopped scrolling for this shot by $.',
   '$ how did you get this angle?',
   'This one deserves more eyes. Go follow $.',
   'Straight out of my saved posts. Credit to $.',
   'Been going through the feed and $ got my favorite shot today.',
   'Put this on a cover already. Photo by $.',
   'Sending everybody over to $. More like this, please.'
  ],
  brand:[
   'Community pick of the day. Behind the lens, $.',
   'Vice City through the eyes of $. See more on their page.',
   'Our team saved this one from $.',
   'From our community to your feed. Photo by $.',
   'Today we’re featuring $. Give their page a look.',
   'One for the mood board. Shot by $.',
   'We keep coming back to this photo by $.',
   'Meet $ and the shot that caught our eye.'
  ],
  archive:['From the fan community. Photo by $.','Fan spotlight of the day. Go give $ some love.','Today’s community pick comes from $.']
 };
 function lines(page){return captions[page.archive?'archive':page.creator?'creator':'brand']}
 function post(acct,r){
  const page=publicPages.get(r.by),src=acct.posts.find(p=>p.id===r.src);
  if(!page||!src||src.guest||!validId(src.photo)||src.photo[0]!==acct.key)return;
  const id='spot-'+acct.key+'-'+r.n;
  const text=lines(page)[r.line]||lines(page)[0];
  return {id,spotlight:true,origin:src.id,taggedPlayer:acct.key,brand:page.id,creator:page,guest:true,verified:true,
   get caption(){return text.replace('$',()=> '@'+acct.profile.handle)},
   photo:src.photo,filter:src.filter,place:src.place||'Vice City',topic:src.topic,
   time:r.time,seed:r.seed,max:r.max,n:6+r.seed%6,fans:0,liked:false,saved:false,replies:[],hearts:[]};
 }
 function restore(me,other){
  peer=other;retryAt=0;
  for(const acct of [me,other])for(const item of acct.spotlight?.items||[]){
   const p=post(acct,item);
   if(p&&!outside.some(q=>q.id===p.id))outside.push(p);
  }
 }
 const posts=()=>outside.filter(p=>p.spotlight).sort((a,b)=>b.time-a.time||b.id.localeCompare(a.id));
 function choose(now,items){
  const eligibleAt=now-90000;
  const pages=[...publicPages.values()].filter(p=>followsMe(p.id)&&u.followbacks[p.id]<=eligibleAt);
  if(!pages.length)return;
  const files=new Set(mine().map(r=>r.id));
  const originals=u.posts.filter(p=>!p.guest&&p.time<=eligibleAt&&files.has(p.photo));
  if(!originals.length)return;
  const recent=items.map(r=>({...r,photo:u.posts.find(p=>p.id===r.src)?.photo}));
  const last=recent[0], lastPage=publicPages.get(last?.by);
  const candidates=[];
  for(const page of pages){
   for(const src of originals){
    // Never pass an existing tag/repost off as a fresh feature on that page.
    if(src.tag===page.id||src.sponsor===page.id||Vine.mentions(src).some(m=>m.person.id===page.id))continue;
    if(recent.some(r=>r.by===page.id&&r.photo===src.photo))continue;
    candidates.push({page,src});
   }
  }
  if(!candidates.length)return;
  // Vary the photo, page and kind of account, with random choices inside each group.
  let pool=candidates;
  const prefer=test=>{const subset=pool.filter(test);if(subset.length)pool=subset};
  prefer(c=>c.src.photo!==last?.photo);
  prefer(c=>c.page.id!==last?.by);
  if(lastPage)prefer(c=>!!c.page.creator!==!!lastPage.creator);
  else {const creator=Math.random()<.5;prefer(c=>!!c.page.creator===creator)}
  prefer(c=>!recent.slice(0,3).some(r=>r.photo===c.src.photo));
  prefer(c=>!recent.slice(0,3).some(r=>r.by===c.page.id));
  prefer(c=>!c.src.sponsor&&!c.src.tag);
  if(Math.random()<.65)prefer(c=>c.src.topic!=='life'&&c.src.topic===c.page.topic);
  return pool[Math.floor(Math.random()*pool.length)];
 }
 function prune(){
  const ids=new Set(u.spotlight.items.map(r=>'spot-'+owner+'-'+r.n));
  outside=outside.filter(p=>{
   if(!p.spotlight||p.taggedPlayer!==owner||ids.has(p.id))return true;
   if(u.social)delete u.social[p.id];
   return false;
  });
 }
 function remove(src){
  const state=u.spotlight;
  if(!state?.items.some(r=>r.src===src))return;
  state.items=state.items.filter(r=>r.src!==src);
  prune();Shares.reconcile(peer);
 }
 function sync(){
  const now=Date.now(),prev=u.spotlight;
  if(now<retryAt||now<prev?.next||readError||!u.posts.length||!u.followbacks)return;
  retryAt=now+15000;
  const items=prev?.items||[],chosen=choose(now,items);
  if(!chosen)return;
  const {page,src}=chosen,seed=Math.floor(Math.random()*2147483646);
  const used=items.filter(r=>r.by===page.id||!!publicPages.get(r.by)?.creator===!!page.creator).slice(0,2);
  const options=lines(page).map((_,i)=>i).filter(i=>!used.some(r=>r.line===i));
  const line=options[Math.floor(Math.random()*options.length)];
  const max=Math.min(275000,Math.round(90+Math.pow(page.followers,.8)*(.042+(seed%92)/1000)));
  const r={n:(prev?.seq||0)+1,time:now,seed,max,by:page.id,src:src.id,line};
  const p=post(u,r);
  if(!p)return;
  // Advance once per persisted interval. A weekend away cannot flood the feed.
  u.spotlight={seq:r.n,next:now+Math.floor((20+Math.random()*25)*minute),items:[r,...items].slice(0,capacity)};
  if(!save(true)){
   if(prev)u.spotlight=prev;else delete u.spotlight;
   return;
  }
  prune();outside.push(p);Shares.reconcile(peer);
  if(pk)pk.log('Snapmatic+ Spotlight · '+owner+' · '+page.id+' · '+r.n);
  return p;
 }
 function tick(){
  if(Date.now()<retryAt||Date.now()<u.spotlight?.next||!u.posts.length||!u.followbacks)return;
  if(!['feed','discover','news','profile','showcase'].includes(mode)||opening||air||$('.pk-editing'))return;
  if(stack.some(v=>v.mode==='post'||v.mode==='news'||v.mode==='analytics'))return;
  const old=browsing()?timeline()[cursor]:null;
  const p=sync();if(!p)return;
  if(old){
   const idx=timeline().findIndex(x=>x.id===old.id&&!!x.brandCopy===!!old.brandCopy);
   if(idx>=0)cursor=idx;
  }
  if(mode==='news'){activeNews=notifications();u.seen=Date.now();save()}
  if(mode==='news'||mode==='showcase'&&sub===p.brand||mode==='profile'&&sub==='tagged'||old)draw(selection,$('main')?.scrollTop||0);
  note('@'+p.creator.handle+' featured your photo',3200);
 }
 function panel(id){
  const list=posts().filter(p=>p.brand===id);
  if(!list.length)return '';
  return '<div class="listTitle"><b>Featured photos</b><span>'+list.length+'</span></div>'+
   list.map(p=>btn('post:'+p.id,
    '<span class="preview squarePost">'+img(p.photo,'',p.filter)+'</span>'+
    '<p>'+h(p.caption)+'</p><span class="spotStats">'+icon('views',16)+viewCount(p)+'<span>'+stamp(p.time)+'</span></span>',
    'campaignBtn vineEntry repostEntry spotCard','Open feature · '+p.caption)).join('');
 }
 function activity(rows){
  for(const p of posts())if(p.taggedPlayer===owner){
   rows.push({p,brand:p.brand,by:p.creator.handle,type:'creatorShare',text:'featured your photo and tagged you',fresh:p.time>u.seen,t:p.time});
  }
 }
 return {restore,posts,sync,tick,remove,panel,activity};
})();

// A single lifetime cover per character. Keep the issue separate from the
// magazine's ordinary press posts, sponsor receipts and rotating features.
const Cover=(()=>{
 const entries=new Map();
 const idFor=k=>'dazed-cover-'+k;
 const cards=()=>[...entries.values()].sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id));
 const own=()=>entries.get(idFor(owner));
 let peer,pending=null,retryAt=0;
 function make(acct){
  const record=acct.dazedCover;
  if(!record||record.withdrawn)return;
  const source=acct.posts.find(q=>q.id===record.src);
  if(!source||source.guest||!validId(source.photo)||source.photo[0]!==acct.key)return;
  const id=idFor(acct.key);
  const p={id,photo:id,cover:true,brand:'dazed',creator:brands.get('dazed'),taggedPlayer:acct.key,
   origin:source.id,coverPhoto:source.photo,coverFilter:source.filter||0,filter:0,
   issueRank:record.rank,issueFans:record.fans,guest:true,verified:true,place:'The Creator 10',topic:'creator',
   time:record.time,seed:record.seed,max:record.max,fans:0,n:7,liked:false,saved:false,replies:[],hearts:[],
   get person(){return acct.profile},
   get caption(){return '@'+acct.profile.handle+' makes the Creator 10 at #'+record.rank+'. Our new cover star.'}
  };
  entries.set(id,p);outside.push(p);return p;
 }
 function restore(me,other){
  peer=other;entries.clear();pending=null;retryAt=0;
  make(me);make(other);
 }
 function remove(src){
  const p=own();if(!p||p.origin!==src)return;
  u.dazedCover.withdrawn=Date.now();
  entries.delete(p.id);outside=outside.filter(x=>x.id!==p.id);
  if(u.social)delete u.social[p.id];
  Shares.reconcile(peer);
 }
 function rank(){return Dazed.standings().findIndex(r=>r.player===owner)+1}
 function available(q,k){return !q.guest&&validId(q.photo)&&q.photo[0]===k}
 async function choose(acct){
  const candidates=acct.posts.filter(q=>available(q,acct.key)).sort((a,b)=>
   Number(b.id===acct.pin)-Number(a.id===acct.pin)||Social.views(b)-Social.views(a)||b.time-a.time);
  for(const q of candidates){
   if(acct!==u)return;
   const img=new Image();
   img.src='gallery/'+q.photo+'.jpg';
   try{await img.decode()}catch{continue}
   if(img.naturalWidth&&acct.posts.includes(q))return q;
  }
 }
 function sync(announce=true){
  if(!active||!u||u.dazedCover||!u.posts.length||Date.now()<retryAt||air)return;
  if(pending)return pending;
  const pos=rank();
  if(pos<1||pos>10)return;
  const acct=u, k=owner;
  const job=async()=>{
   const src=await choose(acct);
   if(!active||u!==acct||k!==owner||acct.dazedCover||air)return;
   if(!src){retryAt=Date.now()+30000;return}
   const place=rank();if(place<1||place>10)return;
   const stats=Social.stats(acct);
   acct.dazedCover={src:src.id,rank:place,fans:stats.fans,time:Date.now(),seed:794100+(k==='j'?1:2),max:360000+(11-place)*24000};
   if(!save(true)){
    delete acct.dazedCover;retryAt=Date.now()+15000;
    if(announce)note('DAZED will retry when your profile can save.');
    return;
   }
   const current=browsing()?timeline()[cursor]:null;
   const post=make(acct);Shares.reconcile(peer);
   if(!post)return;
   if(pk)pk.log('Snapmatic+ DAZED cover | '+k+' · #'+place);
   if(announce&&!opening){
    if(current){
     const idx=timeline().findIndex(q=>q.id===current.id&&!!q.brandCopy===!!current.brandCopy);
     if(idx>=0)cursor=idx;
    }
    if(mode==='news'){activeNews=notifications();u.seen=Date.now();save()}
    if(['news','dazedList','analytics','profile','feed','discover'].includes(mode)||mode==='showcase'&&sub==='dazed')draw(selection,$('main')?.scrollTop||0);
    if(!$('.pk-editing')&&!draft)note('You made the DAZED cover! Open Activity.',3600);
   }
   return post;
  };
  const task=job().finally(()=>{if(pending===task)pending=null});
  pending=task;return task;
 }
 function tick(){
  if(opening||!active||air||document.hidden||u.dazedCover||$('.pk-editing'))return;
  sync();
 }
 function link(){
  const p=own();
  if(p)return btn('post:'+p.id,art(p,'mini')+'<span><b>Your DAZED cover</b><small>Creator 10 · Debut at #'+p.issueRank+'</small></span>'+icon('arrow',16),'dzcLink');
  if(u.dazedCover)return '';
  const top=rank()<=10;
  const text=top?u.posts.length?'Selecting your cover photo…':'Post a photo to appear on the cover.':'Make the top 10 to land the cover. Pin a published photo to choose your shot.';
  return '<p class="dzcHint">'+text+'</p>';
 }
 function panel(){
  return cards().map(p=>btn('post:'+p.id,art(p,'')+'<p>'+h(p.caption)+'</p>','campaignBtn dzcCard','Open DAZED cover for @'+p.person.handle)).join('');
 }
 function story(p){
  return '<div class="dzRead">With '+number(p.issueFans)+' followers, @'+h(p.person.handle)+' earned the No. '+p.issueRank+' spot in the Creator 10. For our cover, we picked a photograph from their own feed.</div>';
 }
 const replies=['I remember the original shot!','Put this cover on a poster.','From my feed to the cover. Wild.','Somebody save me a copy.','Been following since the early days.','Who else knew they’d make the list?','Straight into my collection.'];
 // A condensed masthead drawn as a single vector path so its width is fixed
 // across WebView font configurations. All fields below stay live on rename.
 const head='<svg class="dzcHead" viewBox="0 0 310 68" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M0 0H38Q58 0 58 18V50Q58 68 38 68H0ZM23 14V54H29Q35 54 35 48V20Q35 14 29 14ZM69 0H106L118 68H94L93 56H82L80 68H58ZM87 12L83 43H92ZM119 0H177V14L145 53H177V68H118V54L149 15H119ZM181 0H243V15H205V26H239V41H205V53H243V68H181ZM248 0H288Q310 0 310 19V49Q310 68 288 68H248ZM272 14V54H279Q286 54 286 47V21Q286 14 279 14Z"/></svg>';
 function art(p,cls=''){
  const date=new Date(p.time).toLocaleDateString('en-US',{month:'short',year:'numeric'});
  const handle='@'+p.person.handle;
  const label='DAZED · '+handle+' · No. '+p.issueRank;
  return '<span class="campaign dzc '+cls+'" role="img" aria-label="'+h(label)+'">'+
   img(p.coverPhoto,'dzcPhoto',p.coverFilter)+'<span class="dzcShade"></span>'+head+
   '<span class="dzcLine"><b>THE CREATOR ISSUE</b><span>'+h(date)+'</span></span>'+
   '<span class="dzcFoot"><span class="dzcStar" style="--name:'+Math.min(8.9,135/handle.length)+'cqw">'+h(handle)+'</span>'+
   '<span class="dzcRule"><span>The Creator 10</span><b>NO. '+String(p.issueRank).padStart(2,'0')+'</b></span></span></span>';
 }
 return {entries,cards,restore,remove,sync,tick,link,panel,story,replies,art,own};
})();
// Store character identity separately from text and from a sponsorship.
const PhotoTags=(()=>{
 const cast=new Map([
  [740101,'jl'],[740103,'jl'],[740107,'jl'],[740108,'j'],
  [740113,'l'],[740114,'jl'],[740115,'jl']
 ]);
 const peerKey=()=>owner==='j'?'l':'j';
 const profile=k=>k===owner?u.profile:peerProfile;
 function keys(p){
  const result=new Set();
  const people=p.brand==='dazed'&&p.id==='ad-'+p.seed?cast.get(p.seed):'';
  const source=p.origin&&p.taggedPlayer?(p.taggedPlayer===owner?u.posts:peers).find(x=>x.id===(p.taggedPlayer===owner?'':'peer-')+p.origin):p;
  for(const k of [p.taggedPlayer,...(people||''),...(source?.people||'')]){
   if(k==='j'||k==='l')result.add(k);
  }
  return [...result];
 }
 function names(p){
  return keys(p).map(k=>'@'+profile(k).handle).join(' · ');
 }
 function byline(p){
  if(p.cover||p.spotlight||p.sale)return '';
  const text=names(p);
  return text?'<span class="dzcNames">'+icon('tag',14)+h(text)+'</span>':'';
 }
 function links(p){
  return keys(p).map(k=>{
   const mine=k===owner,person=profile(k);
   const title=mine&&p.guest?'Shared views · You’re tagged':'Tagged in this post';
   return btn('winnerProfile:'+k,icon('tag',18)+'<span><b>@'+h(person.handle)+'</b><small>'+(k==='j'?'Jason':'Lucia')+' · '+title+'</small></span>'+icon('arrow',17),'vineGuest winnerLink','Visit @'+person.handle);
  }).join('');
 }
 function activity(rows){
  for(const p of outside){
   if(p.player||(p.spotlight&&p.taggedPlayer===owner)||!keys(p).includes(owner))continue;
   const t=p.mentionTime||p.time;
   rows.push({p,brand:p.brand,by:p.creator.handle,type:'creatorShare',text:p.sale?'tagged you as the new owner of '+p.place:p.cover&&p.taggedPlayer===owner?'put you on the Creator 10 cover':'tagged you in a photo',fresh:t>u.seen,t});
  }
 }
 function picker(){
  const p=current();
  return header('Tag people')+'<main class="pad">'+img(p.photo,'wideImage',p.filter)+
   '<p class="hint">Who’s in this photo? The people you tag can open it from Activity and share its views.</p>'+
   [['','No photo tags'],['j','Jason'],['l','Lucia'],['jl','Jason and Lucia']].map(([id,name])=>
    btn('setPeople:'+id,name+((p.people||'')===id?icon('check',18):''),'soft wide')).join('')+
   '<p class="hint">Caption mentions and brand tags are managed separately.</p></main>';
 }
 function set(value,p){
  if(mode!=='people'||!p||p.guest||!['','j','l','jl'].includes(value))return;
  if(value!==(p.people||'')){
   if(value)p.people=value;else delete p.people;
   p.mentionTime=Date.now();save();
  }
  back();back();note('Photo tags updated');
 }
 return {keys,byline,links,activity,picker,set};
})();

const Shares=(()=>{
 const peerKey=()=>owner==='j'?'l':'j';
 function matches(p,handle){
  if(!p.caption||!handle)return false;
  const target=handle.toLowerCase();
  for(const hit of p.caption.matchAll(/(?:^|[^\w.@])@([a-z0-9_][a-z0-9_.]*)/gi)){
   if(hit[1].toLowerCase().replace(/\.+$/,'')===target)return true;
  }
  return false;
 }
 // Write the character identity on the original post, so a rename won't break its tag.
 function mark(p){
  if(matches(p,peerProfile?.handle))p.taggedPlayer=peerKey();
  else delete p.taggedPlayer;
 }
 function credited(p){return !!p.guest&&taggedTo(p,owner)}
 function taggedTo(p,k){
  const who=k===owner?u.profile:peerProfile;
  if(p.player)return p.player===k;
  const tagged=PhotoTags.keys(p);
  if(tagged.length)return tagged.includes(k);
  // Official award categories already have an authoritative list of recipients.
  if(p.award)return false;
  if(p.brand&&[...publicPages.values()].some(x=>x.handle===who?.handle))return false;
  return matches(p,who?.handle);
 }
 function tag(p){
  if(p.player)return '';
  if(PhotoTags.keys(p).length)return PhotoTags.links(p);
  const mine=p.guest?credited(p):false;
  const theirs=!p.guest&&(p.taggedPlayer===peerKey()||(!p.taggedPlayer&&matches(p,peerProfile?.handle)));
  if(!mine&&!theirs)return '';
  const who=mine?u.profile:peerProfile,k=mine?owner:peerKey();
  return btn('winnerProfile:'+k,icon('tag',19)+'<span><b>@'+h(who.handle)+'</b><small>'+(mine?'Shared views · You’re tagged':'Tagged in this post')+'</small></span>'+icon('arrow',17),'vineGuest winnerLink');
 }
 let links=new Map();
 function reconcile(peer){
  const seen=new Map(),history=u.featureStats||{};
  let changed=false;
  for(const p of outside){
   if(p.player||!credited(p)||seen.has(p.id))continue;
   seen.set(p.id,p);
   const {time,seed,max,boost,audience}=p;
   const stat={time,seed,max,boost,audience};
   if(JSON.stringify(history[p.id])!==JSON.stringify(stat)){
    history[p.id]=stat;changed=true;
   }
  }
  // Preserve the past contribution of a removed tag for both the rolling
  // chart and the bank's lifetime total. A restored ID can never count twice.
  for(const [id,stat] of Object.entries(history)){
   if(seen.has(id)||stat.until!=null)continue;
   const previous=outside.find(p=>p.id===id);
   const removed=id.startsWith('peer-')?peer.viewHistory?.find(p=>p.time===stat.time&&p.seed===stat.seed):null;
   stat.until=Math.max(stat.time,Math.min(Date.now(),previous?.mentionTime||removed?.until||Date.now()));
   changed=true;
  }
  links=seen;
  for(const [id,stat] of Object.entries(history)){
   if(!id.startsWith('spot-')||stat.until==null||stat.until>Date.now()-30*86400000)continue;
   u.olderSpotViews=(u.olderSpotViews||0)+Social.views(stat,stat.until);delete history[id];changed=true;
  }
  if(changed){u.featureStats=history;if(active||u.rev||u.posts.length)save()}
 }
 function list(){
  const items=new Map(links);
  for(const p of Ballot.entries.values())if(p.player===owner)items.set(p.id,p);
  for(const own of u.posts)items.delete(own.id);
  return [...items.values()];
 }
 function ended(){return Object.values(u.featureStats||{}).filter(p=>p.until!=null)}
 function page(){
  return {...u,posts:u.posts.concat(list()),viewHistory:(u.viewHistory||[]).concat(ended())};
 }
 function total(now=Date.now()){
  return list().concat(ended()).reduce((sum,p)=>sum+Social.views(p,now),u.olderSpotViews||0);
 }
 function row({p,n}){
  const by=p.guest?'@'+p.creator.handle:'Your post';
  const label=p.player?'Influencer of the Year':p.caption||p.place||'Photo';
  return btn('post:'+p.id,'<span class="statPhoto">'+img(p.photo,'',p.filter)+'</span><span class="statInfo">'+h(label)+'<small>'+h(by)+' · '+stamp(p.time)+'</small></span><b>'+number(n)+'</b>'+icon('arrow',14),'insightPost'+(p.guest?' isShared':''));
 }
 return {mark,tag,taggedTo,reconcile,page,total,row};
})();
function lifetime(){
 const archive=u.archivedViews??(u.viewHistory||[]).reduce((n,p)=>n+Social.views(p,p.until),0);
 return u.posts.reduce((sum,p)=>sum+Social.views(p),archive)+Shares.total();
}
// The runtime owns balances. Reads, gifts and deals never request a transfer.
const Wallet=(()=>{
 let busy=null;
 const character=()=>owner==='j'?'Jason':'Lucia';
 const label=()=>payout?.pending==null?'—':cash(payout.pending);
 const status=r=>({
  ready:r?.pending?'Keep it here or withdraw to BuckMe.':'New earnings will collect here.',
  waiting:'BuckMe is unavailable. Try again later.',
  full:'BuckMe is full. Your balance stays here.',
  review:'Withdrawal on hold. Check your last BuckMe transfer before retrying.',
  changed:'Your balance changed. Review it again.',
  switch:'Switch to '+character()+' in the game to withdraw.'
 })[r?.state]||'Refresh to check your balance.';
 function receive(r){
  if(!r||r.owner!==owner||!Number.isSafeInteger(r.pending)||r.pending<0||!Number.isSafeInteger(r.paid)||r.paid<0)return false;
  // Ignore any older receipt that crosses a sponsorship or transfer in flight.
  if(payout&&(r.paid<payout.paid||r.pending+r.paid<payout.pending+payout.paid))return false;
  payout=r;reconcileDeals(r);
  if(mode==='income')draw(selection,$('main').scrollTop);
  const el=$('[data-balance]');if(el)el.textContent=label();
  return true;
 }
 function begin(){
  if(mode!=='income'||busy)return;
  if(!payout?.pending||['review','switch'].includes(payout.state)){checkPay(true);return}
  fields.cashout=String(payout.pending);
  go('withdraw','cancelPay',{k:owner,paid:payout.paid,limit:payout.pending});
 }
 function review(){
  const line=busy?'Transferring to BuckMe…':'Enter a whole dollar amount. Any money left over stays in Snapmatic+.';
  return header('Withdraw to BuckMe')+'<main class="pay cashReview">'+
   '<section><span>Available balance</span><h1>'+cash(sub.limit)+'</h1><p>To '+character()+'’s BuckMe account</p></section>'+
   (busy?'<p class="hint" role="status">'+line+'</p>':
   field('cashout','Amount in dollars',12)+'<p class="hint">'+line+'</p>'+
   '<div class="row">'+btn('cancelPay','Cancel','soft')+btn('transferPay','Confirm','primary')+'</div>'+
   '<p class="hint">If BuckMe has limited space, only the amount it accepts will leave your balance.</p>')+'</main>';
 }
 async function send(){
  if(!active||!pk||busy||mode!=='withdraw'||sub.k!==owner)return;
  const ticket=sub,acct=u,k=owner,text=(fields.cashout||'').trim(),amount=Number(text);
  if(!/^[0-9]+$/.test(text)||!Number.isSafeInteger(amount)||amount<1||amount>ticket.limit){
   note('Enter $1 to '+cash(ticket.limit)+' in whole dollars.');return
  }
  if(!payout||payout.paid!==ticket.paid||payout.pending<amount){
   back();note('Balance changed. Please review it again.');checkPay();return
  }
  busy=ticket;++request;draw('back');
  let message,refresh=false;
  try{
   const r=await rpc('withdraw',k,ticket.paid,amount);
   if(u!==acct||k!==owner)return;
   if(r?.owner!==k||!Number.isSafeInteger(r.sent)||r.sent<0||r.sent>amount)throw Error('Missing receipt');
   receive(r);
   message=r.sent?cash(r.sent)+' sent to BuckMe'+(r.sent<amount?' · '+label()+' left':''):status(r);
  }catch{
   // A lost reply could mean the bank already credited the player. Only read back.
   if(u!==acct||k!==owner)return;
   payout=null;refresh=true;message='Transfer unconfirmed. Check BuckMe and your balance.';
  }finally{
   busy=null;
   if(acct===u&&k===owner){
    if(mode==='withdraw'&&sub===ticket)back();
    else if(mode==='income')draw('deposit',$('main').scrollTop);
    if(message)note(message,3400);
    if(refresh)checkPay();
   }
  }
 }
 return {receive,begin,review,send,label,status,busy:()=>!!busy};
})();
function income(){
 const r=payout||{};
 const line=(label,n)=>'<div><span>'+label+'</span><b>'+(n==null?'—':cash(n))+'</b></div>';
 const collect=r.pending>0&&!['switch','review'].includes(r.state);
 return header('Creator earnings')+'<main class="pay wallet">'+
  '<section><span>Available balance</span><h1>'+Wallet.label()+'</h1><p>'+h(Wallet.status(r))+'</p></section>'+
  btn('deposit',Wallet.busy()?'Transferring…':collect?'Withdraw to BuckMe':'Refresh balance','primary wide')+
  '<div class="breakdown">'+line('Post & shared views',r.views==null?null:Math.floor(r.views/100))+
  line('Live gifts · '+number(r.gifts)+' received',r.tips)+line('Sponsorships',r.sponsored)+
  line('Lifetime earnings',r.earned)+line('Sent to BuckMe',r.paid)+line('Last transfer',r.last)+'</div>'+
  '<p class="hint">You earn $1 per 100 views, including shared views. Reposts count once. Live gifts and sponsorships stay here until you withdraw.</p>'+
  btn('partners','Brands & teams '+icon('arrow',18),'soft wide')+'</main>';
}
async function checkPay(manual=false){
 if(!pk||!active||!u||Wallet.busy())return;
 const k=owner,seq=++request;
 try{
  const r=await rpc('earn',k,lifetime());
  if(k!==owner||request!==seq||!Wallet.receive(r))return;
  settleDeals();
  if(manual&&mode==='income')note(r.pending&&r.state==='ready'?Wallet.label()+' available':Wallet.status(r));
 }catch{if(k===owner&&mode==='income')note('Could not refresh earnings. Try again later.')}
}
setInterval(()=>{if(active&&!document.hidden&&!air&&!opening)checkPay()},30000);
// The model checks the type of product. Its fictional make is confirmed by the creator.
let scanSerial=0,scanWorker=null,scanTimer=0;
function freeScan(){
 if(scanWorker)scanWorker.terminate();
 scanWorker=null;clearTimeout(scanTimer);
}
async function photoEvidence(src,community=false){
 const res=await fetch(src);
 if(!res.ok)throw Error('Photo missing');
 const blob=await res.blob();
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
 const stamp=Array.from(bytes.slice(0,12),x=>x.toString(16).padStart(2,'0')).join('');
 if(community){const image=await createImageBitmap(blob);image.close();return {stamp,ranks:[['snapmatic',1]]}}
 const bitmap=await createImageBitmap(blob);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=224;
 const cx=canvas.getContext('2d',{willReadFrequently:true});
 cx.imageSmoothingQuality='high';
 const side=Math.min(bitmap.width,bitmap.height);
 cx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,224,224);bitmap.close();
 const p=cx.getImageData(0,0,224,224).data,n=224*224;
 const pixels=new Float32Array(n*3);
 for(let i=0;i<n;i++){
  pixels[i]=(p[i*4]/255-.48145466)/.26862954;
  pixels[i+n]=(p[i*4+1]/255-.4578275)/.26130258;
  pixels[i+2*n]=(p[i*4+2]/255-.40821073)/.27577711;
 }
 const id=++scanSerial;
 return new Promise((resolve,reject)=>{
  clearTimeout(scanTimer);
  if(!scanWorker)scanWorker=new Worker('product/check.js?v=9');
  function fail(reason){freeScan();reject(Error(reason))}
  scanWorker.onerror=e=>{e.preventDefault();fail(e.message||'Worker unavailable')};
  scanWorker.onmessage=({data})=>{
   if(data.id!==id)return;
   if(data.error)return fail(data.error);
   clearTimeout(scanTimer);scanTimer=setTimeout(freeScan,15000);
   resolve({stamp,ranks:data.ranks});
  };
  scanTimer=setTimeout(()=>fail('Photo check timed out'),30000);
  scanWorker.postMessage({id,pixels},[pixels.buffer]);
 });
}
window.addEventListener('pagehide',freeScan);


function blank(title,body,code,label,symbol='plusbox'){
 return '<section class="blank">'+icon(symbol,26)+'<b>'+h(title)+'</b><p>'+h(body)+'</p>'+(code?btn(code,h(label),'primary'):'')+'</section>';
}
const plans=new Map([["vapid",75,350,"a Vapid car or truck","We’re looking for local drivers. Can you get a clear shot of a Vapid for our street series?"],["bean",250,500,"a Bean Machine coffee","We’re collecting morning routines. Show us your Bean Machine cup before the first sip."],["sprunk",500,850,"a Sprunk drink","We’ve got a spot for you in our next drop. Put a cold Sprunk front and center."],["burger",750,1050,"a Burger Shot burger","We need a hungry creator. Get a close-up of your Burger Shot order with the burger in view."],["bravado",1000,1500,"a Bravado car","We want some American muscle on the feed. Give your favorite Bravado the spotlight."],["albany",1500,1850,"an Albany car","We’re featuring custom builds from across Vice City. Show us an Albany with personality."],["narcos",2000,2200,"a basketball or hoop","We’re putting together a fan series. Show us where you hoop for the Vice City Narcos."],["manatees",2500,2700,"a football or football field","Our fans own game day. Get a shot of an American football, a helmet or the field for the Manatees."],["pfister",3500,3400,"a Pfister sports car","We’d love a photo of a Pfister in your part of town. Get the whole car in frame."],["invetero",5000,4500,"an Invetero car","We need a fresh look at the Coquette. Show off an Invetero on your next drive."],["grotti",7500,6800,"a Grotti sports car","We’re booking creators for our Vice City series. Put a Grotti in the spotlight."],["crowex",10000,9500,"a Crowex wristwatch","We’d like you to introduce the collection. Get close enough to see the face of a Crowex watch."],["icegem",10000,9500,"a wristwatch from Ice Gem","Show us your watch up close. Get the dial in focus and we’ll feature your wrist shot."],["pegassi",15000,13000,"a Pegassi car","Our next campaign is all about bold lines. Frame a Pegassi car from its best angle."],["progen",25000,20000,"a Progen supercar","Our flagship feature needs a hero shot. Show a Progen supercar somewhere only locals know."],["snapmatic",50000,25000,"a new phone photo","We want your take on Vice City. Pick a photo from your own camera roll and we’ll feature it on @snapmatic."],["dazed",100000,15000,"a photo for City Portfolio","We’re commissioning a page for City Portfolio. Send us a shot that tells a story about your corner of Vice City."]].map(([id,min,fee,subject,pitch])=>[id,{id,min,fee,subject,pitch,type:id==='dazed'?'snapmatic':brands.get(id).topic==='cars'?'auto':id==='icegem'?'crowex':id}]));
const inboxKeys=()=>Object.keys(u.deals||{}).filter(id=>plans.has(id)&&(u.deals[id].accepted||Social.stats(u).fans>=plans.get(id).min));
const unopened=()=>inboxKeys().filter(id=>!u.deals[id].read).length;
const availableDeals=()=>inboxKeys().filter(id=>u.deals[id].accepted&&!u.deals[id].posted);
const envelope=(label='')=>btn('inbox',icon('mail',21)+label+(unopened()?'<span class="unread">'+unopened()+'</span>':''),'mailbox','Sponsorship DMs');
let proposal=null,submitting=false;
function offersNow(alert=false){
 if(!active||!u)return false;
 const fans=Social.stats(u).fans,now=Date.now();
 let first='',n=0;
 u.deals??={};
 for(const [id,plan] of plans){
  if(fans<plan.min)continue;
  const old=u.deals[id];
  if(old&&(!(old.target>0||old.paid)||now-old.posted<86400000))continue;
  u.deals[id]={received:now,round:(old?.round||0)+1};
  if(!first)first=id;n++;
 }
 if(n){
  save();
  if(alert&&!air&&!$('.pk-editing')&&!['compose','review','keyboard','onAir'].includes(mode)){
   note(n>1?n+' new deals · Activity → DMs':'@'+brands.get(first).handle+' sent a deal · Activity → DMs',3400);
  }
 }
 return !!n;
}
function reconcileDeals(r){
 if(!r||r.owner!==owner||typeof r.deals!=='string')return;
 let dirty=false;
 u.deals??={};
 for(const item of r.deals.split(';').filter(Boolean)){
  const [id,n,target,at,stamp]=item.split(':');
  if(!plans.has(id)||!Number.isSafeInteger(+n)||!Number.isSafeInteger(+target)||!Number.isSafeInteger(+at))continue;
  let d=u.deals[id];
  if(d&&d.round>+n)continue;
  if(!d||d.round<+n||!d.posted){
   d=u.deals[id]={round:+n,received:+at,accepted:+at,read:true,posted:+at,stamp};
   dirty=true;
  }
  // Match the paid partnership to its game receipt. Retried deposits and
  // deleting the post never grant this round's permanent bonus twice.
  if(id==='snapmatic' && +n>=1 && +target>0 && +at>0 && /^[a-f0-9]{24}$/.test(stamp) && (u.snapRound||0)<+n){
   const bonus=100000+(parseInt(stamp.slice(0,10),16)+(+n*6271))%800001;
   u.bank+=bonus; u.snapRound=+n; d.bonus=bonus;
   const shot=u.posts.find(p=>p.sponsor===id&&p.time===+at);
   if(shot)shot.snapBonus=bonus;
   dirty=true;
  }
  const ok=r.paid>=+target;
  if(d.target!==+target||!!d.paid!==ok){d.target=+target;d.paid=ok;dirty=true}
  u.sponsorShots??={};
  if(!u.sponsorShots[stamp]){u.sponsorShots[stamp]=1;dirty=true}
 }
 const joined=returnFollows(),visits=socialVisits();
 if(dirty||joined||visits){
  save();
  if((joined||visits)&&mode==='news')activeNews=notifications();
  if(mode==='thread'||mode==='inbox'||((joined||visits)&&['following','followers','partners','showcase','news','creators','post'].includes(mode)))draw(selection,$('main')?.scrollTop||0);
 }
}
let settling=false;
async function settleDeals(){
 if(settling||!pk||!active)return;
 const user=u,k=owner;
 const jobs=inboxKeys().filter(id=>user.deals[id].posted&&!user.deals[id].target);
 if(!jobs.length)return;
 settling=true;
 try{
  await saving;
  for(const id of jobs){
   const d=user.deals[id];
   if(user!==u||owner!==k||!d||d.target)break;
   const r=await rpc('sponsor',k,id,d.round,d.posted,d.stamp,d.photo,d.fans);
   if(user!==u||owner!==k||r?.owner!==k)break;
   ++request;Wallet.receive(r);
   if(d.target){
    const fee=cash(plans.get(id).fee);
    note((d.bonus?'+'+number(d.bonus)+' followers · ':'')+fee+' added to earnings',3200);
   }
  }
 }catch(e){
   pk.log('Sponsor settlement pending: '+e.message);
   if(user===u)note('Deal saved · fee confirmation will retry on open');
 }finally{settling=false}
}
function offerRow(id,choose=false){
 const page=brands.get(id),p=plans.get(id),d=u.deals[id];
 const status=d.target||d.paid?'Earned':d.posted?'Pending':d.accepted?'Accepted':'Offer';
 return btn((choose?'attach:':'dm:')+id,emblem(page)+'<span><b>'+page.name+badge()+'</b><small>'+(id==='snapmatic'?d.bonus?'+'+number(d.bonus)+' followers':'+100K–900K followers':h(p.subject))+'</small></span><strong>'+cash(p.fee)+'<small>'+status+'</small></strong>','inboxRow'+(d.read?'':' unseen'));
}
function inbox(){
 const fans=Social.stats(u).fans;
 const next=[...plans.values()].find(p=>fans<p.min&&!u.deals?.[p.id]);
 const ids=inboxKeys().sort((a,b)=>{
  const rank=d=>d.target||d.paid?4:d.posted?3:d.accepted?0:!d.read?1:2;
  return rank(u.deals[a])-rank(u.deals[b])||Number(b==='snapmatic')-Number(a==='snapmatic')||u.deals[b].received-u.deals[a].received;
 });
 return header('Sponsorship DMs')+'<main class="inbox">'+
  '<section class="dealProgress"><b>'+number(fans)+' followers</b>'+
  (next?'<div><i style="width:'+Math.min(100,100*fans/next.min)+'%"></i></div><span>'+brands.get(next.id).name+' · '+number(next.min-fans)+' more to unlock</span>':'<span>All partners unlocked</span>')+'</section>'+
  (ids.length?ids.map(id=>offerRow(id)).join(''):'<h2>Your first offer is close</h2><p class="hint">At 75 followers, Vapid will message you here. Post photos or go live to grow your audience.</p>')+
  '</main>';
}
function thread(){
 const id=sub,d=u.deals[id],p=plans.get(id),b=brands.get(id);
 const message=(line,own=false)=>'<div class="message'+(own?' mine':'')+'">'+line+'</div>';
 const job=message(h(p.pitch))+(id==='snapmatic'?message('<b>'+cash(p.fee)+' + 100K–900K followers</b><br>Use a photo you haven’t sponsored before. We’ll add the bonus once we confirm your post.'):message('<b>'+cash(p.fee)+' for one post</b><br>Show '+h(p.subject)+'. Use a photo from your phone and tag us as a paid partner.'));
 const option=!d.accepted?btn('accept:'+id,'Accept '+cash(p.fee)+' offer','primary wide')+btn('back','Maybe later','soft wide'):
  !d.posted?btn('deliver:'+id,icon('plus',19)+'Choose photo','primary wide')+'<p class="hint">Use a saved shot, or take one with the phone camera and come back. '+(p.type==='snapmatic'?'Any subject works.':'Keep the product centered.')+'</p>':
  (getPost(d.post)?btn('post:'+d.post,'View sponsored post '+icon('arrow',16),'soft wide'):'')+
  btn('income','View earnings','soft wide')+(d.target||d.paid?'<p class="hint">New offer available 24 hours after your post.</p>':'');
 return header('@'+b.handle)+`<main class="threadDM">
  <section>${emblem(b)}<b>${b.name}${badge()}</b><small>${stamp(d.received)}</small></section>
  ${job}
  ${d.accepted?message("I'm in.",true):''}
  ${d.posted?message('Post shared',true)+message(d.target||d.paid?'Thanks for the feature. We added '+cash(p.fee)+' to your earnings.':'Thanks for the feature. We’re confirming your '+cash(p.fee)+' fee.'):''}
  ${d.bonus?message('<b>+'+number(d.bonus)+' followers</b><br>Your feature bonus is on your profile.'):''}
  <footer>${option}</footer></main>`;
}
function attachList(){
 return header('Paid partnership')+'<main>'+availableDeals().map(id=>offerRow(id,true)).join('')+'</main>';
}
function partnerButton(){
 if(draft.deal)return '<div class="attached">'+emblem(brands.get(draft.deal))+'<span>Paid partnership<br><b>@'+brands.get(draft.deal).handle+' · '+cash(plans.get(draft.deal).fee)+'</b></span>'+btn('detach','Remove','link')+'</div>';
 return availableDeals().length?btn('attachList',icon('mail',18)+'Add paid partnership','soft wide'):''; 
}
function paidTag(p){
 if(p?.tag&&!p.sponsor)return '<div class="sponsorTag">Tagged @'+brands.get(p.tag).handle+'</div>';
 const page=brands.get(p?.sponsor);
 return page?'<div class="sponsorTag">Paid partnership with @'+page.handle+'</div>':'';
}
function review(){
 const j=proposal,b=brands.get(j.id),p=plans.get(j.id);
 const title={waiting:'Checking the photo…',mismatch:'Try a clearer shot',used:'Already sponsored',ok:'Confirm your partner',failed:'Photo check unavailable'}[j.state];
 const details={waiting:'Checking the product on this device. Your photo stays local.',mismatch:'Center '+p.subject+' and get closer. A caption alone won’t qualify.',used:'Choose a different picture for this campaign.',ok:'Is this '+p.subject+'? The photo check recognizes the product category. You confirm the brand.',failed:'Try again or select another saved photo. Your deal stays open.'};
 if(j.id==='dazed')Object.assign(details,{waiting:'Checking your phone photo on this device.',ok:'Send this photo to @dazed for City Portfolio? The paid post earns $15,000 once confirmed.'});
 if(j.id==='snapmatic')Object.assign(details,{waiting:'Checking your camera photo on this device.',ok:'Share this shot with @snapmatic? Earn $25,000 and 100K–900K new followers when the deal is confirmed.'});
 return header('Photo check')+'<main class="review"><div class="preview">'+img(j.photo)+'</div><section><div>'+emblem(b)+'<b>'+b.name+badge()+'</b><strong>'+cash(p.fee)+'</strong></div><h1>'+title+'</h1><p>'+details[j.state]+'</p>'+
  (j.state==='ok'?btn('verifyDeal','Yes, tag @'+b.handle,'primary wide'):j.state==='failed'?btn('retryPhoto','Retry','primary wide'):'')+
  btn('back',j.state==='waiting'?'Cancel':'Go back','soft wide')+'</section></main>';
}
async function inspectProduct(id,photo,fromComposer=false,retry=false){
 if(!availableDeals().includes(id)||!mine().some(x=>x.id===photo)||!validId(photo))return;
 const job=proposal={id,photo,fromComposer,state:'waiting',creator:u};
 if(!retry)go('review','back');else draw('back');
 try{
  const ev=await photoEvidence('gallery/'+photo+'.jpg',plans.get(id).type==='snapmatic');
  if(proposal!==job||u!==job.creator||mode!=='review')return;
  const [best,score]=ev.ranks[0],category=plans.get(id).type;
  job.state=u.sponsorShots?.[ev.stamp]?'used':best===category&&score>=.235?'ok':'mismatch';
  job.stamp=ev.stamp;
  if(pk)pk.log('Product check '+job.state);
 }catch(e){
  job.state='failed';
  if(pk)pk.log('Product check failed '+String(e.message).slice(0,140));
 }
 if(proposal===job&&u===job.creator&&mode==='review')draw(job.state==='ok'?'verifyDeal':job.state==='failed'?'retryPhoto':'back');
}
function confirmProduct(){
 const j=proposal;if(mode!=='review'||!j||j.state!=='ok'||j.creator!==u||!availableDeals().includes(j.id))return;
 if(j.fromComposer){
  if(!draft||draft.photo!==j.photo)return;
  stack.pop();stack.pop();
 }else{
  stack.pop();
  draft={photo:j.photo,filter:0};
  fields={caption:'',place:u.profile.city};
 }
 draft.deal=j.id;draft.proof=j.stamp;proposal=null;mode='compose';sub='';draw('fx:'+draft.filter);
}
function publishDeal(){
 const id=draft.deal,d=u.deals[id],p=plans.get(id),fans=Math.max(d?.reach||0,Social.stats(u).fans),now=Date.now();
 if(submitting||!d?.accepted||d.posted||!p||fans<p.min||!mine().some(x=>x.id===draft.photo)||!draft.proof||u.sponsorShots?.[draft.proof]){
  note('This photo or offer is no longer eligible.');return;
 }
 submitting=true;
 const restore=JSON.stringify(u),logKey=key(owner);
 try{
  const shot=Social.publish(u,draft.photo,fields.caption,fields.place,draft.filter,now);
  Shares.mark(shot);shot.sponsor=id;setTag(shot,id);
  Object.assign(d,{posted:now,post:shot.id,photo:shot.photo,stamp:draft.proof,fans});
  u.sponsorShots??={};u.sponsorShots[draft.proof]=1;
  remember();u.rev=Math.max(now,(u.rev||0)+1);
  const stored=plain(u);localStorage.setItem(logKey,stored);
  if(localStorage.getItem(logKey)!==stored)throw Error('Storage unavailable');
 }catch(e){u=JSON.parse(restore);note('Save failed. No deal submitted.');return}
 finally{submitting=false}
 save();log('post');home('feed');note('Sponsored post shared');settleDeals();
}
function sponsorAction(a,b){
 switch(a){
 case 'inbox':$('#toast').hidden=true;offersNow();go('inbox');break;
 case 'dm':if(u.deals[b]){u.deals[b].read=true;save();go('thread','',b)}break;
 case 'accept':if(sub===b&&mode==='thread'&&!u.deals[b].accepted){u.deals[b].accepted=Date.now();u.deals[b].reach=Social.stats(u).fans;save();draw('deliver:'+b)}break;
 case 'deliver':if(availableDeals().includes(b)){go('roll','','sponsor:'+b);gallery()}break;
 case 'attachList':go('attachList');break;
 case 'attach':inspectProduct(b,draft.photo,true);break;
 case 'verifyDeal':confirmProduct();break;
 case 'retryPhoto':inspectProduct(proposal.id,proposal.photo,proposal.fromComposer,true);break;
 case 'detach':delete draft.deal;delete draft.proof;draw('attachList');break;
 default:return false;
 }
 return true;
}


// A changed value is a one-time target. Ordinary gains continue across app opens.
async function readFollowerTarget(){
 try{
  const r=await fetch('Followers.txt?ts='+Date.now(),{cache:'no-store'});
  if(!r.ok)return;
  const lines=(await r.text()).replace(/^\ufeff/,'').split(/\r?\n/);
  const name=owner==='j'?'Jason':'Lucia';
  const get=k=>lines.find(x=>x.trim().toLowerCase().startsWith(k.toLowerCase()+'=')||new RegExp('^\\s*'+k+'\\s*=','i').test(x))?.split('=')[1]?.trim();
  const val=get(name),rev=get(name+'Revision')||'1';
  if(!val)return;
  if(/^keep$/i.test(val)){if(u.followerTarget){delete u.followerTarget;save()}return}
  if(!/^(?:[0-9]{1,9}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(val)||!/^\d{1,9}$/.test(rev)){
   note('Check '+name+' in Followers.txt');return
  }
  const target=Number(val.replaceAll(',','')),stamp=target+'-'+rev;
  if(u.followerTarget===stamp)return;
  // bank in the original social simulator is a follower offset, separate from the BuckMe ledger.
  const earned=Social.stats({...u,bank:0}).fans;
  u.bank=target-earned;
  u.followerTarget=stamp;save();note(name+' · '+number(target)+' followers');
 }catch(e){if(pk)pk.log('Follower preferences unavailable')}
}

let u, owner, roll=[], mode='profile', sub='', draft,edit, postId, stack=[], fields={}, selection='', alertTimer, activeNews=[], saving=Promise.resolve(), writing=false, active=false, opening=false, forceSelect=false, lastSync=0, currentKeyboard=null, refreshing=false, readError=false;
const mine=()=>roll.filter(r=>r.id[0]===owner);
const current=()=>getPost(postId);
const key=k=>'snapplus.account.v1.'+k;
function note(t,duration=2300){
 const box=$('#toast');box.textContent=t;box.hidden=false;clearTimeout(alertTimer);alertTimer=setTimeout(()=>box.hidden=true,duration);
}
const rpc=(fn,...args)=>pk?pk.call('snap.'+fn,...args):Promise.reject(Error('App offline'));
const log=t=>{if(pk&&u)rpc('status',mine().length,u.posts.length,t).catch(()=>{});};
function decode(s,k){
 try{const m=JSON.parse(s);if(m&&m.key===k&&m.v===1&&m.profile&&Array.isArray(m.posts)&&m.posts.every(p=>validId(p.photo)&&p.photo[0]===k))return m}catch{}
}
// The local document and the small backup stay v1. Only large snapshots use volumes.
function createBackup(call,decode){
 const limit=1048576, part=1600, max=192000
 const header=/^2:([jl]):([1-9]\d*):([1-9]\d*):([a-f0-9]{8})$/
 const table=Uint32Array.from({length:256},(_,x)=>{
  for(let j=0;j<8;j++)x=(x>>>1)^((x&1)?0xedb88320:0)
  return x
 })
 function check(s){
  let c=-1
  for(let i=0;i<s.length;i++)c=(c>>>8)^table[(c^s.charCodeAt(i))&255]
  return ((~c)>>>0).toString(16).padStart(8,'0')
 }
 async function transform(bytes,zip){
  if(bytes.length>limit)throw Error('too large')
  const stream=zip?new CompressionStream('gzip'):new DecompressionStream('gzip')
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const out=[]
  let n=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if((n+=value.length)>limit){await reader.cancel();throw Error('too large')}
   out.push(value)
  }
  const output=new Uint8Array(n)
  let offset=0
  for(const chunk of out){output.set(chunk,offset);offset+=chunk.length}
  return output
 }
 async function encode(json){
  const bytes=await transform(new TextEncoder().encode(json),true)
  if(bytes.toBase64)return bytes.toBase64()
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
 }
 function binary(s){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
  const raw=atob(s),out=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
  return out
 }
 function valid(s,k){
  const doc=decode(s,k)
  return doc&&Number.isSafeInteger(doc.rev??0)&&(doc.rev??0)>=0?doc:null
 }
 async function legacy(k){
  let s=''
  for(let i=1;i<=19;i++){
   const a=await call('read',k,i)
   if(typeof a!=='string'||a.length>part)throw Error('legacy read')
   s+=a
   if(a.length<part)break
  }
  const doc=s?valid(s,k):null
  if(s&&!doc)throw Error('unrecognized v1')
  return {s,doc}
 }
 async function describe(k,index){
  const head=await call('volumeRead',k,index,0)
  if(head==='')return {index,rev:0,head}
  const m=typeof head==='string'&&head.match(header)
  if(!m||m[1]!==k||!Number.isSafeInteger(+m[2])||+m[3]>max)throw Error('unknown version')
  return {index,head,rev:+m[2],size:+m[3],crc:m[4]}
 }
 // A transport failure is not permission to reuse a slot. Only a deterministic
 // length or checksum mismatch triggers recovery. Keep writes strictly sequential.
 async function fetchSlot(k,row){
  const {head,index,rev,size,crc}=row
  const get=i=>call('volumeRead',k,index,i)
  const count=Math.ceil(size/part),pieces=[]
  for(let i=1;i<=count;i+=4){
   const batch=await Promise.allSettled(Array.from({length:Math.min(4,count-i+1)},(_,j)=>get(i+j)))
   for(const piece of batch){
    if(piece.status==='rejected')throw piece.reason
    if(typeof piece.value!=='string')throw Error('fragment read')
    pieces.push(piece.value)
   }
  }
  if(await get(0)!==head)throw Error('slot changed')
  if(pieces.some((s,i)=>s.length!==Math.min(part,size-i*part)))return null
  const s=pieces.join('')
  if(check(s)!==crc)return null
  const bytes=await transform(binary(s),false)
  const json=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  const doc=valid(json,k)
  if(!doc||doc.rev!==rev)throw Error('wrong account or revision')
  return {doc,json}
 }
 async function select(k,incoming=0){
  const {doc:old}=await legacy(k)
  const rows=[await describe(k,0),await describe(k,1)]
  rows.sort((a,b)=>b.rev-a.rev)
  const high=rows[0].rev
  if(incoming&&Math.max(old?.rev||0,high)>=incoming)throw Error('stale')
  const docs=old?[old]:[]
  let target=1,damaged=false,selected=null
  for(const row of rows){
   if(!row.rev)break
   if(selected&&selected.rev>row.rev)break
   const match=await fetchSlot(k,row)
   if(!match){damaged=true;continue}
   if(selected&&selected.json!==match.json)throw Error('equal revision conflict')
   if(old&&old.rev===row.rev&&JSON.stringify(old)!==match.json)throw Error('equal revision conflict')
   if(!selected){
    docs.push(match.doc)
    selected={rev:row.rev,json:match.json}
    target=1-row.index
   }
  }
  return {docs,high,damaged,target:high&&!selected?null:target}
 }
 async function write(k,rev,ascii,json){
  if(valid(json,k)?.rev!==rev||!rev||JSON.stringify(valid(ascii,k))!==json)throw Error('invalid snapshot')
  const extended=ascii.length>25600
  const s=extended?await encode(json):''
  if(s.length>max)throw Error('too large')
  const {target:index}=await select(k,rev)
  if(!extended){
   const n=Math.ceil(ascii.length/part)
   for(let i=0;i<n;i++)if(!await call('write',k,rev,i+1,n,ascii.slice(i*part,(i+1)*part)))throw Error('v1 write')
   if((await legacy(k)).s!==ascii)throw Error('v1 verify')
   return 'legacy'
  }
  if(index===null)throw Error('no intact slot')
  const head=['2',k,rev,s.length,check(s)].join(':')
  for(let i=0;i<s.length;i+=part)if(!await call('volumeWrite',k,index,head,i/part+1,s.slice(i,i+part)))throw Error('volume write')
  const stored=await describe(k,index)
  if(stored.head!==head||(await fetchSlot(k,stored))?.json!==json)throw Error('volume verify')
  return 'volume'
 }
 return {read:k=>select(k),write,valid,encode}
}

const vault=createBackup(async(...args)=>{
 let timer
 try{
  return await Promise.race([rpc(...args),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('Backup response timed out')),5000)
  })])
 }finally{clearTimeout(timer)}
},decode)
const floorRev=new Map(),blocked=new Set()
let publishing=false,epoch=0
function saveState(id){
 const box=document.getElementById('save-state')
 box.dataset.state=id
 box.textContent=(window.snapSaveZh||{
  pending:'Saving…',local:'Saved locally. Backup incomplete.',backup:'Backup only. Local storage unavailable.',
  failed:'Not saved. Keep this page open.',draft:'Post not saved. Draft kept. Try again.',
  large:'Saved with extended backup. Older versions need this local profile.',
  review:'Save could not be verified. Reopen before retrying.',recovered:'Recovered a previous backup. Check your posts.',
  unavailable:'Account unavailable. Reopen to retry.',ok:''
 })[id]
 box.hidden=id==='ok'
}
async function load(k){
 const own=k===owner
 let raw,local,unreadable=false,remote={docs:[],high:0}
 try{raw=localStorage.getItem(key(k));local=vault.valid(raw,k)}catch{unreadable=true}
 const unknown=raw!=null&&!local
 let failed=false
 if(pk)try{remote=await vault.read(k)}catch{failed=true}
 const docs=[local,...remote.docs].filter(Boolean).sort((a,b)=>(b.rev||0)-(a.rev||0))
 const best=docs[0]
 if(!own)return best||Social.fresh(k)
 const conflict=best&&docs.some(x=>x.rev===best.rev&&JSON.stringify(x)!==JSON.stringify(best))
 if(unknown||conflict||failed||unreadable||(remote.damaged&&!best)){
  blocked.add(k);saveState('unavailable')
  throw Error('Account unavailable')
 }else{
  blocked.delete(k)
  saveState(remote.damaged?'recovered':'ok')
  if(best&&best!==local)try{
   const json=JSON.stringify(best)
   localStorage.setItem(key(k),json)
   if(localStorage.getItem(key(k))!==json)throw Error()
  }catch{saveState('backup')}
  if(best===local&&local&&!remote.damaged&&(!pk||!remote.docs.some(x=>x.rev===local.rev)))saveState('local')
 }
 floorRev.set(k,Math.max(remote.high,best?.rev||0))
 return best||Social.fresh(k)
}
function persist(doc,requireLocal=false){
 const k=owner,session=epoch
 if(blocked.has(k)||doc.key!==k){saveState('unavailable');return {blocked:true}}
 const r=Math.max((doc.rev||0)+1,(floorRev.get(k)||0)+1,Date.now())
 doc.rev=r
 const ordered={v:doc.v,key:k,rev:r,...doc}
 const json=JSON.stringify(ordered),ascii=plain(ordered)
 if(!Number.isSafeInteger(r)||!vault.valid(json,k)){saveState('failed');return {blocked:true}}
 floorRev.set(k,r)
 let local=false,written=false
 try{
  const prev=localStorage.getItem(key(k))
  const existing=prev===null?null:vault.valid(prev,k)
  if(prev!==null&&(!existing||(existing.rev||0)>=r)){
   blocked.add(k);saveState('review');return {blocked:true}
  }
  localStorage.setItem(key(k),json)
  written=true
  local=localStorage.getItem(key(k))===json
 }catch{}
 if(!local&&requireLocal){
  if(written)blocked.add(k)
  saveState(written?'review':'failed');return {local:false}
 }
 saveState('pending')
 const receipt={local,written}
 const task=saving.then(async()=>{
  let result
  if(pk)try{result=await vault.write(k,r,ascii,json)}catch(error){
   if(error.message==='Backup response timed out')receipt.uncertain=true
   if(!local)try{
    const check=await vault.read(k)
    if(check.docs.some(x=>JSON.stringify(x)===json))result='confirmed'
    else if(check.docs.some(x=>x.rev>=r))receipt.uncertain=true
   }catch{receipt.uncertain=true}
  }
  if(session===epoch&&owner===k&&!blocked.has(k)&&floorRev.get(k)===r){
   saveState(local?(result==='legacy'?'ok':result?'large':'local'):result?'backup':'failed')
  }
  return result
 })
 saving=task.catch(()=>false)
 receipt.task=saving
 return receipt
}
function save(requireLocal=false){
 if(publishing||!u||u.key!==owner)return false
 remember()
 return !!persist(u,requireLocal).local
}
async function publishOrdinary(){
 if(publishing||!draft||u.key!==owner||blocked.has(owner))return
 const session=epoch,k=owner,original=u,form=draft
 publishing=true
 const wasInert=root.inert
 root.inert=true
 try{
  remember()
  const candidate=JSON.parse(JSON.stringify(u))
  const shot=Social.publish(candidate,form.photo,fields.caption,fields.place,form.filter)
  Shares.mark(shot);setTag(shot,form.tag||captionTag(shot.caption))
  const receipt=persist(candidate)
  if(receipt.blocked)return
  const durable=receipt.local||await receipt.task
  if(session!==epoch||k!==owner||original!==u||form!==draft)return
  if(!durable){
   if(receipt.written||receipt.uncertain){blocked.add(k);saveState('review')}
   else saveState('draft')
   return
  }
  u=candidate
  log('post');home('feed')
  note(shot.tag?'Reposted by @'+brands.get(shot.tag).handle:'Posted to Snapmatic+',1600)
 }catch{
  if(session===epoch&&owner===k){blocked.add(k);saveState('review')}
 }finally{publishing=false;root.inert=wasInert}
}

async function gallery(){
 if(refreshing)return;
 refreshing=true;
 try{
  const resp=await fetch('gallery.json?ts='+Date.now(),{cache:'no-store'});
  if(!resp.ok)throw Error('Gallery unavailable');
  const list=await resp.json();
  const next=list.filter(r=>validId(r.id)&&Number.isFinite(r.t)).sort((a,b)=>b.t-a.t);
  const changed=readError||next.map(r=>r.id).join()!==roll.map(r=>r.id).join();
  readError=false;roll=next;lastSync=Date.now();
  if(changed&&active&&['roll','profile'].includes(mode)){draw(selection);log('refresh')}
 }catch{readError=true}finally{refreshing=false}
}
async function checkClock(){
 const now=new Date();let hour=now.getHours(),minute=now.getMinutes();
 if(pk)try{const c=await pk.call('clock');if(Number.isFinite(c.hour)&&Number.isFinite(c.minute))({hour,minute}=c)}catch{}
 $('time').textContent=(hour%12||12)+':'+String(minute).padStart(2,'0');
}
async function open(k){
 if(air){clearInterval(air.beat);air=null}proposal=null;
 if(opening)return;opening=true;++epoch;
 try{
 active=false;
 checkClock();
 const rollReady=gallery();
 let who=k;
 if(!who&&pk)try{who=await rpc('owner')}catch{}
 if(!who||!['l','j'].includes(who)){
   who=roll[0]?.id[0]||'j';forceSelect=true;
 }
 await saving;owner=who;payout=null;++request;u=await load(owner);await Promise.all([rollReady,loadOutside()]);
 active=true;stack=[];cursor=0;mode=forceSelect?'accounts':'discover';forceSelect=false;sub='';draft=null;edit=null;fields={};postId=null;
 await readFollowerTarget();Victory.restore();syncSocial();Spotlight.sync();await Cover.sync(false);Ballot.sync();spotLikes();offersNow(true);checkPay();draw(mode==='discover'?'discover':'owner:'+owner);log('ready');if(pk)rpc('status',mine().length,shots.size,'npcs').catch(()=>{});
 }finally{opening=false}
}
function go(next,focus='',arg=''){
 stack.push({mode,sub,y:$('main')?.scrollTop||0,focus:selection,id:postId});
 mode=next;sub=arg;
 if(next==='news'){activeNews=notifications();u.seen=Date.now();save()}
 if(next==='post')postId=arg;
 draw(focus);
}
function home(next='profile',focus=''){
 Cover.tick();
 stack=[];cursor=0;mode=next;sub='';postId=null;fields={};draft=null;edit=null;
 if(next==='news'){activeNews=notifications();u.seen=Date.now();save()}
 if(next==='feed')homePriority=new Set(followed());
 draw(focus);
}
function back(){
 if(mode==='review'){proposal=null;freeScan()}
 if(mode==='onAir'){endAir();return}
 if(mode==='finished'&&Date.now()-lastEnd<270)return;
 if(!stack.length){
  if(browsing()&&tabKeys[tabsAt]!==mode)switchTab(tabKeys.indexOf(mode)-tabsAt);
  else if(!['feed','discover','profile','news'].includes(mode))home();
  else{if(pk)pk.close();else note('Back to phone')}
  return;
 }
 const v=stack.pop();mode=v.mode;sub=v.sub;postId=v.id;
 draw(v.focus,v.y);
}
function header(title,right='',arrow=true){
 return `<header>${arrow?small('back','back','Back'):'<b class="brand">Snapmatic<em>+</em></b>'}${arrow?'<strong>'+h(title)+'</strong>':''}<div class="right">${right}</div></header>`;
}
let cursor=0;
function navbar(){
 const fresh=Ballot.fresh()||!!unopened()||notifications().some(a=>a.fresh);
 return '<nav>'+[['feed','home','Home'],['discover','eye','Explore'],['new','plusbox','New post'],['news','heart','Activity'],['profile','person','Profile']].map(([act,n,t])=>navButton(act,n,t,fresh)).join('')+'</nav>';
}
// Outside accounts are local. Only published posts are visible across characters.
let outside=[],tabsAt=1,tabKeys=['feed','discover','new','news','profile'];
const browsing=()=>mode==='feed'||mode==='discover';
// Only explicitly imported Snapmatic screenshots are NPC material.
// A random seed is assigned once per import, keeping authors and saved replies stable.
const shots=new Map();
const byTopic={
 beach:['coco.coast','rivera.sun','palmclub.mia','marisol.vc','lola.splash','vivbythebay','nikki.offline','sofiasunsets'],
 cars:['roadwork.305','parkinglotleo','midnight.shift','isla.garage','street.sofi','cityshift'],
 night:['moonrise.vc','doorlist.dani','clubhour','rio.afterdark','pastmidnight'],
 food:['twoforks','baybites','leons.lunch','dinneratnine','cravecity'],
 travel:['sundayatlas','leonidaloop','airtime.ken','vicecitywalks','cityside.vee'],
 style:['madebymari','looksbyizzy','sol.style','vivi.studio','drew.archive'],
 life:['noah.vice','flor.daily','leo.jpeg','ria.bay','breeonline','cruz.sun','glow.toni']
};
function createNpc(r){
 const seed=r.seed, roster=byTopic[r.topic]||byTopic.life;
 const handle=roster[seed%roster.length],verified=seed%4===0||seed%7===0;
 const max=verified?13000+seed%83000:53+seed%7600;
 return {id:r.id,photo:r.id,creator:{name:handle,handle,avatar:r.id},verified,guest:true,
  seed,max,n:5+(seed%10),time:r.time-43200000-(seed%39600)*1000,
  caption:r.caption.slice(0,220),place:r.place.slice(0,40),topic:r.topic,filter:0,fans:0};
}
// Map the selected photo quadrilateral to a square in the handset renderer.
// Output is a CSS matrix; the source screenshot never gets rewritten.
function mapSquare(q){
 const dest=[[0,0],[720,0],[720,720],[0,720]],a=[];
 for(let i=0;i<4;i++){
  const x=q[i*2],y=q[i*2+1],[u,v]=dest[i];
  a.push([x,y,1,0,0,0,-x*u,-y*u,u],[0,0,0,x,y,1,-x*v,-y*v,v]);
 }
 for(let i=0;i<8;i++){
  let pivot=i;
  for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[pivot][i]))pivot=j;
  [a[i],a[pivot]]=[a[pivot],a[i]];
  const div=a[i][i];if(Math.abs(div)<1e-9)return null;
  for(let j=i;j<=8;j++)a[i][j]/=div;
  for(let j=0;j<8;j++)if(j!==i){
   const k=a[j][i];for(let l=i;l<=8;l++)a[j][l]-=k*a[i][l];
  }
 }
 const [A,B,C,D,E,F,G,H]=a.map(row=>row[8]);
 const sign=1+q[0]*G+q[1]*H<0?-1:1;
 return [A,D,0,G,B,E,0,H,0,0,1,0,C,F,0,1].map(n=>n*sign).join(',');
}
function photoWindow(id,cls){
 const r=shots.get(id);
 return `<span class="npcFrame ${cls}"><span class="npcSquare"><img alt="Snapmatic photo" draggable="false" src="snapshots/${r.file}" style="width:${r.width}px;height:${r.height}px;transform:matrix3d(${r.matrix})"></span></span>`;
}
function sizePhotos(){
 for(const el of document.querySelectorAll('.npcFrame')){
  const scale=Math.max(el.clientWidth,el.clientHeight)/720;
  el.firstElementChild.style.transform='translate(-50%,-50%) scale('+scale+')';
 }
}
function shuffle(items){
 const arr=items.slice();
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 return arr;
}
let npcRotation=[],peers=[],adRotation=[],homePriority=new Set();
function rotate(){
 const old=npcRotation[0]?.id;
 npcRotation=shuffle(outside.filter(p=>!p.originalReplies&&!p.brand));
 const prev=adRotation[0]?.id;
 const adFirst=[],adMore=[];
 for(const page of shuffle([...publicPages.values()])){
  const ids=shuffle(page.posts);
  adFirst.push(getPost(ids[0]));
  for(const id of ids.slice(1))adMore.push(getPost(id));
 }
 adRotation=adFirst.concat(shuffle(adMore));
 if(prev&&adRotation[0]?.id===prev)adRotation.push(adRotation.shift());
 const memory='snapplus.first.'+owner;
 let last=old;
 try{last=last||localStorage.getItem(memory)}catch{}
 if(npcRotation.length>1&&npcRotation[0].id===last)npcRotation.push(npcRotation.shift());
 if(npcRotation.length)try{localStorage.setItem(memory,npcRotation[0].id)}catch{}
}
async function loadOutside(){
 const peer=await load(owner==='j'?'l':'j');
 peerProfile=peer.profile;peerFans=Social.stats(peer).fans;peerDeals=peer.deals||{};
 peers=peer.posts.map(p=>({...p,id:'peer-'+p.id,creator:peer.profile,verified:Social.stats(peer).fans>=10000,guest:true,originalReplies:p.replies}));
 let records=[];
 try{
  const res=await fetch('snapshots/posts.json?t='+Date.now(),{cache:'no-store'});
  if(res.ok)records=await res.json();
 }catch{}
 shots.clear();outside=peers.concat(pressPosts());Ballot.restore(u,peer);
 Spotlight.restore(u,peer);
 Cover.restore(u,peer);
 await HomeSales.restore();
 for(const r of Array.isArray(records)?records:[]){
  if(!r||!/^snap[a-f0-9]{20}$/.test(r.id)||typeof r.file!=='string'||!r.file.startsWith(r.id+'.')||!/^snap[a-f0-9]{20}\.(png|jpe?g)$/.test(r.file)||shots.has(r.id))continue;
  if(![r.width,r.height,r.seed,r.time].every(x=>Number.isSafeInteger(x)&&x>0)||!Array.isArray(r.corners)||r.corners.length!==8||!r.corners.every(Number.isFinite))continue;
  if(typeof r.caption!=='string'||typeof r.place!=='string'||!Object.hasOwn(byTopic,r.topic))continue;
  r.matrix=mapSquare(r.corners);if(!r.matrix)continue;
  shots.set(r.id,r);outside.push(createNpc(r));
 }
 for(const p of outside){
  const reaction=u.social?.[p.id]||{};
  p.liked=!!reaction.liked;p.saved=!!reaction.saved;p.replies=reaction.replies||[];p.hearts=reaction.hearts||[];
 }
 Shares.reconcile(peer);
 rotate();
}
function remember(){
 // Keep prior interaction records separate, even if their old photos aren't in this feed.
 u.social=u.social||{};
 for(const p of outside){
  if(p.liked||p.saved||p.replies.length||p.hearts.length)u.social[p.id]={liked:p.liked,saved:p.saved,replies:p.replies,hearts:p.hearts};
  else delete u.social[p.id];
 }
}
function timeline(){
 const own=u.posts.slice(),other=peers.slice(),people=npcRotation.slice(),rows=[];
 if(mode==='discover'&&people.length)rows.push(people.shift());
 while(own.length||other.length||people.length){
  if(own.length)rows.push(own.shift());
  if(people.length)rows.push(people.shift());
  if(other.length)rows.push(other.shift());
  if(people.length)rows.push(people.shift());
 }
 const result=rows.splice(0,mode==='discover'?2:1);
 const ads=adRotation.slice();
 if(mode==='feed'&&homePriority.size)ads.sort((a,b)=>Number(Vine.priority(b))-Number(Vine.priority(a)));
 ads.unshift(...Ballot.winners());
 Spotlight.posts().forEach((p,i)=>ads.splice(4*i,0,p));
 Cover.cards().forEach((p,i)=>ads.splice((Date.now()-p.time<86400000?0:8)+5*i,0,p));
 HomeSales.mix(ads);
  while(rows.length||ads.length){
  if(ads.length)result.push(ads.shift());
  result.push(...rows.splice(0,2));
 }
 let offset=3;
 for(const src of sharedPosts().slice(0,8)){
  result.splice(Math.min(result.length,offset),0,{...src,brandCopy:true});
  offset+=4;
 }
 return result;
}
function navButton(act,n,t,fresh){
 const text=icon(n,act==='discover'?23:22,mode===act&&act!=='new')+(act==='news'&&fresh?'<i class="dot"></i>':'');
 const cls='nav '+(mode===act?'on ':'')+(browsing()&&tabKeys[tabsAt]===act?'chosen':'');
 return browsing()?`<div class="${cls}" role="button" aria-label="${t}" data-act="${act}">${text}</div>`:btn(act,text,cls,t);
}
function switchTab(delta){
 tabsAt=(tabsAt+delta+tabKeys.length)%tabKeys.length;
 document.querySelectorAll('nav [data-act]').forEach(b=>b.classList.toggle('chosen',b.dataset.act===tabKeys[tabsAt]));if(book.active)book.paint();
}
function navigate(dir){
 if(book.held)return;
 if(!active||!browsing())return;
 if(dir==='up'||dir==='down')step(dir==='up'?-1:1);
 if(!book.active&&(dir==='left'||dir==='right'))switchTab(dir==='left'?-1:1);
}

const isVerified=()=>Social.stats(u).fans>=10000;
const badge=()=>'<svg class="verifiedIcon" role="img" aria-label="Verified" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="M12 1.6 15.1 4 19.3 4.4 19.9 8.4 22.4 11.6 20.2 15.1 19.7 19.2 15.6 19.9 12.1 22.5 8.8 20.2 4.6 19.7 4 15.5 1.5 12.3 3.8 8.9 4.4 4.8 8.4 4Z"/><path d="m7.5 12.4 2.8 2.7 6.4-6.3"/></svg>';

function stream(){
 tabsAt=tabKeys.indexOf(mode);
 const list=timeline();
 cursor=Math.max(0,Math.min(list.length-1,cursor));
 if(!list.length)return '<main class="noShots">'+blank('No photos yet','Take a picture with your phone camera and save it.','view','Open camera roll')+'</main>'+navbar();
 const shot=list[cursor],preview=false,next=list.length>1?list[(cursor+1)%list.length]:null;
 if(shot.brandCopy)return repostCard(shot,next);
 const m=preview?{likes:0,comments:0}:Social.count(shot);
 const who=shot.creator||u.profile;
 const text=preview?'Only you can see this photo. Select it to add a caption and post.':shot.caption;
 const by=avatar(who.avatar?who:{...who,avatar:shot.photo})+'<b>@'+h(who.handle)+'</b>'+((shot.guest?shot.verified:isVerified())?badge():'');
 const meta=`<div class="by">${by}${shot.brand&&follows(shot.brand)?'<small class="relation">Following</small>':''}</div>${Vine.byline(shot)+paidTag(shot)+PhotoTags.byline(shot)}<p>${h(text)}</p><div class="numbers">${icon('heart',22,shot.liked)}<span ${preview?'':'data-likes="'+shot.id+'"'}>${format(m.likes)}</span>${icon('chat',22)}<span ${preview?'':'data-comments="'+shot.id+'"'}>${m.comments+shot.replies.length+(shot.originalReplies?.length||0)}</span><span class="viewMetric" aria-label="Views">${icon('views',21)+viewCount(shot)}</span></div>`;
 const card=btn('view','<div class="squareShot">'+img(shot.photo,'',shot.filter)+'</div><div class="meta">'+meta+'</div>','snap','Open '+(preview?'camera photo':'post'));
 return `<main class="stream">${card}${next?'<div class="peek" data-act="next">'+img(next.photo,'',next.filter)+'</div>':'<div class="endcap"></div>'}</main>`+navbar();
}
let scrolled=false;
function step(way){
 const list=timeline();if(!list.length)return;
 if(way>0&&cursor===list.length-1&&(npcRotation.length>1||adRotation.length>1))rotate();
 cursor=(cursor+way+list.length)%list.length;
 if(!scrolled&&pk){scrolled=true;rpc('status',mine().length,list.length,'scroll').catch(()=>{})}
 draw('view');
 $('.stream').classList.add(way>0?'forward':'reverse');
}
function recents(){
 const list=mine().slice(0,3);
 if(!list.length)return blank('Share your first photo','Save a shot with the phone camera, then choose New post.','new','Open camera roll');
 return `<section class="recents"><div class="heading"><b>Camera roll</b>${btn('new','See all '+icon('arrow',15),'link')}</div><div class="grid">${list.map((r,i)=>btn('quick:'+r.id,img(r.id),'tile','Post photo '+(i+1))).join('')}</div></section>`;
}
// Snapmatic+ Live uses the game's camera and a local audience. Only completed rewards persist.
const number=n=>Math.floor(n||0).toLocaleString('en-US');
const liveLink=()=>btn('goLive',icon('cast',19)+'Go live','castLink');
const elapsed=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
let air=null,recap=null,lastEnd=0;
function studio(){
 const p=u.profile;
 return header('Go live')+`<main class="studio">
  <div class="studioArt">${avatar(p,'big')}<span>${icon('cast',17)} LIVE</span></div>
  <h1>@${h(p.handle)}${isVerified()?badge():''}</h1>
  <p>Go live with your game camera. The audience and verified guests are simulated. Nothing is recorded or shared online.</p>
  <div class="lensHelp"><div>Move camera<b>Right stick / Arrows</b></div><div>Flip camera<b>X / F</b></div><div>Hide chat<b>Y / H</b></div><div>End live<b>B / Backspace</b></div></div>
  ${btn('startLive',icon('cast',22)+'Start live','primary startCast')}
  <small>Start on foot in selfie view</small></main>`;
}
function onAir(){
 return header('Snapmatic Live','',false)+'<main class="studio onAir"><div class="studioArt">'+avatar(u.profile,'big')+'<span>LIVE</span></div><h1 id="timer">Opening camera…</h1><p id="watching"></p>'+btn('endLive','End live','soft wide danger')+'</main>';
}
function finished(){
 const m=recap;
 const list=(m.guests||'').split('|').filter(Boolean);
 return header('Live ended')+`<main class="studio">
  <div class="summaryTime">${icon('cast',25)}${elapsed(m.sec)}</div>
  <h1>${number(m.peak)} peak viewers</h1>
  <p>${number(m.likes)} likes · +${number(m.follows)} followers</p><p><b class="tipTotal">${cash(m.tips)} in live gifts</b></p>
  ${list.length?'<section class="visitors"><strong>Verified guests</strong>'+list.map(visitor).join('')+'</section>':''}
  ${m.reason&&m.reason!=='ended'?'<p>Live stopped · '+h(m.reason)+'</p>':''}
  ${btn('dismiss','Done','primary wide')}</main>`;
}
function refreshAir(m){
 if(!air||air.id!==m?.id||mode!=='onAir')return;
 $('#timer').textContent=elapsed(m.sec);
 $('#watching').textContent=number(m.viewers)+' watching · '+number(m.likes)+' likes · '+cash(m.tips)+' gifts';
}
function finishAir(m){
 if(!air||air.id!==m?.id||air.who!==owner)return;
 clearInterval(air.beat);air=null;lastEnd=Date.now();recap=m;
 if(Number.isSafeInteger(m.follows)&&m.follows>0){u.bank+=m.follows;returnFollows();save()}
 mode='finished';draw('dismiss');checkPay();
}
function failedAir(id,message){
 if(air?.id!==id)return;
 clearInterval(air.beat);air=null;mode='studio';draw('startLive');
 note(message||'Camera unavailable. Try again on foot.',3400);
}
async function startAir(){
 if(air||mode!=='studio')return;
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
 air={who:owner,id};mode='onAir';draw('endLive');
 try{
  if(returnFollows())save();
  const friends=[...creators.keys()].filter(followsMe).join(',');
  const m=await rpc('liveStart',id,u.profile.handle,Social.stats(u).fans,false,owner,friends);
  if(!air||air.id!==id)return;
  if(m?.id!==id)throw Error('Camera unavailable');
  refreshAir(m);
  air.beat=setInterval(async()=>{
   if(air?.id!==id||air.busy||air.stopping)return;
   air.busy=true;
   try{
    const pulse=await rpc('livePing',id);
    if(!pulse)failedAir(id,'Live session ended');else refreshAir(pulse);
   }catch{endAir()}finally{if(air?.id===id)air.busy=false}
  },1500);
 }catch(e){
  rpc('liveEnd',id).catch(()=>{});
  failedAir(id,/foot|overlay/i.test(e.message)?e.message:'Camera unavailable. Try again on foot.');
 }
}
async function endAir(){
 if(!air||air.stopping)return;
 const id=air.id;air.stopping=true;
 try{const m=await rpc('liveEnd',id);if(m)finishAir(m);else failedAir(id,'Live session ended')}
 catch{failedAir(id,'Lost camera connection')}
}
if(pk)pk.on('snap.ended',finishAir);
const viewCount=(p,full=false)=>'<span class="viewValue" data-views="'+p.id+'"'+(full?' data-full="yes"':'')+'>'+(full?number:format)(Social.views(p))+'</span>';
function analytics(){
 const now=Date.now(),a=Social.insights(Shares.page(),now),shared=a.total-Social.reach30(u,now),top=Math.max(1,...a.days);
 const date=n=>new Date(now-n*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric'});
 return header('Views')+`<main class="analytics">
 <div class="period">Last 30 days<span>${date(30)} – ${date(0)}</span></div>
 <h1>${number(a.total)}</h1><p>Post views</p>${shared?'<p class="shareLine"><b>'+number(shared)+'</b> from features and tags</p>':''}
 <div class="bars" aria-label="Daily views, oldest first">${a.days.map((n,i)=>'<i title="'+date(29-i)+' · '+number(n)+'" style="height:'+(n?Math.max(3,100*n/top):0)+'%"></i>').join('')}</div>
 <div class="axis"><span>${date(30)}</span>Today</div>
 <div class="period">Top posts<span>Views in period</span></div>
 ${a.posts.map(Shares.row).join('')}
 ${a.archived?'<div class="period">Past posts and tags<span>'+number(a.archived)+'</span></div>':''}
 ${!a.total?'<p class="hint">Share a photo to start getting views.</p>':''}
 <p class="hint">Views on your own posts and posts that tag you count toward earnings. Reposts count once. Live viewers are separate.</p></main>`;
}
// Tagged is a view over published posts, never a second copy in a save or payout ledger.
const Tagged=(()=>{
 function list(k){
  const entries=new Map();
  for(const p of [...u.posts,...outside]){
   if(Shares.taggedTo(p,k))entries.set(p.id,{p,by:p.creator||u.profile,time:p.time});
  }
  // Reposts credit the original photographer. Prefer the brand's presentation
  // when the same publication also explicitly tags its author.
  for(const p of sharedPosts()){
   if((p.guest?(owner==='j'?'l':'j'):owner)!==k)continue;
   entries.set(p.id,{p,by:brands.get(p.tag),time:p.tagged||p.time,repost:true});
  }
  return [...entries.values()].sort((a,b)=>b.time-a.time||a.p.id.localeCompare(b.p.id));
 }
 function tabs(own){
  const tab=(name,glyph,label)=>{
   const selected=name===(sub||'grid');
   return btn(name,icon(glyph,17)+label,selected?'on':'').replace('<button ','<button aria-pressed="'+selected+'" ');
  };
  return '<div class="tabs profileTabs" role="group" aria-label="Profile photos">'+tab('grid','grid','Posts')+tab('tagged','peopleTag','Tagged')+(own?tab('saved','bookmark','Saved'):'')+'</div>';
 }
 function grid(k){
  const items=list(k);
  if(!items.length)return blank('No tagged posts yet',k===owner?'Photos people tag you in will appear here.':'Photos people tag this profile in will appear here.','','','peopleTag');
  return '<div class="grid taggedGrid">'+items.map(({p,by,repost})=>{
   const handle='@'+by.handle;
   const credit='<span class="tagPublisher">'+(repost?icon('reshare',14):'')+'<span>'+h(handle)+'</span></span>';
   return btn((repost?'featured:':'post:')+p.id,img(p.photo,'',p.filter)+credit,'tile',(repost?'Open repost by ':'Open post by ')+handle);
  }).join('')+'</div>';
 }
 function select(name,y){
  if(mode!=='profile'&&(mode!=='otherProfile'||name==='saved'))return;
  sub=name==='grid'?'':name;
  draw(name,y);
  const main=$('main'),bar=$('.profileTabs');
  if(name==='tagged')main.scrollTop+=bar.getBoundingClientRect().top-main.getBoundingClientRect().top-5;
 }
 return {tabs,list,grid,select};
})();
function profile(){
 const p=u.profile, total=Social.stats(u),pin=u.posts.find(a=>a.id===u.pin);
 const saved=sub==='saved',list=saved?[...u.posts,...outside].filter(a=>a.saved):pin?[pin,...u.posts.filter(a=>a!==pin)]:u.posts;
 const cover=img(p.cover||u.posts[0]?.photo);
 return header('',envelope()+liveLink()+small('accounts','menu','Accounts and help'),false)+`<main>
 <div class="cover">${cover||'<div class="sun"></div><div class="hills"></div>'}</div>
 <section class="identity"><div class="line">${avatar(p,'big')}
 <div class="totals">${myCounts(total)}</div></div>
 <h1>${h(p.name)}${isVerified()?badge():''}${Victory.trophy(owner)}</h1><div class="sub">@${h(p.handle)}${p.city?' · '+h(p.city):''}</div>
 ${p.bio?'<p>'+h(p.bio)+'</p>':''}
 ${btn('analytics',icon('views',20)+'<b><span data-reach>'+number(Social.reach30(Shares.page()))+'</span> views</b><small>Last 30 days</small>'+icon('arrow',16),'homeViews')}
 <div class="revenueRow">${btn('income','Earnings <b data-balance>'+Wallet.label()+'</b>')+btn('partners','Brands & teams')+btn('creators','Influencers')}</div>
 <div class="row">${btn('new',icon('plus',18)+'New post','primary')+btn('edit',icon('edit',16)+'Edit profile','soft')}</div></section>
 ${u.vineRace?Ballot.link():''}
 ${Tagged.tabs(true)}
 ${sub==='tagged'?Tagged.grid(owner):list.length?'<div class="grid">'+list.map(a=>btn('post:'+a.id,img(a.photo,'',a.filter)+(saved?'':'<span class="tileViews">'+icon('views',15)+viewCount(a)+'</span>')+(u.pin===a.id?'<i class="pinned">'+icon('pin',14,true)+'</i>':''),'tile','Open post')).join('')+'</div>':saved?blank('Nothing saved','Tap the bookmark on a post to keep it here.','','','bookmark'):recents()}
 </main>`+navbar();
}
function picker(){
 const list=mine(),action=sub.startsWith('sponsor:')?'Partner photo':sub==='avatar'?'Profile photo':sub==='cover'?'Cover photo':'New post';
 return header(action,small('refresh','refresh','Refresh'))+`<main>${sub==='new'?liveLink():''}<div class="heading"><b>Camera roll</b><span>${owner==='j'?'Jason':'Lucia'} · ${list.length}</span></div>
 ${list.length?'<div class="photos">'+list.map((a,i)=>btn('pick:'+a.id,img(a.id)+(i===0?'<span class="recent">Latest</span>':''),'tile','Use photo '+(i+1))).join('')+'</div>':blank(readError?'Camera roll unavailable':'Your camera roll is empty',readError?'Open the game again to load the gallery plugin, then refresh.':'Save a shot with the phone camera, then return here.','refresh','Refresh')}
 ${['sponsor:snapmatic','sponsor:dazed'].includes(sub)?'<p class="hint">Pick a phone photo you haven’t sponsored before.</p>':sub.startsWith('sponsor:')?'<p class="hint">Center '+h(plans.get(sub.slice(8)).subject)+' in your photo.</p>':sub==='new'?'<p class="hint">New shots appear here after you save them in the phone camera.</p>':btn('removeImage','Use default','soft inset')}</main>`;
}
function field(k,label,max){
 const v=fields[k]||'';
 return `<label>${h(label)}<span class="chars" id="n-${k}">${v.length}/${max}</span></label><div class="field">${max>80?`<textarea data-key="${k}" aria-label="${h(label)}" maxlength="${max}" rows="3">${h(v)}</textarea>`:`<input type="text" data-key="${k}" aria-label="${h(label)}" maxlength="${max}" value="${h(v)}">`}${btn('keyboard:'+k,icon('key',19),'soft','On-screen keyboard')}</div>`;
}
const editHint='<p class="hint">Highlight a field and type on your PC. Press Enter to finish. For the D-pad, select the keyboard icon.</p>';
function editor(){
 return header('Edit profile',btn('apply','Save','link'))+`<main class="pad">
 <div class="pre">${img(edit.cover)||'<div class="sun"></div>'}${avatar(edit,'big')}</div>
 <div class="row">${btn('pic:avatar','Change photo','soft')+btn('pic:cover','Change cover','soft')}</div>
 ${field('name','Display name',28)+field('handle','Username',22)+field('bio','Bio',130)+field('city','Location',36)}
 <label>Profile color</label><div class="colors">${colors.map((c,i)=>btn('color:'+i,`<i style="background:${c}">${i===edit.color?icon('check',17):''}</i>`,'swatch','Color '+(i+1))).join('')}</div>
 ${btn('apply','Save changes','primary wide')+editHint}</main>`;
}
function compose(){
 return header('New post',btn('share','Share','link'))+`<main><div class="preview">${img(draft.photo,'',draft.filter)}</div>
 <div class="effects">${filters.map((f,i)=>btn('fx:'+i,f,i===draft.filter?'on':'')).join('')}</div>
 <section class="pad">${draft.deal?partnerButton():tagButton(draft.tag)+partnerButton()}${field('caption','Caption',220)+field('place','Location',40)}${btn('share','Post to @'+h(u.profile.handle),'primary wide')+editHint}</section></main>`;
}
function card(p,detail=false){
 const who=p.creator||u.profile,info=Social.count(p),n=info.comments+p.replies.length+(p.originalReplies?.length||0);
 return `<article><div class="author">${avatar(who)}<div><strong>@${h(who.handle)}${(p.guest?p.verified:isVerified())?badge():''}</strong><small>${h(p.place||who.city)}${p.place||who.city?' · ':''}${stamp(p.time)}</small></div>
 ${p.brand?btn('showcase:'+p.brand,'View profile','visit'):p.guest?'':detail?small('options','more','Post options'):small('post:'+p.id,'arrow','Open')}</div>
 ${detail?'<div class="preview">'+img(p.photo,'',p.filter)+'</div>':btn('post:'+p.id,img(p.photo,'',p.filter),'preview','Open photo')}
 <div class="react">${btn('like:'+p.id,icon('heart',21,p.liked)+'<b data-likes="'+p.id+'">'+format(info.likes)+'</b>',p.liked?'liked':'')+btn(detail?'reply':'post:'+p.id,icon('chat',21)+'<b data-comments="'+p.id+'">'+format(n)+'</b>','')+btn('bookmark:'+p.id,icon('bookmark',21,p.saved),'push','Save post')}</div>
 ${p.caption?'<p class="caption">'+h(p.caption)+'</p>':''}
 ${Vine.credits(p)+Shares.tag(p)+(detail?Dazed.read(p):'')+taggedUnder(p)+endorsements(p)}<div class="postViews">${icon('views',18)+viewCount(p,true)} views</div>
 <div ${p.guest?'hidden':''} class="performance" data-fans="${p.id}">${p.viral?'Trending · ':''}+${format(info.follows+(p.snapBonus||0))} followers from this post</div></article>`;
}
function discussion(p){
 const messages=p.sale?HomeSales.replies(p):p.brand==='homestead'&&campaigns.has(p.id)?Homestead.replies(p):Dazed.replies(p),replies=p.replies;
 return verifiedReplies(p)+messages.map(c=>`<div class="comment">${fanface(c.by)}<div><b>@${h(c.by)}</b><p>${h(c.text)}</p>${btn('at:'+c.i,'Reply','link')}</div>${btn('heart:'+c.i,icon('heart',17,p.hearts.includes(c.i)),'push '+(p.hearts.includes(c.i)?'liked':''),'Like comment')}</div>`).join('')+
 (p.originalReplies||[]).map(c=>`<div class="comment">${avatar(p.creator)}<div><b>@${h(p.creator.handle)}</b><p>${h(c)}</p></div></div>`).join('')+
 replies.map(c=>`<div class="comment self">${avatar(u.profile)}<div><b>@${h(u.profile.handle)}</b><p>${h(c)}</p></div></div>`).join('')+
 (!messages.length&&!replies.length&&!Object.keys(p.vipComments||{}).length?'<p class="hint">New comments will appear here.</p>':'');
}
function post(){
 const p=current();
 return header(p.guest?'Post':'Your post')+'<main>'+card(p,true)+'<section class="thread"><div class="heading"><b>Comments</b>'+btn('reply','Add comment','link')+'</div><div id="discussion">'+discussion(p)+'</div></section></main>';
}
function news(){
 const total=Social.stats(u);
 return header('Activity',envelope()+small('news','refresh','Refresh'))+`<main>
 ${btn('inbox',icon('mail',20)+'Sponsorship DMs'+(unopened()?'<span class="unread">'+unopened()+'</span>':'')+icon('arrow',17),'dmLink')}
 ${Ballot.link()}
 <div class="overview"><b>${format(total.fans)} followers</b><p>${format(total.likes)} likes · ${format(total.comments)} comments</p></div>
 ${activeNews.length?activeNews.slice(0,100).map(a=>a.type==='brandFollow'?brandFollowEvent(a):btn((a.type==='repost'?'featured:':'post:')+a.p.id,(a.brand?emblem(publicPages.get(a.brand)):fanface(a.by))+'<div><b>@'+h(a.by)+(a.brand?badge():'')+'</b><p>'+h(a.text)+'</p></div>'+img(a.p.photo,'mini',a.p.filter),'activity '+(a.fresh?'fresh':''))).join(''):blank('No activity yet','Followers, likes and replies show up here as your posts reach people.','new','New post','bell')}</main>`+navbar();
}
function options(){
 const p=current();
 return header('Manage post')+'<main class="pad">'+img(p.photo,'wideImage',p.filter)+(p.sponsor?'':tagButton(p.tag,true))+btn('people',icon('tag',18)+'Tag people','soft wide')+btn('pin',icon('pin',18)+(u.pin===p.id?'Unpin from profile':'Pin to profile'),'soft wide')+btn('revise',icon('edit',18)+'Edit caption','soft wide')+btn('delete',icon('trash',18)+'Delete post','soft wide danger')+'</main>';
}
function accounts(){
 return header('Accounts')+'<main class="pad">'+['j','l'].map(k=>btn('owner:'+k,(k==='j'?'Jason':'Lucia')+' · '+roll.filter(p=>p.id[0]===k).length+' photos'+(owner===k?' ✓':''),'soft wide')).join('')+
 `<div class="help"><h2>Snapmatic+</h2><p>Save pictures with the phone camera, then choose New post here. Your account follows your character when you open the app.</p><p>Find brands and influencers on Profile. Open a page to follow it. Activity shows your progress toward Influencer of the Year. Once nominated, select Open envelope to find out if you won. Select Following beside Followers to see your list. Brands follow you after a confirmed sponsored post. Follow a creator to get a follow back at 10K, 25K or 50K followers. Verified pages can comment, like and join your live. Explore includes simulated fan pages with fictional captions and follower counts. View earnings, sponsorship fees and live gifts build up in Profile → Earnings. Select Withdraw to BuckMe and confirm the amount to get paid. Home starts with your posts. Both include pictures the other character published. Up and Down scroll. Left and Right pick a tab. A or Enter opens a post or the selected tab. On a post, X likes it and Y opens comments. B or Backspace goes back. Type directly in a highlighted field with your PC keyboard. Enter finishes typing. The keyboard icon opens the controller keyboard. You can mix both and select Done.</p><p>Posts, photos and simulated reactions stay on this PC. Your audience grows over time, even with the app closed. Reach 10,000 followers to get verified.</p></div></main>`;
}
function keyboard(){
 const kb=currentKeyboard;
 const abc=kb.numbers?'1234567890.,!?@#_-/&+()$%:;=~*':kb.caps?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'abcdefghijklmnopqrstuvwxyz';
 return header('Type',btn('finish','Done','link'))+'<main class="pad"><div class="typeHelp">PC keyboard or D-pad<span id="gridCount">'+kb.value.length+'/'+kb.limit+'</span></div><div id="typed">'+h(kb.value)+'<i></i></div><div class="keys">'+Array.from(abc).map(c=>btn('char:'+c,h(c),'soft')).join('')+'</div><div class="row">'+btn('caps',kb.caps?'abc':'ABC','soft')+btn('digits',kb.numbers?'Letters':'123','soft')+btn('space','Space','soft')+btn('erase','⌫','soft')+'</div>'+btn('finish','Done','primary wide')+'</main>';
}
// The phone keeps its own navigation graph. Fieldbook supplies the two rails.
function layoutPhone(){
 if(book.active)return;
 const stream=root.querySelector('main.stream');
 if(!stream)return;
 const mark='<span class="mLens"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16 8h2"/></svg></span>';
 const list=timeline(),item=list[cursor];
 const title=mode==='feed'?'Home':'Explore';
 stream.insertAdjacentHTML('beforebegin','<div class="mHeader">'+mark+'<b class="brand">Snapmatic<em>+</em></b><span class="mWhere">'+title+'</span><span class="mIndex">'+(cursor+1)+' / '+list.length+'</span></div>');
 const bar=stream.querySelector('.numbers');
 if(!bar||!item||item.private||!getPost(item.id))return;
 // Keep the original counter nodes so likes, views and comments update live.
 const controls=[...bar.children];
 for(let i=0;i<2;i++){
  const glyph=controls[2*i],value=controls[2*i+1];
  if(!glyph||!value)continue;
  const action=i?'Comment':item.liked?'Unlike':'Like';
  glyph.setAttribute('title',action);
  for(const node of [glyph,value]){
   node.dataset.quick=i?'comment':'like';
   node.addEventListener('click',e=>{
    if(!active||book.active||!browsing()||timeline()[cursor]?.id!==item.id)return;
    e.preventDefault();e.stopPropagation();
    if(i){go('post','reply',item.id);enterReply()}
    else act('like:'+item.id);
   });
  }
 }
 if(item.liked)bar.classList.add('mLiked');
}

function draw(focus='',y=0){
 const render={people:PhotoTags.picker,dazedList:Dazed.screen,trophy:Victory.display,ballot:Ballot.screen,tags,featured,otherProfile,inbox,thread,review,attachList,partners:directory,creators:directory,followers:directory,following:directory,showcase,income,withdraw:Wallet.review,studio,onAir,finished,analytics,profile,feed:stream,discover:stream,news,accounts,post,options,keyboard,compose,edit:editor,roll:picker,
  reply:()=>header('Comment')+'<main class="pad">'+img(current().photo,'wideImage',current().filter)+field('reply','Add a comment',160)+btn('send','Send comment','primary wide')+editHint+'</main>',
  revise:()=>header('Edit post')+'<main class="pad">'+field('caption','Caption',220)+field('place','Location',40)+btn('applyRev','Save post','primary wide')+'</main>',
  confirm:()=>header('Delete post?')+'<main class="pad">'+img(current().photo,'wideImage',current().filter)+'<p class="hint">This removes the post and its features. '+(Cover.own()?.origin===current().id?'Your DAZED cover will also be removed. You can’t earn it again. ':'')+'The photo stays in your camera roll.</p>'+btn('back','Cancel','soft wide')+btn('destroy','Delete post','primary wide')+'</main>'
 };
 document.body.dataset.view=mode;
 document.documentElement.style.setProperty('--accent',colors[mode==='edit'?edit.color:u.profile.color]||colors[0]);
 root.innerHTML=render[mode]();layoutPhone();sizePhotos();
 const def={thread:mode==='thread'&&u.deals[sub]?.accepted&&!u.deals[sub]?.posted?'deliver:'+sub:undefined,income:'deposit',studio:'startLive',onAir:'endLive',finished:'dismiss',feed:'view',discover:'view',profile:'new',edit:'pic:avatar',roll:mine().length?'pick:'+mine()[0].id:sub==='new'?'goLive':'refresh',compose:'fx:'+draft?.filter,post:'like:'+postId,reply:'@reply',revise:'@caption',options:'pin',keyboard:currentKeyboard?.numbers?'char:1':currentKeyboard?.caps?'char:A':'char:a',confirm:'back',accounts:'owner:'+owner};
 const candidates=[...root.querySelectorAll('button,input,textarea')];
 const match=t=>t?.startsWith('@')?candidates.find(b=>b.dataset.key===t.slice(1)):candidates.find(b=>b.dataset.act===t);
 const el=match(focus)||match(def[mode])||root.querySelector('main button')||candidates[0];
 $('main').scrollTop=y;
 if(el){el.setAttribute('autofocus','');selection=el.dataset.act||'@'+el.dataset.key;if(!pk)el.focus({preventScroll:true})}
}
function enterReply(text=''){fields.reply=text;go('reply')}
function pickImage(photo){
 if(!mine().some(p=>p.id===photo))return note('Photo no longer in the roll');
 if(sub.startsWith('sponsor:')){inspectProduct(sub.slice(8),photo);return}
 if(sub==='new'){
   draft={photo,filter:0};fields={caption:'',place:u.profile.city};go('compose');
 }else{edit[sub]=photo;back()}
}
function getPost(id){return u.posts.find(p=>p.id===id)||outside.find(p=>p.id===id)}
let lastPost=0;
function act(code){
 if(publishing||opening||blocked.has(owner)&&!code.startsWith("owner:"))return;
 const i=code.indexOf(':'),a=i<0?code:code.slice(0,i),b=i<0?'':code.slice(i+1),y=$('main').scrollTop;
 const p=current();
 if(sponsorAction(a,b)||tagAction(a,b))return;
 switch(a){
 case 'partners':case 'creators':case 'followers':case 'following':go(a);break;
 case 'follow':if(mode==='showcase'&&sub===b)toggleFollow(b);break;
 case 'ballot':Ballot.sync();go('ballot');break;
 case 'unseal':Ballot.reveal();break;
 case 'dazedList':Cover.tick();go('dazedList');break;
 case 'winnerProfile':Ballot.visit(b);break;
 case 'trophy':if(Ballot.winners().some(p=>p.player===b))go('trophy','',b);break;
 case 'vineFilter':if(mode==='showcase'&&sub==='vine'){Vine.choose(b);draw(code,0)}break;
 case 'dazedFilter':if(mode==='showcase'&&sub==='dazed'){Dazed.choose(b);draw(code,0)}break;
 case 'showcase':if(b==='dazed')Dazed.choose('All');if(b==='vine')Vine.choose('All');if(publicPages.has(b))go('showcase','follow:'+b,b);break;
 case 'income':go('income','deposit');checkPay();break;
 case 'deposit':Wallet.begin();break;
 case 'cancelPay':if(mode==='withdraw')back();break;
 case 'transferPay':Wallet.send();break;
 case 'goLive':go('studio','startLive');break;
 case 'dismiss':back();break;
 case 'startLive':startAir();break;
 case 'endLive':endAir();break;
 case 'analytics':go('analytics');break;
 case 'view':{
   const target=tabKeys[tabsAt];
   if(target!==mode){act(target);break}
   const shown=timeline()[cursor];
   if(shown?.brandCopy)go('featured','visitCreator',shown.id);else if(shown)go('post','like:'+shown.id,shown.id);else act('new');
   break;
  }
 case 'back':back();break;
 case 'owner':open(b);break;
 case 'accounts':go('accounts');break;
 case 'profile':case 'news':case 'feed':case 'discover':home(a);break;
 case 'next':step(1);break;
 case 'prev':step(-1);break;
 case 'post':go('post','',b);break;
 case 'quick':if(mine().some(p=>p.id===b)){draft={photo:b,filter:0};fields={caption:'',place:u.profile.city};go('compose')}break;
 case 'new':go('roll','','new');gallery();break;
 case 'refresh':gallery().then(()=>{draw('pick:'+mine()[0]?.id);log('refresh');note(readError?'No gallery source':mine().length+' photos available')});break;
 case 'pick':pickImage(b);break;
 case 'removeImage':edit[sub]='';back();break;
 case 'fx':draft.filter=+b;draw(code,y);break;
 case 'share':
  if(mode!=='compose'||!draft||Date.now()-lastPost<900)return;
  lastPost=Date.now();
  if(draft.deal){publishDeal();break}
  void publishOrdinary();break;
 case 'edit':edit={...u.profile};fields={...edit};go('edit');break;
 case 'pic':go('roll','',b);gallery();break;
 case 'color':edit.color=+b;draw(code,y);break;
 case 'apply':
  const handle=fields.handle.trim().replace(/^@/,'').toLowerCase(),name=fields.name.trim();
  if(!name)return note('Add a display name.');
  if(!/^[a-z0-9_][a-z0-9_.]{0,21}$/.test(handle))return note('Use letters, digits, dots or underscores.');
  u.profile={...edit,handle,name,bio:fields.bio.trim(),city:fields.city.trim()};
  save();log('edit');home('profile','edit');note('Profile updated');break;
 case 'like':case 'bookmark':
  const z=getPost(b),k=a==='like'?'liked':'saved';z[k]=!z[k];save();draw(code,y);break;
 case 'grid':case 'tagged':case 'saved':Tagged.select(a,y);break;
 case 'reply':enterReply();break;
 case 'at':enterReply('@'+Social.messages(p)[+b].by+' ');break;
 case 'send':
  if(!fields.reply.trim())return note('Type a comment first.');
  p.replies.push(fields.reply.trim());save();log('reply');back();$('main').scrollTop=$('main').scrollHeight;note('Comment posted');break;
 case 'respond':if(p.vipComments?.[b]&&publicPages.has(b))enterReply('@'+publicPages.get(b).handle+' ');break;
 case 'heart':{
  const key=b.startsWith('vip-')?b:+b;
  p.hearts=p.hearts.includes(key)?p.hearts.filter(n=>n!==key):[...p.hearts,key];save();draw(code,y);break;
 }
 case 'people':if(p&&!p.guest)go('people','setPeople:'+(p.people||''));break;
 case 'setPeople':PhotoTags.set(b,p);break;
 case 'options':if(!p?.guest)go('options');break;
 case 'pin':u.pin=u.pin===p.id?'':p.id;save();home('profile','post:'+p.id);note(u.pin?'Post pinned':'Post unpinned');break;
 case 'revise':fields.caption=p.caption;fields.place=p.place;go('revise');break;
 case 'applyRev':if(p.caption!==fields.caption.trim())p.mentionTime=Date.now();p.caption=fields.caption.trim();Shares.mark(p);if(!p.sponsor&&!p.tag)setTag(p,captionTag(p.caption));p.place=fields.place.trim();save();back();back();note('Caption saved');break;
 case 'delete':go('confirm');break;
 case 'destroy':Social.remove(u,p.id);Spotlight.remove(p.id);Cover.remove(p.id);save();home();note('Post deleted');break;
 case 'keyboard':currentKeyboard={key:b,value:fields[b]||'',limit:root.querySelector('[data-key="'+b+'"]').maxLength,caps:false,numbers:b==='cashout'};go('keyboard');break;
 case 'caps':case 'digits':
  if(a==='caps'){currentKeyboard.caps=!currentKeyboard.caps;currentKeyboard.numbers=false}else currentKeyboard.numbers=!currentKeyboard.numbers;
  draw(code,y);break;
 case 'char':case 'space':case 'erase':
  gridText(a==='space'?' ':b,a==='erase');break;
 case 'finish':fields[currentKeyboard.key]=currentKeyboard.value;back();break;
 }
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&active){selection=b.dataset.act;act(selection)}});
// Phone Kit sends text as the game window's translated character (m.ch).
// Handle only this app's visible fields and its on-screen keyboard. No polling.
const fieldNow=()=>root.querySelector('.field :is(input,textarea):focus')||root.querySelector('.field .pk-focus[data-key]');
let pendingBack=null;
const ranges=new WeakMap();
function trackRange(el){
 if(el?.dataset.key)ranges.set(el,[el.selectionStart,el.selectionEnd,el.selectionDirection]);
}
function reflectField(el){
 const k=el.dataset.key;
 fields[k]=el.value;
 const n=document.getElementById('n-'+k);
 if(n)n.textContent=el.value.length+'/'+el.maxLength;
 trackRange(el);
}
function editing(el,on){
 el.dataset.pkEditing=on?'1':'';
 el.classList.toggle('pk-editing',on);
}
function trimText(text,limit){
 let value=text.slice(0,Math.max(0,limit));
 if(/[\uD800-\uDBFF]$/.test(value))value=value.slice(0,-1);
 return value;
}
function gridText(part,erase=false){
 const kb=currentKeyboard;
 if(!kb||mode!=='keyboard')return;
 kb.value=erase?Array.from(kb.value).slice(0,-1).join(''):trimText(kb.value+part,kb.limit);
 const out=$('#typed');
 out.innerHTML=h(kb.value)+'<i></i>';out.scrollTop=out.scrollHeight;
 const count=$('#gridCount');if(count)count.textContent=kb.value.length+'/'+kb.limit;
}
function stepped(text,pos,way,word){
 const pre=text.slice(0,pos),tail=text.slice(pos);
 if(way<0){
  if(word)return pre.replace(/\S+\s*$|\s+$/u,'').length;
  return pos-(Array.from(pre).pop()?.length||0);
 }
 if(word)return pos+(tail.match(/^\S*\s*/u)?.[0].length||0);
 return pos+(Array.from(tail)[0]?.length||0);
}
function physicalKey(m){
 if(book.held)return;
 if(active&&book.active&&m&&m.t==='key'&&!(m.mods&6)&&!m.repeat&&['discover','feed'].includes(mode)&&!fieldNow()){
  const p=timeline()[cursor];
  if(p&&!p.private&&m.vk===88){const item=getPost(p.id); item.liked=!item.liked;save();draw('post:'+p.id);return}
  if(p&&!p.private&&m.vk===89){go('post','reply',p.id);return}
 }
 if(!active||!m||m.t!=='key')return;
 const vk=m.vk,mods=m.mods|0,shift=!!(mods&1),ctrl=!!(mods&2),alt=!!(mods&4);
 const ch=typeof m.ch==='string'&&m.ch&&!/[\x00-\x1f\x7f]/.test(m.ch)&&(!ctrl&&!alt||ctrl&&alt)?m.ch:'';
 if(vk===8&&pendingBack)pendingBack=null;
 if(mode==='keyboard'){
  if(ch||vk===8)gridText(ch,vk===8);
  return;
 }
 const el=fieldNow();
 if(!el||!el.isConnected)return;
 const working=el.dataset.pkEditing==='1';
 // Enter / Escape already toggle the editing state in the SDK. Arrows
 // continue to navigate normally until the user begins editing.
 if(vk===13||vk===27||vk===9)return;
 if(!working&&!ch&&![8,46,35,36].includes(vk)&&!(ctrl&&vk===65))return;
 const text=fields[el.dataset.key]||'';
 // The SDK may have appended a character or removed the final one before
 // this listener. Apply the event once to our previous value and selection.
 const [left,right,direction]=ranges.get(el)||[text.length,text.length,'none'];
 if(el.value!==text)el.value=text;
 let a=Math.min(left,text.length),b=Math.min(right,text.length);
 if(!working)editing(el,true);
 if(ctrl&&!alt&&vk===65){
  el.setSelectionRange(0,text.length);trackRange(el);return;
 }
 if(ch||vk===8||vk===46){
  if(a===b&&!ch){
   if(vk===8)a=stepped(text,a,-1,ctrl);
   else b=stepped(text,b,1,ctrl);
  }
  const insert=trimText(ch,el.maxLength-(text.length-(b-a)));
  el.value=text.slice(0,a)+insert+text.slice(b);
  const pos=a+insert.length;el.setSelectionRange(pos,pos);
  if(pos===el.value.length)el.scrollTop=el.scrollHeight;
  reflectField(el);return;
 }
 if([35,36,37,39].includes(vk)){
  const backwards=direction==='backward',anchor=backwards?b:a,caret=backwards?a:b;
  const dest=vk===35?text.length:vk===36?0:(!shift&&a!==b? (vk===37?a:b):stepped(text,caret,vk===37?-1:1,ctrl));
  if(shift)el.setSelectionRange(Math.min(anchor,dest),Math.max(anchor,dest),dest<anchor?'backward':'forward');
  else el.setSelectionRange(dest,dest);
 }else if(vk===38||vk===40){
  editing(el,false);
 }else el.setSelectionRange(a,b,direction);
 trackRange(el);
}
function requestBack(e){
 if(book.held){e.preventDefault();return}
 e.preventDefault();
 if(!active)return;
 // Phone Kit sends its back event before identifying Backspace vs pad B.
 if(pk&&(mode==='keyboard'||fieldNow())){
  const token={view:mode};pendingBack=token;
  setTimeout(()=>{if(pendingBack!==token)return;pendingBack=null;if(active&&mode===token.view)back()},0);
 }else back();
}
if(pk)window.chrome?.webview?.addEventListener('message',e=>physicalKey(e.data));
root.addEventListener('pointerup',e=>trackRange(e.target));
root.addEventListener('select',e=>{if(e.target.dataset.key)trackRange(e.target)},true);
root.addEventListener('click',e=>{
 const el=e.target;
 if(!el.dataset.key)return;
 if(pk&&!el.classList.contains('pk-focus')){
  // Clicking an input outside pad navigation leaves the SDK pointing at its
  // last button. Re-enter through the same autofocus path as a pad selection.
  const key=el.dataset.key,start=el.selectionStart,end=el.selectionEnd;
  draw('@'+key,$('main').scrollTop);
  const target=root.querySelector('[data-key="'+key+'"]');
  editing(target,true);
  queueMicrotask(()=>{if(target.isConnected){target.setSelectionRange(start,end);trackRange(target)}});
 }else{editing(el,true);trackRange(el)}
});
// A native browser test or a host that focuses the WebView directly can
// deliver DOM input instead. Native composition and layout stay with it.
root.addEventListener('keydown',e=>{
 if(!active||e.isComposing||e.defaultPrevented)return;
 if(mode==='keyboard'){
  if(e.key==='Backspace'||(Array.from(e.key).length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey)){
   e.preventDefault();gridText(e.key,e.key==='Backspace');
  }
  return;
 }
 const el=e.target;
 if(!el.dataset.key)return;
 if(e.key==='Enter'||e.key==='Escape'){
  e.preventDefault();e.stopPropagation();editing(el,false);
 }else if(e.key.length===1||['Backspace','Delete'].includes(e.key))editing(el,true);
});

root.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.key;if(!k)return;
 // A plain synthetic input from the SDK is followed in this same event by
 // physicalKey(). Native input (including IME) still goes through normally.
 if(pk&&!e.isTrusted&&e.constructor===Event&&el.dataset.pkEditing==='1')return;
 if(el.value.length>el.maxLength)el.value=trimText(el.value,el.maxLength);
 reflectField(el);
});
root.addEventListener('focusin',e=>{
 const el=e.target;selection=el.dataset.act||'@'+el.dataset.key;
 if(el.dataset.key){el.setSelectionRange(el.value.length,el.value.length);trackRange(el)}
 root.querySelectorAll('.pk-editing').forEach(e=>{if(el!==e){e.classList.remove('pk-editing');e.dataset.pkEditing=''}});
});
root.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.alt='Photo offline';e.target.classList.add('unavailable')}},true);
window.addEventListener('phone-back',requestBack);
if(pk){
 pk.on('pad',(b,repeat)=>{
  if(book.held)return;
  if(!active||$('.pk-editing'))return;
  if(repeat&&browsing()){if(Date.now()-wheelAt<190)return;wheelAt=Date.now()}
  if(browsing()&&['up','down','left','right'].includes(b)){navigate(b);return}
  if(repeat)return;
  if(['discover','feed'].includes(mode)){
   const p=timeline()[cursor];
   if(b==='x'&&p&&!p.private){const item=getPost(p.id);item.liked=!item.liked;save();draw('post:'+p.id)}
   if(b==='y'&&p&&!p.private)go('post','reply',p.id);
  }else if(['profile','news'].includes(mode)){if(b==='x')act('new');if(b==='y')act('news')}
  else if(mode==='keyboard'){if(b==='x')act('erase');if(b==='y')act('space')}
 });
 pk.on('open',()=>{if(active)open()});
 pk.on('snap.move',dir=>{if(active&&browsing())navigate(dir)});
 // The phone-kit SDK normally consumes arrows for DOM focus. The feed is a single
 // focusable card, so handle arrow events in this view only. Text stays in the SDK.
 window.chrome?.webview?.addEventListener('message',e=>{
   if(e.data?.t==='key'&&browsing())navigate(({37:'left',38:'up',39:'right',40:'down'})[e.data.vk]);
 });
}else{
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)back()});
}
let wheelAt=0;
window.addEventListener('wheel',e=>{
 if(!active||!browsing()||!e.deltaY||Date.now()-wheelAt<165)return;
 wheelAt=Date.now();step(Math.sign(e.deltaY));
});
function live(){
 if(book.active&&active)book.paint();
 if(!active||document.hidden)return;
 Spotlight.tick();
 Cover.tick();
 if(!opening&&!air&&['ballot','profile','feed','discover','news','showcase','analytics','post'].includes(mode)){
  if(Ballot.sync()){
   if(['ballot','profile','news','showcase'].includes(mode))draw(selection,$('main')?.scrollTop||0);
   note('The Vine Awards · You’re nominated!',3100);
  }
  if(mode==='ballot'&&$('[data-award-facts]'))$('[data-award-facts]').innerHTML=Ballot.facts();
 }
 if(mode==='post'&&current()?.boost&&$('.extraReach')){
  const r=Social.reachFromTag(current());
  $('.extraReach').textContent=number(r.views)+' views · +'+number(r.follows)+' followers from repost';
 }
 if(mode==='roll'&&Date.now()-lastSync>3000)gallery();
 if(['feed','discover','news','profile','inbox'].includes(mode)){
  const changed=offersNow(true);
  if(changed&&['inbox','profile','news'].includes(mode))draw(selection,$('main').scrollTop);
 }
 if(['post','profile','feed','discover','news','following','followers','showcase','creators','partners'].includes(mode)){
  if(syncSocial()&&['post','following','followers','showcase','creators','partners'].includes(mode))draw(selection,$('main').scrollTop);
 }
 if(!['post','profile','feed','discover','news'].includes(mode))return;
 spotLikes();const stats=Social.stats(u);
 const reach=document.querySelector('[data-reach]');
 if(reach)reach.textContent=number(Social.reach30(Shares.page()));
 document.querySelectorAll('[data-views]').forEach(el=>{
  const p=getPost(el.dataset.views);
  if(p){const text=(el.dataset.full?number:format)(Social.views(p));if(el.textContent!==text)el.textContent=text}
 });
 if(['feed','discover','profile','post'].includes(mode)&&stats.fans>=10000&&!$('.verifiedIcon')&&
    (mode==='profile'||(mode==='post'?!current()?.guest:timeline()[cursor]&&!timeline()[cursor].guest))){
   draw(selection,$('main').scrollTop);note('10K followers · Verified');return;
 }
 const fill=(el,text)=>{if(el&&el.textContent!==String(text))el.textContent=text};
 document.querySelectorAll('[data-stat]').forEach(el=>fill(el,format(el.dataset.stat==='posts'?u.posts.length:el.dataset.stat==='following'?followed().length:stats[el.dataset.stat])));
 document.querySelectorAll('[data-likes]').forEach(el=>{
   const p=getPost(el.dataset.likes);if(!p)return;
   const m=Social.count(p);
   fill(el,format(m.likes));fill($('[data-comments="'+p.id+'"]'),format(m.comments+p.replies.length+(p.originalReplies?.length||0)));
   fill($('[data-fans="'+p.id+'"]'),(p.viral?'Trending · ':'')+'+'+format(m.follows+(p.snapBonus||0))+' followers from this post');
   if(mode==='post'&&$('#discussion').querySelectorAll('.comment:not(.self)').length!==m.comments+(p.originalReplies?.length||0)&&!$('#discussion').contains(document.activeElement))$('#discussion').innerHTML=discussion(p);
 });
 if(mode!=='news'&&$('nav')&&!$('.dot')&&(Ballot.fresh()||unopened()||notifications().some(a=>a.fresh)))$('nav [data-act="news"]').insertAdjacentHTML('beforeend','<i class="dot"></i>');
 if(mode==='news'&&notifications().some(a=>a.fresh))$('header strong').textContent='Activity · New';
}
window.addEventListener('resize',sizePhotos);setInterval(live,1900);setInterval(()=>{if(!document.hidden)checkClock()},30000);

// Fieldbook Wide. Three native-width panels in one phone-host frame.
// The laptop compositor reads each panel by UV. Mobile pages never opt in.
const book = (function(){
 let wide=false,held=false,savedField=null,sid='',moving=false;
 let hovered=null,location5=null;
 function pointer(data){
  if(!wide||held||data.id!==sid||!Number.isFinite(data.x)||!Number.isFinite(data.y))return;
  // Keep the last position in surface coordinates when a render rebuilds the sidebar.
  // Replay only the hover state. A click or wheel action is never replayed.
  const replay=data===location5;
  if(!replay)location5={id:sid,x:data.x,y:data.y};
  const x=data.x,y=data.y,f=Math.min(innerWidth/690,innerHeight/1206);
  const el=document.elementFromPoint((x<228?x:x<916?x-228:x-916+230)*f,(y+(x<228||x>=916?604:0))*f);
  const target=el?.closest('button,input,textarea,select,[data-fb],[data-act],[data-book],[data-tab],[data-i],a[href]');
  if(!replay && (x||y)){
   const i=x<228?0:x<916?1:2;
   if(i===1||target?.dataset?.book||data.click||data.scroll)focusPane(i,0,target?.dataset?.book);
  }
  if(hovered!==target){
   hovered?.classList.remove('fbHover');
   hovered=target;
   target?.classList.add('fbHover');
  }
  if(Number.isFinite(data.scroll)&&data.scroll){
   if(column===1&&browsing()&&document.querySelector("main.stream")){forgetHover();step(-Math.sign(data.scroll));return}
   if(column!==1){forgetHover();focusPane(column,-Math.sign(data.scroll));return}
   for(let node=el;node && node!==document.body;node=node.parentElement){
    if(node.scrollHeight>node.clientHeight+1 && /auto|scroll/.test(getComputedStyle(node).overflowY)){
     node.scrollBy({top:-data.scroll*83,behavior:"auto"});
     requestAnimationFrame(()=>{if(location5)pointer(location5)});
     break;
    }
   }
  }
  if(data.click&&target&&!target.disabled)target.click()
 }
 const panel=document.createElement('aside'),stats=document.createElement('aside');
 const css=document.createElement('style');css.textContent=".fbWide .fbHover{outline:3px solid #3794ff!important;outline-offset:-3px;transition:outline-color .14s,background .14s;filter:brightness(1.08)}html.fbWide,html.fbWide body{overflow:hidden!important;background:#fefefe;margin:0;padding:0}\n.fbWide body{width:690px!important;height:1206px!important;display:block;position:relative;overflow:hidden;transform:none!important}\n.fbWide #root,.fbWide #app{width:688px;height:600px;overflow:hidden;position:absolute;left:0;top:0}\n.fbWide #fbSide,.fbWide #fbStats{box-sizing:border-box;position:absolute;top:604px;left:0;width:228px;height:600px;overflow:hidden;display:flex;flex-direction:column;padding:27px 18px 21px;gap:5px;line-height:1.3}\n.fbWide #fbStats{left:230px;width:244px;padding:24px 19px}\n.fbWide [data-book]{position:relative;border-radius:12px;font-size:16px;font-weight:600;cursor:pointer;padding:11px 12px;display:flex;align-items:center;gap:12px;transition:background .16s,transform .16s,box-shadow .16s}\n.fbWide [data-book]:is(:hover,.fbPick){transform:translateX(3px);box-shadow:0 0 0 2.5px #339bff inset;background:#1687fa22}\n.fbWide [data-book]:active{transform:scale(.98)}\n.fbWide .fbCap{font:700 11px/1.3 \"Segoe UI\",sans-serif;text-transform:uppercase;letter-spacing:1.7px;margin:16px 0 7px}\n.fbWide .fbPush{margin-top:auto}\n.fbWide .fbLine{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:14px;padding:11px 0;border-bottom:1px solid #7893ae34}\n.fbWide .fbWho{display:flex;align-items:center;gap:10px;margin-bottom:13px;overflow:hidden}\n.fbWide .fbWho div{min-width:0}\n.fbWide .fbWho b,.fbWide .fbWho small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.fbWide .fbWho b{font-size:16px}.fbWide .fbWho small{font-size:13px;opacity:.73;margin-top:2px}\n.fbWide #status,.fbWide nav{display:none!important}\n.fbWide #toast,.fbWide #note{position:absolute;inset:auto auto 26px 344px;width:max-content;max-width:490px;transform:translateX(-50%);z-index:50}\n.fbWide :is(button,.row,.cta,[data-i]){transition:background-color .14s,box-shadow .14s,transform .14s}\n.fbWide button:hover,.fbWide [data-i]:hover{box-shadow:inset 0 0 0 2px #609eee}\n.fbWide button:focus-visible{outline-offset:-3px}\n\n.fbWide #fbSide{color:#1a2130;background:#f8f9fc;border-right:1px solid #e2e6ee}\n.fbWide #fbStats{background:#fafbfe;border-left:1px solid #e4e6ed;color:#222633}\n.fbWide .fbLogo{font:400 39px/1.2 Word,\"Segoe Script\",cursive;letter-spacing:-1.5px;margin:2px 8px 30px}\n.fbWide .fbCap{color:#7d8999}\n.fbWide [data-book].selected{color:var(--accent);background:var(--wash)}\n.fbWide .fbWho .avatar{width:43px;height:43px;flex:none}\n.fbWide .fbPush{color:#626a7e;font-size:13px;line-height:1.65;padding:0 8px}\n.fbWide .fbReach{font-weight:700;font-size:32px;letter-spacing:-1px}\n.fbWide .fbGraph{margin:3px 0 18px;padding:18px 16px;background:linear-gradient(145deg,var(--accent),color-mix(in srgb,var(--accent) 62%,#37174f));color:white;border-radius:18px}\n.fbWide .fbGraph small{color:white!important;font-size:13px;display:block;line-height:1.6;opacity:.92}\n.fbWide .fbGraph .fbLine{margin-top:12px;padding:12px 0 0;border-top:1px solid #ffffff40;border-bottom:0}\n.fbWide .fbTitle{display:flex;padding:0 25px;align-items:center;justify-content:space-between;font-size:22px;font-weight:700;letter-spacing:-.35px;flex:none;height:66px;border-bottom:1px solid #e6e8ee}\n.fbWide .fbTitle span{font-size:14px;font-weight:500;letter-spacing:0;color:#778094}\n.fbWide .stream{min-height:0;flex:1;display:flex;flex-direction:column;background:white;overflow:hidden;padding:0}\n.fbWide .stream .snap{display:grid;grid-template-columns:390px minmax(0,1fr);align-items:stretch;height:400px;gap:0;margin:15px 0 0;padding:0 18px;flex:none}\n.fbWide .stream .squareShot{display:block;height:390px;max-height:none;width:390px;align-self:center;border-radius:17px;overflow:hidden;position:relative}\n.fbWide .stream .meta{height:100%;min-width:0;padding:23px 4px 12px 18px!important;gap:14px!important;justify-content:flex-start}\n.fbWide .stream .meta p{font-size:17px;-webkit-line-clamp:8!important;line-height:1.37}\n.fbWide .stream .numbers{flex-wrap:wrap;padding:13px 0;margin-top:auto;font-size:16px;gap:7px}\n.fbWide .by b{max-width:151px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}\n.fbWide .stream .peek,.fbWide .endcap{display:none}\n.fbWide .fbTips{font-size:14px;color:#697281;border-top:1px solid #e4e7ec;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:auto 24px 0;padding:16px 3px;flex:none}\n.fbWide .fbTips strong{font-size:15px;color:#212735}\n.fbWide #root>header{height:62px;min-height:62px;padding-inline:24px}\n.fbWide #root>main:not(.stream){padding-left:27px;padding-right:27px;scroll-padding:14px}\n.fbWide .grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}\n.fbWide .tile{border-radius:9px}\n.fbWide .identity .row{margin-top:12px}\n.fbWide .wideImage{max-height:260px;object-fit:contain}\n.fbWide .composePreview{max-width:340px;margin:auto}\n.fbWide #root main.pad{padding-top:20px}\n.fbWide .avatar{overflow:hidden}\n";
 panel.id='fbSide';stats.id='fbStats';
 // Keep one independent row selection per side. The centre belongs to the
 // app itself, so it keeps its post, scroll position or form while you browse.
 let column=1;
 const picked=[null,null,null],centre=document.querySelector('#root,#app');
 const pane=i=>[panel,centre,stats][i];
 const options=i=>i===1?[]:[...pane(i).querySelectorAll('[data-book]')];
 const index=i=>{
  const list=options(i);
  let j=list.findIndex(e=>e.dataset.book===picked[i]);
  if(j<0)j=Math.max(0,list.findIndex(e=>e.classList.contains('selected')));
  return j
 };
 function mark(){
  document.documentElement.classList.toggle("fbCenter",column===1);
  for(const i of [0,1,2]){
   const active=!held&&column===i;
   pane(i).classList.toggle('fbPaneActive',active);
   if(i===1)continue;
   const at=index(i),list=options(i);
   list.forEach((el,j)=>el.classList.toggle('fbPick',active&&j===at));
   if(active&&list[at]){
    const box=pane(i),r=box.getBoundingClientRect(),b=list[at].getBoundingClientRect();
    if(b.top<r.top+8)box.scrollTop-=(r.top+8-b.top)/Math.min(innerWidth/690,innerHeight/1206);
    if(b.bottom>r.bottom-8)box.scrollTop+=(b.bottom-r.bottom+8)/Math.min(innerWidth/690,innerHeight/1206);
   }
  }
 }
 function focusPane(i,step=0,k=null){
  if(!wide||held||i<0||i>2)return;
  const list=options(i);
  if(i!==1&&!list.length)return;
  column=i;
  if(list.length) picked[i]=k||list[(index(i)+step+list.length)%list.length].dataset.book;
  mark()
 }
 function forgetHover(){
  hovered?.classList.remove('fbHover');hovered=null;location5=null
 }
 function routeMessage(e){
  if(!wide)return;
  const m=e.data||{};
  if(m.t!=='key'&&m.t!=='pad')return;
  const b=m.t==='pad'?m.b:({37:'left',38:'up',39:'right',40:'down',13:'a',8:'b',27:'b'})[m.vk];
  const eat=()=>{e.stopImmediatePropagation?.();e.preventDefault?.()};
  if(held){eat();return}
  if(!b){if(column!==1)eat();return}
  if(column===1&&(mode==='keyboard'||mode==='onAir'||document.querySelector('[data-pk-editing="1"]')))return;
  const dx=b==='left'?-1:b==='right'?1:0;
  const dy=b==='up'?-1:b==='down'?1:0;
  if(dx||dy)forgetHover();
  if(dx){
   if(column===1&&(['compose','edit','revise','reply','confirm','withdraw','review'].includes(mode)||!!document.querySelector('main .grid .pk-focus,main .tile.pk-focus,main input.pk-focus,main select.pk-focus,main textarea.pk-focus')))return;
   eat();
   // A held horizontal direction never skips straight across the middle.
   if(!m.r&&!m.repeat)focusPane(column+dx);
   return
  }
  if(column===1)return;
  eat();
  if(dy)focusPane(column,dy);
  else if(b==='b')focusPane(1);
  else if(b==='a'&&!m.r&&!m.repeat)choose(options(column)[index(column)]?.dataset.book)
 }
 css.textContent+='\n.fbWide #fbStats,.fbWide #fbSide{overflow-y:auto;scrollbar-width:none}.fbWide #fbStats>*,.fbWide #fbSide>*{flex-shrink:0}.fbWide #fbSide::-webkit-scrollbar,.fbWide #fbStats::-webkit-scrollbar{display:none}.fbWide #fbStats.fbPaneActive,.fbWide #fbSide.fbPaneActive{box-shadow:inset 0 0 0 3px #1687fa70}.fbWide .fbPaneActive:is(#root,#app)::after{content:"";position:absolute;inset:0;z-index:18;pointer-events:none;box-shadow:inset 0 0 0 3px #1687fa65}.fbWide .fbPick{box-shadow:inset 0 0 0 3px #1687fa!important;background:#1687fa22!important}.fbWide #fbStats [data-book]{min-height:38px;padding:8px 10px}.fbWide #fbStats .fbHelp{font-size:13px}.fbWide:not(.fbCenter) .pk-focus{outline:none!important}';
 css.textContent+="\n.fbWide body{--hair:#dfe4ef;--focus:#387bfb}\n.fbWide :is(#fbSide,#fbStats){font-family:'Segoe UI',sans-serif;isolation:isolate;scrollbar-width:none}\n.fbWide :is(#fbSide,#fbStats).fbPaneActive{box-shadow:inset 0 3px var(--focus),inset 0 -3px var(--focus)}\n.fbWide .fbPaneActive:is(#root,#app)::after{box-shadow:none;border:0;top:0;right:0;left:0;height:3px;background:linear-gradient(90deg,transparent,var(--focus) 44%,var(--focus) 56%,transparent)}\n.fbWide :is(#fbSide,#fbStats) [data-book]{border-radius:11px;transition:box-shadow .12s,background .12s,transform .12s}\n.fbWide :is(#fbSide,#fbStats) [data-book].fbPick{box-shadow:inset 0 0 0 2.5px var(--focus)!important;transform:translateX(2px)}\n.fbWide .fbCap{font:700 11px/1.2 'Segoe UI',sans-serif;letter-spacing:1.4px}\n.fbWide :is(#fbSide,#fbStats) .fbHover,.fbWide .fbTips .fbHover{outline:2px solid var(--focus)!important;outline-offset:-2px;filter:none}\n.fbWide #fbSide .fbPush,.fbWide #fbStats .fbPush{font-size:13px;line-height:1.65}\n\n.fbWide body{--focus:#8450c7;--peach:#f05270;--plum:#7133ac;--ink:#211d30}\n.fbWide #fbSide{padding:24px 16px 20px;color:var(--ink);background:radial-gradient(ellipse 310px 290px at 0% -8%,#ffdfec,transparent),linear-gradient(165deg,#fff 36%,#f5f3fc 95%);border-right:1px solid #e6e1ef;gap:5px}\n.fbWide #fbSide .fbLogo{display:flex;align-items:center;font-size:30px;letter-spacing:-1px;gap:10px;margin:0 3px 22px}\n.fbWide .fbBrand{width:36px;height:36px;flex:none;border-radius:11px;background:radial-gradient(at 0 100%,#ffc355,#fe5968 37%,#cb3494 62%,#7043bc);color:white;display:grid;place-items:center;box-shadow:0 3px 10px #db386930}\n.fbWide #fbSide [data-book]{min-height:44px;font-size:15px;padding:11px 12px;gap:13px}\n.fbWide #fbSide .fbCap{padding:0 12px;margin:2px 0 7px}\n.fbWide .fbCap{color:#766e89}\n.fbWide #fbSide [data-book=\"goLive\"]{margin-top:16px}\n.fbWide #fbSide [data-book=\"goLive\"]:before{content:\"\";position:absolute;top:-11px;left:12px;right:12px;height:1px;background:#e4dfef}\n.fbWide [data-book].selected{background:linear-gradient(110deg,#fbe4ee,#eee6ff);color:#85276f;font-weight:700}\n.fbWide #fbSide .selected:after{content:\"\";width:6px;height:6px;border-radius:9px;background:#d33784;margin-left:auto}\n.fbWide #fbSide .fbPush{border-top:1px solid #e0ddec;padding:14px 7px 0;display:grid;grid-template-columns:48px 1fr;align-items:center;gap:6px 12px;color:#51495f}\n.fbWide kbd{font:600 13px/20px 'Segoe UI',sans-serif;background:white;border:1px solid #dfdbe9;border-bottom-width:2px;border-radius:6px;text-align:center}\n.fbWide #fbStats{padding:22px 17px 17px;background:linear-gradient(180deg,#faf9fe,#fff);color:var(--ink);gap:3px;border-left:1px solid #e8e4ef}\n.fbWide .fbWho{margin:1px 3px 9px;padding:3px 2px;gap:13px}\n.fbWide .fbWho .avatar{border:2px solid white;box-shadow:0 0 0 2px #e14886}\n.fbWide #fbStats .fbCap{margin:12px 5px 6px}\n.fbWide #fbStats [data-book]{font-size:15px;padding:8px 7px;gap:12px;min-height:39px}\n.fbWide #fbStats [data-book] svg{color:#72529c}\n.fbWide .fbGraph{isolation:isolate;overflow:hidden;position:relative;background:radial-gradient(ellipse at 120% 0%,#ff9d62 0%,#f64480 32%,transparent 77%),linear-gradient(145deg,#6a31b3,#40216b);border:1px solid #89217b38;box-shadow:0 8px 17px #682d9727,inset 0 1px #ffffff30;border-radius:17px;padding:15px 15px 14px;margin:4px 0 15px;line-height:1.14}\n.fbWide .fbGraph:before{content:\"\";position:absolute;inset:-65px -70px auto auto;width:180px;height:120px;border:1px solid #ffffff38;border-radius:100%;box-shadow:0 0 0 8px #ffffff12,0 0 0 16px #ffffff12,0 0 0 24px #ffffff12,0 0 0 32px #ffffff12;transform:rotate(-45deg);z-index:-1}\n.fbWide .fbGraph .fbReach{font-size:33px;margin-bottom:4px}\n.fbWide .fbGraph .fbLine{margin-top:14px;font-size:13px}\n.fbWide #fbStats .fbPush{position:relative;padding:11px 14px;background:linear-gradient(115deg,#e5f6f3,#f1f9f5);color:#24655a;border-radius:13px;border:1px solid #d5ebe6;font-size:13px}\n.fbWide #fbStats .fbPush b{display:block;font-size:19px;letter-spacing:-.45px;line-height:1.23;color:#10453e}\n.fbWide #root{background:#f5f5fa;color:var(--ink)}\n.fbWide #root .fbTitle{height:71px;position:relative;background:white;border-bottom:1px solid #e6e5ef;font-size:24px;padding:0 24px}\n.fbWide #root .fbTitle span{color:#615771;text-align:center;font-size:13px;border-radius:16px;background:#f5f2fa;padding:7px 13px;font-weight:600}\n.fbWide #root .stream{background:linear-gradient(160deg,#fafafd,#f0eef6);padding:0 16px;justify-content:center}\n.fbWide #root .stream .snap{border:1px solid #e3e1ea;box-shadow:0 5px 16px #37215e0e;border-radius:22px;overflow:hidden;background:#fff;padding:11px;margin:0;height:419px;grid-template-columns:395px minmax(0,1fr);width:100%;outline:0!important}\n.fbWide #root .stream .snap.fbHover{box-shadow:0 4px 17px #37215e15,0 0 0 2px #8c68d1}\n.fbWide #root .stream .squareShot{height:395px;width:395px;max-height:none;border-radius:14px}\n.fbWide #root .stream .meta{padding:10px 6px 6px 17px!important;gap:11px!important;min-width:0;overflow:hidden}\n.fbWide #root .stream .by{padding-bottom:14px;border-bottom:1px solid #efedf3;display:flex;align-items:center;flex-wrap:wrap;gap:5px;text-align:left;flex-shrink:0}\n.fbWide #root .stream .by b{font-size:15px;max-width:142px}\n.fbWide #root .stream .by .avatar{width:32px;height:32px}\n.fbWide #root .stream .meta p{font-size:16px;line-height:1.39;color:#322e40;overflow:hidden;min-height:0;margin:0;text-align:left}\n.fbWide #root .stream .numbers{flex:none;display:grid;grid-template-columns:auto 1fr auto 1fr;gap:5px 7px;align-items:center;justify-content:start;font-size:15px;color:#574b67;padding:13px 0 0;border-top:1px solid #ece8f2}\n.fbWide #root .stream .numbers>svg:first-child{color:#d93271}\n.fbWide #root .stream .viewMetric{display:flex;align-items:center;grid-column:1/-1;margin:4px 0 0;font-size:14px;color:#645973;gap:7px}\n.fbWide #root .stream .viewMetric:after{content:'views';font-size:14px}\n.fbWide .fbTips{height:67px;padding:0 19px;margin:0;background:white;gap:9px;justify-content:flex-start;border-color:#e7e5ee}\n.fbWide .fbTips [data-fb]{display:flex;align-items:center;justify-content:center;min-width:40px;height:38px;padding:0 12px;border-radius:11px;font-size:14px;font-weight:600;gap:7px;background:#f4f2f8;color:#3d3650;cursor:pointer;transition:filter .17s,transform .14s}\n.fbWide .fbTips .fbHover{transform:translateY(-2px)}\n.fbWide .fbTips [data-fb=\"prev\"]{margin-left:auto;font-size:19px}\n.fbWide .fbTips [data-fb=\"next\"]{background:linear-gradient(110deg,#9a379a,#693bc1);color:white;padding:0 17px}\n.fbWide .fbTips [data-fb].liked{background:#ffebf1;color:#ca225f}\n.fbWide #root>main:not(.stream){background:white}\n.fbWide #root .grid{gap:8px}\n.fbWide #root .tile{border-radius:12px}\n.fbWide #root>header{border-bottom:1px solid #eae5f0;background:#fff}\n";
 function scaleWide(){document.body.style.zoom=String(Math.min(innerWidth/690,innerHeight/1206))}
 function paint(){
  if(!wide)return;
  viewWide(panel,stats);
  mark();
  if(location5&&!held)pointer(location5);
 }
 const guard=e=>{if(held||(column!==1&&!e.target?.closest?.('[data-book]'))){e.preventDefault();e.stopImmediatePropagation()}};
 for(const name of ['click','submit','change','input','phone-back'])window.addEventListener(name,guard,true);
 // This SDK exposes a frozen API. Keep keyboard editing local to the foreground window.
 const editWatch=new MutationObserver(records=>{
  if(!held)return;
  for(const {target} of records)if(target.dataset.pkEditing==='1'){
   target.dataset.pkEditing='';target.classList.remove('pk-editing');
  }
 });
 function freeze(v){
  if(held===v)return;
  held=v;
  if(v){

   savedField=document.querySelector('[data-pk-editing="1"]');
   if(savedField){savedField.dataset.pkEditing='';savedField.classList.remove('pk-editing')}
   editWatch.observe(document.body,{attributes:true,attributeFilter:['data-pk-editing'],subtree:true});
  }else{

   editWatch.disconnect();
   if(savedField?.isConnected){savedField.dataset.pkEditing='1';savedField.classList.add('pk-editing');savedField.focus({preventScroll:true})}
   savedField=null;
  }
 }
 function mount(data){
  if(!data?.id)return;
  if(!wide){
   sid=data.id;wide=true;
   document.head.append(css);document.body.append(panel,stats);
   document.documentElement.classList.add('fbWide');scaleWide();window.addEventListener('resize',scaleWide);
   const watch=new MutationObserver(()=>{if(!moving){moving=true;requestAnimationFrame(()=>{moving=false;paint()})}});
   watch.observe(document.querySelector('#root,#app'),{childList:true});
   paint();requestAnimationFrame(()=>{paint();requestAnimationFrame(()=>pk.emit('fieldbook.wide',sid))});
  }else if(data.id===sid)pk.emit('fieldbook.wide',sid);
 }
 function choose(t){
  if(!t||!wide)return;
  forgetHover();freeze(false);focusPane(1);actionWide(t);paint();
 }
 function control(data){
  if(!wide||data.id!==sid)return;
  if(data.cmd==='hold')freeze(true);
  if(data.cmd==='resume')freeze(false);
  if(data.cmd==='pane'){freeze(false);forgetHover();focusPane(data.dir<0?0:2)}
  if(data.cmd==='rail'){
   freeze(false);
   if(data.dir===0){choose(options(column)[index(column)]?.dataset.book);return}
   focusPane(0,column===0?data.dir:0)
  }
  paint();
 }
 for(const pane of [panel,stats])pane.addEventListener('click',e=>choose(e.target.closest('[data-book]')?.dataset.book));
 if(pk){
  pk.on('fieldbook.pointer',pointer);pk.on('fieldbook.surface',mount);pk.on('fieldbook.window',control);
  window.chrome?.webview?.addEventListener('message',routeMessage,true);
 }
 return {get active(){return wide},get held(){return held||column!==1},paint};
})();

function viewWide(panel,stats){
 if(!active||!u?.profile||!root.querySelector('main'))return;
 const who=u.profile,st=Social.stats(u),feed=browsing(),tabs=[['feed','home','Home'],['discover','eye','Explore'],['new','plusbox','Create post'],['news','heart','Activity'],['profile','person','My profile'],['goLive','cast','Go live'],['inbox','chat','Sponsorships']];
 const row=([key,svg,title])=>'<div data-book="'+key+'" class="'+((feed&&tabKeys[tabsAt]===key)||(!feed&&mode===key)?'selected':'')+'">'+icon(svg,21)+title+'</div>';
 panel.innerHTML='<div class="fbLogo"><span class="fbBrand"><svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M16 8h2"/></svg></span>Snapmatic+</div><div class="fbCap">Community</div>'+tabs.map(row).join('')+'<div class="fbPush"><kbd>← →</kbd>Panels<kbd>↑ ↓</kbd>Browse<kbd>Enter</kbd>Open</div>';
 stats.innerHTML='<div class="fbWho">'+avatar(who)+'<div><b>'+h(who.name)+'</b><small>@'+h(who.handle)+'</small></div></div><div class="fbCap">Your audience</div><div class="fbGraph"><div class="fbReach">'+h(format(st.fans))+'</div><small>Followers</small><div class="fbLine"><span>30-day views</span><b>'+h(format(Social.reach30(Shares.page())))+'</b></div></div><div class="fbCap">Creator tools</div>'+[['analytics','views','Insights'],['income','more','Earnings'],['partners','eye','Brands'],['creators','person','Influencers']].map(row).join('')+'<div class="fbPush">Available balance<br><b>'+h(Wallet.label())+'</b></div>';
 const stream=root.querySelector('main.stream');
 if(stream&&!root.querySelector('.fbTitle')){
  stream.insertAdjacentHTML('beforebegin','<div class="fbTitle">'+(mode==='feed'?'Home':'Explore')+'<span>Post '+(cursor+1)+' of '+timeline().length+'</span></div>');
  const item=timeline()[cursor];
  const tips=document.createElement('div');
  tips.className='fbTips';
  const link=(key,content,extra='')=>'<span data-fb="'+key+'" class="'+extra+'">'+content+'</span>';
  const canReact=item&&!item.private&&getPost(item.id);
  tips.innerHTML=(canReact?link('like',icon('heart',18,!!item.liked)+(item.liked?'Liked':'Like'),item.liked?'liked':'')+link('comment',icon('chat',18)+'Comment'):'')+
    link('open','Open post')+link('prev','↑')+link('next','Next post ↓');
  tips.addEventListener('click',e=>{
   if(book.held||!active||!browsing()||timeline()[cursor]?.id!==item?.id)return;
   const k=e.target.closest('[data-fb]')?.dataset.fb;
   if(k==='like'&&canReact){canReact.liked=!canReact.liked;save();draw('post:'+item.id)}
   else if(k==='comment'&&canReact){go('post','reply',item.id);enterReply()}
   else if(k==='open')act('view');
   else if(k==='prev'||k==='next')step(k==='next'?1:-1);
  });
  stream.after(tips);

 }
 sizePhotos();
}
function actionWide(key){
 if(!active||!root.querySelector('main'))return;
 if(['keyboard','compose','edit','revise','reply','confirm','withdraw','review','onAir'].includes(mode)||fieldNow()){note('Finish or go back first');return}
 if(['feed','discover','new','news','profile','income','analytics','creators','partners','inbox','goLive'].includes(key))act(key)
}

open().catch(e=>{if(pk)pk.log('Start error: '+e.message);root.textContent='Could not open. Close and reopen Snapmatic+.'});


