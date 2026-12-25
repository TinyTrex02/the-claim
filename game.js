import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {PlayerHand,Blood,Spray,Man,room,tools,uni,CUT,cl,mix,ss} from './world.js';
import {Audio} from './audio.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the five rounds. Change numbers here to tune difficulty, and words to change the plot ---------- */
const INTRO=['There you are. Don’t pull. It only tightens.','Five fingers. Five tools. Keep up with me and you keep them.'];
const ROUNDS=[
 {f:4,tool:'hammer',name:'Little finger',mode:'tap',need:7,speed:.78,zone:.11,hurt:.2,say:'The little one first. Everyone forgets the little one.',how:'Click when the marker is in the pale zone',win:'Huh. Steady. Keep it, then.',lose:'It held on longer than most.'},
 {f:3,tool:'knife',name:'Ring finger',mode:'hold',need:10,zone:.16,hurt:.13,say:'This one isn’t sharp. I’m sorry about that.',how:'Hold to rise, let go to fall. Stay in the pale zone',win:'You made me tired. Fine.',lose:'No ring. Nobody to ask about it.'},
 {f:2,tool:'pliers',name:'Middle finger',mode:'tap',need:8,speed:.95,zone:.11,drift:.26,hurt:.2,say:'You know how a tooth comes out? You rock it first.',how:'The pale zone moves now. Follow it, then click',win:'Slippery. You’re sweating.',lose:'There. All the way down to the root.'},
 {f:1,tool:'cutters',name:'Index finger',mode:'tap',need:7,speed:1.05,zone:.13,shrink:.93,hurt:.34,say:'These go through a padlock. I timed it.',how:'Every hit makes the zone smaller. Three misses and it closes',win:'I heard them creak. Did you?',lose:'Quick. That was me being kind.'},
 {f:0,tool:'drill',name:'Thumb',mode:'hold',need:11,zone:.155,jitter:1,hurt:.14,say:'Last one. The thumb is what makes it a hand.',how:'Hold to rise, let go to fall. It fights back now',win:'Battery’s dead. Lucky you.',lose:'Shh. Shh. That’s all of them.'}];
const TIP=[.74,.8,.8,.8,.8];

/* ---------- renderer ---------- */
const cv=$('c'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x050505);scene.fog=new THREE.FogExp2(0x060606,.045);
const cam=new THREE.PerspectiveCamera(56,1,.05,60);
{ // a small dark studio, so metal and wet blood have something to reflect
 const e=new THREE.Scene(),b=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(...p);e.add(m)};
 e.background=new THREE.Color(0x0b0b0c);b(0xffc88a,22,[0,6,-1],[2.2,.2,2.2]);b(0x9fb0c4,3,[-9,3,2],[.2,5,6]);b(0xffd9b0,2.6,[2,5,8],[7,2.5,.2]);b(0xa03020,1.6,[8,2,-6],[.2,4,5]);b(0x35302a,1,[0,-4,0],[20,.2,20]);
 const p=new THREE.PMREMGenerator(ren);scene.environment=p.fromScene(e,.03).texture;scene.environmentIntensity=.42}
