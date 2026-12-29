/* the room */
function startRoom(){
const T=THREE,cv=$('room'),R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,1,120);
{const e=new T.Scene();e.background=new T.Color(.55,.55,.55);const p=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};p(-5,6,5,5,3,5);p(6,3,4,2,6,2.5);const g=new T.PMREMGenerator(R);sc.environment=g.fromScene(e,.04).texture}
const M=(c,r=.55,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.35,...o});
const add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const rbox=(w,h,d,r=.08)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);
 const v=Math.min(r*.6,d*.2);const g=new T.ExtrudeGeometry(s,{depth:d-2*v,bevelSize:v,bevelThickness:v,bevelSegments:4,curveSegments:8});g.translate(0,0,-(d-2*v)/2);return g};
const hot=[];const act=(o,tip,fn)=>{o.userData={tip,fn};hot.push(o);return o};
const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return[c.getContext('2d'),t]};

const wallM=M('#ffc62e',.95,{envMapIntensity:.12});add(new T.PlaneGeometry(120,60),wallM,0,20,-2).castShadow=false;
const [fx,ft]=canvasTex(256,256);fx.fillStyle='#fff';fx.fillRect(0,0,256,256);fx.fillStyle='#d9d9d9';fx.fillRect(0,0,128,128);fx.fillRect(128,128,128,128);ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(44,16);
const floorM=M('#ffe2a0',.5,{map:ft});const fl=add(new T.PlaneGeometry(88,32),floorM,0,0,13);fl.rotation.x=-Math.PI/2;
const skirtM=M('#fff3cf');add(new T.BoxGeometry(120,.34,.12),skirtM,0,.17,-1.95);

/* counter */
const red=M('#ef4a2a',.5),cream=M('#fff6df',.35);
add(new T.BoxGeometry(6,1.2,1),red,0,.62,0);
{const g=new T.CylinderGeometry(.1,.1,1.1,12),n=30,im=new T.InstancedMesh(g,red,n),m=new T.Matrix4();for(let i=0;i<n;i++)im.setMatrixAt(i,m.makeTranslation(-2.9+i*.2,.64,.5));im.castShadow=im.receiveShadow=true;sc.add(im)}
add(rbox(6.4,.16,1.5,.07),cream,0,1.3,.08);
const TOP=1.39;

/* window */
const win=new T.Group();win.position.set(0,3.35,-1.93);sc.add(win);
const skyM=new T.MeshBasicMaterial({color:'#8fd0ff'});const sky=add(new T.CircleGeometry(1.13,48),skyM,0,0,.01,win);sky.castShadow=sky.receiveShadow=false;
add(new T.TorusGeometry(1.15,.1,14,64),cream,0,0,.05,win);
const sun=new T.Mesh(new T.CircleGeometry(.26,32),new T.MeshBasicMaterial({color:'#fff6c4'}));sun.position.set(.45,.45,.02);win.add(sun);
const flakes=[];for(let i=0;i<46;i++){const f=new T.Mesh(new T.CircleGeometry(.018+Math.random()*.02,8),new T.MeshBasicMaterial({color:'#fff'}));f.userData={x:Math.random()*2-1,y:Math.random()*2-1,s:.15+Math.random()*.3};f.position.z=.03;win.add(f);flakes.push(f)}
let snow=true;act(sky,'Window',()=>{snow=!snow;say(snow?'Snow. Stay a while.':'It stopped.')});

