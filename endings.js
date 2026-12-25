// What happens after the fifth finger. Keep three or more and you choose how he dies. Keep fewer and he takes your head.
import * as THREE from 'three';
import {V,M,G,cyl,ext,lathe,warp,cloth,steel,leather,wood,proc,meat,bone,skin,uni,CUT,FING,makeHand,cl,mix,ss} from './world.js';
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),$=i=>document.getElementById(i),gs=(x,a,s)=>Math.exp(-(((x-a)/s)**2));
const UP=V(0,1,0),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),m4=new THREE.Matrix4();

/* ---------- your own hands, once they are free ---------- */
class Mine{
 constructor(scene,s){this.s=s;const U=s>0?uni:{uW:{value:[0,0,0,0,0]},uGone:{value:[0,0,0,0,0]},uSq:{value:[0,0,0,0,0]},uCut:{value:CUT},uB:uni.uB,uPale:uni.uPale};
  const h=makeHand(skin(false,U));this.b=h.bones;h.mesh.position.set(-.16,.14,.30);const g=this.g=G(h.mesh);if(s<0)g.scale.x=-1;
  const sh=cloth(0xb9b3a4),ja=cloth(0x23262d);sh.side=ja.side=THREE.DoubleSide;const t=(r,m,z,y)=>{const o=M(lathe(r),m,[-.16,y,z],[Math.PI/2,0,0],[1.1,1,.86]);g.add(o)};
  t([[.36,0],[.40,.06],[.42,.5],[.45,1]],sh,1.02,.26);t([[.45,0],[.50,.05],[.54,.8],[.64,2.2],[.8,4.4]],ja,1.42,.26);this.caps=[];g.visible=false;scene.add(g);this.curl(1)}
 curl(c,th=c){const b=this.b;for(let i=1;i<5;i++){const f=FING[i];b[f[0]].rotation.x=-1.25*c;b[f[1]].rotation.x=-1.45*c;b[f[2]].rotation.x=-.85*c}b[1].rotation.set(-.35*th,-.5*th,-.1);b[2].rotation.set(-.3*th,-.6*th,0);b[3].rotation.set(-.2*th,-.7*th,0)}
 // p: middle of the fist. X: along the handle, thumb end at -X (right hand). Z: towards the forearm.
 set(p,X,Z){const z=Z.clone().normalize(),x=X.clone();x.addScaledVector(z,-x.dot(z)).normalize();this.g.quaternion.setFromRotationMatrix(m4.makeBasis(x,V().crossVectors(z,x),z));this.g.position.copy(p);this.g.visible=true}
 wounds(hand,lost){this.clear();if(this.s<0)return;lost.forEach((l,i)=>{if(!l)return;const f=FING[i],P=f.map(k=>this.b[k].getWorldPosition(V())),l1=P.slice(1).map((p,k)=>p.distanceTo(P[k]));let s=CUT[i]*l1.reduce((a,b)=>a+b),k=0;while(k<l1.length-1&&s>l1[k])s-=l1[k++];
   const bn=this.b[f[k]],d=this.b[f[k+1]].position.clone().normalize(),c=hand.cap(d);c.position.copy(d).multiplyScalar(s-.025);bn.add(c);this.caps.push(c)})}
 clear(){for(const c of this.caps)c.parent?.remove(c);this.caps=[]}
}

/* ---------- props ---------- */
function chainsaw(){                                            // bar runs along -z from the origin, flat side up, so it cuts sideways
 const pl=proc({color:0x7a1f0c,roughness:.42,clearcoat:.5},{height:'return .004*fbm(p*18.);',surf:'float n=fbm(vP*4.);C*=.5+1.*n;C=mix(C,vec3(.03,.026,.022),smoothstep(.52,.62,fbm(vP*6.+3.)));'}),dk=steel(0x26282a,.5),rb=leather(0x101010),st=steel(0x8d9092,.3);
 const pts=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI;pts.push([Math.cos(a)*.27,2.75+Math.sin(a)*.27])}const bar=M(ext([[.27,0],...pts,[-.27,0]],.05,.008),st,[0,0,0],[-Math.PI/2,0,0]);
 const body=M(ext([[-.5,-.1],[-.55,-1.5,-.62,-.9],[.35,-1.6,-.1,-1.8],[.55,-.5,.62,-1.1],[.45,.0]],.78,.07),pl,[0,0,0],[-Math.PI/2,0,0]);
 const tb=(p,r)=>M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q))),40,r,12),rb);
 const g=G(bar,body,M(cyl(.3,.3,.12,24),dk,[.05,.48,.7]),M(new THREE.BoxGeometry(.5,.5,.34),dk,[.3,-.05,.1]),M(cyl(.07,.07,.3,12),st,[-.62,0,.9],[0,0,Math.PI/2]),tb([[-.75,.1,.35],[-.7,.8,.35],[-.1,.98,.35],[.55,.85,.35],[.66,.1,.35]],.075),tb([[.1,.05,1.5],[.12,.42,1.9],[.12,.40,2.5],[.1,0,2.7],[.1,-.2,2.2],[.1,-.1,1.5]],.10),M(new THREE.BoxGeometry(.7,.42,.06),dk,[0,.62,.02],[-.2,0,0]));
 const n=46,ch=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.085,.09),dk,n);ch.castShadow=true;ch.frustumCulled=false;g.add(ch);let off=0;const o=new THREE.Object3D(),L=2.75,A=Math.PI*.29,T=2*L+A;
 g.userData.run=v=>{off=(off+v)%(T/n);for(let i=0;i<n;i++){let d=i/n*T+off,x,z,r;if(d<L){x=.29;z=-d;r=0}else if(d<L+A){const a=(d-L)/.29;x=Math.cos(a)*.29;z=-L-Math.sin(a)*.29;r=a}else{x=-.29;z=-L+(d-L-A);r=Math.PI}o.position.set(x,i%2*.02-.01,z);o.rotation.set(0,r,0);o.scale.set(1,1,i%3?1:1.3);o.updateMatrix();ch.setMatrixAt(i,o.matrix)}ch.instanceMatrix.needsUpdate=true};g.userData.run(0);return g}
