import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {PlayerHand,Blood,Spray,Man,room,tools,uni,CUT,cl,mix,ss} from './world.js';
import {Audio} from './audio.js';
import {Endings} from './endings.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the five rounds. Change numbers here to tune difficulty, and words to change the plot ---------- */
const INTRO=['There you are. Don’t pull. It only tightens.','Five fingers. Five tools. Keep up with me and you keep them.'];
const ROUNDS=[
 {f:4,tool:'hammer',name:'Little finger',mode:'tap',need:7,speed:.78,zone:.11,hurt:.2,say:'The little one first. Everyone forgets the little one.',how:'Click when the marker is in the pale zone',win:'Huh. Steady. Keep it, then.',lose:'It held on longer than most.'},
 {f:3,tool:'knife',name:'Ring finger',mode:'dodge',need:11,hurt:.25,say:'You ever play this one? You hold still. I don’t.',how:'Dodge the blade. Left and right arrows, or tap either side',win:'Quick. I hate quick.',lose:'No ring. Nobody to ask about it.'},
 {f:2,tool:'pliers',name:'Middle finger',mode:'sneak',need:32,hurt:.25,say:'Don’t you wriggle while I’m looking for my rag.',how:'Tap fast to wriggle free. Freeze when he looks at you',win:'Where did… you slippery little thing.',lose:'There. All the way down to the root.'},
 {f:1,tool:'cutters',name:'Index finger',mode:'memory',need:4,hurt:.34,say:'Watch my finger. Then show me you were watching.',how:'Remember the order he touches your fingers. Then repeat it',win:'You pay attention. That’s rare in here.',lose:'Wrong. Wrong. Wrong.'},
 {f:0,tool:'drill',name:'Thumb',mode:'trace',need:3,hurt:.17,say:'Cord’s long enough to reach you. Pity.',how:'Drag the spark along the cord to pull the plug. Stay inside it',win:'…Who turned that off?',lose:'Shh. Shh. That’s all of them.'}];
// what she says instead, round by round
const HERS={intro:['Sit still, darling. The strap is for your own good.','Five fingers. I only want the ones you don’t deserve.'],
 say:['The smallest first. They always scream the prettiest.','Hold very still for me. Or don’t.','Now you’ve seen me, don’t you dare look away.','Watch closely. I’ll only show you once.','Almost done. Then we can hold hands.'],
 win:['Mm. Clever little thing.','You’re quicker than the last one.','Slippery. I like that.','So you were listening.','…Who turned that off?'],
 lose:['There. That one’s mine.','I’ll wear the ring.','All the way out. Good.','Wrong, darling. Wrong.','Now we match.']};
// difficulty. sp: marker speed, zn: zone size, hurt: damage per mistake, rt: time you get to react, len: first sequence, wd: cord width
const LEVELS={easy:{name:'Easy',sp:.88,zn:1.2,hurt:.8,rt:1.2,len:3,wd:1.2},normal:{name:'Normal',sp:1.15,zn:.90,hurt:1.1,rt:.86,len:3,wd:.92},hard:{name:'Hard',sp:1.5,zn:.68,hurt:1.5,rt:.64,len:4,wd:.70}};
let level='normal',who='him';const lv=()=>LEVELS[level],line=k=>who==='her'?HERS[k][S.r]:rd()[k];
const pro=t=>who==='her'?t.replace(/\b(he|his|him)\b/gi,w=>{const q=w.toLowerCase()==='he'?'she':'her';return w[0]==='H'?q[0].toUpperCase()+q.slice(1):q}):t;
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
const world=room(scene),hand=new PlayerHand(),blood=new Blood(scene),spray=new Spray(scene,blood),men={him:new Man(scene,'him'),her:new Man(scene,'her')},T=tools(scene);let man=men.him;men.her.root.visible=false;
function seat(w){who=w;man=men[w];man.cover(true);$('k1').textContent=pro('Break his neck');$('k2').textContent=pro('Use his pocket knife');$('other').textContent=pro('Kill him another way');for(const k in men)men[k].root.visible=k===w;for(const k in men)men[k].reset()}
scene.add(hand.g);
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
let subT;function sub(t,s){clearTimeout(subT);t=pro(t);$('sub').textContent=t;if(s)subT=setTimeout(()=>{if($('sub').textContent===t)$('sub').textContent=''},s*1000)}
function hud(){const on=S.mode==='play',r=rd();$('hud').hidden=!on;$('dots').hidden=!on||r.mode!=='memory';$('wire').hidden=!on||r.mode!=='trace';if(!on)return;$('bar').hidden=r.mode!=='tap';$('note').hidden=!S.note;$('note').textContent=pro(S.note);$('note').className=S.alarm?'hot':'';$('prog').style.width=cl(S.prog/r.need)*100+'%';$('hurt').style.width=(1-cl(S.dmg))*100+'%';if(r.mode!=='tap')return;const w=S.zw*100;$('zone').style.cssText=`top:${(1-S.z)*100-w}%;height:${w*2}%`;$('mark').style.top=(1-S.m)*100+'%';$('mark').className=S.cool>.1?S.kind:''}
function tally(){$('tally').innerHTML=[0,1,2,3,4].map(i=>`<i class="${S.lost[i]?'gone':''}" style="height:${[17,27,31,28,21][i]}px"></i>`).join('');$('tally').setAttribute('aria-label',`${5-S.lost.reduce((a,b)=>a+b)} fingers left`)}

/* ---------- flow ---------- */
let queue=[];function say(lines,then){S.mode='talk';S.mt=0;queue=lines.slice();S.then=then;nextLine()}
function nextLine(){if(!queue.length){sub('');const f=S.then;S.then=null;f&&f();return}const l=queue.shift();sub(l);S.lineT=1.3+l.length*.052;S.mt=0}
function clean(){ends.reset();man.reset();man.cover(true);
 for(const s of hand.stumps)scene.remove(s.s);for(const p of pieces){p.o.parent?.remove(p.o)}hand.stumps=[];pieces=[];hand.curl.fill(0);hand.pull.fill(0);blood.clear();for(const k of['uW','uGone','uSq'])uni[k].value.fill(0);uni.uB.value=uni.uPale.value=0;
 S=fresh();S.dark=1;S.darkTo=0;tally();$('end').hidden=true;$('hud').hidden=true;for(const k in T)T[k].visible=false}