/* neon sign */
const [nx,nt]=canvasTex(512,256);function neon(){nx.clearRect(0,0,512,256);nx.lineWidth=11;nx.lineJoin='round';nx.strokeStyle=S.shut?'#6f8279':'#fff';nx.shadowColor='#ff2d55';nx.shadowBlur=S.shut?0:34;nx.font='700 '+(S.shut?112:142)+'px "Familjen Grotesk",sans-serif';nx.textAlign='center';nx.textBaseline='middle';nx.fillStyle=S.shut?'#6f8279':'#ff3f5f';for(let i=0;i<3;i++)nx.strokeText(S.shut?'Closed':'Open',256,128);nx.shadowBlur=0;nx.lineWidth=15;nx.globalCompositeOperation='destination-over';nx.strokeStyle=S.shut?'#40514a':'#ff3f5f';nx.lineWidth=24;nx.strokeText(S.shut?'Closed':'Open',256,128);nx.globalCompositeOperation='source-over';nt.needsUpdate=true}
const sign=new T.Mesh(new T.PlaneGeometry(1.9,.95),new T.MeshBasicMaterial({map:nt,transparent:true,toneMapped:false}));sign.position.set(-2.2,3.95,-1.85);sc.add(sign);
const signHit=new T.Mesh(new T.PlaneGeometry(1.7,.8),new T.MeshBasicMaterial({visible:false}));signHit.position.copy(sign.position);sc.add(signHit);act(signHit,'The sign',()=>DEMO?shut(!S.shut):say(S.shut?'Needs money first. Not my rule. Well, it is.':'The sign follows the budget.'));
const nl=new T.PointLight('#ff3355',0,5,1.6);nl.position.set(-2.2,3.9,-1.2);sc.add(nl);

/* tab board */
const [bx,bt]=canvasTex(640,560);const bd=new T.Group();bd.position.set(2.45,3.35,-1.88);sc.add(bd);
add(rbox(1.96,1.74,.12,.1),M('#fff6df',.5),0,0,0,bd);const face=add(new T.PlaneGeometry(1.76,1.54),new T.MeshStandardMaterial({map:bt,roughness:.9}),0,0,.075,bd);face.castShadow=false;act(face,'Money out',()=>openPop('out'));
drawBoard=()=>{neon();const c=bx;c.fillStyle='#17362c';c.fillRect(0,0,640,560);c.fillStyle='#ffc62e';c.font='700 62px "Familjen Grotesk",sans-serif';c.textAlign='left';c.fillText("Tonight's tab",40,92);if(!outs.length){c.fillStyle='#fff6df';c.font='600 46px "Familjen Grotesk",sans-serif';c.textAlign='left';c.fillText('Ask the first one.',40,190);c.fillText('It is on the house.',40,256)}boardRows().forEach(([n,v],i)=>{const y=182+i*80;c.fillStyle='#fff6df';c.font='600 46px "Familjen Grotesk",sans-serif';c.textAlign='left';c.fillText(n,40,y);c.textAlign='right';c.fillText(money(v),600,y);c.fillStyle='#ffffff30';c.fillRect(40,y+20,560,3)});bt.needsUpdate=true};
drawBoard();document.fonts?.load('700 40px "Familjen Grotesk"').then(drawBoard);

/* shelf and radio */
add(rbox(1.7,.1,.5,.04),cream,-2.25,2.45,-1.7);
const rad=new T.Group();rad.position.set(-2.45,2.8,-1.66);sc.add(rad);const rb=add(rbox(.95,.58,.34,.12),M('#ff9fc0',.4),0,0,0,rad);act(rb,'Radio',()=>radio.toggle());
{const a=add(new T.CylinderGeometry(.18,.18,.04,28),M('#7a2743',.8),-.2,0,.18,rad);a.rotation.x=Math.PI/2;for(const y of[.09,-.08]){const k=add(new T.CylinderGeometry(.055,.055,.06,16),cream,.24,y,.19,rad);k.rotation.x=Math.PI/2}}
const books=[['#2450f0',.5],['#fff6df',.42],['#1d8a5f',.55]].map(([c,h],i)=>{const b=add(rbox(.12,h,.32,.02),M(c),-1.75+i*.14,2.5+h/2,-1.68);return b});books[2].rotation.z=-.12;