function pocketknife(){                                         // handle along x round the origin, blade folds out towards -x
 const st=steel(0xb4b8ba,.18),bl=G(M(ext([[0,-.10],[-.85,-.10],[-1.12,.02,-1.05,-.06],[-.75,.11],[0,.10]],.012,.014),st));bl.position.set(-.52,0,0);
 const g=G(bl,M(ext([[-.58,-.13],[.5,-.15],[.66,0,.66,-.14],[.5,.12,.64,.13],[-.58,.13]],.17,.025),proc({color:0x1d1109,roughness:.35,clearcoat:.7},{surf:'C*=.4+1.3*fbm(vP*vec3(2.,12.,12.));'})),M(cyl(.05,.05,.25,14),st,[-.5,0,0],[Math.PI/2,0,0]),M(cyl(.03,.03,.24,12),st,[.35,0,0],[Math.PI/2,0,0]));g.userData.blade=bl;return g}
function yourHead(){                                            // the player's own head: a sculpted sphere, wet hair, ragged neck
 const geo=warp(new THREE.SphereGeometry(1,200,160),v=>{const u=v.clone(),y=u.y,f=ss(-.05,.55,u.z),lo=ss(-.1,-1,y);
  v.set(u.x*(.80-.27*lo+.03*gs(y,.45,.3)),y*1.17,u.z*(u.z>0?.90-.06*lo:1.02-.42*ss(-.1,-.9,y)));const x=v.x,ax=Math.abs(x),Y=v.y;if(f<=0)return;
  let d=0;d-=.05*gs(Y,.10,.9)*f;d+=.085*gs(Y,.40,.10)*gs(ax,.24,.24);d-=.20*gs(ax,.29,.155)*gs(Y,.19,.115);d+=.075*gs(ax,.43,.15)*gs(Y,-.12,.17);d-=.07*gs(ax,.42,.14)*gs(Y,-.46,.2);
  const nr=ss(.36,-.12,Y)*ss(-.24,-.13,Y);d+=(.07+.15*nr)*gs(x,0,.085+.045*nr)*ss(-.26,-.15,Y)*ss(.46,.25,Y);d+=.07*gs(ax,.10,.05)*gs(Y,-.13,.06);d-=.09*gs(ax,.065,.032)*gs(Y,-.215,.028);
  d+=.075*gs(x,0,.23)*gs(Y,-.355,.05);d+=.085*gs(x,0,.20)*gs(Y,-.66,.055);d-=.30*Math.exp(-((x/.19)**4+((Y+.505)/.095)**4));d+=.10*gs(x,0,.20)*gs(Y,-.93,.13);d-=.02*gs(x,0,.03)*gs(Y,-.29,.05);
  v.z+=d*f});
 const sk=proc({color:0xffffff,roughness:.5,clearcoat:.3,clearcoatRoughness:.4,sheen:.3,sheenColor:new THREE.Color(.4,.14,.09)},{height:'return -.0016*exp(-cell(p*46.)*6.)+.006*fbm(p*12.)+.004*vn(p*vec3(8.,60.,8.))*smoothstep(.45,.7,p.y);',
  surf:`vec3 p=vP;float ax=abs(p.x),a=fbm(p*3.),n=fbm(p*11.);C=mix(vec3(.30,.19,.145),vec3(.40,.285,.225),a);C=mix(C,vec3(.36,.15,.12),.35*exp(-pow((p.y+.1)/.25,2.))*smoothstep(.2,.8,p.z)*n*1.6);
  float so=exp(-pow((ax-.29)/.17,2.)-pow((p.y-.15)/.15,2.))*step(.3,p.z);C=mix(C,vec3(.12,.045,.055),so*.65);
  float lp=exp(-pow(p.x/.22,4.)-pow((p.y+.505)/.185,4.))*step(.4,p.z);C=mix(C,vec3(.17,.06,.065),lp*.85);float mo=exp(-pow(p.x/.17,4.)-pow((p.y+.505)/.085,4.))*step(.4,p.z);C=mix(C,vec3(.02,.002,.002),mo);
  float st=smoothstep(-.04,.10,p.y-mix(-.25,.52+.42*p.z,smoothstep(-.15,.15,p.z))+.12*(n-.5));C=mix(C,vec3(.022,.013,.009),st*.94);
  float dr=smoothstep(.52,.60,vn(vec3(p.x*9.,p.y*.9,3.))+.30*n)*smoothstep(-.35,-.55,p.y)+exp(-pow((ax-.07)/.035,2.))*step(p.y,-.2)*step(-.42,p.y)*step(.6,p.z)+exp(-pow((p.x-.12-.05*sin(p.y*9.))/.045,2.))*step(p.y,-.5)*step(.3,p.z);
  dr+=smoothstep(.62,.68,fbm(p*4.+6.));dr+=smoothstep(-.72,-1.0,p.y+.3*(n-.5));dr=clamp(dr,0.,1.);C=mix(C,mix(vec3(.17,.006,.005),vec3(.06,.002,.002),n),dr*.93);G=mix(.5,.12,dr);`});
 const g=G(M(geo,sk));
 const ey=proc({color:0xb9ada0,roughness:.12,clearcoat:1},{surf:'float r=length(vP.xy);float v=1.-abs(2.*vn(vP*vec3(50.,50.,9.))-1.);C=mix(C,vec3(.35,.03,.02),smoothstep(.72,1.,v)*.8);C=mix(C,vec3(.10,.13,.13)*(.6+.8*vn(vP*90.)),smoothstep(.074,.066,r)*step(0.,vP.z));C=mix(C,vec3(0.),smoothstep(.036,.030,r)*step(0.,vP.z));'});
 for(const s of[-1,1]){const e=G(M(new THREE.SphereGeometry(.145,28,20),ey));e.position.set(s*.285,.185,.575);e.rotation.set(-.30,s*-.05,0);g.add(e);
  const lid=M(new THREE.SphereGeometry(.163,28,16,0,TAU,0,Math.PI*.5),sk);lid.position.copy(e.position);lid.rotation.set(s>0?-.10:-.20,0,s*-.06);g.add(lid);const low=M(new THREE.SphereGeometry(.160,28,16,0,TAU,0,Math.PI*.5),sk);low.position.copy(e.position);low.rotation.set(Math.PI+.34,0,0);g.add(low);
  const ear=G(M(new THREE.TorusGeometry(.15,.045,12,28,5),sk,[0,0,0],[0,0,-.9],[.75,1.15,1]),M(new THREE.SphereGeometry(.13,18,14),sk,[0,0,-.02],[0,0,0],[.75,1.2,.25]));ear.position.set(s*.80,.04,-.04);ear.rotation.y=s*1.15;g.add(ear)}
 const te=proc({color:0x9a8a68,roughness:.25,clearcoat:.8},{surf:'C=mix(C,vec3(.2,.01,.01),smoothstep(.45,.6,fbm(vP*14.)));'});for(let i=0;i<8;i++){const x=(i-3.5)*.047;g.add(M(new THREE.SphereGeometry(.03,10,8),te,[x,-.425,.70-x*x*2.2],[0,0,0],[.75,1.25,.6]))}
 // hair: tapered strands lying back along the scalp
 const sg=new THREE.CylinderGeometry(.003,.019,1,4,5);sg.translate(0,.5,0);warp(sg,v=>{v.z-=v.y*v.y*.38;v.x+=Math.sin(v.y*4)*.03});const N=6500,hr=new THREE.InstancedMesh(sg,new THREE.MeshPhysicalMaterial({color:0x1a0f09,roughness:.36,clearcoat:.4}),N),o=new THREE.Object3D(),c=new THREE.Color();hr.castShadow=true;hr.frustumCulled=false;let k=0;
 while(k<N){const u=V(R(-1,1),R(-.35,1),R(-1,1));if(u.lengthSq()>1)continue;u.normalize();if(u.z>.10&&u.y<.42+.38*u.z+.06*Math.sin(u.x*9))continue;if(u.y<.12&&Math.abs(u.x)>.5&&u.z>-.25)continue;
  const p=V(u.x*.80,u.y*1.16,u.z*(u.z>0?.88:1.0)),nrm=V(u.x/.8,u.y/1.17,u.z).normalize(),dir=V(u.x*.35+(u.x>.15?.55:-.45),-.55-.5*Math.max(0,-u.z),u.z>.3?.30:-.55).addScaledVector(nrm,.15);dir.addScaledVector(nrm,-dir.dot(nrm)*.86).add(V(R(-.3,.3),R(-.3,.2),R(-.3,.3))).normalize();
  o.position.copy(p).addScaledVector(nrm,-.01);const z=nrm.clone().addScaledVector(dir,-nrm.dot(dir)).normalize();o.quaternion.setFromRotationMatrix(m4.makeBasis(V().crossVectors(dir,z),dir,z));const l=R(.32,.66);o.scale.set(R(.8,1.5),l,l);o.updateMatrix();hr.setMatrixAt(k,o.matrix);hr.setColorAt(k,c.setRGB(R(.6,1.5),R(.6,1.4),R(.6,1.3)));k++}g.add(hr);
 const eb=new THREE.InstancedMesh(sg,hr.material,120);for(let i=0;i<120;i++){const s=i%2?1:-1,t=Math.random();o.position.set(s*mix(.14,.46,t),.385+.05*Math.sin(t*2.6)+R(-.022,.022),.80-.20*t*t);o.rotation.set(-.2,0,-s*(1.15+.35*t));o.scale.set(.8,.10,.05);o.updateMatrix();eb.setMatrixAt(i,o.matrix)}g.add(eb);
 const mt=meat(),nk=M(warp(cyl(.47,.52,.62,48,10,true),v=>{if(v.y<-.2)v.y+=.10*Math.sin(Math.atan2(v.x,v.z)*7)+.05*Math.sin(Math.atan2(v.x,v.z)*17)}),sk,[0,-1.10,-.16]);nk.material=sk.clone();nk.material.side=THREE.DoubleSide;nk.material.onBeforeCompile=sk.onBeforeCompile;nk.material.customProgramCacheKey=sk.customProgramCacheKey;g.add(nk,M(new THREE.SphereGeometry(.47,32,18),mt,[0,-1.36,-.16],[0,0,0],[1,.25,1]),M(cyl(.11,.12,.3,12),bone(),[0,-1.42,-.3]));
 for(let i=0;i<18;i++){const a=R(0,TAU),q=R(.3,.5);g.add(M(new THREE.SphereGeometry(R(.04,.09),10,8),mt,[Math.cos(a)*q,-1.40+R(-.06,.05),-.16+Math.sin(a)*q],[0,0,a],[.7,1.7,.7]))}
 g.visible=false;return g}

