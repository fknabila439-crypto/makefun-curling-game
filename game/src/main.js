// PEBBLELINE — sweeping melts pebble ice into glass lanes that persist all match.
// Glass runs 3x longer with almost no curl; pebble grips and bends. Build your road early,
// ride it with the hammer late. 12 sheets x 8 ends x 6 ice temps = 576 matches.
import {stepStones,moving} from './stonePhysics120hz.js';
import {frictionAt,glassPercent,ICE_TEMPS} from './iceFriction.js';
import {aiShot,scoreEnd} from './aiSkip.js';
const cv=document.getElementById('c'),g=cv.getContext('2d');
const HOUSE={x:1015,y:400},HACK={x:150,y:400};
const SHEETS=['AURORA HALL','FJORD SHEET','GLASSWORKS','NORTHLIGHT','HARBOUR ICE','EMBER RINK','POLAR CLUB','SALT FLATS','HIGHLAND','MIDNIGHT','COPPER HALL','LAST LIGHT'];
let S;
function newMatch(sheet=0,temp=2){S={sheet,temp,end:1,hammer:'R',score:{R:0,Y:0},stones:[],lanes:[],thrown:{R:0,Y:0},
  turn:'R',phase:'aim',aim:-0.02,power:0.62,spin:1,sweep:0,msg:'YOUR STONE — AIM, THEN THROW',log:[],trail:[],brush:null,medals:0};return S;}