const world=room(scene),hand=new PlayerHand(),blood=new Blood(scene),spray=new Spray(scene,blood),man=new Man(scene),T=tools(scene);scene.add(hand.g);
const key=new THREE.SpotLight(0xffc48a,620,30,.86,.75,2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=2;key.shadow.camera.far=16;key.shadow.bias=-.0004;key.shadow.normalBias=.018;key.shadow.radius=5;scene.add(key,key.target);
const cool=new THREE.PointLight(0x7fa0c8,34,20,2);cool.position.set(-6,4.5,2.5);const red=new THREE.PointLight(0xd8402a,90,20,2);red.position.set(4.5,6,-9.5);const rim=new THREE.PointLight(0x9db4cc,70,18,2);rim.position.set(-5,7.5,-9);const front=new THREE.PointLight(0xffb27a,9,12,2);front.position.set(.8,2.2,1.5);scene.add(cool,red,rim,front);
const comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(scene,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.2,.5,1.3);comp.addPass(bloom);comp.addPass(new OutputPass());
const film=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},pain:{value:0},dark:{value:0},asp:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,pain,dark,asp;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
 void main(){vec2 c=u-.5;float r=dot(c,c);vec2 o=c*r*(.010+.05*pain);vec3 k=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);
 if(pain>.02){vec3 b=vec3(0.);for(int i=1;i<7;i++)b+=texture2D(tDiffuse,u-c*float(i)*.018*pain).rgb;k=mix(k,b/6.,min(.75,pain));}
 float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,.88);k=mix(k,k*vec3(1.02,.98,.90)+vec3(.0,.004,.008),.8);k=k*k*(3.-2.*k)*.35+k*.65;
 float v=smoothstep(.62,.08,r*(1.+pain*.8));k*=mix(.25,1.,v);k=mix(k,vec3(.22,.0,.005)*l*2.,(1.-v)*pain*.8);k+=(h(u*vec2(asp,1.)*700.+fract(t)*91.)-.5)*.042;k*=1.-dark;gl_FragColor=vec4(k,1.);}`});comp.addPass(film);
let PR=Math.min(devicePixelRatio||1,1.75),portrait=0;
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(PR);ren.setSize(w,h,false);comp.setPixelRatio(PR);comp.setSize(w,h);cam.aspect=w/h;portrait=cl((1.15-w/h)/.65);film.uniforms.asp.value=w/h;cam.updateProjectionMatrix()}

/* ---------- state ---------- */
let au,muted=false,S,pieces=[],last=0,slow=0,frames=0;
const fresh=()=>({mode:'title',r:0,t:0,mt:0,m:0,dir:1,v:0,z:.5,zt:.5,zw:.1,prog:0,dmg:0,idle:0,cool:0,anim:null,held:false,lost:[0,0,0,0,0],wound:[0,0,0,0,0],shake:0,pain:0,dark:1,darkTo:.0,beat:0,hits:0,miss:0,bleeds:[],grace:0,sev:false,strokes:0});
S=fresh();const rd=()=>ROUNDS[S.r],pos=V(0,4,4),look=V(0,1.4,-2),P={cam:pos.clone(),look:look.clone(),fov:56};

/* ---------- interface ---------- */
let subT;function sub(t,s){clearTimeout(subT);$('sub').textContent=t;if(s)subT=setTimeout(()=>{if($('sub').textContent===t)$('sub').textContent=''},s*1000)}
function hud(){const on=S.mode==='play';$('hud').hidden=!on;if(!on)return;const r=rd(),w=S.zw*100;$('zone').style.cssText=`top:${(1-S.z)*100-w}%;height:${w*2}%`;$('mark').style.top=(1-S.m)*100+'%';$('prog').style.width=cl(S.prog/r.need)*100+'%';$('hurt').style.width=(1-cl(S.dmg))*100+'%';$('mark').className=S.cool>.1?S.kind:''}
function tally(){$('tally').innerHTML=[0,1,2,3,4].map(i=>`<i class="${S.lost[i]?'gone':''}" style="height:${[17,27,31,28,21][i]}px"></i>`).join('');$('tally').setAttribute('aria-label',`${5-S.lost.reduce((a,b)=>a+b)} fingers left`)}

/* ---------- flow ---------- */
let queue=[];function say(lines,then){S.mode='talk';S.mt=0;queue=lines.slice();S.then=then;nextLine()}
function nextLine(){if(!queue.length){sub('');const f=S.then;S.then=null;f&&f();return}const l=queue.shift();sub(l);S.lineT=1.3+l.length*.052;S.mt=0}
function start(){au||=new Audio();au.c.resume();if(!au.on)au.start();au.out.gain.value=muted?0:.8;
 for(const s of hand.stumps)scene.remove(s.s);for(const p of pieces){p.o.parent?.remove(p.o)}hand.stumps=[];pieces=[];hand.curl.fill(0);hand.pull.fill(0);blood.clear();for(const k of['uW','uGone','uSq'])uni[k].value.fill(0);uni.uB.value=uni.uPale.value=0;
 S=fresh();S.dark=1;S.darkTo=0;tally();$('title').hidden=$('end').hidden=true;$('tally').hidden=false;for(const k in T)T[k].visible=false;au.level=.2;say(INTRO,()=>round(0))}
function round(i){S.r=i;const r=rd();Object.assign(S,{prog:0,dmg:0,m:.5,dir:1,v:0,z:.5,zt:.5,zw:r.zone,idle:0,anim:null,sev:false,strokes:0,held:false});for(const k in T)T[k].visible=k===r.tool||(k==='nail'&&r.tool==='hammer');S.enter=0;au.level=.32+i*.05;au.steel(au.t,.25);say([r.say],()=>{S.mode='play';S.mt=0;S.grace=1.4;S.m=r.mode==='tap'?0:.5;sub(r.how,4.5);$('rname').textContent=r.name;au.level=.55+i*.09})}
function hurt(k){const r=rd();S.dmg+=k;S.wound[r.f]=Math.max(S.wound[r.f],cl(S.dmg)*.8);S.miss++;S.shake=Math.max(S.shake,.5);S.pain=Math.max(S.pain,.45)}
function bleedAt(n,pow,t=CUT[rd().f]){const q=hand.point(rd().f,t).p.clone();q.y+=.08;spray.burst(q,n,pow,V(0,.5,0),1.2);uni.uB.value=Math.min(1,uni.uB.value+n*.0016)}
function tap(){const r=rd();if(S.cool>0)return;const ok=Math.abs(S.m-S.z)<=S.zw;S.idle=0;S.cool=.34;S.kind=ok?'ok':'no';act(ok)}
function act(ok){const r=rd();S.anim={t:0,ok,hit:false};S.cool=r.tool==='hammer'?.46:.36;
 if(ok){S.hits++;S.prog++;au.good();if(r.shrink)S.zw*=r.shrink;if(r.drift)S.zt=R(.2,.8)}else au.bad();if(r.tool==='hammer')au.whoosh()}
function impact(ok){const r=rd();
 if(r.tool==='hammer'){if(ok){au.slam();S.shake=Math.max(S.shake,.35)}else{hurt(r.hurt);au.nail();au.cry();bleedAt(16,5)}}
 else if(r.tool==='pliers'){if(ok)au.creak();else{hurt(r.hurt);au.crack(3);au.squish(.6);au.cry();bleedAt(10,3.4)}}
 else{if(ok)au.creak();else{hurt(r.hurt);au.crack(4);au.snip();au.cry();bleedAt(14,4)}}
 if(S.mode==='play'){if(S.dmg>=.99)lose();else if(S.prog>=r.need)win()}}
function win(){S.mode='won';S.mt=0;S.anim=null;au.level=.3;au.motor(0,false);S.held=false;setTimeout(()=>{if(S.mode==='won')say([rd().win],after)},700)}
function lose(){S.mode='lose';S.mt=0;S.anim=null;S.sev=false;S.beats=0;S.dmg=1;S.held=false;au.level=1;sub('');au.braam(undefined,.6)}
function after(){for(const k in T)T[k].visible=false;au.level=.25;const n=S.r+1;if(n<5)round(n);else finish()}
function sever(){const r=rd(),i=r.f;S.sev=true;S.lost[i]=1;S.wound[i]=1;uni.uW.value[i]=1;const pc=hand.sever(i,scene);pc.i=i;pieces.push(pc);tally();const q=hand.point(i).p.clone();q.y+=.05;spray.burst(q,120,7,V(0,.55,0),1.5);spray.burst(q,50,4,pc.d.clone(),.6);
 S.bleeds.push({i,p:hand.stumps.at(-1).p.clone(),d:hand.stumps.at(-1).d.clone(),t:0});S.shake=1.2;S.pain=1;uni.uB.value=Math.min(1,uni.uB.value+.28);uni.uPale.value=Math.min(1,uni.uPale.value+.2);au.squish(1.2);au.crack(8);au.cry(true);au.ring();au.boom(undefined,.9);if(navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(200);return pc}
function finish(){S.mode='end';au.level=.4;au.braam(undefined,.5);S.darkTo=.55;const k=5-S.lost.reduce((a,b)=>a+b);$('tally').hidden=true;
 $('et').textContent=k===5?'Untouched':k===0?'Nothing left to hold':k>2?'He lets go':'What’s left';
 $('ep').textContent=k===5?'He wipes every tool, slowly, and puts them back in order. “Nobody’s done that,” he says. Then he goes to get the other box.':k===0?'He sweeps the table clean with one forearm. “Now,” he says, and unbuckles the strap. “The other hand.”':'He loosens the strap by one notch and sits down across from you. “Good,” he says. “Now we can talk.”';
 $('stats').innerHTML=[[k+' of 5',k===1?'finger kept':'fingers kept'],[S.hits,'clean hits'],[S.miss,'mistakes']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');$('end').hidden=false;$('again').focus({preventScroll:true})}

/* ---------- tool motion ---------- */
const E=new THREE.Euler(),Q=new THREE.Quaternion(),zero=V(0,0,0);
function pose(tool,p,pitch,yaw=0,roll=0,off=zero){tool.position.copy(p).add(off);tool.rotation.set(pitch,yaw,roll,'YXZ')}
function toWorld(tool,v){return v.clone().applyQuaternion(tool.quaternion).add(tool.position)}
const dirW=(tool,v)=>v.clone().applyQuaternion(tool.quaternion);
function animate(dt){
 const r=rd(),i=r.f,t=S.t,tool=T[r.tool],ud=tool.userData,active=tool.visible;S.enter=Math.min(1,(S.enter||0)+dt*.8);const en=1-ss(0,1,S.enter),w=S.wound[i],away=S.mode==='won'?ss(0,.8,S.mt):0,sway=V(Math.sin(t*1.1)*.03,Math.sin(t*1.7)*.035,Math.sin(t*.8)*.03);
 if(S.anim){S.anim.t+=dt;const at=r.tool==='hammer'?.2:.12;if(!S.anim.hit&&S.anim.t>at){S.anim.hit=true;impact(S.anim.ok)}if(S.anim&&S.anim.t>.5)S.anim=null}
 const a=S.anim,L=S.mode==='lose',lt=S.mt;uni.uW.value[i]+=(Math.max(w,uni.uGone.value[i])-uni.uW.value[i])*Math.min(1,dt*14);
 if(!active)return rest();const base=hand.point(i);
 const hover=V(0,1.6*en+1.8*away,-2.2*en-2.4*away);
 if(r.tool==='hammer'){
  let up=.95+.05*Math.sin(t*1.7),tx=0,sink=0;const drive=Math.min(.86,w*1.06),nh=base.p.y+.10-drive+.98;
  if(a){const k=a.t;up=k<.12?mix(.95,1.25,k/.12):k<.2?mix(1.25,0,((k-.12)/.08)**2):mix(0,.95,ss(.24,.5,k));tx=a.ok?.36*ss(0,.12,k)*(1-ss(.3,.5,k)):0;sink=a.ok?1:0}
  if(L){const per=.62,n=Math.floor(lt/per),k=(lt%per)/per;if(n<4){up=k<.45?ss(0,.45,k)*1.35:k<.6?1.35*(1-((k-.45)/.15)**2):0;if(k>.6&&S.beats<=n){S.beats=n+1;au.slam();au.crack(5+n);au.squish(1);if(n<3)au.cry();S.shake=.9;S.pain=.7;uni.uSq.value[i]=Math.min(1,(n+1)*.3);bleedAt(26+n*10,5.5);if(n===3)release(sever(),V(.8,3.2,-1.6))}}else up=mix(0,1.1,ss(0,.6,lt-per*4))}
  const hy=L?mix(nh,base.p.y+.05-.05*S.beats,cl(S.beats)):mix(nh,.03,sink),pv=V(base.p.x+tx,hy,base.p.z).add(hover),g=ud.grip,rot=-up;Q.setFromEuler(E.set(rot,.10,0,'YXZ'));tool.quaternion.copy(Q);tool.position.copy(pv).add(g).sub(g.clone().applyQuaternion(Q)).add(away||en?zero:sway.clone().multiplyScalar(up));
  T.nail.visible=!(L&&S.beats>0)&&!away;T.nail.position.set(base.p.x,base.p.y+.10-drive+en*.0,base.p.z);T.nail.rotation.set(.05,0,.07);
 }else if(r.tool==='knife'){
  const cut=L||(S.mode==='play'&&S.out&&!S.grace);S.press=mix(S.press||0,cut?1:0,1-Math.pow(.0008,dt));S.ph=(S.ph||0)+dt*(L?7.5:7)*(cut?1:.12);const sl=Math.sin(S.ph)*.42;
  if(cut&&Math.sign(Math.cos(S.ph))!==S.ps){S.ps=Math.sign(Math.cos(S.ph));au.stroke(w>.06);if(w>.05)bleedAt(L?12:6,L?3.6:2.4)}
  let dep=-w*.09;if(L){dep=mix(-.07,-.19,ss(0,2.5,lt));if(lt>1.2&&S.beats<1){S.beats=1;au.crack(4);au.cry()}if(lt>2.5&&!S.sev){release(sever(),V(.35,1.5,-1.3))}}
  const h=mix(.42,.085+dep,S.press)*(1)+(S.sev?ss(2.6,3.4,lt)*1.1:0);pose(tool,base.p,0,-.16,-.42,V(0,Math.max(h,-base.p.y+.02),0).add(hover).add(V(sl*.9,-sl*.40,0)))
 }else if(r.tool==='pliers'){
  const g=hand.point(i,TIP[i]);let pull=.0,jaw=.18,tw=Math.sin(t*2.1)*.05;if(a){const k=Math.sin(cl(a.t/.36)*Math.PI);pull=a.ok?-.0:.11*k;jaw=a.ok?.18+.55*k:.12;tw+=a.ok?0:k*.4;if(a.ok)g.p.add(V(0,.22*k,-.25*k))}
  pull+=w*.05;if(L&&!S.sev){pull=.08+.42*ss(0,2.3,lt)**1.6;tw=Math.sin(lt*8)*.35*ss(0,1,lt);jaw=.12;const n=Math.floor(lt/.5);if(n>S.beats){S.beats=n;au.crack(3);au.creak();bleedAt(9*n,2.6);S.shake=.4;if(n===1||n===3)au.cry()}if(lt>2.35){hand.pull[i]=pull;const pc=sever();au.rip();pc.held=tool;pc.at=lt}}
  if(!S.sev)hand.pull[i]=mix(hand.pull[i],pull,1-Math.pow(.0001,dt));ud.jaw(S.mode==='play'||L?jaw:jaw+en+away);
  if(S.sev){const k=ss(0,.35,lt-2.35);S.grab||=tool.position.clone();tool.position.copy(S.grab).add(V(-.15*k,1.15*k+Math.sin(t*1.4)*.03,-.95*k));tool.rotation.set(.5-.25*k,.2*k,tw*(1-k)+.7*k,'YXZ')}else{S.grab=null;pose(tool,g.p,.5,-.02,tw,hover)}
 }else if(r.tool==='cutters'){
  let jaw=.62-w*.38;if(a){const k=Math.sin(cl(a.t/.36)*Math.PI);jaw+=a.ok?.35*k:-.2*k}jaw+=Math.sin(t*3.1)*.03;if(L){jaw=lt<1.3?.26-.08*ss(0,1.3,lt)+R(-.02,.02):0;if(lt>.2&&S.beats<1){S.beats=1;au.creak();au.cry()}if(lt>.75&&S.beats<2){S.beats=2;au.creak();bleedAt(20,3)}if(lt>1.32&&!S.sev){au.snip();release(sever(),V(.5,4.6,-2.4))}if(S.sev)jaw=.7*ss(1.9,2.7,lt)}
  ud.jaw(jaw);pose(tool,base.p,.62,-.05,0,hover.add(V(0,-.02+(S.sev?ss(2,3,lt)*1.2:0),0)))
 }else{
  const on=S.mode==='play'||L&&lt<3,cut=L||(S.mode==='play'&&S.out&&!S.grace);S.press=mix(S.press||0,cut?1:0,1-Math.pow(.0006,dt));au.motor(S.press*(.4+w),on);if(on)ud.bit.rotation.z-=dt*(34-12*S.press);
  if(cut&&Math.random()<dt*(L?26:13)&&w>.03){const q=base.p.clone();q.y+=.08;spray.burst(q,L?7:4,L?5:3.6,V(R(-.6,.6),.5,R(-.3,.8)),1);uni.uB.value=Math.min(1,uni.uB.value+.004);if(Math.random()<.3)au.squish(.35)}
  if(cut){S.shake=Math.max(S.shake,.22)}if(L){if(lt>.3&&S.beats<1){S.beats=1;au.cry()}if(lt>1.6&&S.beats<2){S.beats=2;au.crack(6);au.cry()}uni.uSq.value[i]=ss(.8,2.4,lt)*.5;if(lt>2.5&&!S.sev)release(sever(),V(-1.3,3.4,-1.2))}
  const dir=V(0,Math.sin(.92),-Math.cos(.92)),d=S.sev?mix(-.2,1.5,ss(2.6,3.4,lt)):mix(.36,.02-w*.24-(L?.12*ss(0,2.4,lt):0),S.press);pose(tool,base.p,.92,.12,S.press*R(-.012,.012),hover.add(dir.multiplyScalar(d)).add(V(0,.05,0)))
 }
 man.grip(0,1);man.place(0,toWorld(tool,ud.grip),dirW(tool,ud.x),ud.z);
 if(ud.two){man.grip(1,1);man.place(1,toWorld(tool,ud.grip2),dirW(tool,ud.x2),ud.z2)}else rest(1);
 if(L&&lt>(r.tool==='pliers'?5:r.tool==='hammer'?4.4:4.7))say([r.lose],after);
}
function rest(only){const t=S.t,y=.36+Math.sin(t*1.25)*.015;man.grip(1,.62);man.place(1,V(2.15,y,-2.75),V(-1,0,-.25),V(.25,.42,-1));if(only===undefined){man.grip(0,.62);man.place(0,V(-2.1,y,-2.8),V(-1,0,.25),V(-.25,.42,-1))}}
function release(pc,v){pc.free=true;pc.v.copy(v);pc.w.set(R(-9,9),R(-5,5),R(-9,9))}
function stepPieces(dt){for(const p of pieces){
  if(p.held){if(!p.rel){p.rel=new THREE.Matrix4().copy(p.held.matrixWorld).invert().multiply(p.o.matrixWorld)}p.held.updateMatrixWorld();p.o.matrix.copy(p.held.matrixWorld).multiply(p.rel);p.o.matrix.decompose(p.o.position,p.o.quaternion,p.o.scale);if(Math.random()<dt*7)spray.burst(p.o.position,1,.3,V(0,-1,0),.2);if(!p.held.visible){p.held=null;p.o.position.set(-1.15,1.2,-1.5);p.free=true;p.v.set(0,0,.3);p.w.set(3,1,4)}}
  if(!p.free)continue;p.v.y-=30*dt;p.o.position.addScaledVector(p.v,dt);const l=p.w.length();if(l>.01)p.o.quaternion.premultiply(Q.setFromAxisAngle(p.w.clone().divideScalar(l),l*dt));
  if(p.o.position.y<.09){p.o.position.y=.09;const hard=Math.abs(p.v.y);if(hard>1.2){blood.dot(p.o.position.x,p.o.position.z,.10+hard*.012,.8);au?.squish(.25)}p.v.y=hard>1.2?hard*.22:0;p.v.x*=.55;p.v.z*=.55;p.w.multiplyScalar(.45);if(hard<.8){const ax=p.d.clone().applyQuaternion(p.o.quaternion);if(Math.abs(ax.y)>.08){const a2=ax.clone();a2.y=0;a2.normalize();p.o.quaternion.premultiply(Q.setFromUnitVectors(ax,a2).slerp(new THREE.Quaternion(),1-Math.min(1,dt*9)))}else if(p.v.length()<.05)p.free=false}}
 }}
function bleeding(dt){for(const b of S.bleeds){b.t+=dt;const k=Math.exp(-b.t*.16);if(Math.sin(S.t*6.4+b.i)>.35&&Math.random()<dt*44*k){const q=b.p.clone().addScaledVector(b.d,.06);spray.burst(q,2,2.8*k+.5,b.d.clone().add(V(0,.35,0)),.28)}b.a=(b.a||0)-dt;if(b.a<0&&b.t<26){b.a=.12;const q=b.p.clone().addScaledVector(b.d,.12+Math.random()*.1);blood.dot(q.x+R(-1,1)*Math.min(.42,b.t*.035),q.z+R(-1,.6)*Math.min(.5,b.t*.04),.05+Math.min(.12,b.t*.01),.32)}}}

/* ---------- frame ---------- */
function play(dt){const r=rd();S.cool-=dt;S.grace=Math.max(0,S.grace-dt);
 if(r.mode==='tap'){if(!S.anim||S.cool<.12){S.m+=S.dir*r.speed*dt}if(S.m>1){S.m=1;S.dir=-1}if(S.m<0){S.m=0;S.dir=1}S.z+=(S.zt-S.z)*Math.min(1,dt*(r.drift?2.6:8));if(!S.grace)S.idle+=dt;if(S.idle>3.6){S.idle=0;S.kind='no';act(false);sub('Too slow',1.2)}}
 else{const f=S.prog/r.need;S.v+=(S.held?2.5:-2.1)*dt;if(r.jitter)S.v+=Math.sin(S.t*9)*Math.sin(S.t*2.3)*1.6*dt;S.v*=Math.pow(.22,dt);S.m+=S.v*dt;if(S.m<0){S.m=0;S.v=0}if(S.m>1){S.m=1;S.v=0}
  S.z=.5+.27*Math.sin(S.t*(.55+.25*f))+.09*Math.sin(S.t*1.7);S.out=Math.abs(S.m-S.z)>S.zw;S.cool=S.out?.2:0;S.kind='no';if(!S.grace){if(S.out){S.dmg+=r.hurt*dt;S.wound[r.f]=Math.max(S.wound[r.f],cl(S.dmg)*.8);S.pain=Math.max(S.pain,.28);if(!S.was&&S.t-(S.slip??-9)>1.2){S.slip=S.t;S.miss++;au.cry()}}else{S.prog+=dt}S.was=S.out}
  if(S.dmg>=1)lose();else if(S.prog>=r.need)win()}
}
function camera(dt){const t=S.t,m=S.mode,r=rd(),i=r.f,p=hand.point(i).p;let c,l,f=52;
 if(m==='title'){c=V(-1.5+Math.sin(t*.12)*.5,3.1,4.1);l=V(portrait?0:-1.1,portrait?1.3:2.35,-2.2);f=58}
 else if(m==='talk'){const e=S.r;c=V(-.25+Math.sin(t*.3)*.08,3.7,3.55);l=V(0,3.0,-3);f=58}
 else if(m==='play'||m==='won'){c=V(p.x*.45+.1,3.6,2.9);l=V(p.x*.5+.12,1.9,-1.6);f=mix(70,58,portrait)}
 else if(m==='lose'){const k=ss(0,1,S.mt)*(1-ss(3.7,4.6,S.mt)*.7);c=V(p.x*.45+.1,3.6,2.9).lerp(V(p.x+.55,1.75,p.z+1.75),k);l=V(p.x*.5,1.9,-1.6).lerp(V(p.x-.02,.22,p.z-.12),k);f=mix(56,46,k)}
 else{c=V(.9,3.4,2.9);l=V(portrait?0:-1,.8,-1.6);f=54}
 f+=portrait*(m==='lose'?9:19);if(portrait&&m!=='lose'){c.z+=portrait*.9;c.y+=portrait*.35}
 const k=1-Math.pow(m==='lose'?.03:.09,dt);P.cam.lerp(c,k);P.look.lerp(l,k);P.fov+=(f-P.fov)*k;const s=calm?0:S.shake*.085,b=calm?0:1;
 cam.position.copy(P.cam).add(V(Math.sin(t*.9)*.018*b+R(-s,s),Math.sin(t*1.8)*.016*b+R(-s,s),R(-s,s)));cam.lookAt(P.look.x+R(-s,s),P.look.y+R(-s,s),P.look.z);cam.rotation.z+=Math.sin(t*.53)*.008*b;if(Math.abs(cam.fov-P.fov)>.001){cam.fov=P.fov;cam.updateProjectionMatrix()}
}
function step(dt){S.t+=dt;S.mt+=dt;if(S.mode==='talk'&&S.mt>S.lineT)nextLine();if(S.mode==='play')play(dt);
 const fear=S.mode==='title'?.2:S.mode==='lose'?3:.6+S.pain*2;hand.pose(S.t,calm?0:fear);hand.g.updateMatrixWorld(true);for(const s of hand.stumps){s.s.position.copy(hand.point(s.i).p).addScaledVector(s.d,-.03)}
 animate(dt);stepPieces(dt);bleeding(dt);spray.step(dt);
 man.lean+=((S.mode==='lose'?1:S.mode==='play'?.55:S.mode==='talk'?.15:0)-man.lean)*Math.min(1,dt*2);man.look.lerp(S.mode==='talk'||S.mode==='title'||S.mode==='end'?cam.position:hand.point(rd().f).p.lerp(cam.position,S.mode==='play'?.55:.1),1-Math.pow(.1,dt));man.step(S.t,dt);
 S.shake*=Math.pow(.01,dt);S.pain=Math.max(0,S.pain-dt*(S.mode==='lose'?.55:.8));S.dark+=(S.darkTo-S.dark)*Math.min(1,dt*1.4);
 const sw=Math.sin(S.t*.7)*.18+(S.shake>.3?Math.sin(S.t*19)*.05:0);world.bulb.rotation.z=sw*.10;world.bulb.position.x=sw;world.cone.position.x=sw;key.position.set(sw,8.5,-1.3);key.target.position.set(sw*.4,0,-1.6);const fl=(Math.sin(S.t*37)*Math.sin(S.t*2.1)*Math.sin(S.t*.77)>.72?.55:1)*(1-.04*Math.sin(S.t*50));key.intensity=430*fl;
 world.dust.rotation.y=S.t*.012;world.dust.position.y=Math.sin(S.t*.2)*.2;
 if(au){au.tick(document.hidden?2:.5);S.beat-=dt;if((S.mode==='play'||S.mode==='lose')&&S.beat<0){S.beat=mix(1,.42,cl(S.dmg*.7+S.pain*.4));au.heart(.35+.35*cl(S.dmg))}if(S.mode!=='play'&&S.mode!=='lose')au.motor(0,false);if(S.bleeds.length&&Math.random()<dt*.9)au.drip()}
 film.uniforms.t.value=S.t;film.uniforms.pain.value=calm?S.pain*.3:S.pain;film.uniforms.dark.value=cl(S.dark);camera(dt);hud()}
function loop(now){const raw=(now-last)/1000;last=now;if(window.theClaim?.hold){requestAnimationFrame(loop);return}const dt=Math.min(.05,raw||0);step(dt);comp.render();
 if(raw>0&&raw<.2&&++frames>30){slow=slow*.95+raw*.05;if(slow>.030&&PR>.75&&frames>90){PR=Math.max(.75,PR*.8);frames=0;size()}}requestAnimationFrame(loop)}

/* ---------- input ---------- */
const down=()=>{if(S.mode==='talk'){if(S.mt>.25)nextLine()}else if(S.mode==='play'){S.held=true;if(rd().mode==='tap')tap()}},up=()=>S.held=false;
cv.addEventListener('pointerdown',e=>{e.preventDefault();down()});addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.code==='Space'&&(S.mode==='play'||S.mode==='talk')){e.preventDefault();if(!e.repeat)down()}});addEventListener('keyup',e=>{if(e.code==='Space')up()});
$('start').onclick=$('again').onclick=e=>{e.target.blur();start()};$('mute').onclick=e=>{muted=!muted;e.target.textContent=muted?'Sound off':'Sound on';e.target.setAttribute('aria-pressed',muted);if(au)au.out.gain.value=muted?0:.8;e.target.blur()};
addEventListener('resize',size);size();S.darkTo=0;tally();
await ren.compileAsync?.(scene,cam).catch(()=>{});$('load').hidden=true;$('start').hidden=false;if(!location.search.includes('test'))requestAnimationFrame(loop);
window.theClaim={get S(){return S},step,render:()=>comp.render(),down,up,round,lose,hand,man,T,cam,P,ROUNDS,get au(){return au},get PR(){return PR},scene,key};