/* ---------- the scenes ---------- */
export class Endings{
 constructor(x){this.x=x;const{scene}=x;this.on=false;this.R=new Mine(scene,1);this.L=new Mine(scene,-1);this.saw=chainsaw();this.kn=pocketknife();this.you=yourHead();
  const wd=wood(0x4a3322);this.crate=G(M(new THREE.BoxGeometry(3.4,8.6,3),wd,[0,-4.3,0]),M(new THREE.BoxGeometry(3.6,.12,3.2),wd,[0,.02,0]),...[-1.2,0,1.2].map(q=>M(new THREE.BoxGeometry(.9,8.6,.1),wd,[q,-4.3,1.54])));this.crate.position.set(-5.9,1.0,-2.6);
  for(const o of[this.saw,this.kn,this.crate]){o.visible=false;scene.add(o)}scene.add(this.you);this.lamp=new THREE.PointLight(0xffbe86,0,9,2);scene.add(this.lamp);this.c=V();this.l=V();this.f=56;this.roll=0;this.rate=.05;
  ['sawScene','neck','knife'].forEach((k,i)=>$('k'+i).onclick=e=>{e.currentTarget.blur();this.pick(k)})}
 hideMine(){this.R.g.visible=this.L.g.visible=false}
 lid(o){const S=this.x.S;S.darkTo=o;if(o)S.dark=1}
 label(t,p=0,z=null){$('act').hidden=!t;if(!t)return;$('actl').textContent=t;$('actp').style.width=cl(p)*100+'%';$('actz').hidden=!z;if(z){$('actz').style.left=z[0]*100+'%';$('actz').style.width=(z[1]-z[0])*100+'%'}}
 reset(){const x=this.x;this.on=false;this.scene='';this.R.clear();this.hideMine();this.saw.visible=this.kn.visible=this.crate.visible=this.you.visible=false;this.lamp.intensity=0;this.head=null;this.label('');$('choice').hidden=true;x.hand.g.visible=true;x.world.sleeve.visible=true;this.roll=0;this.held=false}
 begin(name){const x=this.x;this.on=true;this.scene=name;this.t=0;this.ph=0;this.p=0;this.pt=0;this.held=false;this.b=0;this.roll=0;this.rate=.05;x.S.mode='fin';x.S.anim=null;x.S.darkTo=0;$('hud').hidden=true}
 next(){this.ph++;this.pt=0;this.p=0}
 // ----- your turn
 turn(again){const x=this.x;if(again){x.man.reset();this.reset()}this.begin('choice');x.hand.g.visible=x.world.sleeve.visible=false;for(const s of x.hand.stumps)s.s.visible=false;x.S.bleeds=[];this.R.wounds(x.hand,x.S.lost);
  x.au.level=.2;x.S.shake=.8;this.lid(1);x.au.crack(4);x.au.slam();x.sub('The strap tears. You hit him first.',2);x.man.look.set(.6,2.4,-1)}
 pick(k){const x=this.x;if(this.scene!=='choice'||this.ph<1)return;$('choice').hidden=true;x.sub('');this.begin(k);x.au.level=.7;x.au.braam(undefined,.45)}
 finish(title,text){this.label('');this.x.sub('');this.x.au.saw(0,false);this.x.card(title,text,true);this.scene+=' done'}
 down(e){this.held=true;this.ptr=!!e;this.lx=e?.clientX??0;this.tapped=true}
 up(){if(this.held)this.let=true;this.held=false}
 move(e){if(this.held&&this.ptr&&this.scene==='knife'&&this.ph===2){const d=e.clientX-this.lx;this.lx=e.clientX;if(d>0)this.p+=Math.min(d/(innerWidth*.45),.09)}}
 key(c){if(this.scene==='choice'){const i=['Digit1','Digit2','Digit3'].indexOf(c);if(i>=0)this.pick(['sawScene','neck','knife'][i])}else if(c==='ArrowRight'||c==='Enter')this.down()}
 dazed(k=1){const m=this.x.man,t=this.x.S.t,y=.36;m.lean+=(.1-m.lean)*.05;m.swing=0;m.headTurn.set(.10*k,.10*k*Math.sin(t*.7),.10*k*Math.sin(t*.5));for(const i of[0,1]){const s=i?1:-1;m.curl(i,[.4,.5,.55,.55,.6]);m.place(i,V(s*2.15,y,-3.0),V(-1,0,-.25*s),V(.25*s,.42,-1),7)}}
 limp(){const m=this.x.man;for(const i of[0,1]){const s=i?1:-1;m.curl(i,[.3,.35,.4,.45,.5]);m.place(i,V(s*2.35,.34,-3.1),V(-1,0,-.3*s),V(.2*s,.3,-1),4)}}
 gore(p,n,pow,d,sp=1){this.x.spray.burst(p,n,pow,d,sp);uni.uB.value=Math.min(1,uni.uB.value+n*.0008)}
 view(c,l,f=56){this.c.copy(c);this.l.copy(l);this.f=f}
 light(p,i){this.lamp.position.copy(p);this.lamp.intensity+=(i-this.lamp.intensity)*.08}
 step(dt){this.t+=dt;this.pt+=dt;this[this.scene.split(' ')[0]]?.(dt);if(this.head)this.roll3d(dt);this.tapped=this.let=false}
 choice(){this.dazed();this.view(V(.1,4.5,.6),V(0,4.35,-5.3),54);this.light(V(1.6,5.6,-2.4),16);if(this.t>.3)this.x.S.darkTo=0;if(!this.ph&&this.t>2){this.ph=1;this.x.sub('');$('choice').hidden=false}}
 // ----- a loose head: his
 loose(v,w){const h=this.x.man.head;this.head={o:h,v,w,q:null,hit:0}}
 roll3d(dt){const h=this.head,o=h.o,x=this.x;if(h.done)return;h.v.y-=26*dt;o.position.addScaledVector(h.v,dt);const l=h.w.length();if(l>.01)o.quaternion.premultiply(qa.setFromAxisAngle(h.w.clone().divideScalar(l),l*dt));
  if(o.position.y<.93){o.position.y=.93;if(h.v.y<-2.2){x.au.slam();x.au.squish(1);x.S.shake=.6;this.gore(o.position.clone().setY(.3),26,4,V(0,.6,0),1.6);h.v.y*=-.22}else h.v.y=0;h.v.x*=.90;h.v.z*=.90;h.w.multiplyScalar(.88);h.hit+=dt}
  if(h.hit){h.hit+=dt;qb.setFromEuler(new THREE.Euler(.05,-.12,1.28,'YXZ'));o.quaternion.slerp(qb,1-Math.exp(-dt*3.4));o.position.x+=(h.x-o.position.x)*dt*3;o.position.z+=(h.z-o.position.z)*dt*3;if(Math.random()<dt*22){const a=V(0,-1.05,0).applyQuaternion(o.quaternion).add(o.position);x.blood.dot(a.x+R(-.5,.5),a.z+R(-.4,.4),R(.06,.2),.5)}if(h.hit>5)h.done=true}}
 fountain(dt,k){const m=this.x.man;if(Math.sin(this.t*7)>-.1&&Math.random()<dt*50*k){const p=m.stump.position.clone();p.y+=.25;this.gore(p,6,5.5*k+1,V(R(-.2,.2),1,.25),.5)}m.drench.value=Math.min(1,m.drench.value+dt*.5*k)}
 // ----- 1. chainsaw: fetch it, pull the cord, then keep the engine under the red
 saw_(p,yaw,pitch,rl,hands=true){const s=this.saw;s.visible=true;s.position.copy(p);s.rotation.set(pitch,yaw,rl,'YXZ');s.updateMatrixWorld();if(!hands)return;const w=(a,b,c)=>V(a,b,c).applyMatrix4(s.matrixWorld),d=(a,b,c)=>V(a,b,c).applyQuaternion(s.quaternion);this.R.curl(.86);this.R.set(w(.12,.42,2.2),d(0,.05,1),V(.55,-.75,.5));this.L.curl(.9);this.L.set(w(.30,.93,.35),d(1,-.25,0),V(.30,-.72,.62))}
}
Object.assign(Endings.prototype,{
 sawScene(dt){const x=this.x,m=x.man,au=x.au,S=x.S,t=this.pt,th=m.throat||V(0,4,-5.5);
  const hold=V(2.1,3.1,-3.0),shake=(this.run||0)*.022;
  if(this.ph===0){this.dazed();this.crate.visible=true;this.run=0;this.heat=0;this.stall=0;this.cut=0;const on=V(-5.6,1.55,-3.0);this.view(t<1.9?V(-2.6,4.1,.6):V(-3.6,3.4,-.4),V(-5.7,1.4,-2.9),50);this.light(V(-4.2,4.6,-.6),26);this.rate=.03;
   const g=ss(1.5,2.4,t),lift=ss(2.6,3.4,t);if(t<.1)x.sub('There. Behind him, in the corner.',2.6);this.saw_(on.clone().lerp(V(-4.4,2.4,-1.9),lift),-.5+.3*lift,.1*lift,0,false);if(t>1.4){const s=this.saw,w=(a,b,c)=>V(a,b,c).applyMatrix4(s.matrixWorld);this.R.curl(mix(.15,.86,g));this.R.set(w(.12,.42,2.2).lerp(V(-2.6,1.6,.9),1-g),V(0,.05,1).applyQuaternion(s.quaternion),V(.45,-.5,.75));if(g>=1&&!this.b){this.b=1;au.steel(au.t,.4,.6);au.creak()}}
   if(t>3.5){this.next();this.n=0;this.run=0;this.rate=.02}return}
  this.crate.visible=true;this.view(V(-1.0,5.0,.35),V(.28,4.0,-5.0),54);this.light(V(-1.9,6.0,-2.6),15);
  if(this.ph===1){this.dazed(1.2);this.pull=Math.max(0,(this.pull||0)-dt*3.5);this.saw_(hold.clone().add(V(0,this.pull*.18,this.pull*.3)),.35,.12+this.pull*.12,0);this.label('Tap to pull the cord',this.n/3);if(this.tapped&&this.pull<=.2&&t>.3){this.n++;this.pull=1;au.saw(.3,true);S.shake=Math.max(S.shake,.25);if(this.n<3)this.off=.32;else{this.next();this.run=1;au.saw(.2,true);x.sub('Wake up.',2)}}if(this.off>0&&(this.off-=dt)<=0)au.saw(0,false);return}
  if(this.ph===2){this.stall-=dt;const on=this.held&&this.stall<=0&&t>.4,bite=this.cut>.02&&on;this.heat=cl(this.heat+dt*(on?.52:-.95),0,1.01);if(this.heat>=1){this.stall=1.1;this.heat=.8;au.bad();au.saw(0,false);x.sub('It’s jamming. Let go before it bogs down',2)}
   this.run+=((this.stall>0?0:on?1.5:.8)-this.run)*Math.min(1,dt*8);if(this.stall<=0)au.saw(on?cl(1.05-this.heat*.7):.15,true);this.saw.userData.run(this.run*dt*7);
   this.adv=mix(this.adv||0,on||this.cut>.02?1:0,1-Math.exp(-dt*5));if(on&&this.adv>.8)this.cut+=dt*.19*(1.15-this.heat*.5);
   const xx=mix(.86,-.92,cl(this.cut)),yw=mix(.35,.62,this.adv),q=hold.clone().lerp(V(xx+1.55*Math.sin(yw),th.y,th.z+1.55*Math.cos(yw)),this.adv).add(V(R(-1,1)*shake,R(-1,1)*shake,0));this.saw_(q,yw,mix(.12,0,this.adv),R(-1,1)*shake*.6);
   m.shake=bite?.9:0;m.look.lerp(V(0,5.4,0),.06);m.headTurn.set(bite?-.18+R(-.05,.05):.05,0,(bite?.14:.05)+.42*this.cut);m.lean+=(-.1-m.lean)*.05;for(const i of[0,1]){const s=i?1:-1;m.curl(i,bite?[.8,.9,1,1,1]:[.4,.5,.55,.55,.6]);m.place(i,V(s*(bite?2.4:2.15),bite?1.7+R(-.1,.1):.36,-3.0),V(-1,0,-.25*s),V(.25*s,.42,-1),bite?14:7)}
   if(bite){S.shake=Math.max(S.shake,.30);const p=V(cl(xx-.25,-.6,.6),th.y,th.z+.55);if(Math.random()<dt*46)this.gore(p,8,6.5,V(R(.1,.9),R(.0,.7),R(.5,1.1)),.8);m.drench.value=Math.min(1,m.drench.value+dt*.22);m.slit.value=Math.min(1,this.cut*1.6);if((this.gr=(this.gr||0)-dt)<0){this.gr=R(.5,.9);au.squish(.8);if(this.cut<.55)au.grunt(R(.5,.9),.4);else au.gurgle()}}
   this.label(this.stall>0?'Jammed':'Hold to cut. Let go before the red',this.heat,[.82,1]);if(this.cut>=1){this.next();m.shake=0;m.behead();this.label('');au.saw(.9,true);au.rip();au.crack(7);S.shake=1;this.gore(th,60,9,V(0,1,.4),1.4);this.loose(V(-.7,3.0,3.9),V(5.5,1.2,1.4));this.head.x=.15;this.head.z=-1.9;au.level=.35}return}
  // it comes off
  m.shake=0;this.limp();m.fall=Math.min(.16,m.fall+dt*.05);m.lean*=.97;this.run=Math.max(0,this.run-dt*.9);if(t<1.3)au.saw(this.run*.4,true);else au.saw(0,false);this.saw.userData.run(this.run*dt*7);const k=ss(.2,1.6,t);this.saw_(V(mix(0,3.0,k),mix(th.y,1.4,k),mix(-4.2,-1.9,k)),mix(.62,-.2,k),mix(0,-.3,k),0);this.fountain(dt,Math.exp(-t*.32));
  this.view(V(-.3,4.4,2.3),V(.1,mix(3.6,1.95,ss(.6,2,t)),-3.4),56);this.rate=.12;if(t>1&&this.b<2){this.b=2;au.boom()}if(t>5.6)this.finish('Claim settled','You took his head with his own chainsaw. The strap marks stay with you.')},
 // ----- 2. bare hands: wind up, let go on the mark, three times
 neck(dt){const x=this.x,m=x.man,au=x.au,S=x.S,t=this.pt;
  const grab=(k,ang)=>{const c=m.head.position;for(const h of[this.R,this.L]){const s=h.s,Y=V(s*Math.cos(ang),0,-s*Math.sin(ang)),Z=V(s*.12,-.42,1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();const X=V().crossVectors(Y,Z);const p=c.clone().add(V(0,-.18,.10)).addScaledVector(Y,mix(1.9,.93,k)).addScaledVector(Z,mix(.9,.25,k));h.curl(mix(.12,.24,k),.1);h.set(p,X,Z)}};
  if(this.ph===0){this.dazed(1-ss(.8,1.6,t));this.view(V(0,5.2,-2.0),V(0,5.0,-5.3),58);this.light(V(1.0,6.6,-3.2),10);m.look.lerp(x.cam.position,.06);this.k=0;this.ang=0;this.ch=0;this.wob=0;grab(ss(.6,1.7,t),0);if(t>1.65&&!this.b){this.b=1;au.squish(.5);au.grunt(.6);S.shake=.4;x.sub('Look at me.',2)}if(t>2.2)this.next();return}
  this.light(V(1.0,6.6,-3.2),10);
  if(this.ph===1){this.view(V(0,5.2,-2.0),V(0,4.9,-5.3),56);const base=[0,.95,2.0,3.6];this.cool=(this.cool||0)-dt;const zone=[[.62,.90],[.66,.90],[.70,.90]][this.k]||[.7,.9];
   if(this.held&&this.cool<=0){this.w=(this.w||0)+dt*(.85+.12*this.k);this.ch=this.w%2;if(this.ch>1)this.ch=2-this.ch;if(Math.random()<dt*6)au.creak();m.shake=.25*this.ch}else m.shake=.05;
   if(this.let&&this.w>0){if(this.ch>=zone[0]&&this.ch<=zone[1]){this.k++;au.crack(6+this.k*3);au.good();S.shake=1;S.pain=.25;this.cool=.75;if(this.k===2){m.slit.value=.7;for(const o of m.skirt)o.visible=false}if(this.k>1){au.rip();this.gore(m.throat,34,5,V(0,.3,1),1.4);m.drench.value=.5}else au.grunt(.5,.5);if(this.k<3)x.sub(['','Again.','Again.'][this.k],1.3)}else{au.bad();au.grunt(.6,.4);S.shake=.5;this.cool=.6;x.sub(this.ch<zone[0]?'Too soon. Wind it further':'Too late. Let go inside the mark',1.6)}this.w=0;this.ch=0}
   const tgt=base[this.k]-.42*this.ch*(this.cool<=0?1:0);this.ang+=(tgt-this.ang)*Math.min(1,dt*(this.cool>0?17:7));m.headTurn.set(-.06,this.ang,.12*Math.sin(this.ang*2));grab(1,this.ang<1.2?this.ang*.7:.35*Math.sin(this.ang*1.5));const s=this.k;for(const i of[0,1]){const d=i?1:-1;m.curl(i,s>1?[.2,.2,.3,.3,.3]:[.7,.8,.9,.9,.9]);m.place(i,V(d*2.3,s>1?.36:1.5+.3*this.ch+R(-.05,.05),-3.1),V(-1,0,-.25*d),V(.25*d,.42,-1),8)}
   if(this.k>1&&Math.random()<dt*18)this.gore(m.throat,3,2.6,V(0,.1,1),.8);
   this.label('Hold to wind up. Let go on the mark',this.ch,zone);if(this.k>=3&&this.cool<.35){this.next();m.shake=0;m.behead();m.dead=true;this.label('');au.rip();au.crack(9);au.gurgle();S.shake=1;this.gore(m.throat,60,8,V(0,1,.3),1.5);this.from=m.head.position.clone();this.fq=m.head.quaternion.clone();au.level=.35}return}
  this.limp();m.fall=Math.min(.2,m.fall+dt*.06);this.fountain(dt,Math.exp(-t*.3));this.rate=.09;
  if(!this.head){const k=ss(0,1.1,t);m.head.position.lerpVectors(this.from,V(0,4.75+.04*Math.sin(t*3),-3.55),k);m.head.quaternion.copy(this.fq).slerp(qb.setFromEuler(new THREE.Euler(.12,.10*Math.sin(t*1.4),.06)),k);grab(1,0);if(Math.random()<dt*30)this.gore(V(R(-.25,.25),-1.1,R(-.2,.2)).applyQuaternion(m.head.quaternion).add(m.head.position),2,.5,V(0,-1,0),.3);this.view(V(.1,5.1,-.6),V(0,4.5,-4.2),56);if(t>1.2&&this.b<2){this.b=2;x.sub('Not so tall now.',2)}if(t>3.3){this.loose(V(.2,.2,3.2),V(2.2,.3,1.2));this.head.x=.1;this.head.z=-1.9}}
  else{const k=ss(3.3,4.2,t);for(const h of[this.R,this.L]){h.g.position.y-=dt*3*k;h.g.position.x+=h.s*dt*1.6*k}this.view(V(.3,4.4,2.3),V(.1,1.95,-3.4),56);if(t>7.6)this.finish('Claim settled','You twisted his head off with what was left of your hands.')}},
 // ----- 3. pocket knife: take it off him, tip his head back, draw it across
 knife(dt){const x=this.x,m=x.man,au=x.au,S=x.S,t=this.pt,th=(m.throat||V(0,4,-5.5)),kn=this.kn;
  const put=(p,X,Z)=>{this.R.curl(.88);this.R.set(p,X,Z);kn.visible=true;kn.quaternion.copy(this.R.g.quaternion);kn.position.copy(p)},brow=k=>{const q=m.head.quaternion,p=V(-.74,-.22,.60).applyQuaternion(q).add(m.head.position),n=V(-.75,-.05,.66).applyQuaternion(q).normalize(),Z=V(-.55,-.75,.45);Z.addScaledVector(n,-Z.dot(n)).normalize();p.addScaledVector(n,mix(1.4,.16,k)).addScaledVector(Z,mix(1.2,.25,k));this.L.curl(.18,.05);this.L.set(p,V().crossVectors(n,Z),Z)};
  const X0=V(.92,.05,.40),Z0=V(.42,-.62,.66);Z0.addScaledVector(X0,-Z0.dot(X0)/X0.lengthSq());this.light(this.ph?V(-1.0,3.0,-2.9):V(-1.4,5.6,-2.6),this.ph?9:11);
  if(this.ph===0){this.dazed();const a=ss(.3,1.2,t),b=ss(1.4,2.2,t);this.view(V(.1,4.5,-1.1),V(.25,mix(2.9,3.9,b),-5.0),54);const pk=V(.75,2.35,-4.55);put(pk.clone().lerp(V(1.9,1.8,-2),1-a).lerp(V(.85,3.7,-3.1),b),X0,Z0);kn.visible=t>1.2;kn.userData.blade.rotation.z=mix(Math.PI*.96,0,ss(2.35,2.5,t));if(t>.2&&this.b<1){this.b=1;x.sub('His own pocket knife.',2.4)}if(t>1.1&&this.b<2){this.b=2;au.stroke(false)}if(t>2.4&&this.b<3){this.b=3;au.steel(au.t,.7,1.5)}if(t>3)this.next();return}
  if(this.ph===1){this.tilt=cl((this.tilt||0)+dt*(this.held?.75:-.35));if(t<dt*1.5)this.tilt=0}
  const T=this.ph>1?1:ss(0,1,this.tilt||0);if(this.ph<3){this.view(V(.10,mix(4.35,3.75,T),-1.55),V(.05,mix(4.7,4.3,T),-5.4),52);m.look.lerp(V(0,5.6,0),.08);m.headTurn.set(-.62*T,0,.05*T);for(const o of m.skirt)o.visible=T<.45;brow(ss(0,.35,this.ph>1?1:Math.max(t*.5,this.tilt)));for(const i of[0,1]){const s=i?1:-1;m.curl(i,[.6,.7,.8,.8,.8]);m.place(i,V(s*2.25,.40+T*.5,-3.1),V(-1,0,-.25*s),V(.25*s,.42,-1),6)}}
  if(this.ph===1){put(V(.95,3.5,-3.2),X0,Z0);this.label('Hold to push his head back',this.tilt);if(this.held&&Math.random()<dt*2)au.creak();if(this.tilt>=1){this.next();au.grunt(.8,.4);x.sub('Go on, then.',2)}return}
  if(this.ph===2){if(this.held&&!this.ptr)this.p+=dt*.62;this.p=cl(this.p);const d=this.p-(this.pp||0);this.pp=this.p;const k=ss(0,.5,t),a=mix(-1.05,1.05,this.p),tip=V(Math.sin(a)*.60,th.y+.02,th.z+Math.cos(a)*.62);put(V(.95,3.5,-3.2).lerp(tip.clone().addScaledVector(X0,1.12),k),X0,Z0);m.slit.value=this.p;m.shake=d>0?.3:.05;
   if(d>.0005){if((this.st=(this.st||0)-dt)<0){this.st=.16;au.stroke(true);au.squish(.5)}this.gore(tip,Math.ceil(2+d*90),4.2,V(R(-.3,.3),.25,1),.8);m.drench.value=Math.min(1,m.drench.value+d*.6);S.shake=Math.max(S.shake,.18)}
   this.label(this.ptr===false?'Hold to draw the blade across':'Drag right, across his throat',this.p);if(this.p>=1){this.next();this.label('');this.pp=0;au.gurgle();au.rip();S.shake=.6;au.level=.35}return}
  m.shake=t<2.2?.35*(1-t/2.2):0;m.drench.value=Math.min(1,m.drench.value+dt*.4);if(t<4&&Math.sin(this.t*8)>-.3&&Math.random()<dt*60*Math.exp(-t*.45)){this.gore(V(R(-.35,.35),th.y,th.z+.55),7,mix(6,2,cl(t/3)),V(R(-.25,.25),.35,1),.55)}
  if(t>1&&this.b<4){this.b=4;au.gurgle()}const f=ss(1.9,2.9,t)**2;m.fall=f;m.headTurn.set(mix(-.62,.95,ss(1.7,2.8,t)),0,mix(.05,.5,ss(2,2.9,t)));if(t>2.85&&this.b<5){this.b=5;m.dead=true;au.slam();au.crack(3);S.shake=.9;this.gore(V(0,.5,-3),30,4,V(0,.5,.4),2)}if(t>1.7)for(const o of m.skirt)o.visible=true;
  if(t<1.4){put(V(.95,3.4,-2.9).lerp(V(1.7,2.6,-1.4),ss(0,1.4,t)),X0,Z0);brow(1-ss(0,.6,t))}else{const y=dt*3;this.R.g.position.y-=y;kn.position.y-=y;this.L.g.position.y-=y}
  this.limp();if(t>3&&Math.random()<dt*26)x.blood.dot(R(-.9,.9),R(-3.2,-1.6),R(.08,.26),.4);this.view(V(.25,4.6,mix(-.4,1.2,ss(1.2,2.8,t))),V(.05,mix(4.2,1.6,ss(1.7,2.8,t)),-4.4),54);this.rate=.08;if(t>6.4)this.finish('Claim settled','One line, left to right. He signed for all of it.')},
 // ----- you lost: he comes over the table
 taken(){const x=this.x;this.begin('took');x.au.level=1;x.man.look.copy(x.cam.position);x.sub('Not enough left to sign with.',2.2);x.au.braam(undefined,.6)},
 took(dt){const x=this.x,m=x.man,au=x.au,S=x.S,t=this.pt,cm=x.calm?.3:1;
  if(this.ph===0){const g=ss(1.1,1.75,t),sh=ss(2.0,2.3,t)*(1-ss(5.0,5.3,t)),pl=ss(5.1,6.7,t);m.lean=mix(m.lean,mix(.3,1,g),.12);m.off.set(0,mix(0,.35,g),mix(0,2.0,g));
   const w=this.t*TAU,sx=(Math.sin(w*3.1)*.30+Math.sin(w*5.3)*.10)*sh*cm,sy=(Math.sin(w*4.3)*.14)*sh*cm,at=V(sx,4.55+sy+pl*.75,.55+Math.sin(w*2.7)*.10*sh*cm);this.view(at,V(sx*.45,4.35+sy*.4+pl*.35,-3),62);this.rate=t<1.9?.02:1e-7;this.roll=(Math.sin(w*3.1+.6)*.20*sh+(.16*Math.sin(t*9)+.62)*pl*pl)*cm;
   m.look.lerp(at,.2);m.swing=0;for(const i of[0,1]){const s=i?1:-1,k=ss(1.0,1.8,t),p=(t<1.9?x.cam.position:at).clone().add(V(s*mix(1.6,.84,k),-.24,mix(-2.2,-.92,k)));m.curl(i,mix(.1,.36,k)?[.1,.14,.16,.2,.24].map(q=>q*k):[0,0,0,0,0]);m.place(i,p,V(0,s,.18),V(s*.45,-.72,-.8),0,true)}
   this.light(V(.9,5.4,-.4),7);const beat=(n,at,f)=>{if(this.b===n&&t>at){this.b=n+1;f()}};beat(0,.9,()=>au.whoosh());beat(1,1.75,()=>{au.squish(1);au.slam();S.shake=1;S.pain=.6});beat(2,2.15,()=>{au.cry(true);x.sub('')});beat(3,3.0,()=>{S.pain=.7;au.crack(2)});beat(4,3.8,()=>{au.cry(true);S.pain=.8});beat(5,5.1,()=>{au.crack(7);S.pain=1;au.cry(true)});beat(6,5.8,()=>{au.crack(10);au.rip();S.pain=1;S.shake=1;this.gore(V(0,3.6,-.2),50,5,V(0,.6,-.7),1.6)});beat(7,6.35,()=>{au.rip();au.squish(1);this.gore(V(0,3.7,-.3),60,6,V(0,.7,-.6),1.8)});
   if(t>2)uni.uPale.value=Math.min(1,uni.uPale.value+dt*.3);if(t>6.75){this.next();this.b=0;this.lid(1);this.roll=0;au.level=.12;au.ring();au.boom()}return}
  // black, then his side of it
  const you=this.you;if(this.ph===1){if(t>.7&&!this.b){this.b=1;m.off.set(0,0,0);m.lean=.35;m.drench.value=.7;you.visible=true;S.pain=0;S.shake=0;x.S.bleeds=[];this.cut=true}this.pose2(0,dt);if(t>1.5){this.next();this.b=0;this.lid(0)}return}
  this.pose2(t,dt)},
 pose2(t,dt){const x=this.x,m=x.man,au=x.au,you=this.you,dn=ss(1.8,3.3,t),turn=ss(4.6,6.2,t),end=V(.05,1.38,-1.55);
  const p=V(-.35+.05*Math.sin(t*2)*(1-dn),4.1,-3.1).lerp(end,dn);you.position.copy(p);you.rotation.set(.10*(1-dn)-.10*dn,mix(-.75,.55,dn)-turn*.62,.10*(1-dn)*Math.sin(t*2.2)+.04);
  this.view(V(.25,mix(3.7,2.5,ss(3,5.6,t)),mix(3.4,2.7,ss(3,5.6,t))),V(.02,mix(3.0,2.05,ss(2,5,t)),-2.6),50);if(this.cut){x.P.cam.copy(this.c);x.P.look.copy(this.l);this.cut=false}this.rate=.05;this.light(V(1.5,3.6,.6),mix(6,13,turn));
  const top=V(0,1.18,-.12).applyQuaternion(you.quaternion).add(p),off=ss(6.4,7.3,t);m.curl(0,off>.1?[.4,.45,.5,.5,.55]:[.55,.72,.74,.76,.78]);m.place(0,top.add(V(-.05,.16,-.18)).lerp(V(-2.1,.36,-2.9),off),V(-1,.05,.2),V(-.25,.75,-.8),16);const g=1-ss(6.4,7.3,t);m.curl(1,[.3,.4,.45,.5,.5]);if(dn>.98&&g>0)m.place(1,V(.93,1.35,-1.75).lerp(V(2.15,.36,-2.85),1-g),V(0,1,.2),V(.55,.1,-1),7);else m.place(1,V(2.15,.36,-2.85),V(-1,0,-.25),V(.25,.42,-1),7);
  m.look.lerp(t<4?you.position:x.cam.position,.05);m.headTurn.z+=((t>5?.28:0)-m.headTurn.z)*.03;m.lean+=(mix(.15,.6,dn)-m.lean)*.05;
  if(t>0&&Math.random()<dt*(dn<1?38:0))this.gore(V(R(-.3,.3),-1.4,R(-.45,.15)).applyQuaternion(you.quaternion).add(p),2,.6,V(0,-1,0),.3);if(dn>=1&&t<11&&Math.random()<dt*26)x.blood.dot(end.x+R(-1,1)*Math.min(1.1,.4+(t-3.3)*.12),end.z+R(-.8,1)*Math.min(1,.4+(t-3.3)*.12),R(.08,.22),.4);
  if(t>.6&&this.b===0){this.b=1;x.sub('Shh. All done.',2.2)}if(dn>.97&&this.b===1){this.b=2;au.slam();au.squish(1);x.S.shake=.5;this.gore(end.clone().setY(.2),30,3.4,V(0,.4,.2),2)}if(t>4.7&&this.b===2){this.b=3;au.creak();x.sub('Look. That’s you.',3)}if(t>7.4&&this.b===3){this.b=4;au.boom();x.sub('')}if(t>9.4&&this.b===4){this.b=5;this.scene='took done';x.card('Claim closed','He took the fingers first. Then he took the rest. Keep three or more to get your turn.',false)}},
 camera(dt){const x=this.x,P=x.P,S=x.S,pt=x.portrait,fl=this.scene.startsWith('took')&&this.ph===0;let f=this.f+pt*(fl?14:20);const k=1-Math.pow(this.rate,dt);P.cam.lerp(this.c,k);P.look.lerp(this.l,k);P.fov+=(f-P.fov)*(1-Math.pow(.05,dt));const s=x.calm?0:S.shake*.075,b=x.calm?0:1,c=x.cam;
  c.position.copy(P.cam).add(V(Math.sin(S.t*.9)*.02*b+R(-s,s),Math.sin(S.t*1.8)*.02*b+R(-s,s),R(-s,s)));c.lookAt(P.look.x+R(-s,s),P.look.y+R(-s,s),P.look.z);c.rotation.z+=this.roll+Math.sin(S.t*.53)*.008*b;if(Math.abs(c.fov-P.fov)>.001){c.fov=P.fov;c.updateProjectionMatrix()}}
});
