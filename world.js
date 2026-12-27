// Everything you can see: procedural materials, the hand, the room, the man and his tools.
// Units are decimetres. The table top is y = 0, the player sits at +z, the man stands at -z.
import * as THREE from 'three';
import {HAND} from './hand.js';
import {maskHead,herHead,veilCloth,sack,rope} from './faces.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

/* ---------- procedural materials ---------- */
const lattice=(()=>{const h=THREE.DataUtils.toHalfFloat,tex=(d,n)=>{const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RedFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t};
 let s=12345;const r=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296;
 const n=32,a=new Uint16Array(n**3);for(let i=0;i<a.length;i++)a[i]=h(r());
 const C=16,K=4,N=C*K,pt=new Float32Array(C**3*3).map(()=>.1+.8*r()),c=new Uint16Array(N**3);              // cracked-cell pattern: distance between nearest two points
 for(let z=0,q=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,q++){const X=(x+.5)/K,Y=(y+.5)/K,Z=(z+.5)/K,I=Math.floor(X-.5),J=Math.floor(Y-.5),L=Math.floor(Z-.5);let d=9,e=9;for(let k=0;k<8;k++){const i=I+(k&1),j=J+(k>>1&1),l=L+(k>>2),o=(((l+C)%C*C+(j+C)%C)*C+(i+C)%C)*3,u=i+pt[o]-X,v=j+pt[o+1]-Y,w=l+pt[o+2]-Z,m=u*u+v*v+w*w;if(m<d){e=d;d=m}else if(m<e)e=m}c[q]=h(Math.sqrt(e)-Math.sqrt(d))}
 return{tN:{value:tex(a,n)},tC:{value:tex(c,N)}}})();
