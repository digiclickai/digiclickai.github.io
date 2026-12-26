"use strict";
/* The phone that pays out: 16 rendered frames drawn on a canvas, with live text laid onto its screen. */
const Phone=(()=>{
 const N=15, W=1120, H=1320, imgs=[], calm=matchMedia("(prefers-reduced-motion:reduce)");
 const SCREEN=[[0.36739, 0.44017], [0.62135, 0.43109], [0.63847, 0.87365], [0.38825, 0.89723]];
 const load=i=>imgs[i]||(imgs[i]=Object.assign(new Image(),{src:`img/h${String(i).padStart(2,"0")}.webp`}));
 /* Maps the unit square onto the four screen corners. */
 function matrix(p,w,h){const [a,b,c,d]=p, sx=a[0]-b[0]+c[0]-d[0], sy=a[1]-b[1]+c[1]-d[1],
  x1=b[0]-c[0],x2=d[0]-c[0],y1=b[1]-c[1],y2=d[1]-c[1],D=x1*y2-x2*y1,g=(sx*y2-x2*sy)/D,k=(x1*sy-sx*y1)/D;
  return `matrix3d(${[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(d[0]-a[0]+k*d[0])/h,(d[1]-a[1]+k*d[1])/h,0,k/h,0,0,1,0,a[0],a[1],0,1].join()})`}
 function mount(el){
  el.innerHTML=`<canvas width="${W}" height="${H}" aria-hidden="true"></canvas><div class="screen"><div></div></div>`;
  const cv=el.firstChild, cx=cv.getContext("2d"), s=el.lastChild; let at=0,goal=0,timer=0;
  const draw=()=>{const im=load(Math.round(at)), go=()=>{if(im!==imgs[Math.round(at)])return;cx.clearRect(0,0,W,H);cx.drawImage(im,0,0,W,H)}; if(im.complete&&im.naturalWidth)go();else im.addEventListener("load",go,{once:true})};
  const tick=()=>{if(!el.isConnected){timer=0;return} if(at===goal){timer=0;return} at+=Math.sign(goal-at);draw();timer=setTimeout(tick,at<goal?46:26)};
  const fit=()=>{const r=cv.clientWidth,q=SCREEN.map(p=>[p[0]*r,p[1]*r*H/W]);s.style.transform=matrix(q,300,626)};
  const ro=new ResizeObserver(fit);ro.observe(cv);fit();draw();for(let i=0;i<=N;i++)load(i);
  return{set(amount,html){s.firstChild.innerHTML=html;goal=amount>0?Math.max(5,Math.min(N,Math.round(N*Math.sqrt(amount/760)))):0;if(calm.matches){at=goal;draw()}else if(!timer)timer=setTimeout(tick,60)},
   replay(){if(calm.matches)return;at=0;draw();if(!timer)timer=setTimeout(tick,120)}}
 }
 return{mount}
})();