/* pendant lamp */
const lamp=new T.Group();lamp.position.set(0,7.6,.35);sc.add(lamp);const cord=add(new T.CylinderGeometry(.02,.02,2.6,8),M('#14261f'),0,-1.3,0,lamp);cord.castShadow=false;const arm=add(new T.TorusGeometry(.2,.035,10,20,Math.PI/2),M('#14261f'),0,-2.45,-.2,lamp);const rod=add(new T.CylinderGeometry(.035,.035,2.1,8),M('#14261f'),1.05,.2,0,arm);rod.position.set(-1.05,.2,0);rod.rotation.z=Math.PI/2;rod.castShadow=false;arm.rotation.y=-Math.PI/2;arm.castShadow=false;arm.visible=false;
const shadeM=M('#1d8a5f',.35,{side:2});const shade=add(new T.SphereGeometry(.62,36,18,0,Math.PI*2,0,Math.PI/2),shadeM,0,-3.05,0,lamp);shade.castShadow=false;act(shade,'Lamp',lights);
const bulbM=new T.MeshBasicMaterial({color:'#fff0b8'});const bulb=new T.Mesh(new T.SphereGeometry(.2,20,16),bulbM);bulb.position.y=-3;lamp.add(bulb);
const spot=new T.SpotLight('#ffd27a',0,14,.95,.7,1.1);spot.position.y=-2.95;spot.target.position.set(0,-9,0);lamp.add(spot,spot.target);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0008;spot.shadow.radius=5;
const glow=new T.PointLight('#ffc870',0,9,1.3);glow.position.set(0,4.2,1.2);sc.add(glow);

/* till */
const till=new T.Group();till.position.set(-1.95,TOP,.05);till.rotation.y=.28;sc.add(till);
const tb=M('#1d8a5f',.4);const t0=add(rbox(1.05,.42,.8,.09),tb,0,.22,0,till);const t1=add(rbox(.95,.5,.4,.09),tb,0,.62,-.14,till);t1.rotation.x=-.3;const scr=add(new T.PlaneGeometry(.68,.24),new T.MeshBasicMaterial({color:'#ffc62e'}),0,.67,.09,till);scr.rotation.x=-.3;scr.castShadow=false;
for(let i=0;i<8;i++)add(new T.SphereGeometry(.05,12,8),cream,-.3+(i%4)*.2,.44,.13+(i>>2)*.15,till);
const papM=M('#fffdf6',.9,{side:2});const pg=new T.PlaneGeometry(.44,1,1,14);pg.translate(0,.5,0);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,-y*y*.22)}pg.computeVertexNormals()}
const paper=add(pg,papM,0,.84,-.16,till);paper.scale.y=.28;let pTo=.28;printPaper=()=>{pTo=1.15;setTimeout(()=>pTo=.28,3600)};
[t0,t1].forEach(o=>act(o,'Till',()=>{printPaper();openPop('avg')}));

/* jar */
const jar=new T.Group();jar.position.set(1.9,TOP,.1);sc.add(jar);
const glass=add(new T.CylinderGeometry(.5,.46,1.05,36,1,true),new T.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:.24,roughness:.05,side:2,depthWrite:false}),0,.54,0,jar);glass.castShadow=false;
const rim=add(new T.TorusGeometry(.5,.035,10,40),M('#fff',.1,{transparent:true,opacity:.6}),0,1.07,0,jar);rim.rotation.x=Math.PI/2;rim.castShadow=false;
const hit=new T.Mesh(new T.CylinderGeometry(.55,.55,1.2,12),new T.MeshBasicMaterial({visible:false}));hit.position.y=.55;jar.add(hit);act(hit,'Money in',()=>{openPop('in');dropCoin()});
const goldM=M('#ffb400',.25,{metalness:.35,envMapIntensity:.9}),cg=new T.CylinderGeometry(.13,.13,.035,20),N=130,coins=new T.InstancedMesh(cg,goldM,N),dm=new T.Object3D();coins.castShadow=true;
for(let i=0;i<N;i++){const a=i*2.4,r=.33*Math.sqrt(((i*7)%13)/13);dm.position.set(Math.cos(a)*r,.05+(i/N)*.68,Math.sin(a)*r);dm.rotation.set(Math.sin(i*3)*.5,i,Math.cos(i*5)*.5);dm.updateMatrix();coins.setMatrixAt(i,dm.matrix)}jar.add(coins);
const fall=[];function dropCoin(){for(let i=0;i<3;i++){const c=add(cg,goldM,(i-1)*.14,3.4+i*.5,0,jar);c.userData.v=0;c.rotation.x=1;fall.push(c)}}onCoin=dropCoin;

