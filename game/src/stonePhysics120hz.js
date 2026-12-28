// Fixed 120Hz stone physics: curl, glass lanes, elastic takeouts.
import {frictionAt} from './iceFriction.js';
export function stepStones(stones,lanes,dt){
  for(const s of stones){ if(s.out) continue;
    const sp=Math.hypot(s.vx,s.vy); if(sp<2){s.vx=s.vy=0;continue;}
    const f=frictionAt(lanes,s.x,s.y); s.glass=f.glass;
    const px=-s.vy/sp, py=s.vx/sp; // curl perpendicular, spin-signed
    s.vx+=px*f.curl*s.spin*dt*(sp/220); s.vy+=py*f.curl*s.spin*dt*(sp/220);
    const ns=Math.max(0,sp-f.decel*dt); s.vx*=ns/sp; s.vy*=ns/sp;
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.rot+=s.spin*dt*1.4;
    if(s.x>1210||s.y<118||s.y>682) s.out=true;
  }
  for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
    const a=stones[i],b=stones[j]; if(a.out||b.out)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>0&&d<38){const nx=dx/d,ny=dy/d,ov=(38-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;
      const p=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny; if(p>0){a.vx-=p*nx;a.vy-=p*ny;b.vx+=p*nx;b.vy+=p*ny;a.hit=b.hit=1;}}
  }
}
export const moving=s=>s.some(x=>!x.out&&Math.hypot(x.vx,x.vy)>3);
