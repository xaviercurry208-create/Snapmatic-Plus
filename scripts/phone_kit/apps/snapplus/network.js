// Local creator simulation. Only the player's account, posts and actions need saving.
// Audience events are reproducible from the post seed and elapsed time, even after game restarts.
'use strict';
const Social=(()=>{
 const names='mari cruz sunni steph dev eli anita polo cam jj desi ash jax vani skye kane luz nate milo camila jay tony bree ray leah gio jess max sam kim ro coco kiki ale val rae theo taylor jaime nico andre ken zara noel mia pablo liz letty noah rico'.split(' ');
 const ends='305 tidal vc rio 786 waves city onfilm outside jpg local one south float studio sunset bay vice keys views live mode north lens swim chill sandy drive club east afterdark neon palmas daily untitled 24 glow raw snap nights 7 beach reels works plus party ocean 99 ride breeze'.split(' ');
 const pools={
   sports:['That’s going on my wall','Game day energy','Better seats than I had','Best shot of the season','Frame this one','The whole city was watching','What a moment','I need that jersey','Who else was there?','All time favorite','This was my wallpaper'],
   music:['Front row memories','Put this one on a poster','The lights in this shot','That fit is cold','Can almost hear the crowd','Legendary','I was there','The details on the chain','This belongs in the archive','What a show','A classic'],
   creator:['Chat already knows','This belongs on a thumbnail','I remember this one','We need a behind the scenes cut','The camera quality though','Who else was watching?','The group chat sent me','Seeing this took me back','When’s the next upload?','I can hear this photo'],

   watches:['That dial is unreal','Is this still in the case?','Need a wrist shot of this one','How does it look in the sun?','Rose gold for me','I’m coming in this weekend','Can you size the bracelet in store?','The details on that bezel 💎','That’s my next watch','I’d wear it every day','That sparkle is something else','Look at the links'],
   cars:['What’s under the hood?','Bring it out to the next meet','That paint is unreal','Ok I need those wheels','Clean build. No notes.','I can hear this pic','Where are we cruising tonight?'],
   food:['I need a table there','Drop the order!','Save me a bite','How long was the wait?','Going there this weekend','What’s good on the menu?'],
   beach:['Beach day tomorrow?','Somebody call in sick for me','Coast looks good on you','Take me back to the water','Save me a spot in the sand','Salt air fixes everything'],
   style:['That fit goes crazy','Drop the details please','Where did you get that?','Look of the week','Send me your stylist','The colors work so well'],
   travel:['Adding this to my list','You found the best spot','Worth the drive?','We need to take a trip','Showing a whole new side of the city','Is it busy this time of year?'],
   night:['Night shift checking in','Meet you there after midnight','City stays up late','How did you get on the list?','Did I miss the party?','I need a night out like this'],
   life:['Your camera roll is undefeated','Post more like this','How did you get this shot?','This belongs on a cover','Keep these coming','Saving this one','I see the vision','The framing is so good','My favorite post today','Just found your page!','One for the wall','This is your sign to make a photo book','No way this was on a phone','Wait I love this','My new lock screen','You nailed the timing','This one feels like a movie','We need the story behind this one']
 };
 const topics=[['watches',/\b(?:icegem|ice gem|crowex|wristwatch|watches|watch collection|watch dial)\b/i],['cars',/car\b|cars\b|garage|drift|turbo|wheels|ride\b|motor|cruis|race|auto|windsor|speed|whip/i],
  ['beach',/beach|ocean|surf|wave|island|sand|coast|boat|marina/i],['food',/food|coffee|brunch|pizza|dinner|lunch|burger|taco|breakfast|cafe/i],
  ['night',/night|club|party|neon|afterdark|midnight/i],['style',/fashion|ootd|style|outfit|sneaker|drip|designer|fit\b/i],['travel',/vacation|trip|travel|tour|explor|sunset|skyline|view/i]];
 const pick=(n,a)=>a[Math.abs(n)%a.length];
 function person(n){
   n=Math.abs(Math.floor(n))%(names.length*ends.length);
   return pick(n,names)+'.'+ends[Math.floor(n/names.length)];
 }
 function fresh(k){
   let name=k==='j'?'Jason':'Lucia';
   return {v:1,key:k,rev:0,profile:{name,handle:name.toLowerCase()+'.vc',bio:'',city:'Vice City',color:k==='j'?0:2,avatar:'',cover:''},posts:[],bank:0,seen:0};
 }
 function reachFromTag(p,now=Date.now()){
   if(!p.boost)return {views:0,likes:0,follows:0};
   const sec=Math.max(0,(Math.min(now,p.until??Infinity)-p.boost.at)/1000);
   let views=Math.floor(p.boost.n*(1-.38*Math.exp(-sec/48)-.62*Math.exp(-sec/4100)));
   let follows=Math.floor(views*.018);
   const lift=p.boost.lift;
   if(lift){
     const age=(Math.min(now,p.until??Infinity)-lift.at)/1000;
     if(age>=0){
       const fraction=age>=7200?1:.25+.75*(1-Math.exp(-age/1100));
       views+=Math.round(lift.views*fraction);
       follows+=Math.round(lift.fans*fraction);
     }
   }
   return {views,likes:Math.floor(views*.074),follows};
 }


 function publicCount(p,now){return Object.values(p.vipComments||{}).filter(t=>t<=now).length}
 function count(p,now=Date.now()){
   const seconds=Math.max(0,(now-p.time)/1000);
   // Quick first reactions, a second wave over an hour, then a slower tail.
   const growth=Math.max(0,1-.32*Math.exp(-seconds/23)-.46*Math.exp(-seconds/1400)-.22*Math.exp(-seconds/25400));
   const extra=reachFromTag(p,now);
   const likes=Math.floor(growth*p.max)+extra.likes,follows=Math.floor(growth*p.fans)+extra.follows;
   const comments=Math.min(p.n,Math.floor(Math.max(0,seconds-5)/7),Math.floor(growth*(p.n+2)));
   return {likes:likes+Number(p.liked)+Object.keys(p.brandReacts||{}).length,organic:likes,follows,comments:comments+publicCount(p,now)};
 }
 const stats=(u,now=Date.now())=>u.posts.reduce((s,p)=>{
   let m=count(p,now);s.fans+=m.follows;s.likes+=m.likes;s.comments+=m.comments+p.replies.length;return s;
 },{fans:u.bank,likes:0,comments:0});
 function publish(u,photo,caption='',place='',filter=0,now=Date.now(),seed=Math.floor(Math.random()*2147483646)){
   if(!new RegExp('^'+u.key+'[0-9]{1,10}_[0-9]{10,20}$').test(photo))throw Error('Invalid photo for this account');
   caption=caption.trim().slice(0,220);place=place.trim().slice(0,40);
   const topic=topics.find(([,re])=>re.test(caption+' '+place))?.[0]||'life';
   const fans=stats(u,now).fans;
   const reach=(1+(caption?0.16:0)+(place?0.12:0)+.07*Math.min(3,(caption.match(/#\w+/g)||[]).length))*(u.posts.some(p=>p.photo===photo)?.4:1);
   const viral=seed%17===0;
   const max=Math.max(12,Math.round((26+seed%89+Math.pow(Math.max(0,fans),.83)*(.4+seed%8/10))*reach*(viral?6:1)));
   let p={id:now.toString(36)+'-'+seed.toString(36),time:now,seed,photo,caption,place,topic,filter,
     audience:Math.round(Math.max(0,fans)*reach*(.55+(seed%61)/100)*(viral?2:1)),
     max,viral,fans:Math.max(3,Math.ceil(max*(.08+(seed%15)*.01))),n:Math.min(16,Math.max(3,Math.ceil(Math.sqrt(max)*.7))),
     liked:false,saved:false,replies:[],hearts:[]};
   u.posts.unshift(p);return p;
 }
// A deterministic cumulative curve keeps old posts, offline time and both profiles consistent.
 // The long tail allows an older post to earn views inside a newer window.
 const day=86400000;
 function views(p,now=Date.now()){
   const sec=Math.max(0,(Math.min(now,p.until??Infinity)-p.time)/1000);
   if(!sec)return 0;
   const scale=4.2+(Math.abs(p.seed)%109)/10;
   const initial=1-.34*Math.exp(-sec/13)-.46*Math.exp(-sec/1080)-.20*Math.exp(-sec/19800);
   const tail=.31*(1-Math.exp(-sec/(day/1000*30)));
   return Math.floor((p.max*scale+(p.audience||0))*(initial+tail))+reachFromTag(p,now).views;
 }
 const recentViews=(p,now=Date.now())=>Math.max(0,views(p,now)-views(p,now-30*day));
 function recentPosts(u,now){
   return u.posts.concat((u.viewHistory||[]).filter(p=>p.until>now-30*day));
 }
 function reach30(u,now=Date.now()){
   return recentPosts(u,now).reduce((sum,p)=>sum+recentViews(p,now),0);
 }
 function insights(u,now=Date.now()){
   const list=recentPosts(u,now);
   const days=Array.from({length:30},(_,i)=>{
     const end=now-day*(29-i);
     return list.reduce((sum,p)=>sum+views(p,end)-views(p,end-day),0);
   });
   const posts=u.posts.map(p=>({p,n:recentViews(p,now)})).filter(r=>r.n>0).sort((a,b)=>b.n-a.n);
   const total=days.reduce((sum,n)=>sum+n,0);
   return {total,days,posts,archived:total-posts.reduce((sum,r)=>sum+r.n,0)};
 }
 function remove(u,id,now=Date.now()){
   const i=u.posts.findIndex(p=>p.id===id);
   if(i<0)return;
   u.bank+=count(u.posts[i],now).follows;
   const {time,max,seed,boost,audience}=u.posts[i];
   u.archivedViews=(u.archivedViews??(u.viewHistory||[]).reduce((n,p)=>n+views(p,p.until),0))+views(u.posts[i],now);
   u.viewHistory=(u.viewHistory||[]).filter(p=>p.until>now-30*day);
   if(recentViews(u.posts[i],now))u.viewHistory.push({time,max,seed,boost,audience,until:now});
   u.posts.splice(i,1);
   if(u.pin===id)u.pin='';
 }
 function messages(p,now=Date.now()){
   const len=count(p,now).comments-publicCount(p,now);
   const a=p.award?[...p.award.comments,'I was rooting for this one','What a night for Vice City','That gold V looks good','Who else watched the whole ceremony?','I had this one on my ballot','Still thinking about that speech','I need a replay of this moment','Next year I’m getting tickets']:p.id==='ad-710302'?['C all day','A for me','B with the red numerals','D. Love that two-tone bracelet','C looks so clean','A, no question','I’d wear B every day','D for the rose gold','My pick is C','Definitely A','B is a classic','C or D']:pools[p.topic]||pools.life;
   return Array.from({length:len},(_,i)=>{
     const line=i<a.length?pick(p.seed+i,a):pick(p.seed*3+i-a.length,pools.life);
     return {by:person(p.seed+157*i),text:i===1&&p.place&&!p.award?'Love seeing '+p.place+' on my feed':line,i};
   });
 }
 function news(u,now=Date.now()){
   const rows=[];
   for(const p of u.posts){
     const m=count(p,now),seen=count(p,Math.max(p.time,u.seen));
     const who=person(p.seed+23);
     if(m.follows)rows.push({p,by:who,text:m.follows===1?'started following you':'and '+(m.follows-1)+' more followed you',fresh:m.follows>seen.follows,type:'follow'});
     if(m.organic)rows.push({p,by:person(p.seed+7),text:m.organic===1?'liked your post':'and '+(m.organic-1)+' more liked your post',fresh:m.organic>seen.organic,type:'like'});
     for(const c of messages(p,now).reverse())rows.push({p,by:c.by,text:c.text,fresh:c.i>=seen.comments-publicCount(p,Math.max(p.time,u.seen)),type:'comment'});
   }
   return rows.sort((a,b)=>Number(b.fresh)-Number(a.fresh));
 }
 return {fresh,publish,count,stats,remove,messages,news,person,views,reachFromTag,recentViews,reach30,insights};
})();
if(typeof module!=='undefined')module.exports=Social;