/* tab creatures */
function tabGeo(w,h,d){const s=new T.Shape(),a=w/2,f=(w<1?.15:.24)*w,r=.3*w;s.moveTo(-a-f,0);s.quadraticCurveTo(-a,0,-a,f*1.1);s.lineTo(-a,h-r);s.quadraticCurveTo(-a,h,-a+r,h);s.lineTo(a-r,h);s.quadraticCurveTo(a,h,a,h-r);s.lineTo(a,f*1.1);s.quadraticCurveTo(a,0,a+f,0);s.lineTo(-a-f,0);
 const v=.09*w;const g=new T.ExtrudeGeometry(s,{depth:d-2*v,bevelSize:v*.8,bevelThickness:v,bevelSegments:6,curveSegments:16});g.translate(0,v*.8,-(d-2*v)/2);return g}
const inkM=M('#0d1430',.15,{envMapIntensity:1}),whM=new T.MeshBasicMaterial({color:'#fff'});
function creature(c,w,h,d){const g=new T.Group(),m=M(c,.35,{envMapIntensity:.5});const b=add(tabGeo(w,h,d),m,0,0,0,g);const e=new T.Group();e.position.set(0,h*.6,d/2+.01);g.add(e);const eyes=[-1,1].map(s=>{const o=new T.Group();o.position.x=s*w*.19;const k=new T.Mesh(new T.SphereGeometry(w*.085,20,16),inkM);k.scale.set(1,1.55,.5);const l=new T.Mesh(new T.SphereGeometry(w*.028,10,8),whM);l.position.set(w*.03,w*.06,w*.04);o.add(k,l);e.add(o);return o});
 const mo=new T.Mesh(new T.TorusGeometry(w*.07,w*.02,8,20,Math.PI),inkM);mo.rotation.z=Math.PI;mo.position.set(0,-w*.13,0);e.add(mo);sc.add(g);return{g,b,e,eyes,mo,h,j:0}}
const tab=creature('#2450f0',1.25,1.5,.62);tab.g.position.set(0,TOP,.12);
const lines=['Hey. That tickles.','I live here, you know.','Ask me something hard.','Fees pay my rent.','Best tab you never closed.'];let li=0;
act(tab.b,'Tab',()=>{tab.j=1;say(lines[li++%lines.length])});
const cx=new T.Group();cx.position.set(.4,1.33,.33);tab.g.add(cx);for(const s of[-1,1]){const b=new T.Mesh(new T.CapsuleGeometry(.018,.12,4,8),whM);b.rotation.z=s*Math.PI/4;cx.add(b)}const cxh=new T.Mesh(new T.CircleGeometry(.14,16),new T.MeshBasicMaterial({visible:false}));cxh.position.z=.03;cx.add(cxh);
act(cxh,'Close tab',()=>{tab.j=1;tab.no=1;say('Nice try. This tab stays open.')});

/* guests */
const asks=['Fixing my CSS. Again.','Writing a wedding speech.','Is a hot dog a sandwich?','Learning Portuguese.','Planning a tiny garden.','Settling a bet.'];let ai2=0;
const guests=[['#ff9fc0',-1.35,.5],['#fff6df',1.1,-.35],['#35b37e',2.75,-.6]].map(([c,x,r],i)=>{const st=M('#14261f',.4);add(new T.CylinderGeometry(.04,.04,.7,10),st,x,.36,1.75);add(new T.CylinderGeometry(.3,.32,.04,28),st,x,.03,1.75);add(new T.CylinderGeometry(.36,.34,.12,32),M('#ffc62e'),x,.74,1.75);
 const k=creature(c,.58,.66,.34);k.g.position.set(x,.81,1.75);k.base=.81;k.ry=Math.PI+r;k.g.rotation.y=k.ry;k.look=0;act(k.b,'A regular',()=>{k.j=1;k.look=2.6;say(asks[ai2++%asks.length],3000,k)});return k});