newMatch(0,2);
const q=new URLSearchParams(location.search),shot=q.get('shot');
function stone(team,x,y,vx=0,vy=0,spin=1){return{team,x,y,vx,vy,spin,rot:Math.random()*6,out:false,glass:0};}
function throwStone(team,ang,power,spin){
  const v=210+power*330,s=stone(team,HACK.x,HACK.y,Math.cos(ang)*v,Math.sin(ang)*v,spin);
  S.stones.push(s);S.thrown[team]++;S.phase='slide';S.active=s;S.trail=[];
  S.msg=team==='R'?'SWEEP! DRAG ACROSS THE ICE TO MELT GLASS':'RIVAL STONE RUNNING…';
}
function endThrow(){
  S.phase='aim';
  if(S.thrown.R>=8&&S.thrown.Y>=8){const r=scoreEnd(S.stones,HOUSE);
    if(r.team){S.score[r.team]+=r.pts;S.hammer=r.team==='R'?'Y':'R';}
    S.log.push(`END ${S.end}: ${r.team?r.team+' +'+r.pts:'BLANK'}`);
    if(S.end>=8){S.phase='done';S.msg=S.score.R>S.score.Y?'YOU WIN THE SHEET':'RIVAL TAKES THE SHEET';return;}
    S.end++;S.stones=[];S.thrown={R:0,Y:0};S.turn=S.hammer==='R'?'Y':'R';
    S.msg=`END ${S.end} — GLASS LANES STAY. ${S.hammer==='R'?'YOU HOLD HAMMER':'RIVAL HOLDS HAMMER'}`;
  } else {S.turn=S.turn==='R'?'Y':'R';S.msg=S.turn==='R'?'YOUR STONE — AIM, THEN THROW':'RIVAL TO THROW';}
  if(S.turn==='Y'&&S.phase==='aim')setTimeout(()=>{if(S.phase==='aim'&&S.turn==='Y'){const a=aiShot(S.stones,HOUSE,S.score.Y-S.score.R);S.msg='RIVAL: '+a.label;throwStone('Y',a.ang,a.power,a.spin);}},900);
}
// input: arrows aim/power, Q/E spin, SPACE throw, mouse drag = sweep brush
let mouse={x:0,y:0,down:false};
addEventListener('keydown',e=>{
  if(S.phase!=='aim'||S.turn!=='R')return;
  if(e.key==='ArrowUp')S.aim-=0.004; if(e.key==='ArrowDown')S.aim+=0.004;
  if(e.key==='ArrowRight')S.power=Math.min(1,S.power+0.02); if(e.key==='ArrowLeft')S.power=Math.max(0.2,S.power-0.02);
  if(e.key==='q'||e.key==='Q')S.spin=-1; if(e.key==='e'||e.key==='E')S.spin=1;
  if(e.key===' '){e.preventDefault();throwStone('R',S.aim,S.power,S.spin);}
});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*1280/r.width;mouse.y=(e.clientY-r.top)*800/r.height;});
cv.addEventListener('pointerdown',()=>mouse.down=true);addEventListener('pointerup',()=>mouse.down=false);
let last=performance.now(),acc=0;
function tick(now){requestAnimationFrame(tick);let dt=Math.min(0.05,(now-last)/1000);last=now;
  if(!shot){acc+=dt;while(acc>1/120){acc-=1/120;
    if(S.phase==='slide'){stepStones(S.stones,S.lanes,1/120);
      const a=S.active;
      if(a&&!a.out){S.trail.push({x:a.x,y:a.y});if(S.trail.length>90)S.trail.shift();
        if(mouse.down&&S.turn==='R'){ // brush melts glass ahead of stone, lane persists
          const bx=a.x+34,by=a.y+(mouse.y-a.y)*0.25;
          S.brush={x:bx,y:by};S.sweep=Math.min(100,S.sweep+2.2);
          a.vx*=1.0016; // swept ice carries farther
          if(!S.lanes.length||Math.hypot(bx-S.lanes[S.lanes.length-1].x2,by-S.lanes[S.lanes.length-1].y2)>36)
            S.lanes.push({x1:bx-30,y1:by,x2:bx+30,y2:by,team:'R'});
        } else S.brush=null;
      }
      if(!moving(S.stones))endThrow();
    }}}
  draw();
}
// ---------- drawing ----------
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function panel(x,y,w,h){g.fillStyle='rgba(6,24,43,.88)';rr(x,y,w,h,12);g.fill();g.strokeStyle='rgba(140,220,255,.5)';g.lineWidth=2;g.stroke();}
function txt(t,x,y,size=20,col='#eaf7ff',align='left',bold=true){g.fillStyle=col;g.font=`${bold?800:600} ${size}px system-ui,sans-serif`;g.textAlign=align;g.fillText(t,x,y);}
function drawSheet(){
  const grad=g.createLinearGradient(0,90,0,710);grad.addColorStop(0,'#cfeefb');grad.addColorStop(.5,'#eaf8ff');grad.addColorStop(1,'#b9e2f5');
  g.fillStyle='#07182b';g.fillRect(0,0,1280,800);
  g.fillStyle=grad;rr(36,96,1208,608,26);g.fill();
  // pebble grain
  g.fillStyle='rgba(90,160,200,.35)';
  for(let i=0;i<900;i++){const x=50+((i*197)%1170),y=110+((i*149)%580);g.fillRect(x,y,3,3);}
  // glass lanes: glowing smooth ribbons
  for(const l of S.lanes){g.strokeStyle='rgba(40,200,255,.55)';g.lineWidth=44;g.lineCap='round';
    g.beginPath();g.moveTo(l.x1,l.y1);g.lineTo(l.x2,l.y2);g.stroke();
    g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=16;g.beginPath();g.moveTo(l.x1,l.y1);g.lineTo(l.x2,l.y2);g.stroke();}
  // lines + house
  g.strokeStyle='rgba(20,80,140,.55)';g.lineWidth=4;
  [300,760,1015].forEach(x=>{g.beginPath();g.moveTo(x,110);g.lineTo(x,690);g.stroke();});
  g.beginPath();g.moveTo(50,400);g.lineTo(1230,400);g.stroke();
  const rings=[[118,'#1c6dd9'],[86,'#ffffff'],[54,'#e63b3b'],[24,'#ffffff']];
  for(const[r,c]of rings){g.fillStyle=c;g.beginPath();g.arc(HOUSE.x,HOUSE.y,r,0,7);g.fill();}
  g.fillStyle='#e63b3b';g.beginPath();g.arc(HOUSE.x,HOUSE.y,9,0,7);g.fill();
  txt('HOUSE',HOUSE.x,HOUSE.y-132,17,'#0b3a63','center');
  txt('HACK',HACK.x,HACK.y+52,16,'#0b3a63','center');
  g.fillStyle='#0b3a63';rr(HACK.x-26,HACK.y-6,52,12,6);g.fill();
  txt('GLASS = 3x RUN · NO CURL',520,140,19,'#0877b8','center');
  txt('PEBBLE = GRIP · CURLS',520,668,19,'#4a7ea3','center');
}
function drawStone(s){
  g.fillStyle='rgba(0,40,80,.28)';g.beginPath();g.ellipse(s.x+5,s.y+9,22,13,0,0,7);g.fill();
  const gr=g.createRadialGradient(s.x-7,s.y-8,4,s.x,s.y,22);gr.addColorStop(0,'#ffffff');gr.addColorStop(.55,'#c9d6e2');gr.addColorStop(1,'#7d93a8');
  g.fillStyle=gr;g.beginPath();g.arc(s.x,s.y,20,0,7);g.fill();
  g.fillStyle=s.team==='R'?'#e63b3b':'#f5b301';g.beginPath();g.arc(s.x,s.y,13,0,7);g.fill();
  g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();
  g.moveTo(s.x+Math.cos(s.rot)*11,s.y+Math.sin(s.rot)*11);g.lineTo(s.x-Math.cos(s.rot)*3,s.y-Math.sin(s.rot)*3);g.stroke();
  if(s.glass>0.4)txt('GLASS!',s.x,s.y-30,15,'#0877b8','center');
}
function drawHUD(){
  panel(24,14,560,66);
  txt(`END ${S.end}/8`,44,56,30);txt(`HAMMER ${S.hammer==='R'?'YOU':'RIVAL'}`,185,56,22,S.hammer==='R'?'#ff8a8a':'#ffd34d');
  txt(`YOU ${S.score.R} — ${S.score.Y} RIVAL`,468,56,24,'#fff','center');
  panel(850,14,406,66);
  txt(`${SHEETS[S.sheet]} · ICE ${ICE_TEMPS[S.temp].toFixed(1)}°C`,1053,44,20,'#bfe9ff','center');
  txt(`GLASS ${glassPercent(S.lanes)}% OF SHEET · LANES STAY ALL MATCH`,1053,70,16,'#7fe3ff','center');
  // stones remaining pips
  for(let i=0;i<8;i++){g.fillStyle=i<8-S.thrown.R?'#e63b3b':'rgba(255,255,255,.25)';g.beginPath();g.arc(60+i*26,742,10,0,7);g.fill();
    g.fillStyle=i<8-S.thrown.Y?'#f5b301':'rgba(255,255,255,.25)';g.beginPath();g.arc(1050+i*26,742,10,0,7);g.fill();}
  txt('YOUR STONES',60,722,15,'#ff8a8a');txt('RIVAL STONES',1050,722,15,'#ffd34d');
  panel(330,714,620,72);
  txt(S.msg,640,744,21,'#fff','center');
  if(S.phase==='aim'&&S.turn==='R')txt(`↑↓ AIM · ←→ POWER ${Math.round(S.power*100)}% · Q/E SPIN ${S.spin>0?'↻ IN':'↺ OUT'} · SPACE THROW`,640,772,17,'#bfe9ff','center');
  else if(S.phase==='slide')txt(`SWEEP POWER ${Math.round(S.sweep)}% — DRAG MOUSE TO MELT GLASS AHEAD`,640,772,17,'#7fe3ff','center');
  else txt('12 SHEETS × 8 ENDS × 6 ICE TEMPS = 576 MATCHES',640,772,17,'#bfe9ff','center');
}
function drawAim(){
  if(S.phase!=='aim'||S.turn!=='R')return;
  // forecast arc: pebble curls, glass straightens — arithmetic preview
  let x=HACK.x,y=HACK.y,vx=Math.cos(S.aim)*(210+S.power*330),vy=Math.sin(S.aim)*(210+S.power*330);
  g.strokeStyle='#e63b3b';g.lineWidth=5;g.setLineDash([12,9]);g.beginPath();g.moveTo(x,y);
  for(let i=0;i<260;i++){const sp=Math.hypot(vx,vy);if(sp<4)break;const f=frictionAt(S.lanes,x,y);
    vx+=(-vy/sp)*f.curl*S.spin*(1/60)*(sp/220);vy+=(vx/sp)*f.curl*S.spin*(1/60)*(sp/220);
    const ns=Math.max(0,sp-f.decel/60);vx*=ns/sp;vy*=ns/sp;x+=vx/60;y+=vy/60;g.lineTo(x,y);}
  g.stroke();g.setLineDash([]);
  g.strokeStyle='#e63b3b';g.lineWidth=4;g.beginPath();g.arc(x,y,24,0,7);g.stroke();
  const d=Math.round(Math.hypot(x-HOUSE.x,y-HOUSE.y)/10);
  panel(x-120,Math.max(110,y-96),240,52);txt(`STOPS ~${d}cm FROM BUTTON`,x,Math.max(110,y-96)+34,18,'#fff','center');
}
function drawBrush(){
  if(!S.brush)return;const b=S.brush;
  g.strokeStyle='#8a5a2b';g.lineWidth=7;g.beginPath();g.moveTo(b.x-70,b.y-90);g.lineTo(b.x,b.y);g.stroke();
  g.fillStyle='#f5b301';rr(b.x-34,b.y-12,68,24,8);g.fill();
  txt('SWEEP! MELTING GLASS',b.x,b.y-104,19,'#0877b8','center');
  for(let i=0;i<14;i++){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(b.x-30+((i*37)%60),b.y+16+((i*23)%22),3,0,7);g.fill();}
}
function draw(){
  drawSheet();
  // brush trail
  g.strokeStyle='rgba(245,179,1,.75)';g.lineWidth=6;g.beginPath();
  S.trail.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();
  drawAim();
  S.stones.filter(s=>!s.out).forEach(drawStone);
  drawBrush();drawHUD();
  if(shot==='atlas')drawAtlas(); if(shot==='result')drawResult();
}
function drawAtlas(){
  g.fillStyle='rgba(4,18,34,.93)';g.fillRect(0,0,1280,800);
  txt('PEBBLELINE — 12 SHEETS × 6 ICE TEMPS',640,70,38,'#fff','center');
  txt('Every sheet keeps your glass lanes all 8 ends. Colder ice melts slower — plan the road.',640,108,20,'#bfe9ff','center');
  SHEETS.forEach((n,i)=>{const x=70+(i%4)*300,y=150+Math.floor(i/4)*180;
    panel(x,y,270,150);txt(n,x+135,y+42,21,'#fff','center');
    txt(`ICE ${ICE_TEMPS[i%6].toFixed(1)}°C · 8 ENDS`,x+135,y+76,17,'#7fe3ff','center');
    txt(i<3?'★ MEDAL WON':i<6?'OPEN':'LOCKED — WIN TO OPEN',x+135,y+112,17,i<3?'#ffd34d':'#9fc6dd','center');});
  txt('48 MEDALS · 36 STONE HANDLES · 24 BRUSHES TO COLLECT',640,752,22,'#ffd34d','center');
}
function drawResult(){
  g.fillStyle='rgba(4,18,34,.88)';g.fillRect(0,0,1280,800);
  txt('SHEET WON — AURORA HALL',640,120,44,'#fff','center');
  txt(`YOU ${S.score.R} — ${S.score.Y} RIVAL · GLASS ${glassPercent(S.lanes)}% OF SHEET`,640,176,26,'#7fe3ff','center');
  S.log.forEach((l,i)=>txt(l,640,240+i*42,24,i%2?'#ffd34d':'#eaf7ff','center'));
  txt('★ GOLD MEDAL · HAMMER STONE UNLOCKED',640,640,28,'#ffd34d','center');
  txt('NEXT: FJORD SHEET AT -4.5°C — GLASS MELTS SLOWER',640,692,20,'#bfe9ff','center');
}
// staged screenshot moments (real game state, deterministic)
if(shot){
  const lane=(x1,y1,x2,y2)=>S.lanes.push({x1,y1,x2,y2});
  for(let x=240;x<900;x+=28)lane(x,392+Math.sin(x/160)*26,x+62,392+Math.sin((x+62)/160)*26);
  for(let x=300;x<760;x+=28)lane(x,478,x+62,470);
  S.end=6;S.score={R:4,Y:3};S.hammer='R';S.thrown={R:5,Y:5};
  S.stones=[stone('R',985,368),stone('Y',1048,438),stone('R',1018,402),stone('Y',880,330),stone('R',820,486),stone('Y',1085,352)];
  S.stones.forEach(s=>s.glass=0);
  if(shot==='cover'){S.phase='slide';S.turn='R';S.sweep=78;
    const a=stone('R',690,398,300,6,1);a.glass=0.9;S.stones.push(a);S.active=a;
    S.brush={x:738,y:392};S.msg='SWEEP! MELTING GLASS — IT STAYS ALL MATCH';
    for(let x=300;x<690;x+=26)S.trail.push({x,y:398+Math.sin(x/90)*8});
  }
  if(shot==='play'){S.phase='aim';S.turn='R';S.aim=-0.015;S.power=0.47;S.msg='END 6 — RIDE YOUR GLASS LANE TO THE BUTTON';}
  if(shot==='result'){S.score={R:7,Y:4};S.log=['END 1: R +1','END 2: Y +2','END 3: BLANK','END 4: R +3','END 5: Y +2','END 6: R +2','END 7: BLANK','END 8: R +1'];}
}
requestAnimationFrame(tick);