const NOISE=`
uniform highp sampler3D tN,tC;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=p-i;return textureLod(tN,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}
float fbm(vec3 p){return .53*vn(p)+.265*vn(p*2.03+7.1)+.14*vn(p*4.12+21.5);}
float cell(vec3 p){return textureLod(tC,p/16.,0.).r;}
`;
// height: GLSL body of float hgt(vec3 p). surf: may change C (colour), G (roughness), N (bump strength).
export function proc(params,{head='',vhead='',vert='',height='return 0.;',surf='',uniforms={},bump=1,pre=''}={}){
 const m=new THREE.MeshPhysicalMaterial(params);
 const patch=s=>{Object.assign(s.uniforms,lattice,uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;\n'+vhead).replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;\n'+vert);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;\n'+NOISE+head)};
 m.onBeforeCompile=s=>{patch(s);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nfloat BG=${bump.toFixed(3)};`)
  .replace('void main() {',`float hgt(vec3 p){${height}}\nvoid main(){\n${pre}`)
  .replace('#include <color_fragment>',`#include <color_fragment>\nvec3 C=diffuseColor.rgb;float G=roughness;float N=1.;${surf}\ndiffuseColor.rgb=C;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(G,.04,1.);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 dx=dFdx(vP),dy=dFdy(vP);float h0=hgt(vP);vec2 dH=vec2(hgt(vP+dx)-h0,hgt(vP+dy)-h0)*BG*N;
   vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);
   normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*r1+dH.y*r2)+1e-9);}`)};
 m.customProgramCacheKey=()=>head+height+surf+vert+pre+bump;m.userData.patch=patch;return m;
}
const leather=(c,r=.55)=>proc({color:c,roughness:r,clearcoat:.12,clearcoatRoughness:.4},{height:'return -.0055*exp(-cell(p*40.)*6.)+.02*fbm(p*5.);',surf:'float n=fbm(vP*4.);C*=.55+.9*n;G+=.25*(fbm(vP*11.)-.5);'});
const steel=(c=0x8d9092,r=.34)=>proc({color:c,metalness:.86,roughness:r,envMapIntensity:2.4},{height:'return .0016*vn(p*vec3(90.,90.,14.))+.004*fbm(p*7.);',surf:'float n=fbm(vP*5.+3.);float rust=smoothstep(.55,.72,n);C=mix(C*(.65+.5*fbm(vP*17.)),vec3(.13,.055,.025),rust*.75);G=mix(G+.22*(fbm(vP*26.)-.4),.85,rust);'});
const wood=(c,s='vec3(9.,9.,1.1)')=>proc({color:c,roughness:.6},{height:`float g=vn(p*${s}*3.);return .012*g+.006*vn(p*${s}*11.);`,surf:`float g=fbm(p0(vP)*${s});C*=.45+1.*g;C*=.75+.4*vn(vP*${s}*9.);G+=.2*(g-.5);`,head:'vec3 p0(vec3 p){return p+.25*fbm(p*1.3);}'});
const cloth=(c,o={})=>proc({color:c,roughness:.95,sheen:.3,sheenRoughness:.8},{height:'return .012*vn(p*vec3(70.,22.,70.))+.012*vn(p*vec3(22.,70.,22.))+.16*fbm(p*vec3(1.6,.8,1.6));',surf:'C*=.6+.7*fbm(vP*2.2);',...o});
export const meat=()=>proc({color:0x5a0606,roughness:.22,clearcoat:1,clearcoatRoughness:.1},{height:'return .03*fbm(p*34.);',surf:'float n=fbm(vP*42.);C=mix(vec3(.09,.002,.003),vec3(.42,.045,.035),smoothstep(.3,.7,n));C=mix(C,vec3(.62,.38,.2),smoothstep(.66,.75,fbm(vP*30.+4.))*.6);'});
export const bone=()=>proc({color:0xcfc0a0,roughness:.45,clearcoat:.4},{height:'return .012*fbm(p*50.);',surf:'C=mix(C,vec3(.25,.02,.015),smoothstep(.42,.62,fbm(vP*28.)));'});

/* ---------- hand ---------- */
const FING=[[2,3,4],[6,7,8,9],[11,12,13,14],[16,17,18,19],[21,22,23,24]];     // thumb..little, bones from the first joint
export const CUT=[.42,.47,.42,.46,.5];                                          // where each finger goes, 0 = knuckle, 1 = tip
function loop(p,f,w){                                                            // one Loop subdivision step
 const n=p.length,E=new Map(),nb=p.map(()=>new Set()),P=p.map(v=>v.slice()),W=w.slice(),bd=p.map(()=>[]);
 const e=(a,b,c)=>{const k=a<b?a*65536+b:b*65536+a;let q=E.get(k);if(!q)E.set(k,q={a,b,o:[]});q.o.push(c);nb[a].add(b);nb[b].add(a)};
 for(let i=0;i<f.length;i+=3){const[a,b,c]=[f[i],f[i+1],f[i+2]];e(a,b,c);e(b,c,a);e(c,a,b)}
 const mw=(x,y)=>{const m={};for(const[k,v]of x)m[k]=(m[k]||0)+v/2;for(const[k,v]of y)m[k]=(m[k]||0)+v/2;return Object.entries(m).map(([k,v])=>[+k,v])};
 for(const q of E.values()){q.i=P.length;const A=p[q.a],B=p[q.b];if(q.o.length===2){const C=p[q.o[0]],D=p[q.o[1]];P.push([0,1,2].map(k=>.375*(A[k]+B[k])+.125*(C[k]+D[k])))}else{P.push([0,1,2].map(k=>.5*(A[k]+B[k])));bd[q.a].push(q.b);bd[q.b].push(q.a)}W.push(mw(w[q.a],w[q.b]))}
 for(let i=0;i<n;i++){if(bd[i].length===2){P[i]=[0,1,2].map(k=>.75*p[i][k]+.125*(p[bd[i][0]][k]+p[bd[i][1]][k]));continue}const m=nb[i].size;if(m<3||bd[i].length)continue;const b=m===3?3/16:3/(8*m);P[i]=[0,1,2].map(k=>{let s=0;for(const j of nb[i])s+=p[j][k];return(1-m*b)*p[i][k]+b*s})}
 const id=(a,b)=>E.get(a<b?a*65536+b:b*65536+a).i,F=[];
 for(let i=0;i<f.length;i+=3){const[a,b,c]=[f[i],f[i+1],f[i+2]],x=id(a,b),y=id(b,c),z=id(c,a);F.push(a,x,z,x,b,y,z,y,c,x,y,z)}
 return[P,F,W];
}
const cache={};
function handGeo(sub){
 if(cache[sub])return cache[sub];
 let p=HAND.p,f=HAND.f,w=HAND.w;for(let i=0;i<sub;i++)[p,f,w]=loop(p,f,w);
 const B=HAND.b.map(b=>V(...b)),n=p.length,pos=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),aF=new Float32Array(n),aT=new Float32Array(n),aL=new Float32Array(n*2),q=V(),d=V();
 for(let i=0;i<n;i++){pos.set(p[i],i*3);const s=w[i].slice().sort((a,b)=>b[1]-a[1]).slice(0,4),t=s.reduce((a,b)=>a+b[1],0);s.forEach(([b,v],k)=>{si[i*4+k]=b;sw[i*4+k]=v/t});
  const fi=FING.findIndex(c=>c.includes(s[0][0]));aF[i]=Math.max(0,fi);aT[i]=-1;
  if(fi>=0){const c=FING[fi],a=B[c[0]],e=B[c[c.length-1]];d.copy(e).sub(a);const L=d.length();d.divideScalar(L);q.set(...p[i]).sub(a);
   aT[i]=q.dot(d)/L;let best=9,cp=V();for(let k=0;k+1<c.length;k++){const A=B[c[k]],D=B[c[k+1]].clone().sub(A),u=cl(V(...p[i]).sub(A).dot(D)/D.lengthSq(),0,k+2===c.length?1.6:1),X=A.clone().addScaledVector(D,u),r=X.distanceTo(V(...p[i]));if(r<best){best=r;cp=X}}
   const up=fi?V(0,1,0):V(.62,.78,0),lat=V().crossVectors(d,up).normalize(),o=V(...p[i]).sub(cp);up.crossVectors(lat,d);aL[i*2]=o.dot(lat);aL[i*2+1]=o.dot(up)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 g.setAttribute('aF',new THREE.BufferAttribute(aF,1));g.setAttribute('aT',new THREE.BufferAttribute(aT,1));g.setAttribute('aL',new THREE.BufferAttribute(aL,2));g.setIndex(f);g.computeVertexNormals();
 return cache[sub]=g;
}
const five=()=>[0,0,0,0,0];
export const uni={uW:{value:five()},uGone:{value:five()},uSq:{value:five()},uCut:{value:CUT},uB:{value:0},uPale:{value:0},uTone:{value:new THREE.Vector3(1,1,1)},uNail:{value:new THREE.Vector4(0,0,0,0)}};
const HV='attribute float aF,aT;attribute vec2 aL;varying float vF,vT;varying vec2 vL;uniform float uW[5],uSq[5],uCut[5],uGone[5];\n';
const HVERT=`vF=aF;vT=aT;vL=aL;{int k=int(aF+.5);float g=exp(-pow((aT-uCut[k])/.13,2.));if(aT>-.5){transformed-=normal*uW[k]*.022*exp(-pow((aT-uCut[k])/.04,2.));transformed.y-=max(aL.y+.03,0.)*uSq[k]*.75*g;transformed.x+=aL.x*uSq[k]*.7*g*(k==0?-.4:-1.)*-1.;}}`;
const HF='varying float vF,vT;varying vec2 vL;uniform float uW[5],uCut[5],uGone[5],uB,uPale,uKeep;uniform vec3 uTone;uniform vec4 uNail;float gT;\n';
const PRE=k=>`int K=int(vF+.5);float rag=vT+(fbm(vP*vec3(26.))-.47)*.10;${k?`if(vT<uCut[K]-.12||rag<uCut[K])discard;`:`if(uGone[K]>.5&&rag>uCut[K])discard;`}`;
export function skin(keep=false,U=uni){
 const u={...U,uKeep:{value:keep?1:0}};
 const m=proc({color:0xffffff,roughness:.5,clearcoat:.28,clearcoatRoughness:.42,side:THREE.DoubleSide,sheen:.35,sheenRoughness:.5,sheenColor:new THREE.Color(.5,.16,.09)},{uniforms:u,vhead:HV,vert:HVERT,head:HF,pre:PRE(keep),bump:1,
 height:`float t=vT;float h=-.0011*exp(-cell(p*vec3(76.,76.,58.))*6.)+.0035*vn(p*vec3(30.,30.,9.));float top=smoothstep(-.02,.06,vL.y);
  float wr=(exp(-pow((t-.42)/.055,2.))+.8*exp(-pow((t-.74)/.04,2.)));h-=.010*wr*top*smoothstep(.15,.9,sin(t*150.+3.*vn(p*12.)));h+=.010*fbm(p*9.);
  if(t<-.5)h+=.02*vn(p*vec3(11.,2.,2.2));return h;`,
 surf:`float t=vT;vec3 p=vP;float a=fbm(p*3.2),b=fbm(p*14.);
  C=mix(vec3(.25,.115,.068),vec3(.41,.225,.145),smoothstep(.25,.7,a));C*=.82+.34*b;
  float kn=exp(-pow((t-.42)/.09,2.))+exp(-pow((t-.74)/.07,2.))+exp(-pow(t/.12,2.))*step(-.5,t);C=mix(C,C*vec3(1.12,.68,.6),clamp(kn,0.,1.)*.6);
  C=mix(C,C*vec3(1.18,.72,.66),smoothstep(.8,1.05,t)*.7);
  float ve=1.-abs(2.*fbm(vec3(p.x*3.4,1.,p.z*1.1)+2.)-1.);if(t<-.5)C=mix(C,vec3(.2,.17,.17),smoothstep(.93,.995,ve)*.35);
  C=mix(C,vec3(.24,.10,.055),smoothstep(.72,.8,vn(p*17.))*.35);C=mix(C,vec3(.52,.42,.36),uPale*.5);C*=uTone;
  G=.5+.22*(b-.5);
  if(t>.8){float th=K==0?1.25:1.;vec2 q=vec2(vL.x/(.047*th),(t-(K==0?.90:.945))/(K==0?.12:.072));float e=pow(abs(q.x),3.5)+pow(abs(q.y),3.5);float nl=smoothstep(1.12,.92,e)*smoothstep(.012,.035,vL.y);float rimm=smoothstep(.75,1.,e)*smoothstep(1.7,1.05,e)*smoothstep(.012,.035,vL.y);
   vec3 nc=mix(vec3(.46,.24,.18),vec3(.58,.47,.36),smoothstep(.5,.72,q.y));nc*=.85+.2*vn(vec3(vL.x*160.,t*6.,1.));C=mix(C,vec3(.10,.045,.03),rimm*.75);C=mix(C,mix(nc,uNail.rgb,uNail.a),nl);G=mix(G,.2,nl);N=mix(1.,.12,nl);}
  if(t>-.5){float w=uW[K],d=abs(t-uCut[K]),n=fbm(p*22.),n2=fbm(p*vec3(9.,9.,5.)+uCut[K]);
   C=mix(C,vec3(.16,.035,.085),smoothstep(.34,.0,d)*min(w*1.6,.75)*(.5+.5*a));
   float bl=smoothstep(-.02,.05,w*.52-d-(n2-.45)*.7)*step(.02,w);float gash=smoothstep(.055*w+.012,.0,d-(n-.5)*.09*w)*smoothstep(.05,.3,w);
   C=mix(C,mix(vec3(.17,.006,.005),vec3(.045,.001,.002),smoothstep(.3,.62,n2+.25*n)),bl*(.80+.18*n));G=mix(G,.12,bl);C=mix(C,mix(vec3(.05,0.,0.),vec3(.4,.03,.03),smoothstep(.4,.65,n)),gash);G=mix(G,.08,gash);N=mix(1.,.45,bl);}
  float sp=smoothstep(.80-uB*.22,.84-uB*.22,fbm(p*7.+11.)+.14*vn(p*31.));C=mix(C,mix(vec3(.15,.004,.004),vec3(.05,.001,.002),fbm(p*18.)),sp*.93*step(.01,uB));G=mix(G,.13,sp*step(.01,uB));
  if(!gl_FrontFacing){float n=fbm(p*38.);C=mix(vec3(.06,0.,.002),vec3(.38,.03,.026),n);G=.15;}`});
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
 dm.onBeforeCompile=s=>{Object.assign(s.uniforms,lattice,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;\n'+HV).replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;'+HVERT);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;\n'+NOISE+HF).replace('void main() {','void main(){'+PRE(keep))};
 dm.customProgramCacheKey=()=>'hd'+keep;m.userData.depth=dm;return m;
}
const PARENT=i=>i===0?-1:[1,5,10,15,20].includes(i)?0:i-1;
export function makeHand(mat,sub=2){
 const bones=HAND.b.map(()=>new THREE.Bone());
 HAND.b.forEach((p,i)=>{const k=PARENT(i);bones[i].position.set(...p);if(k>=0){bones[i].position.sub(V(...HAND.b[k]));bones[k].add(bones[i])}});
 const mesh=new THREE.SkinnedMesh(handGeo(sub),mat);mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;if(mat.userData.depth)mesh.customDepthMaterial=mat.userData.depth;
 mesh.userData.rest=bones.map(b=>b.position.clone());return{mesh,bones};
}
export class PlayerHand{
 constructor(){Object.assign(this,makeHand(skin()));this.g=new THREE.Group();this.g.add(this.mesh);this.curl=five();this.pull=five();
  this.fan=[.0,.17,.03,-.12,-.30];this.stumps=[];this.pose(0)}
 pose(t,fear=0){const b=this.bones;
  b[1].rotation.set(-.05,.28,-.62);b[2].rotation.set(0,.1,.05);
  for(let i=0;i<5;i++){const c=FING[i],k=this.curl[i]+Math.sin(t*23+i*2.1)*.012*fear;if(i){b[c[0]].rotation.set(.10-k*.5,this.fan[i],0);b[c[1]].rotation.x=.02-k*.8;b[c[2]].rotation.x=.12-k*.5}else{b[3].rotation.set(0,k*.6,0)}
   const s=this.pull[i],j=c[1],d=this.mesh.userData.rest[j];b[j].position.copy(d).multiplyScalar(1+s*.55)}
  this.mesh.position.y=.0+Math.sin(t*31)*.004*fear}
 point(i,t=CUT[i]){                                             // world position and direction of a spot on a finger
  const c=FING[i],a=V(),e=V(),pts=c.map(k=>this.bones[k].getWorldPosition(V()));let L=0;const l=[];for(let k=1;k<pts.length;k++){l.push(pts[k].distanceTo(pts[k-1]));L+=l[k-1]}let s=t*L,k=0;while(k<l.length-1&&s>l[k])s-=l[k++];
  a.copy(pts[k]);e.copy(pts[k+1]).sub(a).normalize();return{p:a.addScaledVector(e,s),d:e}}
 cap(d,back){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(.078,24,16),meat());m.scale.set(1,1,.45);g.add(m);
  for(let i=0;i<16;i++){const a=Math.random()*TAU,rr=.03+Math.random()*.035,q=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.014,10,8),m.material);q.position.set(Math.cos(a)*rr,Math.sin(a)*rr,.012+Math.random()*.022);q.scale.set(.6+Math.random(),.6+Math.random(),.8+Math.random()*2.2);q.rotation.set(Math.random()*.7,Math.random()*.7,a);g.add(q)}
  const bn=new THREE.Mesh(new THREE.CylinderGeometry(.028,.034,back?.12:.21,9,4),bone());bn.rotation.x=Math.PI/2;bn.position.z=back?.03:.05;const at=bn.geometry.attributes.position;for(let i=0;i<at.count;i++)if(at.getY(i)>.03)at.setY(i,at.getY(i)-Math.random()*.05);bn.geometry.computeVertexNormals();g.add(bn);
  g.quaternion.setFromUnitVectors(V(0,0,1),d);g.traverse(o=>o.castShadow=true);return g}
 sever(i,scene){                                                 // hides the finger past the cut; returns a loose piece
  const{p,d}=this.point(i),src=this.mesh.geometry,idx=src.index.array,T=src.attributes.aT.array,F=src.attributes.aF.array,keep=[];
  for(let k=0;k<idx.length;k+=3)if([0,1,2].some(q=>F[idx[k+q]]===i&&T[idx[k+q]]>CUT[i]-.1))keep.push(idx[k],idx[k+1],idx[k+2]);
  const g=new THREE.BufferGeometry(),pos=new Float32Array(src.attributes.position.count*3),v=V();
  for(const k of new Set(keep)){v.fromBufferAttribute(src.attributes.position,k);this.mesh.applyBoneTransform(k,v);this.mesh.localToWorld(v).sub(p);v.toArray(pos,k*3)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));for(const n of['aF','aT','aL'])g.setAttribute(n,src.attributes[n]);g.setIndex(keep);g.computeVertexNormals();
  const mat=skin(true),mesh=new THREE.Mesh(g,mat),o=new THREE.Group();mesh.customDepthMaterial=mat.userData.depth;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;o.add(mesh);
  const c=this.cap(d.clone().negate(),true);c.scale.setScalar(.9);o.add(c);o.position.copy(p);scene.add(o);
  uni.uGone.value[i]=1;const s=this.cap(d);s.position.copy(p).addScaledVector(d,-.025);scene.add(s);this.stumps.push({i,s,p:p.clone(),d:d.clone()});this.pull[i]=0;
  return{o,v:V(),w:V(),free:false,d}}
}

/* ---------- table blood: soft blobs on a canvas, sharpened into wet pools by the shader ---------- */
export class Blood{
 constructor(scene){this.S=1024;const c=this.c=document.createElement('canvas');c.width=c.height=this.S;this.x=c.getContext('2d');this.clear();this.tex=new THREE.CanvasTexture(c);
  const m=new THREE.MeshPhysicalMaterial({color:0x2c0204,roughness:.1,clearcoat:.8,clearcoatRoughness:.14,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  m.onBeforeCompile=s=>{s.uniforms.tB={value:this.tex};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>','#include <begin_vertex>\nvU=uv;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vU;uniform sampler2D tB;').replace('#include <color_fragment>','#include <color_fragment>\nfloat bh=texture2D(tB,vU).r;diffuseColor.a*=smoothstep(.30,.42,bh)*.97;diffuseColor.rgb*=mix(2.2,.7,smoothstep(.3,.9,bh));if(diffuseColor.a<.01)discard;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float e=1.5/1024.;vec2 q=vec2(texture2D(tB,vU+vec2(e,0.)).r-texture2D(tB,vU-vec2(e,0.)).r,texture2D(tB,vU+vec2(0.,e)).r-texture2D(tB,vU-vec2(0.,e)).r)*(1.-smoothstep(.4,.95,bh));normal=normalize(normal+(viewMatrix*vec4(-q.x,0.,q.y,0.)).xyz*2.4);}').replace('#include <opaque_fragment>','outgoingLight=min(outgoingLight,mix(vec3(dot(outgoingLight,vec3(.33)))*vec3(1.,.55,.5),outgoingLight,.4));outgoingLight=min(outgoingLight,vec3(.55,.34,.30));\n#include <opaque_fragment>')};
  this.m=new THREE.Mesh(new THREE.PlaneGeometry(8,8),m);this.m.rotation.x=-Math.PI/2;this.m.position.set(0,.006,-.6);this.m.receiveShadow=true;this.m.renderOrder=1;scene.add(this.m)}
 clear(){this.x.fillStyle='#000';this.x.fillRect(0,0,this.S,this.S);if(this.tex)this.tex.needsUpdate=true}
 dot(x,z,r,a=.8,st=1,an=0){const k=this.S/8,g=this.x;g.save();g.globalCompositeOperation='lighter';g.translate((x+4)*k,(z+4.6)*k);g.rotate(an);g.scale(st,1);const R=Math.max(1.4,r*k*1.6),q=g.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,`rgba(255,0,0,${a})`);q.addColorStop(.45,`rgba(255,0,0,${a*.6})`);q.addColorStop(1,'rgba(255,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.restore();this.tex.needsUpdate=true}
}
export class Spray{
 constructor(scene,blood){this.b=blood;this.n=420;this.q=[];const m=new THREE.MeshPhysicalMaterial({color:0x4a0306,roughness:.08,clearcoat:1});this.m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),m,this.n);this.m.castShadow=true;this.m.frustumCulled=false;scene.add(this.m);this.o=new THREE.Object3D()}
 burst(p,n,pow,dir,spread=1){for(let i=0;i<n&&this.q.length<this.n;i++){const v=V((Math.random()-.5)*spread,Math.random()*.9*spread,(Math.random()-.5)*spread);if(dir)v.addScaledVector(dir,1);v.normalize().multiplyScalar(pow*(.25+Math.random()));this.q.push({p:p.clone(),v,r:.008+Math.random()**3*.034})}}
 step(dt){this.q=this.q.filter(d=>{d.v.y-=42*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<.01&&Math.abs(d.p.x)<3.6&&d.p.z>-4.2&&d.p.z<3.2){const s=Math.hypot(d.v.x,d.v.z);this.b.dot(d.p.x,d.p.z,d.r*2.1,.95,1+Math.min(1.8,s*.12),Math.atan2(d.v.z,d.v.x));return false}return d.p.y>-6});
  const o=this.o;let i=0;for(const d of this.q){o.position.copy(d.p);const s=d.v.length();o.quaternion.setFromUnitVectors(V(0,1,0),d.v.clone().divideScalar(s||1));o.scale.set(d.r,d.r*(1+Math.min(3,s*.13)),d.r);o.updateMatrix();this.m.setMatrixAt(i++,o.matrix)}this.m.count=i;this.m.instanceMatrix.needsUpdate=true}
}

/* ---------- helpers ---------- */
const M=(g,m,p=[0,0,0],r=[0,0,0],s)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.rotation.set(...r);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;return o};
const G=(...c)=>{const g=new THREE.Group();if(c.length)g.add(...c);return g};
const cyl=(a,b,h,n=28,k=1)=>new THREE.CylinderGeometry(a,b,h,n,k);
const ext=(pts,d,b=.01)=>{const s=new THREE.Shape();pts.forEach(([x,y,...c],i)=>i?(c.length?s.quadraticCurveTo(x,y,...c):s.lineTo(x,y)):s.moveTo(x,y));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:16});g.translate(0,0,-d/2);return g};
const lathe=(p,n=40)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n);
const warp=(g,f)=>{const a=g.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);f(v);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};

/* ---------- room ---------- */
export function room(scene){
 const plank=proc({color:0x3f2a1c,roughness:.72},{head:'float pk(vec3 p){return floor(p.x/1.15+.5);}',
  height:'float k=floor(p.x/1.15+.5),e=abs(fract(p.x/1.15+.5)-.5);vec3 q=vec3(p.x*7.,k*5.,p.z*.8+k*3.);float cut=0.;for(int i=0;i<4;i++){float a=float(i)*.9+.5;vec2 u=vec2(p.x*cos(a)+p.z*sin(a),p.z*cos(a)-p.x*sin(a))*vec2(1.9,.55)+float(i)*7.3;vec2 c=floor(u);float n=h13(vec3(c,float(i)));cut=max(cut,step(.84,n)*smoothstep(.022,.0,abs(u.x-c.x-.2-.6*fract(n*77.)-.1*(u.y-c.y)))*smoothstep(.02,.2,fract(u.y))*smoothstep(.98,.7,fract(u.y)));}return .03*fbm(q*1.6)+.008*vn(q*8.)-.10*smoothstep(.485,.5,e)-.035*cut;',
  surf:'float k=pk(vP),e=abs(fract(vP.x/1.15+.5)-.5);vec3 q=vec3(vP.x*7.,k*5.,vP.z*.8+k*3.);float g=fbm(q*1.3);C*=(.28+1.15*g)*(.75+.5*h13(vec3(k,2.,5.)));C*=1.-.85*smoothstep(.475,.498,e);float st=smoothstep(.5,.62,fbm(vP*vec3(.9,1.,.9)+4.));C=mix(C,vec3(.045,.012,.009),st*.72);G=mix(.62+.3*(g-.5),.4,st);'});
 const table=M(new THREE.BoxGeometry(8,.5,7.4,1,1,1),plank,[0,-.25,-.6]);
 const wall=proc({color:0x3d3f3a,roughness:.85},{height:'vec2 u=vec2(p.x+step(1.,mod(p.y/.8,2.))*.8,p.y);vec2 e=abs(fract(u/vec2(1.6,.8))-.5);return .05*(1.-smoothstep(.45,.48,max(e.x*1.02,e.y)))+.05*fbm(p*3.);',surf:'float d=fbm(vP*.8);C*=.35+1.*d;C=mix(C,vec3(.10,.035,.015),smoothstep(.52,.7,fbm(vec3(vP.x*2.2,vP.y*.25,1.)))*.8);G=.35+.6*d;'});
 const w=M(new THREE.PlaneGeometry(50,26),wall,[0,5,-15]);w.castShadow=false;const fl=M(new THREE.PlaneGeometry(50,40),wall,[0,-8,0],[-Math.PI/2,0,0]);
 const st=steel(0x55585a,.5),pipes=G(...[-8,-7.2,7.6].map((x,i)=>M(cyl(.22+i*.05,.22+i*.05,26),st,[x,5,-13.9])),M(cyl(.3,.3,40),st,[0,11,-13.6],[0,0,Math.PI/2]));
 const hooks=G();for(const[x,z,l]of[[-4.6,-10,5.5],[-3.4,-11,4.2],[4.4,-10.5,5],[5.8,-9.5,6.2]]){for(let k=0;k<l*2.4;k++){const t=M(new THREE.TorusGeometry(.13,.035,8,14),st,[x,13-k*.2,z],[0,k%2*1.57,0],[.75,1,1]);hooks.add(t)}hooks.add(M(new THREE.TorusGeometry(.34,.055,10,24,4.2),st,[x,13-l*.48-.4-.2*l*2.4+l*.48,z],[0,0,2.2]))}
 const bulb=G(M(cyl(.02,.02,8),leather(0x101010),[0,4.9,0]),M(lathe([[.1,.75],[.16,.6],[.2,.45],[1.05,-.05],[1.1,-.12],[1.02,-.08],[.2,.38]]),proc({color:0x23302b,roughness:.45,side:THREE.DoubleSide},{}),[0,0,0]),new THREE.Mesh(new THREE.SphereGeometry(.2,20,16),new THREE.MeshBasicMaterial({color:new THREE.Color(9,6.4,3.6)})));bulb.traverse(o=>o.castShadow=false);bulb.position.set(0,8.6,-1.3);
 // strap, cuff and sleeve over the player's wrist
 const lt=leather(0x3a1c0e,.5),strapG=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.1,.02],[-.62,.04],[-.44,.28],[-.2,.44],[.05,.47],[.3,.42],[.5,.24],[.66,.04],[1.15,.02]].map(([x,y])=>V(x,y,0))),70,1,10);
 const a=strapG.attributes.position,cv=new THREE.CatmullRomCurve3([[-1.1,.02],[-.62,.04],[-.44,.28],[-.2,.44],[.05,.47],[.3,.42],[.5,.24],[.66,.04],[1.15,.02]].map(([x,y])=>V(x,y,0)));for(let i=0;i<=70;i++){const c=cv.getPointAt(i/70);for(let j=0;j<=10;j++){const k=i*11+j,dx=a.getX(k)-c.x,dy=a.getY(k)-c.y,dz=a.getZ(k);a.setXYZ(k,c.x+dx*.028,c.y+dy*.028,dz*.2)}}strapG.computeVertexNormals();
 const strap=M(strapG,lt,[0,0,.5]),bolts=[-.98,1.02].map(x=>M(new THREE.SphereGeometry(.075,16,10),st,[x,.05,.5],[0,0,0],[1,.6,1]));
 const bk=G(M(new THREE.BoxGeometry(.05,.05,.52),st,[-.12,0,0]),M(new THREE.BoxGeometry(.05,.05,.52),st,[.16,0,0]),M(new THREE.BoxGeometry(.3,.05,.05),st,[.02,0,.25]),M(new THREE.BoxGeometry(.3,.05,.05),st,[.02,0,-.25]));bk.position.set(.05,.52,.5);
 const tube=(z0,z1,r0,r1,m,f)=>{const g=warp(cyl(1,1,1,56,40),v=>{const t=.5-v.y,z=mix(z0,z1,t),a=Math.atan2(v.z,v.x),r=mix(r0,r1,t)*(1+f*Math.sin(t*26+a*2)*.6+f*Math.sin(a*5+t*9));v.set(Math.cos(a)*r*1.12,Math.sin(a)*r*.82+r0*.72,z)});return M(g,m)};
 const sleeve=G(tube(.78,1.5,.40,.45,cloth(0xb9b3a4),.012),tube(1.2,7,.50,.85,cloth(0x23262d),.03));sleeve.children.forEach(o=>o.material.side=THREE.DoubleSide);
 scene.add(table,w,fl,pipes,hooks,bulb,strap,...bolts,bk,sleeve);
 const n=260,dp=new Float32Array(n*3);for(let i=0;i<n;i++)dp.set([(Math.random()-.5)*9,Math.random()*7,Math.random()*6-6],i*3);const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
 const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xffdcae,size:.02,map:(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})(),transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(dust);
 const cone=new THREE.Mesh(new THREE.CylinderGeometry(.9,5.2,9.4,48,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,e;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;y=uv.y;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,e;varying float y;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.5);gl_FragColor=vec4(vec3(1.,.72,.42)*f*y*y*.07,1.);}'}));cone.position.set(0,4,-1.3);scene.add(cone);
 return{bulb,dust,cone,sleeve};
}

/* ---------- limbs: a single tube bent smoothly round the elbow ---------- */
class Limb{
 constructor(mat,t0,t1,rad,rings=44,seg=30){Object.assign(this,{t0,t1,rad,rings,seg});const n=(rings+1)*(seg+1),g=this.g=new THREE.BufferGeometry(),ix=[];this.p=new Float32Array(n*3);const rest=new Float32Array(n*3);
  for(let i=0;i<=rings;i++)for(let j=0;j<=seg;j++){const a=j/seg*TAU,q=(i*(seg+1)+j)*3,t=mix(t0,t1,i/rings),k=rad(t,a,0);rest.set([Math.cos(a)*k,t*5.8,Math.sin(a)*k],q);if(i<rings&&j<seg){const o=i*(seg+1)+j;ix.push(o,o+1,o+seg+1,o+1,o+seg+2,o+seg+1)}}
  g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('aR',new THREE.BufferAttribute(rest,3));g.setIndex(ix);this.m=new THREE.Mesh(g,mat);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false}
 set(S,E,W,out){                                                // shoulder, elbow, wrist, and the direction the elbow points
  const a=S.distanceTo(E),b=E.distanceTo(W),R=.62,A=E.clone().lerp(S,R/a),B=E.clone().lerp(W,R/b),arc=R*1.75,tot=a-R+arc+b-R,P=V(),T=V(),n1=E.clone().sub(S).normalize(),n2=W.clone().sub(E).normalize(),bend=1-cl(n1.dot(n2),-1,1),N=V().crossVectors(n1,out).normalize(),U=V();
  for(let i=0;i<=this.rings;i++){const t=mix(this.t0,this.t1,i/this.rings);let d=t*tot;
   if(d<a-R){P.copy(S).addScaledVector(n1,d);T.copy(n1)}else if(d<a-R+arc){const u=(d-a+R)/arc,v=1-u;P.set(0,0,0).addScaledVector(A,v*v).addScaledVector(E,2*u*v).addScaledVector(B,u*u);T.copy(n1).multiplyScalar(v).addScaledVector(n2,u).normalize()}else{P.copy(B).addScaledVector(n2,d-a+R-arc);T.copy(n2)}
   U.crossVectors(N,T).normalize();const near=Math.exp(-(((d-(a-R+arc/2))/.55)**2));
   for(let j=0;j<=this.seg;j++){const an=j/this.seg*TAU,c=Math.cos(an),s=Math.sin(an);let k=this.rad(t,an,bend);k*=1+near*bend*(-c*.12-Math.max(0,c)*.10);const q=(i*(this.seg+1)+j)*3;for(const[x,l]of[[0,'x'],[1,'y'],[2,'z']])this.p[q+x]=P[l]+(U[l]*c+N[l]*s)*k}}
  this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();const no=this.g.attributes.normal,w=this.seg+1;for(let i=0;i<=this.rings;i++){const x=i*w,y=x+this.seg,v=V().fromBufferAttribute(no,x).add(U.fromBufferAttribute(no,y)).normalize();no.setXYZ(x,v.x,v.y,v.z);no.setXYZ(y,v.x,v.y,v.z)}}
}
const RESTV={vhead:'attribute vec3 aR;\n',vert:'vP=aR;'};
const track=(pts)=>t=>{let i=0;while(i<pts.length-2&&t>pts[i+1][0])i++;return mix(pts[i][1],pts[i+1][1],ss(pts[i][0],pts[i+1][0],t))};

/* ---------- the man ---------- */
// a torso lofted from half-width and half-depth at each height, so shoulders slope into the neck
const loft=(pts,a0=0,a1=TAU,push=0,warpf=null,y0=pts[0][0],y1=pts[pts.length-1][0])=>{const W=track(pts.map(p=>[p[0],p[1]])),D=track(pts.map(p=>[p[0],p[2]])),n=88,m=90,g=new THREE.PlaneGeometry(1,1,n,m),v=V();const q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)+.5,y=mix(y0,y1,q.getY(i)+.5),a=mix(a0,a1,u),s=Math.sin(a),c=Math.cos(a);v.set(Math.sign(s)*Math.abs(s)**.9*(W(y)+push),y,Math.sign(c)*Math.abs(c)**.9*(D(y)+push));warpf?.(v,a);q.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
 if(a1-a0>6.2){const N=g.attributes.normal,w=n+1,p=V(),z=V();for(let j=0;j<=m;j++){p.fromBufferAttribute(N,j*w).add(z.fromBufferAttribute(N,j*w+n)).normalize();N.setXYZ(j*w,p.x,p.y,p.z);N.setXYZ(j*w+n,p.x,p.y,p.z)}}return g};
// the hand mesh ends in a flat cut. pull its last rings in to a dome, so a bent wrist shows no corner.
// works on a copy, because every hand shares one mesh
const roundWrist=h=>{h.mesh.geometry=h.mesh.geometry.clone();const q=h.mesh.geometry.attributes.position;for(let i=0;i<q.count;i++){const k=cl((q.getZ(i)-.50)/.27);if(k>0){const f=Math.sqrt(1-.94*k*k);q.setXYZ(i,.10+(q.getX(i)-.10)*f,.235+(q.getY(i)-.235)*f,q.getZ(i)-.05*k*k)}}q.needsUpdate=true;h.mesh.geometry.computeVertexNormals();return h};
export class Man{
 constructor(world,who='him'){
  const her=who==='her',scene=this.root=new THREE.Group();world.add(scene);this.who=who;this.her=her;this.k=her?.80:1;                // k: head and neck width against his
  this.drench={value:0};this.slit={value:0};this.off=V(0,0,0);this.headTurn=new THREE.Euler();this.fall=0;this.shake=0;this.swing=0;
  const mk=her?herHead():maskHead(),neck=sack(0),rp=rope(.74);this.head=mk.g;this.fringe=mk.fringe;this.eyes=mk.eyes;this.blink=mk.blink;this.nextBlink=2;
  if(!her)this.head.add(M(new THREE.TorusGeometry(.74,.065,14,120),rp,[0,-1.16,0],[Math.PI/2+.08,0,0]),M(new THREE.TorusGeometry(.73,.06,14,120),rp,[0,-1.05,0],[Math.PI/2-.06,0,0]),M(warp(cyl(.76,1.15,.6,64,6,true),v=>{const a=Math.atan2(v.x,v.z),k=.3-v.y;v.multiply(V(1+k*.16*Math.sin(a*9),1,1+k*.16*Math.sin(a*9)));v.y+=k*.12*Math.sin(a*6+1)}),neck,[0,-1.45,0]));
  const dirt=(c,o={})=>proc({color:c,roughness:.95,sheen:.3,sheenRoughness:.8,side:THREE.DoubleSide},{...o,height:'float f=vn(vec3(p.x*2.6+.8*p.y,p.y*1.1,p.z*2.6));return .010*vn(p*vec3(70.,24.,70.))+.010*vn(p*vec3(24.,70.,24.))+.16*f*f+.05*vn(p*vec3(9.,3.,9.));',surf:'float n=fbm(vP*2.2);C*=.55+.8*n;C=mix(C,vec3(.05,.026,.015),smoothstep(.50,.66,fbm(vP*1.7+4.))*.6);C=mix(C,vec3(.06,.006,.005),smoothstep(.60,.65,fbm(vP*2.9+9.))*.85);'});
  const gown=(o={})=>proc({color:0x0b090c,roughness:.62,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color(.10,.085,.12),side:THREE.DoubleSide},{...o,height:'float f=vn(vec3(p.x*5.,p.y*.7,p.z*5.));return .11*f*f+.004*vn(p*90.);',surf:'C*=.6+.8*fbm(vP*3.);'});
  const HIM=[[-3,1.55,1.2],[-1.2,1.72,1.34],[.4,1.86,1.36],[1.4,2.02,1.24],[1.95,2.02,1.06],[2.3,1.62,.90],[2.55,1.02,.76],[2.75,.74,.68],[2.95,.68,.64]],HER=[[-3,1.5,1.15],[-1.6,1.34,1.02],[-.5,.98,.74],[.4,1.10,.86],[1.1,1.24,.92],[1.75,1.33,.76],[2.1,1.10,.64],[2.4,.62,.52],[2.62,.47,.46],[3.05,.45,.44]],SH=her?HER:HIM;
  const shirt=her?gown():dirt(0x3a332b),torso=M(loft(SH,0,TAU,0,her?null:(v,a)=>{const k=1+.012*Math.sin(v.y*8+a*3)+.008*Math.sin(v.y*17-a*5);v.x*=k;v.z*=k}),shirt);this.drenched=shirt;
  const ap=proc({color:0x2c1a10,roughness:.45,clearcoat:.35,clearcoatRoughness:.35,side:THREE.DoubleSide},{height:'return -.006*exp(-cell(p*32.)*6.)+.08*fbm(p*2.2);',surf:'float n=fbm(vP*3.);C*=.5+1.*n;float s=smoothstep(.53-.3*uD,.6-.3*uD,fbm(vP*vec3(2.2,.9,2.2)+2.)+uD*.12*smoothstep(-.5,2.6,vP.y));C=mix(C,vec3(.075,.004,.004),s*.9);G=mix(G+.2*(n-.5),.2,s);',head:'uniform float uD;',uniforms:{uD:this.drench}});
  if(her){const lace=proc({color:0x0a080a,roughness:.5,side:THREE.DoubleSide},{height:'return .012*vn(p*40.);',surf:'vec2 q=vec2(atan(vP.x,vP.z)*9.,vP.y*13.);vec2 f=fract(q+vec2(.5*mod(floor(q.y),2.),0.))-.5;float r=length(f);if(r<.30&&r>.13&&abs(f.x*f.y)>.004)discard;'});this.body=G(torso,M(loft([[2.45,.62,.55],[2.66,.50,.49],[2.80,.49,.48]],0,TAU,.012),lace),M(ext([[0,.11],[.08,.05],[.08,-.05],[0,-.11],[-.08,-.05],[-.08,.05]],.05,.02),proc({color:0x5a1206,roughness:.08,clearcoat:1,metalness:.2}),[0,2.62,.53]))}
  else{const st=s=>M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s*.78,1.55,1.23),V(s*.80,2.05,1.0),V(s*.72,2.50,.62),V(s*.60,2.76,.1),V(s*.45,2.75,-.6)]),40,.10,8),ap,[0,0,0],[0,0,0]);
   this.body=G(torso,M(loft(HIM,-1.05,1.05,.05,(v,a)=>{v.x*=1-.42*ss(.6,1.7,v.y);v.z+=.05*Math.sin(a*6+v.y)*ss(0,-2,v.y)},-3,1.66),ap),st(-1),st(1),M(new THREE.TorusGeometry(.72,.085,12,60),shirt,[0,2.80,0],[Math.PI/2,0,0],[1,.94,1]))}
  this.body.position.set(0,1.2,-6);this.body.rotation.x=.2;
  scene.add(this.body,this.head);
  const tone={value:her?new THREE.Vector3(1.02,.74,.50):new THREE.Vector3(.80,.70,.64)},hand={uW:{value:five()},uGone:{value:five()},uSq:{value:five()},uCut:uni.uCut,uB:{value:her?.05:.42},uPale:{value:her?.25:0},uTone:tone,uNail:{value:her?new THREE.Vector4(.012,.008,.010,1):new THREE.Vector4(.12,.075,.04,.75)}},glove=skin(false,hand);this.handU=hand;
  const arm=her?gown(RESTV):proc({color:0xffffff,roughness:.6},{...RESTV,height:'return -.002*exp(-cell(p*60.)*6.)+.03*fbm(p*4.);',surf:'float a=fbm(vP*3.);C=mix(vec3(.22,.12,.08),vec3(.38,.23,.165),a);C=mix(C,vec3(.05,.03,.02),smoothstep(.55,.6,vn(vP*vec3(40.,6.,40.)))*.35);C=mix(C,vec3(.10,.005,.005),smoothstep(.57,.63,fbm(vP*3.3+2.))*.9);'});
  const palm=proc({color:0xffffff,roughness:.5,clearcoat:.2},{height:'return -.0011*exp(-cell(p*18.)*6.)+.02*fbm(p*3.);',surf:`C=mix(vec3(.25,.115,.068),vec3(.41,.225,.145),smoothstep(.25,.7,fbm(vP*1.2)))*vec3(${her?'1.02,.74,.50':'.80,.70,.64'});`});
  // forearm: thick muscle below the elbow, thin at the wrist. sleeve: rolled above the elbow
  const thin=her?.60:1,hs=this.hs=her?.98:1.22,fr=track([[.38,.44],[.52,.47],[.62,.50],[.72,.44],[.86,.32],[.96,.27],[1,.28]]),sr=track([[0,.78],[.1,.82],[.25,.75],[.40,.66],[.50,.63],[.53,.68],[.56,.69],[.575,.56],[.58,.42]]);
  const sleeve=her?arm:dirt(0x3a332b,RESTV),band=her?arm:proc({color:0x6d5f49,roughness:.95,side:THREE.DoubleSide},{height:'return .02*smoothstep(.35,.5,abs(fract(p.y*7.+.5*atan(p.x,p.z))-.5))+.006*vn(p*vec3(60.,60.,60.));',surf:'C*=.4+.9*fbm(vP*8.);C=mix(C,vec3(.10,.007,.005),smoothstep(.5,.6,fbm(vP*5.+1.))*.9);'});
  this.arms=[-1,1].map(s=>{const h=her?makeHand(glove,1):roundWrist(makeHand(glove,1)),hg=new THREE.Group(),inn=new THREE.Group();inn.add(h.mesh);h.mesh.position.set(-.16,.14,.30);if(s>0)hg.scale.x=-1;hg.add(inn);hg.scale.multiplyScalar(hs);
   const cuff=M(lathe(her?[[.27,-.20],[.225,-.02],[.205,.2],[.20,.5],[.17,.3]]:[[.29,-.13],[.315,-.05],[.315,.12],[.31,.30],[.30,.34],[.25,.2]]),band),del=M(new THREE.SphereGeometry(her?.44:.68,30,22),shirt),f=new Limb(arm,.40,1,(t,a)=>thin*fr(t)*(1+.035*Math.sin(a*2+t*7))),u=new Limb(sleeve,0,.58,(t,a,b)=>thin*(her?mix(sr(t),.66,ss(.45,.58,t)):sr(t)*mix(.86,1,ss(0,.25,t)))*(1+.022*Math.sin(t*70+a*2)*ss(.1,.3,t)*(.6+b)+.02*Math.sin(a*3+t*20)));
   const ball=M(new THREE.SphereGeometry(1,26,20),palm,[0,0,0],[0,0,0],her?[.185,.165,.24]:[.215,.150,.25]);scene.add(hg,cuff,ball,del,f.m,u.m);return{s,h,hg,cuff,ball,del,f,u,sh:V(),el:V(s*3,2,-5),p:V(s*2,.4,-2.8),x:V(-1,0,0),z:V(0,.4,-1),fix:false,soft:0,cp:null,cx:V(),cz:V(),curl:five()}});
  // neck, hidden by the sack until the endings need it
  const nk=proc({color:0xffffff,roughness:.55},{head:'uniform float uN;',uniforms:{uN:this.slit},height:'return -.002*exp(-cell(p*50.)*6.)+.03*fbm(p*5.);',surf:'float a=atan(vP.x,vP.z),n=fbm(vP*9.);C=mix(vec3(.23,.13,.085),vec3(.36,.22,.155),fbm(vP*3.));float y=vP.y-.08-.05*a*a+.05*(n-.5);float on=(1.-smoothstep(mix(-1.7,1.15,uN),mix(-1.5,1.35,uN),a))*step(.01,uN)*step(-1.35,a);float gp=on*(1.-smoothstep(.07*cos(a*1.05),.15*cos(a*1.05)+.015,abs(y)));float run=on*step(y,.04)*smoothstep(.30,.55,vn(vec3(a*7.,3.,1.))+.35*uN+y*.35);C=mix(C,vec3(.10,.003,.004),run*.95);G=mix(G,.12,run);C=mix(C,mix(vec3(.03,0.,0.),vec3(.35,.03,.025),smoothstep(.4,.7,fbm(vP*24.))),gp);G=mix(G,.08,gp);N=1.-.5*run;'});
  this.neck=M(cyl(.56,.64,1,40,12),nk);this.stump=new THREE.Group();const st=M(new THREE.SphereGeometry(.57,36,20),meat(),[0,0,0],[0,0,0],[1,.32,1]);this.stump.add(st);for(let i=0;i<26;i++){const a=Math.random()*TAU,q=.2+Math.random()*.32;this.stump.add(M(new THREE.SphereGeometry(.05+Math.random()*.07,10,8),st.material,[Math.cos(a)*q,.10+Math.random()*.08,Math.sin(a)*q],[0,0,a],[1.6,.7,.8]))}
  this.stump.add(M(cyl(.13,.15,.42,12,4),bone(),[0,.16,-.12]),M(cyl(.09,.09,.3,18,1,true),proc({color:0x8a3a34,roughness:.2,side:THREE.DoubleSide}),[0,.18,.2]));this.under=this.stump.clone();this.under.rotation.x=Math.PI;this.under.position.y=-1.02;this.under.visible=false;this.head.add(this.under);this.stump.visible=false;scene.add(this.neck,this.stump);this.skirt=this.head.children.filter(o=>o.position.y<-.9&&o!==this.under);
  this.neck.scale.x=this.neck.scale.z=her?.74:1;this.stump.scale.setScalar(her?.78:1);this.under.scale.setScalar(her?.8:1);if(her){nk.color.setRGB(1,.72,.45);this.skirt=[];this.under.position.set(0,-1.06,-.17);this.veil=veilCloth();this.veil.visible=true;this.head.add(this.veil);this.head.scale.setScalar(.92)}
  this.look=V(0,3,3);this.lean=0;this.hp=V(0,her?5.2:5.1,-5.25)}
 cover(on){if(this.veil){this.veil.visible=on;this.fringe.visible=!on;this.veil.position.set(0,0,0);this.veil.rotation.set(0,0,0);this.veil.scale.setScalar(1)}}
 reset(){this.off.set(0,0,0);this.fall=this.shake=this.swing=this.lean=0;this.headTurn.set(0,0,0);this.free=false;this.dead=false;this.nextBlink=0;this.drench.value=this.slit.value=0;this.stump.visible=this.under.visible=false;this.neck.visible=true;for(const o of this.skirt)o.visible=true;this.head.visible=true}
 grip(k,c){this.curl(k,[c*.96,c*.93,c*1.0,c*1.03,c*1.07])}
 curl(k,c){const b=this.arms[k].h.bones,q=this.arms[k].curl;for(let i=0;i<5;i++)q[i]+=(c[i]-q[i])*.35;for(let i=1;i<5;i++){const f=FING[i],v=q[i]+.018*Math.sin((this.time||0)*(2.1+i*.37)+i*1.9+k);b[f[0]].rotation.set(-1.25*v,(1-cl(v))*[0,.13,.03,-.07,-.18][i],0);b[f[1]].rotation.x=-1.45*v-.05*i*(1-cl(v));b[f[2]].rotation.x=-.85*v*(.75+.25*cl(v))}const v=q[0];b[1].rotation.set(-.35*v,-.5*v,-.1);b[2].rotation.set(-.3*v,-.6*v,0);b[3].rotation.set(-.2*v,-.7*v,0)}
 // Put a fist at p round a handle along x. z is only a hint for the forearm: the wrist lines itself up with the elbow.
 // soft > 0 makes an empty hand drift there with weight instead of snapping.
 place(k,p,x,z,soft=0,fix=false){const a=this.arms[k];a.p.copy(p);a.x.copy(x).normalize();a.z.copy(z).normalize();a.soft=soft;a.fix=fix}
 touch(k,tip,soft=9){const h=this.hs/1.22,Z=V(this.arms[k].s*.30,.62,-.72).normalize(),X=V(-1,0,0);X.addScaledVector(Z,-X.dot(Z)).normalize();const Y=V().crossVectors(Z,X);this.place(k,tip.clone().addScaledVector(Z,1.24*h).addScaledVector(Y,-.27*h).addScaledVector(X,this.arms[k].s*.30*h),X,Z,soft,true)}
 bend(a,W){const A=3.05,B=2.62,d=W.clone().sub(a.sh),L=Math.min(d.length(),A+B-.03),n=d.normalize(),c=cl((A*A+L*L-B*B)/(2*A*L),-1,1),po=V(a.s*.75,-.62,-.42);po.addScaledVector(n,-po.dot(n)).normalize();const e=a.sh.clone().addScaledVector(n,A*c).addScaledVector(po,A*Math.sqrt(1-c*c));if(e.y<.75&&e.z-this.off.z>-5)e.y=.75;return e}
 step(t,dt){
  this.time=t;const br=Math.sin(t*1.25),o=this.off,f=this.fall,sk=this.shake,j=()=>(Math.random()-.5)*sk;this.sw=(this.sw||0)+(this.swing-(this.sw||0))*Math.min(1,dt*9);
  this.body.position.set(Math.sin(t*.31)*.06+o.x+j()*.1,1.2+br*.035+o.y-f*.5,-6.35+this.lean*.75+o.z+f*.6);this.body.scale.set(1+br*.008,1,1+br*.018);this.body.rotation.set(.2+this.lean*.14+f*.95,-.16*this.sw,Math.sin(t*.31)*.015);
  if(!this.free){this.head.position.copy(this.hp).add(o).add(V(Math.sin(t*.37)*.06+j()*.16-.12*this.sw,br*.04-this.lean*.75-f*2.65+j()*.1,this.lean*1.05+f*2.0));const m=new THREE.Matrix4().lookAt(this.look,this.head.position,V(Math.sin(t*.23)*.16+.1,1,0)),q=new THREE.Quaternion().setFromRotationMatrix(m);(this.hq||=q.clone()).slerp(q,1-Math.pow(this.dead?.9:.02,dt));this.head.quaternion.copy(this.hq).multiply(new THREE.Quaternion().setFromEuler(this.headTurn))}
  for(const e of this.eyes)e.rotation.set(this.dead?-.28:Math.sin(t*2.7)*.04,Math.sin(t*1.9)*.05,0);
  if(this.dead)this.blink.value+=(.42-this.blink.value)*Math.min(1,dt*3);else{if(t>this.nextBlink){this.nextBlink=t+2.5+Math.random()*4.5;this.bt=0}this.bt=(this.bt??9)+dt;this.blink.value=.86-.86*Math.max(0,1-Math.abs(this.bt-.08)/.08)}
  // neck runs from the collar to the skull
  const base=V(0,this.her?2.75:2.62,this.her?.03:.12).applyQuaternion(this.body.quaternion).add(this.body.position),top=this.free?base.clone().add(V(0,.62,.12).applyQuaternion(this.body.quaternion)):V(0,this.her?-.70:-.48,this.her?-.34:-.06).applyQuaternion(this.hq).add(this.head.position),dn=top.clone().sub(base),L=dn.length();dn.divideScalar(L||1);this.neck.position.copy(base).addScaledVector(dn,L/2);this.neck.scale.y=L;this.neck.quaternion.setFromUnitVectors(V(0,1,0),dn);this.stump.position.copy(top);this.stump.quaternion.copy(this.neck.quaternion);this.throat=top.clone().lerp(base,.42);
  for(const a of this.arms){
   if(a.soft&&a.cp){const k=1-Math.exp(-a.soft*dt);a.cp.lerp(a.p,k);a.cx.lerp(a.x,k).normalize();a.cz.lerp(a.z,k).normalize()}else{a.cp=a.p.clone();a.cx.copy(a.x);a.cz.copy(a.z)}
   const p=a.cp;a.sh.set(a.s*(this.her?1.30:1.98),this.her?1.93:1.98,.02).applyQuaternion(this.body.quaternion).add(this.body.position);const re=p.clone().sub(a.sh),rl=re.length();a.sh.addScaledVector(re.divideScalar(rl),cl((rl-3.6)*.35,0,.85));   // the shoulder reaches too
   const Z=a.cz.clone(),X=a.cx.clone(),Y=V(),wr=V();
   for(let n=0;n<3;n++){if(!a.fix){const e=this.bend(a,n?wr:p).sub(p).normalize();e.addScaledVector(X,-e.dot(X)*.72).normalize();Z.copy(e).lerp(a.cz,.22).normalize()}X.copy(a.cx).addScaledVector(Z,-a.cx.dot(Z)).normalize();Y.crossVectors(Z,X);wr.copy(p).addScaledVector(Z,1.10*this.hs/1.22).addScaledVector(Y,.46*this.hs/1.22).addScaledVector(X,this.her?0:a.s*.072)}
   a.hg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));a.hg.position.copy(p);const e=this.bend(a,wr);a.el.copy(e);const out=e.clone().sub(a.sh.clone().add(wr).multiplyScalar(.5));if(out.lengthSq()<.01)out.set(a.s,-1,0);out.normalize();
   a.f.set(a.sh,e,wr,out);a.u.set(a.sh,e,wr,out);a.del.position.copy(a.sh);a.ball.position.copy(wr).addScaledVector(Z,-.10*this.hs);a.ball.quaternion.copy(a.hg.quaternion);a.cuff.position.copy(wr).addScaledVector(Z,this.her?-.14:.02);a.cuff.quaternion.setFromUnitVectors(V(0,1,0),Z.clone().lerp(e.clone().sub(wr).normalize(),.5).normalize())}
 }
 behead(){this.free=true;this.stump.visible=this.under.visible=true;for(const o of this.skirt)o.visible=false}
}

/* ---------- tools: each group's origin is the working point; grip/axis/fore describe where his fist goes ---------- */
export function tools(scene){
 const s=steel(),dk=steel(0x4a4c4e,.45),ash=wood(0x8c5a30),T={};
 // hammer: strikes down at the origin, handle runs back to him
 T.hammer=G(M(cyl(.21,.23,.3),s,[0,.15,0]),M(cyl(.17,.2,.18),dk,[0,.38,0]),M(new THREE.BoxGeometry(.36,.36,.36),dk,[0,.6,0]),M(ext([[-.16,0],[.16,0],[.13,.35],[.1,.75,-.02,.95],[-.05,.9],[-.1,.5]],.1),dk,[0,.75,0],[-.0,Math.PI/2,0]),M(warp(cyl(.095,.125,3.3,20,20),v=>{v.x*=1+.18*Math.sin(v.y*2);v.z*=1.25}),ash,[0,.6,-1.62],[-Math.PI/2,0,0]));
 T.hammer.userData={grip:V(0,.6,-2.55),x:V(0,0,-1),z:V(-.55,.6,-.5)};
 T.nail=G(M(cyl(.035,.03,.95,12),s,[0,.475,0]),M(cyl(.1,.09,.035,18),s,[0,.96,0]),M(cyl(.03,.002,.14,12),s,[0,-.07,0]));
 // knife: edge down at the origin, blade along x, handle toward -x
 const bl=ext([[-1.2,.0],[1.0,0],[1.55,.12,1.75,.5],[-1.2,.52]],.012,.012);T.knife=G(M(bl,steel(0xa3a7a9,.22)),M(new THREE.BoxGeometry(.12,.5,.13),dk,[-1.24,.27,0]),M(warp(cyl(.13,.12,1.25,18,16),v=>{v.z*=.72;v.x*=1.2+.14*Math.sin(v.y*5)}),ash,[-1.9,.33,0],[0,0,Math.PI/2]),...[-1.6,-1.95,-2.3].map(x=>M(cyl(.035,.035,.23,12),s,[x,.33,0],[Math.PI/2,0,0])));
 T.knife.userData={grip:V(-1.9,.33,0),x:V(-1,0,0),z:V(-.3,.55,-.9)};
 // pliers: jaws close on the origin, handles run back along -z
 const half=k=>{const g=G(M(ext([[0,.0],[.0,.13],[.42,.22],[.78,.24],[.98,.06],[.78,-.08],[.6,.02]],.16,.02),s,[0,.02,.12],[0,Math.PI/2,0]),M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.02,-.72),V(0,-.2,-1.05),V(0,-.32,-1.6),V(0,-.24,-2.5)]),30,.085,12),proc({color:0x6b0f0c,roughness:.5,clearcoat:.4},{height:'return .006*fbm(p*20.);',surf:'C*=.4+1.1*fbm(vP*5.);'})));for(let i=0;i<7;i++)g.add(M(new THREE.BoxGeometry(.16,.02,.022),dk,[0,.015,.09-i*.06]));const o=G(g);g.position.z=.85;if(k<0)o.scale.y=-1;o.position.z=-.85;return o};
 const a=half(1),b=half(-1);T.pliers=G(a,b,M(cyl(.14,.14,.26,20),dk,[0,0,-.85],[0,0,Math.PI/2]));T.pliers.userData={jaw:o=>{a.rotation.x=-o*.32;b.rotation.x=o*.32},grip:V(0,0,-2.55),x:V(0,0,-1),z:V(-.6,.6,-.4)};
 // bolt cutters: jaws close sideways on the origin, long handles
 const bc=k=>{const g=G(M(ext([[.02,.16],[.02,-.1],[.1,-.32],[.34,-.5],[.42,-.95],[.05,-1.0],[.0,-.55]],.13,.02),steel(0x3a3c3e,.35),[0,0,0]),M(new THREE.BoxGeometry(.19,.72,.17),dk,[.44,-1.1,0],[0,0,.42]),M(cyl(.085,.085,2.3,16),proc({color:0x4c100a,roughness:.5},{height:'return .004*fbm(p*20.);',surf:'C*=.35+1.1*fbm(vP*4.);'}),[.72,-2.3,0],[0,0,.16]),M(cyl(.12,.12,.9,18),leather(0x141414),[.90,-3.35,0],[0,0,.16]));const o=G(g);g.position.y=.8;o.position.y=-.8;o.scale.x=k;return o};
 const c=bc(1),d=bc(-1),cg=G(c,d,M(cyl(.13,.13,.24,18),s,[0,-.8,0],[Math.PI/2,0,0]));cg.rotation.x=Math.PI/2;T.cutters=G(cg);T.cutters.userData={jaw:o=>{c.rotation.z=-o*.38;d.rotation.z=o*.38;const x=.9-o*.38*2.5;T.cutters.userData.grip.x=-x;T.cutters.userData.grip2.x=x},two:true,grip:V(-.6,0,-3.25),grip2:V(.6,0,-3.25),x:V(0,0,-1),x2:V(0,0,1),z:V(-.8,.5,-.3),z2:V(.8,.5,-.3)};
 // drill: bit tip at the origin, body back along -z
 const hel=new THREE.CatmullRomCurve3([...Array(60)].map((_,i)=>V(Math.cos(i*.62)*.032,Math.sin(i*.62)*.032,-.05-i*.0155)));const bit=G(M(cyl(.024,.024,1,12),s,[0,0,-.55],[Math.PI/2,0,0]),M(new THREE.TubeGeometry(hel,180,.016,6),s),M(cyl(.002,.045,.1,12),s,[0,0,0],[Math.PI/2,0,0]),M(cyl(.12,.2,.42,24),dk,[0,0,-1.2],[Math.PI/2,0,0]),M(cyl(.21,.21,.2,8),dk,[0,0,-1.45],[Math.PI/2,0,0]));
 const cs=proc({color:0x5a4a16,roughness:.5,clearcoat:.3},{height:'return .006*fbm(p*14.);',surf:'float n=fbm(vP*4.);C*=.4+1.1*n;C=mix(C,vec3(.04,.03,.025),smoothstep(.55,.62,fbm(vP*7.)));'});
 T.drill=G(bit,M(warp(cyl(.33,.3,1.5,28,8),v=>{if(v.y>.6)v.multiply(V(.9,1,.9))}),cs,[0,0,-2.3],[Math.PI/2,0,0]),M(cyl(.36,.36,.12,28),leather(0x111111),[0,0,-1.62],[Math.PI/2,0,0]),M(ext([[-.2,0],[.22,0],[.16,-1.1],[-.28,-1.1]],.22,.05),leather(0x15130f),[0,-.15,-2.5],[0,Math.PI/2,0]));T.drill.userData={bit,grip:V(0,-.75,-2.5),x:V(0,-1,0),z:V(-.25,.0,-1)};
 for(const k in T){T[k].visible=false;scene.add(T[k])}return T;
}
export{V,M,G,cyl,ext,lathe,warp,cloth,steel,leather,wood,FING};