/* plant */
const pl=new T.Group();pl.position.set(3.95,0,-.7);sc.add(pl);const pot=add(new T.CylinderGeometry(.42,.32,.7,30),M('#2450f0',.4),0,.35,0,pl);const leafM=M('#1d8a5f',.5,{side:2}),leaves=[];
{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(.34,.4,.3,1.1,0,1.6);s.bezierCurveTo(-.3,1.1,-.34,.4,0,0);const g=new T.ShapeGeometry(s,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setZ(i,y*y*.28-Math.abs(x)*.35)}g.computeVertexNormals();for(let i=0;i<9;i++){const l=add(g,leafM,0,.66,0,pl);l.rotation.order='YXZ';l.rotation.y=i*2.4;l.rotation.x=.1+(i%3)*.22;l.scale.setScalar(.8+(i%4)*.16);leaves.push(l)}}
let shake=0;act(pot,'Plant',()=>{shake=1;say('That is Gary. Leave Gary be.')});

/* light */
const hemi=new T.HemisphereLight('#fff','#ffdf9a',1);sc.add(hemi);const dir=new T.DirectionalLight('#fff4dc',1);dir.position.set(-5,9,8);dir.castShadow=true;dir.shadow.mapSize.set(2048,2048);Object.assign(dir.shadow.camera,{left:-14,right:14,top:12,bottom:-12,far:40});dir.shadow.bias=-.0006;dir.shadow.normalBias=.03;dir.shadow.radius=6;sc.add(dir);
const L={day:{w:'#ffc62e',f:'#ffe2a0',s:'#8fd0ff',k:'#fff3cf',h:1.75,d:1.75,sp:0,g:0,n:1,e:.35},night:{w:'#17644c',f:'#c99b6a',s:'#13224f',k:'#2d7a60',h:.55,d:.12,sp:60,g:9,n:9,e:.12},shut:{w:'#143b31',f:'#4b5a52',s:'#13224f',k:'#1d4a3d',h:.5,d:.3,sp:0,g:0,n:0,e:.05}};
const col=new T.Color();const cur={h:1,d:0,sp:0,g:0,n:0,e:.3};let first=true;
onGuest=()=>{guests[Math.random()*3|0].j=1};
function light(dt){const t=L[S.shut?'shut':S.night?'night':'day'],k=first||calm?1:1-Math.exp(-dt*4);first=false;for(const q in cur)cur[q]+=(t[q]-cur[q])*k;
 for(const[m,c]of[[wallM,t.w],[floorM,t.f],[skyM,t.s],[skirtM,t.k]])m.color.lerp(col.set(c),k);
 hemi.intensity=cur.h;dir.intensity=cur.d;spot.intensity=cur.sp;glow.intensity=cur.g;nl.intensity=cur.n;bulbM.color.set(S.shut?'#53655d':S.night?'#ffe39a':'#fff8e2')}