function start(){au||=new Audio();au.c.resume();if(!au.on)au.start();au.out.gain.value=muted?0:.8;clean();$('title').hidden=true;$('tally').hidden=false;au.level=.2;say(who==='her'?HERS.intro:INTRO,()=>round(0))}
function menu(){clean();$('tally').hidden=true;$('title').hidden=false;sub('');if(au)au.level=.12;$('start').focus({preventScroll:true})}
function round(i){S.r=i;const r=rd();Object.assign(S,{prog:0,dmg:0,m:.5,dir:1,v:0,z:.5,zt:.5,zw:(r.zone||.1)*lv().zn,idle:0,anim:null,sev:false,strokes:0,held:false,note:'',alarm:false,burn:0,from:null});MG[r.mode].init?.();for(const k in T)T[k].visible=k===r.tool||(k==='nail'&&r.tool==='hammer');S.enter=0;au.level=.32+i*.05;au.steel(au.t,.25);say([line('say')],()=>{S.mode='play';S.mt=0;S.grace=1.4;S.m=0;S.blend=0;MG[r.mode].start?.();sub(r.how,5.5);$('rname').textContent=r.name;au.level=.55+i*.09})}
function hurt(k){const r=rd();k*=lv().hurt;S.dmg+=k;S.wound[r.f]=Math.max(S.wound[r.f],cl(S.dmg)*.8);S.miss++;S.shake=Math.max(S.shake,.5);S.pain=Math.max(S.pain,.45)}
function bleedAt(n,pow,t=CUT[rd().f]){const q=hand.point(rd().f,t).p.clone();q.y+=.08;spray.burst(q,n,pow,V(0,.5,0),1.2);uni.uB.value=Math.min(1,uni.uB.value+n*.0016)}
function tap(){const r=rd();if(S.cool>0)return;const ok=Math.abs(S.m-S.z)<=S.zw;S.idle=0;S.cool=.34;S.kind=ok?'ok':'no';act(ok)}
function act(ok){const r=rd();S.anim={t:0,ok,hit:false};S.cool=r.tool==='hammer'?.46:.36;
 if(ok){S.hits++;S.prog++;au.good();if(r.shrink)S.zw*=r.shrink;if(r.drift)S.zt=R(.2,.8)}else au.bad();if(r.tool==='hammer')au.whoosh()}
function impact(ok){const r=rd();
 if(r.tool==='hammer'){if(ok){au.slam();S.shake=Math.max(S.shake,.35)}else{hurt(r.hurt);au.nail();au.cry();bleedAt(16,5)}}
 else if(r.tool==='pliers'){if(ok)au.creak();else{hurt(r.hurt);au.crack(3);au.squish(.6);au.cry();bleedAt(10,3.4)}}
 else if(r.tool==='cutters'){if(ok)au.creak();else{hurt(r.hurt);au.crack(4);au.snip();au.cry();bleedAt(14,4)}}
 check()}
function check(){if(S.mode==='play'){if(S.dmg>=.99)lose();else if(S.prog>=rd().need)win()}}
function win(){S.mode='won';S.note='';S.mt=0;S.anim=null;au.level=.3;au.motor(0,false);S.held=false;setTimeout(()=>{if(S.mode==='won')say([line('win')],after)},700)}
function lose(){S.mode='lose';S.blend=0;S.note='';S.mt=0;S.anim=null;S.sev=false;S.beats=0;S.dmg=1;S.held=false;au.level=1;sub('');au.braam(undefined,.6)}
function after(){for(const k in T)T[k].visible=false;au.level=.25;const n=S.r+1;if(n===2&&man.veil?.visible){S.mode='reveal';S.mt=0;S.rv=0;sub('');return}if(n<5)round(n);else finish()}
// after the second finger she lifts the veil
function reveal(dt){const t=S.mt,m=man,v=m.veil,k=ss(2.3,3.5,t),g=ss(1.0,2.1,t),beat=(n,at,f)=>{if(S.rv===n&&t>at){S.rv=n+1;f()}};S.r=1;
 if(t<3.6){v.position.set(0,.55*k,-.25*k);v.rotation.x=-.42*k;v.scale.set(1+.12*k,1-.34*k,1);m.lean+=(.25-m.lean)*.03;for(const i of[0,1]){const s=i?1:-1,q=V(s*mix(2.1,.98,g),mix(.5,3.55,g)+1.1*k,mix(-2.9,-4.0,g)-.3*k);m.curl(i,[.55,.7,.72,.76,.8].map(c=>c*g+.3*(1-g)));m.place(i,q,V(-1,0,.25*s),V(s*.35,-.8,-.35),6)}}
 else{const j=calm?.2:1,out=ss(5.7,6.7,t);if(!out)m.off.z+=(3.0-m.off.z)*Math.min(1,dt*22);else m.off.z=3.0*(1-out);m.off.y=-.12*m.off.z/3;m.headTurn.set(R(-.05,.05)*j*(1-out),R(-.06,.06)*j*(1-out),mix(0,.42,ss(3.6,4.0,t))*(1-out)+(t<5.6?R(-.05,.05)*j:0));m.shake=t<5.6?.5*j:0;for(const i of[0,1]){const s=i?1:-1;m.curl(i,out?[.4,.5,.52,.55,.6]:[.15,.25,.3,.3,.25]);m.place(i,out?V(s*2.15,.36,-2.85):V(s*1.75,3.9,-.9),out?V(-1,0,-.25*s):V(-1,.1,.1*s),out?V(.25*s,.42,-1):V(s*.3,-.9,-.5),9)}}
 if(t>3.35&&t<3.68){S.dark=1}
 beat(0,.25,()=>sub('You’ve been so good. You want to see my face?',2.6));beat(1,1.9,()=>{au.tremolo(au.t,50,2,.10);au.creak();au.level=.1});beat(2,3.35,()=>{sub('');au.steel(au.t,.3,.5);m.cover(false)});beat(3,3.7,()=>{au.cry(true);au.braam(undefined,.9);au.boom(undefined,1);au.crack(9);S.shake=1.3;S.pain=.7;S.dark=.0});beat(4,4.7,()=>{au.cry(true);au.crack(5);S.shake=.8});beat(5,5.7,()=>{m.shake=0;au.level=.3});
 ends.light(V(1.0,5.4,-1.2),t>3.6&&t<6?13:0);if(t>6.9){m.off.set(0,0,0);m.headTurn.set(0,0,0);ends.lamp.intensity=0;round(2)}}
