// DigiClick living hero: the homepage button and its six service objects as one real-time model.
import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,MeshPhysicalMaterial,MeshBasicMaterial,Color,Vector2,Vector3,Quaternion,Euler,PMREMGenerator,LatheGeometry,TorusGeometry,SphereGeometry,CapsuleGeometry,CylinderGeometry,ExtrudeGeometry,PlaneGeometry,BoxGeometry,Shape,CanvasTexture,DirectionalLight,AgXToneMapping,NoToneMapping,SRGBColorSpace,PCFSoftShadowMap,BackSide,ShadowMaterial} from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const pic=document.querySelector('.pic'),still=pic&&pic.querySelector('img');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,small=matchMedia('(max-width: 700px)').matches;
function start(){
 const cv=document.createElement('canvas');cv.className='live3d';cv.setAttribute('aria-hidden','true');
 let r;try{r=new WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){return}
 r.outputColorSpace=SRGBColorSpace;r.toneMapping=NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=PCFSoftShadowMap;r.setClearAlpha(0);
 const S=new Scene,PW=1800,PH=1530,cam=new PerspectiveCamera(24,PW/PH,.1,100),D=20,H=2*D*Math.tan(12*Math.PI/180),U=H/PH;
 cam.position.set(0,0,D);
 // px(): a spot on the original artwork, at a chosen depth
 const px=(x,y,z=0)=>{const k=(D-z)/D;return new Vector3((x-PW/2)*U*k,(PH/2-y)*U*k,z)};
 // studio: a pale blue room with soft light panels
 {const e=new Scene,b=new Mesh(new BoxGeometry(20,20,20),new MeshBasicMaterial({color:new Color(.50,.585,.86),side:BackSide}));e.add(b);
 const panel=(c,w,h,p)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(c,c,c*1.02)}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)};
 panel(5.2,7,2.0,[-1,9,3.5]);panel(11,1.5,2.6,[-6.5,6,7]);panel(8,1.2,2.4,[7.5,5,6]);panel(3.2,8.5,3.6,[0,6.6,-7.4]);panel(.9,10,3,[0,4,9.5]);
 const fl=new Mesh(new PlaneGeometry(20,20),new MeshBasicMaterial({color:new Color(.20,.28,.66)}));fl.rotation.x=-Math.PI/2;fl.position.y=-9.5;e.add(fl);
 const g=new PMREMGenerator(r);S.environment=g.fromScene(e,.006).texture;g.dispose()}
 const M=(c,o={})=>new MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.78,...o});
 const blue=M('#0426ff',{envMapIntensity:.92,roughness:.36,clearcoatRoughness:.015}),navy=M('#050b34',{envMapIntensity:.6,clearcoat:.55}),white=M('#dfe7fb',{roughness:.45,clearcoat:.45,clearcoatRoughness:.16,envMapIntensity:.86}),pale=M('#cbd8f6',{envMapIntensity:.84,clearcoat:.5}),sky=M('#5b95fb',{envMapIntensity:.85});
 const key=new DirectionalLight('#ffffff',1.05);key.position.set(-4,10,9);key.castShadow=true;key.shadow.mapSize.set(small?1024:2048,small?1024:2048);key.shadow.radius=7;key.shadow.bias=-.0006;key.shadow.normalBias=.03;Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30});S.add(key);
 const add=(p,g,m,x=0,y=0,z=0,cast=true)=>{const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,rad)=>new RoundedBoxGeometry(w,h,d,6,Math.min(rad,d/2-.001,w/2,h/2));
 // plate with truly round corners, soft edge
 const plate=(w,h,d,rad,b=.03)=>{const s=new Shape,x=w/2-b,y=h/2-b,q=Math.max(.01,rad-b);s.absarc(x-q,-y+q,q,-Math.PI/2,0);s.absarc(x-q,y-q,q,0,Math.PI/2);s.absarc(-x+q,y-q,q,Math.PI/2,Math.PI);s.absarc(-x+q,-y+q,q,Math.PI,Math.PI*1.5);const g=new ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:6,curveSegments:20});g.translate(0,0,-d/2+b);return toCreasedNormals(g,.9)};
 const lathe=p=>new LatheGeometry(p.map(a=>new Vector2(...a)),small?72:128);
 const arc=(cx,cy,rad,a,b,n=12)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+rad*Math.cos(t),cy+rad*Math.sin(t)]});
 // ---- the button. Local up is +Y; the group leans toward the viewer like the artwork
 const TILT=37.5*Math.PI/180,k=U,btn=new Group;btn.position.copy(px(900,1085,0));S.add(btn);
 const R=405*k,cap=new Group;
 const base=add(btn,lathe([[0,-.52],[R-.42,-.52],...arc(R-.36,-.16,.36,-Math.PI/2,Math.PI/2,18),[R-.75,.2],[0,.2]]),white);
 add(btn,lathe([[0,.18],[R*.83,.18],...arc(R*.83,.24,.06,-Math.PI/2,Math.PI/2,8),[0,.30]]),navy);
 btn.add(cap);
 const B=304*k;add(cap,lathe([[0,0],[B-.05,0],...arc(B-.06,.06,.06,-Math.PI/2,0,5),...arc(B-.5,.44,.5,0,Math.PI/2*.94,24),[B*.52,.985],[B*.3,1.01],[0,1.02]].map(a=>a)),blue);
 const mark=new Group;mark.position.y=1.035;cap.add(mark);
 const rr=140*k,tube=.125,gap=.62,ring=new Mesh(new TorusGeometry(rr,tube,24,96,Math.PI*2-gap-.42),white);ring.rotation.x=-Math.PI/2;const rg=new Group;rg.rotation.y=.62;rg.add(ring);ring.castShadow=true;mark.add(rg);
 for(const a of[0,Math.PI*2-gap-.42]){const e=add(rg,new SphereGeometry(tube,20,16),white,rr*Math.cos(a),0,-rr*Math.sin(a))}
 {const t=new Shape;t.moveTo(.40,.36);t.lineTo(.40,-.34);t.lineTo(-.36,-.12);t.closePath();const g=new ExtrudeGeometry(t,{depth:.16,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:4});g.rotateX(-Math.PI/2);const a=add(mark,g,white,rr*.80,-.08,-rr*.62)}
 {const d=add(mark,lathe([[0,-.1],[.20,-.1],...arc(.20,.02,.10,-Math.PI/2,Math.PI/2,12),[0,.13]]),white)}
 // floor shadow, painted once
 {const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,20,128,128,128);g.addColorStop(0,'rgba(38,70,190,.62)');g.addColorStop(.45,'rgba(60,92,205,.42)');g.addColorStop(.72,'rgba(90,120,220,.13)');g.addColorStop(1,'rgba(120,150,230,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;
 const p=new Mesh(new PlaneGeometry(1240*k,500*k),new MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));p.position.copy(px(935,1255,-1.6));p.renderOrder=-1;S.add(p)}
 // ---- six objects
 const items={},put=(n,x,y,z,rx,ry,rz)=>{const g=new Group,i=new Group;g.position.copy(px(x,y,z));g.rotation.set(rx,ry,rz);g.add(i);S.add(g);items[n]={g,i,home:g.position.clone(),rot:g.rotation.clone(),on:0,v:0,seed:Object.keys(items).length*1.7,z};return i};
 let q;
 q=put('chat',690,338,1.2,-.05,.2,-.075);{const s=k*.94;add(q,plate(305*s,232*s,.34,100*s,.09),blue);const t=add(q,new CapsuleGeometry(.105,.24,8,16),blue,-112*s,-128*s,0);t.rotation.z=-.42;q.dots=[-1,0,1].map(i=>add(q,new SphereGeometry(19*s,24,18),white,i*64*s,0,.24))}
 q=put('browser',1150,368,.9,-.04,-.2,-.105);{const s=k*.955;add(q,plate(318*s,236*s,.2,30*s,.05),white);add(q,plate(320*s,64*s,.26,30*s,.05),navy,0,88*s,.02);[-1,0,1].forEach((i,n)=>add(q,new SphereGeometry(8.5*s,16,12),n?white:sky,(-104+i*28)*s,88*s,.17));q.a=add(q,plate(118*s,106*s,.12,14*s,.03),blue,-72*s,-20*s,.14);q.b=[add(q,plate(108*s,32*s,.1,16*s,.03),sky,66*s,22*s,.14),add(q,plate(108*s,32*s,.1,16*s,.03),pale,66*s,-16*s,.14),add(q,plate(74*s,36*s,.12,16*s,.03),navy,48*s,-58*s,.15)]}
 q=put('envelope',354,640,1.0,-.02,.18,.2);{const s=k*.95;add(q,plate(272*s,186*s,.2,26*s,.06),white);const line=(x1,y1,x2,y2)=>{const l=Math.hypot(x2-x1,y2-y1),c=add(q,new CapsuleGeometry(5.5*s,l*s,6,12),sky,(x1+x2)/2*s,(y1+y2)/2*s,.12);c.rotation.z=Math.atan2(y2-y1,x2-x1)-Math.PI/2};line(-112,66,0,-12);line(0,-12,112,66);const d=add(q,new CylinderGeometry(32*s,32*s,.16,48),blue,118*s,84*s,.14);d.rotation.x=Math.PI/2;q.badge=d}
 q=put('layers',1488,692,.8,-.99,0,0);{const s=k;const w=new Group;w.rotation.z=-.62;q.add(w);q.l=[navy,blue,pale].map((m,i)=>add(w,plate(196*s,196*s,.15,16*s,.045),m,0,0,(i-1)*.52));q.l.forEach((m,i)=>{m.userData.x=(i-1)*.16;m.position.x=m.userData.x})}
 q=put('nodes',264,980,1.1,0,0,0);{const s=k,A=[-22,67],Bn=[-95,-72],Cn=[96,-22];const rod=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=add(q,new CylinderGeometry(9*s,9*s,l*s,16),sky,(a[0]+b[0])/2*s,(a[1]+b[1])/2*s,0);c.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2};rod(A,Bn);rod(A,Cn);q.n=[[A,57,blue],[Bn,46,navy],[Cn,45,white]].map(([p,rd,m])=>add(q,new SphereGeometry(rd*s,40,28),m,p[0]*s,p[1]*s,0))}
 q=put('swatches',1552,1096,1.0,-.03,-.16,0);{const s=k;q.s=[navy,blue,sky,pale].map((m,i)=>{const h=new Group;h.position.z=(i-1.5)*.10;h.userData.a=.52-i*.335;h.rotation.z=h.userData.a;add(h,plate(76*s,232*s,.075,14*s,.025),m,0,104*s,0);q.add(h);return h})}
 const beads=[[470,388,17,blue],[633,616,20,sky],[988,552,26,pale],[1245,645,16,blue],[1400,440,20,sky]].map(([x,y,s,m],i)=>{const o=add(S,new SphereGeometry(s*k,24,18),m);o.position.copy(px(x,y,.3+i*.35));o.userData={h:o.position.clone(),s:i*2.1};return o});
 // ---- sizing, input
 let W=0,Hh=0;const size=()=>{const w=pic.clientWidth,h=w*PH/PW;if(!w||w===W)return;W=w;Hh=h;r.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));r.setSize(w,h,false);dirty=2};
 let mx=0,my=0,tx=0,ty=0,sc=0,press=0,pv=0,dirty=2,vis=true,intro=calm?1:0,last=0;
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=pic.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(innerWidth/2)));ty=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height*.55)/(innerHeight/2)))},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0});
 new ResizeObserver(size).observe(pic);
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){last=0;requestAnimationFrame(loop)}},{rootMargin:'80px'}).observe(pic);
 const Q=new Quaternion,E=new Euler;
 const pose=(t,dt)=>{
  const f=1-Math.pow(.0025,dt);mx+=(tx-mx)*f;my+=(ty-my)*f;
  const b=pic.getBoundingClientRect(),want=calm?0:Math.max(0,Math.min(1,-b.top/(b.height*.9)));sc+=(want-sc)*(1-Math.pow(.0008,dt));
  intro=Math.min(1,intro+dt/1.5);
  const down=pic.classList.contains('press')?1:0;pv+=((down-press)*420-pv*26)*dt;press+=pv*dt;
  const lean=small?Math.sin(t*.5)*.5:0;
  btn.rotation.set(TILT+my*.13-sc*.16,0,0);btn.rotation.z=-(mx+lean*.35)*.10;cap.rotation.y=(mx+lean*.4)*.34+sc*1.5;cap.position.y=.29-press*.30;
  btn.position.y=px(900,1085).y+Math.sin(t*.8)*.012;
  let n=0;for(const key in items){const o=items[key],w=pic.classList.contains('on-'+key)?1:0;o.v+=((w-o.on)*170-o.v*17)*dt;o.on+=o.v*dt;
   const s=o.seed,p=1-Math.pow(1-Math.max(0,Math.min(1,intro*1.7-n*.11)),3),bob=calm?0:1;n++;
   const out=o.home.clone().sub(btn.position);out.z=0;
   o.g.position.copy(o.home).addScaledVector(out,sc*.16-(1-p)*.42);
   o.g.position.x+=mx*.06*(1+o.z);o.g.position.y+=-my*.07*(1+o.z)+Math.sin(t*.9+s)*.075*bob+sc*.5+press*.10;o.g.position.z=o.home.z+o.on*.9;
   o.g.rotation.set(o.rot.x+my*.22+Math.sin(t*.7+s)*.035*bob,o.rot.y+mx*.34+Math.cos(t*.6+s)*.05*bob+(1-p)*1.2,o.rot.z+Math.sin(t*.5+s*2)*.02*bob);
   o.g.scale.setScalar(Math.max(.001,(.55+.45*p)*(1+o.on*.07)))}
  const it=items;
  it.chat.i.dots.forEach((d,i)=>{d.position.y=it.chat.on*Math.max(0,Math.sin(t*6-i*.7))*.13});
  it.browser.i.a.position.z=.14+it.browser.on*.22;it.browser.i.b.forEach((m,i)=>m.position.z=.14+it.browser.on*(.12+i*.07));
  it.envelope.i.badge.scale.setScalar(1+it.envelope.on*(.22+.08*Math.sin(t*7)));
  it.layers.i.l.forEach((m,i)=>m.position.z=(i-1)*(.52+it.layers.on*.24+Math.sin(t*.9)*.02));
  it.nodes.i.rotation.y=it.nodes.on*Math.sin(t*1.6)*.7;it.nodes.i.rotation.z=it.nodes.on*Math.sin(t*1.2)*.16;
  it.swatches.i.s.forEach(h=>h.rotation.z=h.userData.a*(1+it.swatches.on*.28+sc*.3));
  beads.forEach((o,i)=>{const u=o.userData;o.position.set(u.h.x+mx*.16*(1+i*.2),u.h.y+Math.sin(t*1.1+u.s)*.1*(calm?0:1)-my*.1+sc*(.5+i*.2),u.h.z)});
 };
 function loop(ms){if(!vis&&!dirty)return;const t=ms/1000,dt=last?Math.min(.034,t-last):.016;last=t;size();pose(calm?0:t,dt);r.render(S,cam);
  if(!cv.isConnected){}if(!shown){shown=true;requestAnimationFrame(()=>pic.classList.add('live'))}
  if(vis&&!calm&&!document.hidden)requestAnimationFrame(loop)}
 let shown=false;pic.insertBefore(cv,still.nextSibling);size();
 addEventListener('visibilitychange',()=>{if(!document.hidden&&vis){last=0;requestAnimationFrame(loop)}});
 cv.addEventListener('webglcontextlost',()=>{pic.classList.remove('live');cv.remove()});
 if(calm)new MutationObserver(()=>requestAnimationFrame(loop)).observe(pic,{attributes:true,attributeFilter:['class']});
 
}
if(pic&&still)start();