/* framing */
let W,H,mob;const V={};const look=new T.Vector3(.1,2.35,0),off=new T.Vector3(.13,.2,1).normalize();let orbit=0,orbitTo=0,dist=20;
function size(){W=cv.clientWidth;H=cv.clientHeight;mob=innerWidth<=820;cord.visible=!mob;arm.visible=mob;bd.scale.setScalar(mob?.74:1);bd.position.x=mob?2.12:2.45;R.setSize(W,H,false);cam.aspect=W/H;
 const talk=!$('talk').hidden,cw=mob?W:W*.57,px=mob?W/2:W*.71;let units=mob?6.3:8.1,top,bot;
 if(mob){const up=(talk?$('talk'):$('intro')).getBoundingClientRect().bottom-cv.getBoundingClientRect().top;const dk=document.querySelector('.dock').getBoundingClientRect().top-cv.getBoundingClientRect().top;top=up+30;bot=dk;units=Math.max(6.1,5.5*W/Math.max(180,bot-top))}else{top=70;bot=H+4;units=Math.max(units,6.4*cw/(bot-top))}
 V.d=H*(units/cw)/(2*Math.tan(12*Math.PI/180));V.x=W/2-px;V.y=H/2-(top+bot)/2;if(!V.go){V.go=1;V.cd=V.d;V.cx=V.x;V.cy=V.y}}
{const ro=new ResizeObserver(size);ro.observe(cv);ro.observe($('talk'))}new MutationObserver(size).observe($('talk'),{attributes:true,attributeFilter:['hidden']});size();document.fonts?.ready.then(size);

/* pointer */
const ray=new T.Raycaster(),pt=new T.Vector2(),mouse=new T.Vector2();let over=null,down=null;
const pick=e=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);return ray.intersectObjects(hot,false)[0]?.object};
addEventListener('pointermove',e=>{mouse.set(e.clientX,e.clientY);if(down){orbitTo=T.MathUtils.clamp(down.o+(down.x-e.clientX)*.0022,-.42,.42)}});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;over=pick(e);cv.style.cursor=over?'pointer':'grab';const t=$('tip');if(over){t.textContent=over.userData.tip;t.style.opacity=1;t.style.transform=`translate(${Math.min(e.offsetX+14,W-130)}px,${e.offsetY+16}px)`}else t.style.opacity=0});
cv.addEventListener('pointerleave',()=>$('tip').style.opacity=0);
cv.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,o:orbitTo});
addEventListener('pointerup',e=>{const d=down;down=null;if(d&&e.target===cv&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<8){const o=pick(e);if(o)o.userData.fn();else closePop()}});addEventListener('pointercancel',()=>down=null);