function sever(){const r=rd(),i=r.f;S.sev=true;S.lost[i]=1;S.wound[i]=1;uni.uW.value[i]=1;const pc=hand.sever(i,scene);pc.i=i;pieces.push(pc);tally();const q=hand.point(i).p.clone();q.y+=.05;spray.burst(q,120,7,V(0,.55,0),1.5);spray.burst(q,50,4,pc.d.clone(),.6);
 S.bleeds.push({i,p:hand.stumps.at(-1).p.clone(),d:hand.stumps.at(-1).d.clone(),t:0});S.shake=1.2;S.pain=1;uni.uB.value=Math.min(1,uni.uB.value+.28);uni.uPale.value=Math.min(1,uni.uPale.value+.2);au.squish(1.2);au.crack(8);au.cry(true);au.ring();au.boom(undefined,.9);if(navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(200);return pc}
const kept=()=>5-S.lost.reduce((a,b)=>a+b);
function finish(){for(const k in T)T[k].visible=false;au.motor(0,false);$('tally').hidden=true;if(kept()>=3)ends.turn();else ends.taken()}
function card(title,text,again){S.mode='end';au.level=.35;$('et').textContent=title;$('ep').textContent=pro(text);const k=kept();
 $('stats').innerHTML=[[lv().name,'difficulty'],[k+' of 5',k===1?'finger kept':'fingers kept'],[S.hits,'clean hits'],[S.miss,'mistakes']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');$('other').hidden=!again;$('end').hidden=false;$('again').focus({preventScroll:true})}

/* ---------- the five mini-games ---------- */
const FAN=[0,.17,.03,-.12,-.30],WIDE=[0,.34,.27,-.12,-.60],lane=n=>.12-.24*n;
const SEE=[4,3,2,0];                                             // fingers used by the memory round
const MG={
 tap:{step(dt){const r=rd();if(!S.anim||S.cool<.12)S.m+=S.dir*r.speed*lv().sp*dt;if(S.m>1){S.m=1;S.dir=-1}if(S.m<0){S.m=0;S.dir=1}S.z+=(S.zt-S.z)*Math.min(1,dt*8);if(!S.grace)S.idle+=dt;if(S.idle>3.6){S.idle=0;S.kind='no';act(false);sub('Too slow',1.2)}},down(){tap()}},
 // knife: the blade picks a lane, waits, drops. Later it feints
 dodge:{init(){Object.assign(S,{lane:1,fx:1,tl:1,kx:1,wait:1.3,stab:-1,n:0,feint:false})},
  aim(){const same=Math.random()<.66;S.tl=same?S.lane:(S.lane+1+(Math.random()*2|0))%3;S.wait=Math.max(.40,Math.max(.44,1.02-.055*S.n)*lv().rt);S.feint=S.n>(level==='hard'?1:level==='easy'?5:3)&&Math.random()<.4;if(S.feint)S.wait+=.42},
  step(dt){S.fx+=(S.lane-S.fx)*Math.min(1,dt*19);S.kx+=(S.tl-S.kx)*Math.min(1,dt*(S.stab>=0?60:13));if(S.grace)return;
   if(S.stab<0){S.wait-=dt;if(S.feint&&S.wait<.42){S.feint=false;S.tl=(S.tl+1+(Math.random()*2|0))%3;au.whoosh()}if(S.wait<=0){S.stab=0;S.struck=false;au.whoosh()}}
   else{S.stab+=dt;if(!S.struck&&S.stab>.10){S.struck=true;S.n++;if(Math.abs(S.fx-S.tl)<.62){hurt(rd().hurt);au.bad();au.nail();au.cry();bleedAt(18,5)}else{S.prog++;S.hits++;au.slam();S.shake=Math.max(S.shake,.25)}check()}if(S.stab>.44){S.stab=-1;this.aim()}}},
  move(d){if(S.stab>=.10&&S.stab<.2)return;S.lane=cl(S.lane+d,0,2)},down(e){this.move(e?.clientX<innerWidth/2?-1:1)},key(c){if(c==='ArrowLeft'||c==='KeyA')this.move(-1);else if(c==='ArrowRight'||c==='KeyD')this.move(1)}},
 // pliers: red light, green light
 sneak:{init(){Object.assign(S,{watch:1,wt:1.2,slip:0,wr:0})},start(){S.watch=0;S.wt=2.2},
  step(dt){S.wt-=dt;S.wr*=Math.pow(.02,dt);const f=S.prog/rd().need;if(S.watch===0&&S.wt<0){S.watch=1;S.wt=Math.max(.32,.46*lv().rt);au.creak();S.fake=f>.35&&Math.random()<.25}else if(S.watch===1&&S.wt<0){if(S.fake){S.watch=0;S.wt=R(.5,1.1)}else{S.watch=2;S.wt=R(1,2.1)}S.fake=false}else if(S.watch===2&&S.wt<0){S.watch=0;S.wt=R(1,2.5-.9*f)*mix(1,lv().rt,.7)}
   if(!S.grace&&S.watch===0){S.dmg+=.010*dt}S.note=['He’s looking away. Wriggle!','…','He’s watching. Don’t move!'][S.watch];S.alarm=S.watch===2;check()},
  down(){if(S.grace>0.4)return;if(S.watch===2){if(S.cool<=0){S.miss;S.cool=.7;S.anim={t:0,ok:false,hit:false};au.bad();S.wt=Math.max(S.wt,.8)}}else{S.prog++;S.hits++;S.wr=1;S.ws=-(S.ws||1);if(S.prog%3===0)au.squish(.12);check()}}},
 // cutters: repeat the order he touched
 memory:{init(){Object.assign(S,{len:lv().len,seq:[],ph:'wait',pt:.6,si:0,lit:-1})},start(){this.deal()},
  deal(){S.seq=[];for(let i=0;i<S.len;i++){let f;do f=SEE[Math.random()*4|0];while(i&&f===S.seq[i-1]&&Math.random()<.8);S.seq.push(f)}S.ph='show';S.si=-1;S.pt=.7;S.lit=-1},
  step(dt){S.pt-=dt;const gap=Math.max(.40,(.76-.06*(S.len-3))*mix(1,lv().rt,.7));if(S.ph==='show'){S.note='Watch';S.alarm=false;if(S.pt<gap*.35)S.lit=-1;if(S.pt<0){S.si++;if(S.si>=S.seq.length){S.ph='in';S.si=0;S.pt=6;S.lit=-1}else{S.lit=S.seq[S.si];S.pt=gap;au.note(SEE.indexOf(S.lit))}}}
   else if(S.ph==='in'){S.note=`Your turn: ${S.si+1} of ${S.seq.length}`;if(S.pt<5.7)S.lit=-1;if(S.pt<0)this.wrong()}else if(S.pt<0)this.deal()},
  wrong(){S.ph='wait';S.pt=1.1;S.note='Wrong';S.alarm=true;S.lit=-1;S.cool=.4;S.anim={t:0,ok:false,hit:false};au.bad()},
  pick(f){if(S.ph!=='in')return;S.lit=f;au.note(SEE.indexOf(f));if(f!==S.seq[S.si])return this.wrong();S.pt=6;if(++S.si>=S.seq.length){S.prog++;S.hits++;S.len=Math.min(level==='hard'?7:6,S.len+1);S.ph='wait';S.pt=.9;S.note='Good';au.good();check()}},
  down(e){if(!e)return;let b=70,f=-1;for(const i of SEE){const q=screen(i);const d=Math.hypot(q.x-e.clientX,q.y-e.clientY);if(d<b){b=d;f=i}}if(f>=0)this.pick(f)},key(c){const k={Digit1:0,Digit2:2,Digit3:3,Digit4:4}[c];if(k!==undefined)this.pick(k)}},
 // drill: buzz wire
 trace:{init(){Object.assign(S,{path:null,at:0,cur:null,drag:false,burn:0})},start(){this.lay()},
  lay(){const c=$('wire'),w=c.clientWidth||Math.min(720,innerWidth-32),h=c.clientHeight||260,k=S.prog,n=5+k,p=[];for(let i=0;i<=n;i++)p.push(new THREE.Vector2(26+(w-60)*i/n,h*(i===0||i===n?.5:i%2?R(.14,.40):R(.60,.86))));if(k%2)for(const q of p)q.y=h-q.y;S.path=new THREE.SplineCurve(p).getSpacedPoints(240);S.at=0;S.cur=S.path[0].clone();S.wid=([23,20,17][k]||17)*lv().wd;S.drag=false;S.flip=0},
  go(x,y){if(S.burn>0||!S.path)return;const from=S.cur.clone(),to=new THREE.Vector2(x,y),n=Math.max(1,Math.ceil(from.distanceTo(to)/5));for(let i=1;i<=n;i++){S.cur.lerpVectors(from,to,i/n);let b=1e9,k=S.at;for(let j=Math.max(0,S.at-14);j<=Math.min(240,S.at+9);j++){const d=S.path[j].distanceTo(S.cur);if(d<b){b=d;k=j}}if(b>S.wid){this.zap();return}S.at=k;if(k>=238){S.prog++;S.hits++;S.drag=false;au.good();au.snip();S.path=null;check();if(S.mode==='play')this.lay();return}}},
  zap(){S.drag=false;S.burn=.75;S.at=Math.max(0,S.at-22);S.cur.copy(S.path[S.at]);hurt(rd().hurt);au.bad();au.zap();au.cry();bleedAt(10,4);check()},
  step(dt){S.burn=Math.max(0,S.burn-dt);if(!S.grace)S.dmg+=.017*dt/lv().rt;S.wound[0]=Math.max(S.wound[0],cl(S.dmg-.12)*.6);const k=keys;if(S.path&&(k.ArrowLeft||k.ArrowRight||k.ArrowUp||k.ArrowDown)){const v=150*dt;this.go(S.cur.x+((k.ArrowRight?1:0)-(k.ArrowLeft?1:0))*v,S.cur.y+((k.ArrowDown?1:0)-(k.ArrowUp?1:0))*v)}S.note=`Cord ${Math.min(3,S.prog+1)} of 3`;this.draw();check()},
  at(e){const b=$('wire').getBoundingClientRect();return[(e.clientX-b.left)*$('wire').clientWidth/b.width,(e.clientY-b.top)*$('wire').clientHeight/b.height]},
  down(e){if(!e||!S.path)return;const[x,y]=this.at(e);if(Math.hypot(x-S.cur.x,y-S.cur.y)<48){S.drag=true;S.ox=S.cur.x-x;S.oy=S.cur.y-y}},drag(e){if(!S.drag)return;const[x,y]=this.at(e);S.ox*=.9;S.oy*=.9;this.go(x+S.ox,y+S.oy)},
  draw(){const c=$('wire'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w||!S.path)return;if(c.width!==w*d|0){c.width=w*d;c.height=h*d}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';const line=(a,b,col,wd)=>{g.strokeStyle=col;g.lineWidth=wd;g.beginPath();for(let i=a;i<=b;i++)g[i===a?'moveTo':'lineTo'](S.path[i].x,S.path[i].y);g.stroke()};
   line(0,240,'#0a0807',S.wid*2+9);line(0,240,S.burn>0?'#7d1017':'#4a2320',S.wid*2+3);line(0,240,'#1b100e',S.wid*2-3);if(S.at>1)line(0,S.at,'#e9b765',5);
   const e=S.path[240];g.fillStyle='#d8d2c2';g.fillRect(e.x-4,e.y-17,22,34);g.fillStyle='#8f8a7d';g.fillRect(e.x+18,e.y-11,12,5);g.fillRect(e.x+18,e.y+6,12,5);
   const q=g.createRadialGradient(S.cur.x,S.cur.y,1,S.cur.x,S.cur.y,26);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffe0a0cc');q.addColorStop(1,'#ffb04000');g.fillStyle=q;g.beginPath();g.arc(S.cur.x,S.cur.y,26,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;for(let i=0;i<4;i++){const a=Math.random()*7,l=R(6,17);g.beginPath();g.moveTo(S.cur.x,S.cur.y);g.lineTo(S.cur.x+Math.cos(a)*l*.6+R(-3,3),S.cur.y+Math.sin(a)*l*.6+R(-3,3));g.lineTo(S.cur.x+Math.cos(a)*l,S.cur.y+Math.sin(a)*l);g.stroke()}}}};
const keys={},sv=V(0,0,0);
function screen(i){sv.copy(hand.point(i,S.lost[i]?.38:.72).p).project(cam);return{x:(sv.x+1)/2*innerWidth,y:(1-sv.y)/2*innerHeight}}
function dots(){if(rd().mode!=='memory'||S.mode!=='play')return;[0,2,3,4].forEach((f,k)=>{const q=screen(f),d=$('d'+f);d.style.transform=`translate(${q.x-24}px,${q.y-24}px)`;d.className=S.lit===f?(S.ph==='in'?'mine':'lit'):S.ph==='in'?'open':''})}

/* ---------- tool motion ---------- */
const E=new THREE.Euler(),Q=new THREE.Quaternion(),zero=V(0,0,0);
function pose(tool,p,pitch,yaw=0,roll=0,off=zero){tool.position.copy(p).add(off);tool.rotation.set(pitch,yaw,roll,'YXZ')}
function toWorld(tool,v){return v.clone().applyQuaternion(tool.quaternion).add(tool.position)}
const dirW=(tool,v)=>v.clone().applyQuaternion(tool.quaternion);
function animate(dt){if(S.mode==='fin'||S.mode==='end'&&ends.on)return;
 const r=rd(),i=r.f,t=S.t,tool=T[r.tool],ud=tool.userData,active=tool.visible;S.enter=Math.min(1,(S.enter||0)+dt*.8);const en=1-ss(0,1,S.enter),w=S.wound[i],away=S.mode==='won'?ss(0,.8,S.mt):0,sway=V(Math.sin(t*1.1)*.03,Math.sin(t*1.7)*.035,Math.sin(t*.8)*.03);
 if(S.anim){S.anim.t+=dt;const at=r.tool==='hammer'?.2:.12;if(!S.anim.hit&&S.anim.t>at){S.anim.hit=true;impact(S.anim.ok)}if(S.anim&&S.anim.t>.5)S.anim=null}
 const a=S.anim,L=S.mode==='lose',lt=S.mt;uni.uW.value[i]+=(Math.max(w,uni.uGone.value[i])-uni.uW.value[i])*Math.min(1,dt*14);
 if(!active)return rest();const base=hand.point(i);
 const hover=V(0,1.6*en+1.8*away,-2.2*en-2.4*away);
 if(r.tool==='hammer'){
  let up=.95+.05*Math.sin(t*1.7),tx=0,sink=0;const drive=Math.min(.86,w*1.06),nh=base.p.y+.10-drive+.98;
  if(a){const k=a.t;up=k<.12?mix(.95,1.25,k/.12):k<.2?mix(1.25,0,((k-.12)/.08)**2):mix(0,.95,ss(.24,.5,k));tx=a.ok?.36*ss(0,.12,k)*(1-ss(.3,.5,k)):0;sink=a.ok?1:0}
  if(L){const per=.62,n=Math.floor(lt/per),k=(lt%per)/per;if(n<4){up=k<.45?ss(0,.45,k)*1.35:k<.6?1.35*(1-((k-.45)/.15)**2):0;if(k>.6&&S.beats<=n){S.beats=n+1;au.slam();au.crack(5+n);au.squish(1);if(n<3)au.cry();S.shake=.9;S.pain=.7;uni.uSq.value[i]=Math.min(1,(n+1)*.3);bleedAt(26+n*10,5.5);if(n===3)release(sever(),V(.8,3.2,-1.6))}}else up=mix(0,1.1,ss(0,.6,lt-per*4))}
  const hy=L?mix(nh,base.p.y+.05-.05*S.beats,cl(S.beats)):mix(nh,.03,sink),pv=V(base.p.x+tx,hy,base.p.z).add(hover),g=ud.grip,rot=-(.60*up+.22*Math.sin(Math.PI*cl(up/1.3)));man.swing=up;Q.setFromEuler(E.set(rot,.10,0,'YXZ'));tool.quaternion.copy(Q);tool.position.copy(pv).add(g).sub(g.clone().applyQuaternion(Q)).add(V(-.12*up,.85*up,-.42*up)).add(away||en?zero:sway.clone().multiplyScalar(up));
  T.nail.visible=!(L&&S.beats>0)&&!away;T.nail.position.set(base.p.x,base.p.y+.10-drive+en*.0,base.p.z);T.nail.rotation.set(.05,0,.07);
 }else if(r.tool==='knife'){
  if(L){S.press=mix(S.press||0,1,1-Math.pow(.0008,dt));S.ph1=(S.ph1||0)+dt*7.5;const sl=Math.sin(S.ph1)*.42;if(Math.sign(Math.cos(S.ph1))!==S.ps){S.ps=Math.sign(Math.cos(S.ph1));au.stroke(true);bleedAt(12,3.6)}
   const dep=mix(-.07,-.19,ss(0,2.5,lt));if(lt>1.2&&S.beats<1){S.beats=1;au.crack(4);au.cry()}if(lt>2.5&&!S.sev)release(sever(),V(.35,1.5,-1.3));
   const h=mix(.42,.085+dep,S.press)+(S.sev?ss(2.6,3.4,lt)*1.1:0);pose(tool,base.p,0,-.16,-.42,V(0,Math.max(h,-base.p.y+.02),0).add(V(sl*.9,-sl*.40,0)))}
  else{S.press=0;const k0=hand.bones[16].getWorldPosition(V(0,0,0)),v=base.p.clone().sub(k0);v.applyAxisAngle(V(0,1,0),lane(S.kx??1)-hand.fan[3]);const tp=k0.add(v),st=S.stab??-1,h=st<0?.95+.07*Math.sin(t*5)+(S.wait<.16?.22*(1-S.wait/.16):0):st<.10?mix(1.15,-.02,(st/.10)**2):st<.2?-.02:mix(-.02,.95,ss(.2,.44,st));
   tp.y=0;Q.setFromEuler(E.set(0,0,-Math.PI/2));tool.quaternion.setFromEuler(E.set(-.16,Math.PI/2+.12,0,'YXZ')).multiply(Q);tool.position.copy(tp).add(V(0,h,0)).add(hover).sub(V(1.66,.40,0).applyQuaternion(tool.quaternion));man.swing=h}
 }else if(r.tool==='pliers'){
  const g=hand.point(i,TIP[i]);let pull=.0,jaw=.18,tw=Math.sin(t*2.1)*.05+(S.wr||0)*.16*(S.ws||1);if(!L)hand.wig=(S.wr||0)*(S.ws||1);if(a){const k=Math.sin(cl(a.t/.36)*Math.PI);pull=a.ok?-.0:.11*k;jaw=a.ok?.18+.55*k:.12;tw+=a.ok?0:k*.4;if(a.ok)g.p.add(V(0,.22*k,-.25*k))}
  pull+=w*.05;if(L&&!S.sev){pull=.08+.42*ss(0,2.3,lt)**1.6;tw=Math.sin(lt*8)*.35*ss(0,1,lt);jaw=.12;const n=Math.floor(lt/.5);if(n>S.beats){S.beats=n;au.crack(3);au.creak();bleedAt(9*n,2.6);S.shake=.4;if(n===1||n===3)au.cry()}if(lt>2.35){hand.pull[i]=pull;const pc=sever();au.rip();pc.held=tool;pc.at=lt}}
  if(!S.sev)hand.pull[i]=mix(hand.pull[i],pull,1-Math.pow(.0001,dt));ud.jaw(S.mode==='play'||L?jaw:jaw+en+away);
  if(S.sev){const k=ss(0,.35,lt-2.35);S.grab||=tool.position.clone();tool.position.copy(S.grab).add(V(-.15*k,1.15*k+Math.sin(t*1.4)*.03,-.95*k));tool.rotation.set(.5-.25*k,.2*k,tw*(1-k)+.7*k,'YXZ')}else{S.grab=null;pose(tool,g.p,.5,-.02,tw,hover)}
 }else if(r.tool==='cutters'){
  let jaw=.62-w*.38;if(a){const k=Math.sin(cl(a.t/.36)*Math.PI);jaw+=a.ok?.35*k:-.2*k}jaw+=Math.sin(t*3.1)*.03;if(L){jaw=lt<1.3?.26-.08*ss(0,1.3,lt)+R(-.02,.02):0;if(lt>.2&&S.beats<1){S.beats=1;au.creak();au.cry()}if(lt>.75&&S.beats<2){S.beats=2;au.creak();bleedAt(20,3)}if(lt>1.32&&!S.sev){au.snip();release(sever(),V(.5,4.6,-2.4))}if(S.sev)jaw=.7*ss(1.9,2.7,lt)}
  ud.jaw(jaw);pose(tool,base.p,.62,-.05,0,hover.add(V(0,-.02+(S.sev?ss(2,3,lt)*1.2:0),0)))
 }else{
  const on=S.mode==='play'||L&&lt<3,cut=L||S.burn>0;S.press=mix(S.press||0,cut?1:0,1-Math.pow(.0006,dt));au.motor(S.press*(.4+w),on);if(on)ud.bit.rotation.z-=dt*(34-12*S.press);
  if(cut&&Math.random()<dt*(L?26:13)&&w>.03){const q=base.p.clone();q.y+=.08;spray.burst(q,L?7:4,L?5:3.6,V(R(-.6,.6),.5,R(-.3,.8)),1);uni.uB.value=Math.min(1,uni.uB.value+.004);if(Math.random()<.3)au.squish(.35)}
  if(cut){S.shake=Math.max(S.shake,.22)}if(L){if(lt>.3&&S.beats<1){S.beats=1;au.cry()}if(lt>1.6&&S.beats<2){S.beats=2;au.crack(6);au.cry()}uni.uSq.value[i]=ss(.8,2.4,lt)*.5;if(lt>2.5&&!S.sev)release(sever(),V(-1.3,3.4,-1.2))}
  const dir=V(0,Math.sin(.92),-Math.cos(.92)),d=S.sev?mix(-.2,1.5,ss(2.6,3.4,lt)):mix(mix(.62,.10,cl(S.dmg)),.02-w*.24-(L?.12*ss(0,2.4,lt):0),S.press);pose(tool,base.p,.92,.12,S.press*R(-.012,.012),hover.add(dir.multiplyScalar(d)).add(V(0,.05,0)))
 }
 if(S.blend!==undefined){S.blend+=dt;if(S.blend<.45&&S.lp){const k=ss(0,.45,S.blend);tool.position.lerpVectors(S.lp,tool.position.clone(),k);tool.quaternion.copy(S.lq.clone().slerp(tool.quaternion,k))}else{S.lp=tool.position.clone();S.lq=tool.quaternion.clone()}}
 if(r.tool!=='hammer'&&r.tool!=='knife')man.swing=0;man.grip(0,1);man.place(0,toWorld(tool,ud.grip),dirW(tool,ud.x),ud.z);
 if(ud.two&&!L&&S.mode==='play'){man.curl(1,[.8,.04,.95,1,1]);const f=S.ph==='show'&&S.si>=0&&S.si<S.seq.length?S.seq[S.si]:-1;if(f>=0){const q=hand.point(f,S.lost[f]?.38:.72).p;q.y+=.10+.34*(S.lit<0?1:0);man.touch(1,q,17)}else man.touch(1,V(1.5,.75+.05*Math.sin(t*2),-1.7),7)}
 else if(ud.two){man.grip(1,1);man.place(1,toWorld(tool,ud.grip2),dirW(tool,ud.x2),ud.z2)}else rest(1);
 if(L&&lt>(r.tool==='pliers'?5:r.tool==='hammer'?4.4:4.7))say([line('lose')],after);
}
function rest(only){const t=S.t,y=.36+Math.sin(t*1.25)*.015;{const f=Math.max(0,Math.sin(t*.9))**6;man.curl(1,[.4,.5+.25*f*Math.sin(t*16),.52+.25*f*Math.sin(t*16-1),.55+.25*f*Math.sin(t*16-2),.6+.25*f*Math.sin(t*16-3)])}man.place(1,V(2.15,y,-2.85),V(-1,0,-.25),V(.25,.42,-1),7);if(only===undefined){man.grip(0,.62);man.place(0,V(-2.1,y,-2.9),V(-1,0,.25),V(-.25,.42,-1),7)}}
function release(pc,v){pc.free=true;pc.v.copy(v);pc.w.set(R(-9,9),R(-5,5),R(-9,9))}
function stepPieces(dt){for(const p of pieces){
  if(p.held){if(!p.rel){p.rel=new THREE.Matrix4().copy(p.held.matrixWorld).invert().multiply(p.o.matrixWorld)}p.held.updateMatrixWorld();p.o.matrix.copy(p.held.matrixWorld).multiply(p.rel);p.o.matrix.decompose(p.o.position,p.o.quaternion,p.o.scale);if(Math.random()<dt*7)spray.burst(p.o.position,1,.3,V(0,-1,0),.2);if(!p.held.visible){p.held=null;p.o.position.set(-1.15,1.2,-1.5);p.free=true;p.v.set(0,0,.3);p.w.set(3,1,4)}}
  if(!p.free)continue;p.v.y-=30*dt;p.o.position.addScaledVector(p.v,dt);const l=p.w.length();if(l>.01)p.o.quaternion.premultiply(Q.setFromAxisAngle(p.w.clone().divideScalar(l),l*dt));
  if(p.o.position.y<.09){p.o.position.y=.09;const hard=Math.abs(p.v.y);if(hard>1.2){blood.dot(p.o.position.x,p.o.position.z,.10+hard*.012,.8);au?.squish(.25)}p.v.y=hard>1.2?hard*.22:0;p.v.x*=.55;p.v.z*=.55;p.w.multiplyScalar(.45);if(hard<.8){const ax=p.d.clone().applyQuaternion(p.o.quaternion);if(Math.abs(ax.y)>.08){const a2=ax.clone();a2.y=0;a2.normalize();p.o.quaternion.premultiply(Q.setFromUnitVectors(ax,a2).slerp(new THREE.Quaternion(),1-Math.min(1,dt*9)))}else if(p.v.length()<.05)p.free=false}}
 }}
function bleeding(dt){for(const b of S.bleeds){b.t+=dt;const k=Math.exp(-b.t*.16);if(Math.sin(S.t*6.4+b.i)>.35&&Math.random()<dt*44*k){const q=b.p.clone().addScaledVector(b.d,.06);spray.burst(q,2,2.8*k+.5,b.d.clone().add(V(0,.35,0)),.28)}b.a=(b.a||0)-dt;if(b.a<0&&b.t<26){b.a=.12;const q=b.p.clone().addScaledVector(b.d,.12+Math.random()*.1);blood.dot(q.x+R(-1,1)*Math.min(.42,b.t*.035),q.z+R(-1,.6)*Math.min(.5,b.t*.04),.05+Math.min(.12,b.t*.01),.32)}}}

/* ---------- frame ---------- */
function play(dt){S.cool-=dt;S.grace=Math.max(0,S.grace-dt);MG[rd().mode].step(dt)}
function camera(dt){if(ends.on){ends.camera(dt);return}const t=S.t,m=S.mode,r=rd(),i=r.f,p=hand.point(i).p;let c,l,f=52;
 if(m==='title'){c=V(-1.5+Math.sin(t*.12)*.5,3.1,4.1);l=V(portrait?0:-1.1,portrait?1.3:2.35,-2.2);f=58}
 else if(m==='talk'){const e=S.r;c=V(-.25+Math.sin(t*.3)*.08,3.7,3.55);l=V(0,3.0,-3);f=58}
 else if(m==='reveal'){const k=ss(.2,3,S.mt);c=V(.05,mix(3.9,4.75,k),mix(3.2,1.55,k));l=V(0,mix(3.4,4.55,k),-4);f=mix(56,50,k)}
 else if(m==='play'||m==='won'){c=V(p.x*.45+.1,3.6,2.9);l=V(p.x*.5+.12,1.9,-1.6);f=mix(70,58,portrait)}
 else if(m==='lose'){const k=ss(0,1,S.mt)*(1-ss(3.7,4.6,S.mt)*.7);c=V(p.x*.45+.1,3.6,2.9).lerp(V(p.x+.55,1.75,p.z+1.75),k);l=V(p.x*.5,1.9,-1.6).lerp(V(p.x-.02,.22,p.z-.12),k);f=mix(56,46,k)}
 if(m==='play'&&rd().mode!=='tap'){const q=rd().mode;if(q==='dodge'){c=V(.12,2.7,1.5);l=V(.14,.55,-1.3);f=62}else if(q==='memory'){c=V(.05,3.0,2.0);l=V(.08,.95,-1.4);f=64}}
 if(!c){c=V(.9,3.4,2.9);l=V(portrait?0:-1,.8,-1.6);f=54}
 f+=portrait*(m==='lose'?9:19);if(portrait&&m!=='lose'){c.z+=portrait*.9;c.y+=portrait*.35}
 const k=1-Math.pow(m==='lose'?.03:.09,dt);P.cam.lerp(c,k);P.look.lerp(l,k);P.fov+=(f-P.fov)*k;const s=calm?0:S.shake*.085,b=calm?0:1;
 cam.position.copy(P.cam).add(V(Math.sin(t*.9)*.018*b+R(-s,s),Math.sin(t*1.8)*.016*b+R(-s,s),R(-s,s)));cam.lookAt(P.look.x+R(-s,s),P.look.y+R(-s,s),P.look.z);cam.rotation.z+=Math.sin(t*.53)*.008*b;if(Math.abs(cam.fov-P.fov)>.001){cam.fov=P.fov;cam.updateProjectionMatrix()}
}
function step(dt){S.t+=dt;S.mt+=dt;if(S.mode==='talk'&&S.mt>S.lineT)nextLine();if(S.mode==='play')play(dt);dots();
 const fear=S.mode==='title'?.2:S.mode==='lose'?3:.6+S.pain*2;{const dg=S.r===1&&S.mode!=='title'&&(S.mode==='play'||S.mode==='lose'||S.mode==='talk'),F=dg?WIDE:FAN;for(let q=1;q<5;q++){const v=q===3&&dg?lane(S.fx??1):F[q]+(q===2&&S.r===2&&S.mode==='play'?(hand.wig||0)*.05:0);hand.fan[q]+=(v-hand.fan[q])*Math.min(1,dt*(dg&&q===3?40:7))}}hand.pose(S.t,calm?0:fear);hand.g.updateMatrixWorld(true);for(const s of hand.stumps){s.s.position.copy(hand.point(s.i).p).addScaledVector(s.d,-.03)}
 animate(dt);if(S.mode==='fin')ends.step(dt);if(S.mode==='reveal')reveal(dt);stepPieces(dt);bleeding(dt);spray.step(dt);
 if(S.mode!=='fin'&&S.mode!=='reveal'&&!ends.on)man.lean+=((S.mode==='lose'?1:S.mode==='play'?.55:S.mode==='talk'?.15:0)-man.lean)*Math.min(1,dt*2);if(S.mode!=='fin'&&!ends.on)man.look.lerp(S.mode==='play'&&rd().mode==='sneak'?(S.watch?cam.position:V(-7,5.4,-4.2)):S.mode==='talk'||S.mode==='title'||S.mode==='end'||S.mode==='reveal'?cam.position:hand.point(rd().f).p.lerp(cam.position,S.mode==='play'?.55:.1),1-Math.pow(S.mode==='play'&&rd().mode==='sneak'?.0004:.1,dt));man.step(S.t,dt);
 S.shake*=Math.pow(.01,dt);S.pain=Math.max(0,S.pain-dt*(S.mode==='lose'?.55:.8));S.dark+=(S.darkTo-S.dark)*Math.min(1,dt*1.4);
 const sw=Math.sin(S.t*.7)*.18+(S.shake>.3?Math.sin(S.t*19)*.05:0);world.bulb.rotation.z=sw*.10;world.bulb.position.x=sw;world.cone.position.x=sw;key.position.set(sw,8.5,-1.3);key.target.position.set(sw*.4,0,-1.6);const fl=(Math.sin(S.t*37)*Math.sin(S.t*2.1)*Math.sin(S.t*.77)>.72?.55:1)*(1-.04*Math.sin(S.t*50));key.intensity=430*fl;
 world.dust.rotation.y=S.t*.012;world.dust.position.y=Math.sin(S.t*.2)*.2;
 if(au){au.tick(document.hidden?2:.5);S.beat-=dt;if((S.mode==='play'||S.mode==='lose')&&S.beat<0){S.beat=mix(1,.42,cl(S.dmg*.7+S.pain*.4));au.heart(.35+.35*cl(S.dmg))}if(S.mode!=='play'&&S.mode!=='lose')au.motor(0,false);if(S.bleeds.length&&Math.random()<dt*.9)au.drip()}
 film.uniforms.t.value=S.t;film.uniforms.pain.value=calm?S.pain*.3:S.pain;film.uniforms.dark.value=cl(S.dark);camera(dt);hud()}
function loop(now){const raw=(now-last)/1000;last=now;if(window.theClaim?.hold){requestAnimationFrame(loop);return}const dt=Math.min(.05,raw||0);step(dt);comp.render();
 if(raw>0&&raw<.2&&++frames>30){slow=slow*.95+raw*.05;if(slow>.030&&PR>.75&&frames>90){PR=Math.max(.75,PR*.8);frames=0;size()}}requestAnimationFrame(loop)}

/* ---------- input ---------- */
const down=e=>{if(S.mode==='talk'){if(S.mt>.25)nextLine()}else if(S.mode==='fin')ends.down(e);else if(S.mode==='play')MG[rd().mode].down?.(e)},up=()=>{S.drag=false;S.held=false;ends.up()};
for(const el of[cv,$('wire')]){el.addEventListener('pointerdown',e=>{e.preventDefault();down(e)});el.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(S.mode==='play')MG[rd().mode].drag?.(e);else if(S.mode==='fin')ends.move(e)});addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',()=>{up();for(const k in keys)keys[k]=false});
for(const f of[0,2,3,4])$('d'+f).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();MG.memory.pick(f)});
addEventListener('keydown',e=>{const game=S.mode==='play'||S.mode==='talk'||S.mode==='fin';if(game&&/^(Space|Arrow)/.test(e.code)&&e.target.tagName!=='BUTTON')e.preventDefault();keys[e.code]=true;if(e.repeat||!game)return;if(S.mode==='play'&&MG[rd().mode].key)MG[rd().mode].key(e.code);if(e.code==='Space'&&e.target.tagName!=='BUTTON')down();else if(S.mode==='fin')ends.key(e.code)});addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'||S.mode==='fin')up()});
$('start').onclick=$('again').onclick=e=>{e.target.blur();start()};for(const e of document.querySelectorAll('#title input')){e.onchange=()=>{if(e.name==='who')seat(e.value);else level=e.value};if(e.checked)e.onchange()}$('menu').onclick=menu;$('other').onclick=()=>{$('end').hidden=true;ends.turn(true)};$('mute').onclick=e=>{muted=!muted;e.target.textContent=muted?'Sound off':'Sound on';e.target.setAttribute('aria-pressed',muted);if(au)au.out.gain.value=muted?0:.8;e.target.blur()};
const ends=new Endings({scene,cam,get man(){return man},hand,blood,spray,T,uni,world,P,calm,key,front,get S(){return S},get au(){return au},get portrait(){return portrait},sub,card,pro,kept,release,pieces:()=>pieces});
addEventListener('resize',size);size();S.darkTo=0;tally();
await ren.compileAsync?.(scene,cam).catch(()=>{});$('load').hidden=true;$('start').hidden=false;if(!location.search.includes('test'))requestAnimationFrame(loop);
window.theClaim={MG,ends,card,finish,after,menu,set level(v){level=v},get level(){return level},get S(){return S},step,render:()=>comp.render(),down,up,round,lose,hand,get man(){return man},seat,T,cam,P,ROUNDS,get au(){return au},get PR(){return PR},scene,key};
