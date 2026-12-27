// Autograph Aviation 1.1 - local Snapmatic+ brand. No network requests.
(() => {
  'use strict';
  const id = 'autograph', folder = 'press/autograph/';
  if (typeof brands === 'undefined' || typeof publicPages === 'undefined' ||
      typeof campaigns === 'undefined' || typeof labels === 'undefined' ||
      typeof campaignPhoto !== 'function' || typeof followHint !== 'function' ||
      brands.has(id) || publicPages.has(id)) return;
  const stories = [
    [791001,'taxi','On the apron','First one out of Vice City. The coffee was still hot when we got clearance. Tag @autograph with your view from the pilot seat.','A silver jet taxiing past the hills'],
    [791002,'cabin','Window or aisle?','Only one rule in this cabin. Whoever gets the window seat has to take the sunset shot.','Cream leather seats and a sofa inside a private jet'],
    [791003,'wheels-up','Wheels up','That second when the wheels leave the runway. Where are you taking the Shamal today?','A white business jet climbing away from a runway'],
    [791004,'sunset','The last light','From the flight crew’s camera roll. We made it to the beach with five minutes of pink sky to spare.','Pink sunset over the palms and hotels of Miami Beach'],
    [791005,'arrival','Final approach','Gear down. A little red on the tail makes it easy for your ride to spot you.','Red and white jet on final approach'],
    [791006,'conference','Above the office','Four chairs, one table and a view that changes every minute. Who gets a seat at your next meeting?','Polished wood conference table in a business jet'],
    [791007,'touchdown','Back in Vice City','Welcome home. Park on the Autograph apron, hop out and return your rental from your phone.','A Gulfstream touching down at the airport']
  ];
  if (stories.some(([n]) => campaigns.has('ad-'+n))) return;
  const page = {id, name:'Autograph Aviation', handle:id, mark:'A', color:'#112836',
    city:'Private aviation', topic:'travel', brand:true, followers:1800000, portrait:'autograph/mark.png', posts:[]};
  const cards = new Map();
  for (const [seed,file,heading,caption,alt] of stories) {
    const key = 'ad-'+seed;
    cards.set(key,{file,heading,alt});
    campaigns.set(key,{brand:id,id:key,photo:key,seed,creator:page,heading,caption,
      topic:page.topic,max:24500+(seed*7963)%46000,n:7+seed%7,place:'Vice City',filter:0,guest:true,verified:true,fans:0});
    page.posts.push(key);
  }
  labels.push([id,page.name,id,page.mark,page.color,page.city,page.topic,
    ...stories.flatMap(([seed,,title,text])=>[seed,title,text])]);
  // Keep the existing pinned accounts above the airline in the directory.
  const previousBrands = [...brands];
  brands.clear();
  brands.set(id,page);
  for(const [key,brand] of previousBrands)brands.set(key,brand);
  publicPages.set(id,page);
  const previousHint=followHint, previousPhoto=campaignPhoto;
  followHint=function(p){
    return p.id===id?'Tag @autograph in your flight photos':previousHint(p);
  };
  campaignPhoto=function(key,cls=''){
    const card=cards.get(key);
    if(!card)return previousPhoto(key,cls);
    return '<span class="campaign avEditorial '+cls+'">'+
      '<span class="avMast"><img src="'+folder+'mark.png" draggable="false" alt="">AUTOGRAPH AVIATION</span>'+
      '<img class="avPicture" src="'+folder+card.file+'.jpg" draggable="false" alt="'+h(card.alt)+'">'+
      '<span class="avFoot"><b>'+h(card.heading)+'</b><span>VICE CITY</span></span></span>';
  };
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=folder+'brand.css';document.head.appendChild(css);
  // A fast local roll can finish before the add-on script loads.
  if (typeof outside!=='undefined' && outside.some(p=>p.guest) && !outside.some(p=>p.brand===id)) {
    for (const p of pressPosts().filter(p=>p.brand===id)){
      const r=u?.social?.[p.id]||{};
      outside.push({...p,liked:!!r.liked,saved:!!r.saved,replies:r.replies||[],hearts:r.hearts||[]});
    }
    rotate();
  }
  window.phone?.log?.('Autograph Aviation / 7 local posts');
})();
