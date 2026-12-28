// Pebble ice grips and curls; melted glass runs long and straight.
export const ICE_TEMPS=[-3.5,-4.5,-5.5,-6.5,-7.5,-8.5];
export function frictionAt(lanes,x,y){
  let glass=0;
  for(const l of lanes){const d=distToSeg(x,y,l); if(d<26) glass=Math.max(glass,1-d/26);}
  return {glass, decel:62-44*glass, curl:26*(1-glass)}; // glass: 0.29x friction, ~0 curl
}
function distToSeg(x,y,l){const dx=l.x2-l.x1,dy=l.y2-l.y1,t=Math.max(0,Math.min(1,((x-l.x1)*dx+(y-l.y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-(l.x1+t*dx),y-(l.y1+t*dy));}
export function glassPercent(lanes){return Math.min(100,Math.round(lanes.length*0.8));}