/* life */
const v3=new T.Vector3();let last=0,blink=2,sway=0,nextG=3,nextF=7,vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
const hop=(o,dt)=>{if(o.j>0){o.j=Math.max(0,o.j-dt*1.7);const p=1-o.j;return Math.sin(Math.min(1,p*1.25)*Math.PI)}return 0};
function frame(ms){requestAnimationFrame(frame);if(!vis||document.hidden){last=ms;return}const t=ms/1000,dt=Math.min(.05,(ms-last)/1000);last=ms;light(dt);
 {const k=calm?1:Math.min(1,dt*5);V.cd+=(V.d-V.cd)*k;V.cx+=(V.x-V.cx)*k;V.cy+=(V.y-V.cy)*k;dist=V.cd;cam.setViewOffset(W,H,V.cx,V.cy,W,H)}
 orbit+=(orbitTo-orbit)*Math.min(1,dt*6);cam.position.copy(off).applyAxisAngle(T.Object3D.DEFAULT_UP,orbit).multiplyScalar(dist).add(look);cam.lookAt(look);cam.updateMatrixWorld();
 const beat=radio.on?Math.sin(t*Math.PI/.38):0,ph=hop(tab,dt),br=calm?0:Math.sin(t*2)*.012;
 tab.g.position.y=TOP+ph*.75;tab.g.scale.set(1-ph*.06-br+Math.abs(beat)*.02,1+ph*.09+br-Math.abs(beat)*.03,1);tab.g.rotation.z=radio.on?beat*.05:S.busy&&!calm?Math.sin(t*5)*.045:0;
 v3.set(0,TOP+.9,.4).project(cam);const r=cv.getBoundingClientRect(),dx=mouse.x?T.MathUtils.clamp((mouse.x-r.left-(v3.x+1)/2*W)/500,-1,1):Math.sin(t*.6)*.4,dy=mouse.x?T.MathUtils.clamp((mouse.y-r.top-(1-v3.y)/2*H)/400,-1,1):0;
 let gy=dx*.42;if(tab.no){tab.no=Math.max(0,tab.no-dt);gy=Math.sin(tab.no*22)*.35}tab.g.rotation.y+=(gy-tab.g.rotation.y)*Math.min(1,dt*(tab.no?20:6));
 const ex=S.busy?.05:dx*.07,ey=S.busy?.1:-dy*.07;tab.e.position.x+=(ex-tab.e.position.x)*.15;tab.e.position.y+=(tab.h*.6+ey-tab.e.position.y)*.15;
 blink-=dt;if(blink<-.13)blink=2+Math.random()*3;const by=S.shut?.12:blink<0?.1:1;[tab,...guests].forEach((c,i)=>c.eyes.forEach(o=>o.scale.y+=((i?1:by)-o.scale.y)*.5));tab.mo.scale.y=S.shut?.2:1;
 guests.forEach((k,i)=>{k.look=Math.max(0,k.look-dt);const to=k.look?k.ry-Math.PI*(1+(i?-.0:0))+ (i?.4:-.4):k.ry;k.g.rotation.y+=(to-k.g.rotation.y)*Math.min(1,dt*7);k.g.position.y=k.base+hop(k,dt)*.35;k.g.rotation.z=radio.on?-beat*.07:calm?0:Math.sin(t*1.3+i*2)*.02;const s=S.shut?0:1;k.g.scale.setScalar(k.g.scale.x+(s-k.g.scale.x)*Math.min(1,dt*6)||.001)});
 lamp.rotation.z=calm?0:Math.sin(t*.9)*.018;paper.scale.y+=(pTo-paper.scale.y)*Math.min(1,dt*3.5);rad.scale.y=1+Math.abs(beat)*.06;
 coins.count=Math.max(0,Math.min(N,Math.round(N*Math.log10(1+S.bud)/2.7)));const lvl=.08+coins.count/N*.68;for(let i=fall.length;i--;){const c=fall[i];c.userData.v-=9*dt;c.position.y+=c.userData.v*dt;c.rotation.x+=dt*7;if(c.position.y<lvl){jar.remove(c);fall.splice(i,1)}}
 shake=Math.max(0,shake-dt);leaves.forEach((l,i)=>l.rotation.z=(calm?0:Math.sin(t*.8+i)*.03)+Math.sin(t*26+i)*.09*shake);
 flakes.forEach(f=>{const u=f.userData;if(!calm)u.y-=u.s*dt;if(u.y<-1.05){u.y=1.05;u.x=Math.random()*2-1}f.position.x=u.x+Math.sin(t+u.s*20)*.05;f.position.y=u.y;f.visible=snow&&Math.hypot(f.position.x,u.y)<1.05});
 if(DEMO&&!calm&&!S.shut){nextG-=dt;nextF-=dt;if(nextG<0){nextG=3.5+Math.random()*4;const k=guests[Math.random()*3|0];k.j=1;pay('Guest '+(150+Math.random()*90|0),.00005+Math.random()*.00025);printPaper()}if(nextF<0){nextF=9+Math.random()*7;fund(.12+Math.random()*1.6)}}
 const b=$('say');if(b.classList.contains('on')){const o=sayAt==='tab'?v3.set(0,TOP+1.72+ph*.7,.1):v3.set(sayAt.g.position.x,1.72,1.75);o.project(cam);const x=(o.x+1)/2*W,y=(1-o.y)/2*H,w=b.offsetWidth,l=T.MathUtils.clamp(x-34,10,W-w-10);b.style.setProperty('--tail',T.MathUtils.clamp(x-l-10,12,w-32)+'px');b.style.transform=`translate(${l}px,${y-b.offsetHeight-10}px)`}
 R.render(sc,cam)}
requestAnimationFrame(frame);setTimeout(()=>{if(!S.busy)say(S.shut?'We are closed until fees land.':"Hi, I'm Tab. Touch anything.",4500)},1200);window.__room=1;
}
if(window.THREE)try{startRoom()}catch(e){console.error(e);$('room').style.display='none'}
