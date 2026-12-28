// Rival skip: draws to button, guards when ahead, takeout when you sit shot.
export function aiShot(stones,house,scoreDiff){
  const mine=stones.filter(s=>s.team==='Y'&&!s.out), yours=stones.filter(s=>s.team==='R'&&!s.out);
  const d=s=>Math.hypot(s.x-house.x,s.y-house.y);
  const shot=[...mine,...yours].sort((a,b)=>d(a)-d(b))[0];
  let tx=house.x,ty=house.y,power=0.62,label='DRAW TO BUTTON';
  if(shot&&shot.team==='R'&&d(shot)<90){tx=shot.x;ty=shot.y;power=0.86;label='TAKEOUT YOUR SHOT';}
  else if(scoreDiff>0&&mine.length){tx=house.x-150;ty=house.y+(mine.length%2?46:-46);power=0.5;label='GUARD THE HOUSE';}
  const ang=Math.atan2(ty-400,tx-150);
  return {ang:ang+(Math.random()-0.5)*0.012,power:power+(Math.random()-0.5)*0.03,spin:Math.random()<0.5?-1:1,label};
}
export function scoreEnd(stones,house){
  const live=stones.filter(s=>!s.out&&Math.hypot(s.x-house.x,s.y-house.y)<118)
    .sort((a,b)=>Math.hypot(a.x-house.x,a.y-house.y)-Math.hypot(b.x-house.x,b.y-house.y));
  if(!live.length)return{team:null,pts:0};
  const t=live[0].team; let pts=0; for(const s of live){if(s.team!==t)break;pts++;}
  return{team:t,pts};
}
