"use strict";
/* The 3D phone: one rendered frame on a canvas, with live text laid onto its screen.
   It reacts to the model and condition (screen text, a crack, a dark screen, a small nudge). No amounts. */
var Phone=(function(){
 var W=1120, H=1320;
 var SCREEN=[[0.36739,0.44017],[0.62135,0.43109],[0.63847,0.87365],[0.38825,0.89723]];
 var img=new Image(); img.src="/ringback/img/phone.webp";
 var CRACK='<svg class="crack" viewBox="0 0 300 626" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+
  '<path d="M196 214 L150 120 L118 0"/><path d="M196 214 L268 150 L300 120"/><path d="M196 214 L300 262"/><path d="M196 214 L232 360 L250 470 L238 626"/>'+
  '<path d="M196 214 L120 300 L40 340 L0 400"/><path d="M196 214 L96 190 L0 150"/><path d="M150 120 L200 160 L268 150"/><path d="M120 300 L170 280 L232 360"/>'+
  '<path d="M96 190 L130 250 L120 300"/><path d="M232 360 L180 420 L150 520"/></g></svg>';
 /* Maps the unit square onto the four screen corners. */
 function matrix(p,w,h){
  var a=p[0],b=p[1],c=p[2],d=p[3];
  var sx=a[0]-b[0]+c[0]-d[0], sy=a[1]-b[1]+c[1]-d[1];
  var x1=b[0]-c[0], x2=d[0]-c[0], y1=b[1]-c[1], y2=d[1]-c[1], D=x1*y2-x2*y1;
  var g=(sx*y2-x2*sy)/D, k=(x1*sy-sx*y1)/D;
  return "matrix3d("+[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(d[0]-a[0]+k*d[0])/h,(d[1]-a[1]+k*d[1])/h,0,k/h,0,0,1,0,a[0],a[1],0,1].join()+")";
 }
 function mount(el){
  el.innerHTML='<canvas width="'+W+'" height="'+H+'" aria-hidden="true"></canvas><div class="screen"><div></div>'+CRACK+'</div>';
  var cv=el.querySelector("canvas"), cx=cv.getContext("2d"), s=el.querySelector(".screen");
  var draw=function(){cx.clearRect(0,0,W,H);cx.drawImage(img,0,0,W,H)};
  if(img.complete&&img.naturalWidth)draw();else img.addEventListener("load",draw,{once:true});
  var fit=function(){var r=cv.clientWidth;var qd=SCREEN.map(function(p){return [p[0]*r,p[1]*r*H/W]});s.style.transform=matrix(qd,300,626)};
  new ResizeObserver(fit).observe(cv); fit();
  var last="";
  return {set:function(html,state){
   s.firstChild.innerHTML=html; el.setAttribute("data-state",state||"");
   if(html!==last){el.classList.remove("nudge");void el.offsetWidth;el.classList.add("nudge")}
   last=html;
  }};
 }
 return {mount:mount};
})();
