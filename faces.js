// The two faces: the player's own head, sculpted from anatomical profiles, and his burlap mask with real eyes behind it.
import * as THREE from 'three';
import {V,M,G,cyl,warp,proc,meat,bone,cl,mix,ss} from './world.js';
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),gs=(x,a,s)=>Math.exp(-(((x-a)/s)**2)),m4=new THREE.Matrix4();
const curve=(pts)=>x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;return mix(pts[i][1],pts[i+1][1],ss(pts[i][0],pts[i+1][0],x))};
const smax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
// one thin strand, 1 long, bending back towards -z
const strand=(r,bend)=>warp(new THREE.CylinderGeometry(r*.25,r,1,3,3,true).translate(0,.5,0),v=>{v.z-=v.y*v.y*bend;v.x+=Math.sin(v.y*3)*.02});
const along=(o,p,dir,nrm,l,w=1)=>{const d=dir.clone().normalize(),z=nrm.clone().addScaledVector(d,-nrm.dot(d)).normalize();o.position.copy(p);o.quaternion.setFromRotationMatrix(m4.makeBasis(V().crossVectors(d,z),d,z));o.scale.set(w,l,l);o.updateMatrix()};
const eyeball=(r,iris,extra='')=>M(new THREE.SphereGeometry(r,40,30),proc({color:0xffffff,roughness:.09,clearcoat:1,clearcoatRoughness:.03},{surf:`vec3 p=vP/${r.toFixed(3)};float q=length(p.xy)+step(p.z,0.)*9.,a=atan(p.y,p.x);C=vec3(.44,.38,.31);
 float v=1.-abs(2.*vn(vec3(a*3.2,q*3.,2.)+.6*vn(p*9.))-1.);C=mix(C,vec3(.36,.05,.03),smoothstep(.86,.99,v)*smoothstep(.45,.9,q)*.8);C=mix(C,vec3(.32,.09,.06),smoothstep(.55,1.1,q)*.55);
 float f=vn(vec3(cos(a)*11.,sin(a)*11.,q*3.))*.6+vn(vec3(cos(a)*26.,sin(a)*26.,q*5.))*.4;vec3 ir=${iris}*(.45+1.25*f);ir=mix(ir,vec3(.16,.11,.05),smoothstep(.30,.19,q)*.6);C=mix(C,ir,smoothstep(.485,.455,q));C=mix(C,vec3(.012),smoothstep(.40,.47,q)*smoothstep(.52,.47,q)*.8);C=mix(C,vec3(.002),smoothstep(.205,.185,q));
 C*=mix(.28,1.,smoothstep(.62,.02,p.y));${extra}`}));

/* ---------- your head ---------- */
const HW=curve([[-1,.60],[-.8,.69],[-.52,.735],[-.1,.745],[.4,.84],[1,.90]]),HF=curve([[-1,1.55],[-.82,1.30],[-.4,.895],[0,.845],[.35,.90],[.7,.96],[1,1.0]]),HB=curve([[-1,.35],[-.7,.52],[-.35,.80],[.2,1.02],[1,1.0]]);
const EX=.305,EY=.02,EZ=.585,ER=.132,LR=.149;
function detail(x,Y){const a=Math.abs(x),s=x>0?1:-1;let d=0;
 d+=.060*gs(Y,.225,.075)*gs(a,.27,.20)+.022*gs(Y,.52,.16)*gs(a,.24,.2)-.018*gs(Y,.36,.06);                                  // brow, forehead
 d-=.115*gs(a,.30,.165)*gs(Y,.055,.125)+.060*gs(a,.135,.055)*gs(Y,.07,.09);                                                // sockets
 d+=.052*gs(a,.47,.15)*gs(Y,-.17,.11)-.060*gs(a,.43,.13)*gs(Y,-.50,.17)-.030*gs(a,.70,.10)*gs(Y,.18,.18);                 // cheekbone, hollow, temple
 const n=ss(.20,-.32,Y)*ss(-.425,-.36,Y);d+=(.045+.140*n**1.15)*gs(x,.012*Math.sin(Y*8),.060+.046*n)*ss(-.44,-.37,Y)*ss(.30,.10,Y)+.022*gs(x,0,.07)*gs(Y,-.03,.06);
 d+=.040*gs(x,0,.055)*gs(Y,-.345,.05)+.095*gs(a,.112,.040)*gs(Y,-.350,.048)-.030*gs(a,.155,.022)*gs(Y,-.35,.05)-.13*gs(a,.058,.027)*gs(Y,-.412,.020); // tip, wings, nostrils
 d-=.030*gs(a,.175+.42*Math.max(0,-.36-Y),.026)*ss(-.33,-.42,Y)*ss(-.76,-.56,Y);                                         // smile line
 d+=.050*gs(x,0,.25)*gs(Y,-.62,.17)-.014*gs(x,0,.022)*gs(Y,-.49,.05);
 const mw=.185,m=cl(1-(x/mw)**2),up=-.602+.012*gs(a,.045,.03)+.02*(1-m)-.02*(1-m)*s*.5,lo=-.655-.052*m;
 d+=.050*gs(Y,up+.030,.026)*Math.sqrt(m)+.062*gs(Y,lo-.034,.030)*Math.sqrt(m)*gs(x,0,.17);if(m>0)d-=.24*ss(lo-.008,lo+.016,Y)*ss(up+.008,up-.014,Y)*ss(0,.12,m); // lips and the open mouth
 d+=-.045*gs(x,0,.16)*gs(Y,-.805,.036)+.085*gs(x,0,.17)*gs(Y,-.94,.10)-.012*gs(x,0,.02)*gs(Y,-.95,.05);
 return d}
function front(s,c,y){const r=Math.sqrt(Math.max(0,1-y*y)),x=HW(y)*r*s,Y=y*1.17;let z=r*HF(y)*c**.80+detail(x,Y)*ss(.05,.42,c);for(const e of[-1,1]){const q=(x-e*EX)**2+(Y-EY)**2;if(q<LR*LR)z=smax(z,EZ+Math.sqrt(LR*LR-q),.045)}return z}
const onFace=(x,Y)=>{const y=Y/1.17,s=cl(x/(HW(y)*Math.sqrt(1-y*y)),-1,1);return V(x,Y,front(s,Math.sqrt(1-s*s),y))};
const HAIRLINE='mix(-.36+.55*smoothstep(-.42,-.05,p.z),.60+.10*smoothstep(.10,.34,abs(p.x))-.42*smoothstep(.44,.62,abs(p.x)),smoothstep(-.12,.16,p.z))';
const hairY=p=>mix(-.36+.55*ss(-.42,-.05,p.z),.60+.10*ss(.10,.34,Math.abs(p.x))-.42*ss(.44,.62,Math.abs(p.x)),ss(-.12,.16,p.z));
const FLESH=`vec3 sk(vec3 p,float a,float n){vec3 c=mix(vec3(.285,.175,.125),vec3(.385,.265,.205),smoothstep(.25,.7,a));c*=.86+.28*n;c=mix(c,c*vec3(1.16,.70,.62),.55*smoothstep(.5,.75,vn(p*5.3+3.)));c=mix(c,vec3(.12,.055,.035),smoothstep(.80,.86,vn(p*23.))*.55);return c;}`;
// hair: strands grouped in wet clumps that fall away from the crown
 export function hair({N=9500,len=1,tint=[.040,.025,.016],bloody=.10,post=null}){const o=new THREE.Object3D(),c=new THREE.Color(),hm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.38}),hr=new THREE.InstancedMesh(strand(.0082,.34),hm,N);hr.frustumCulled=false;
 const root=(u)=>{const y=u.y,r=Math.sqrt(Math.max(1e-6,1-y*y)),s=u.x/r,q=u.z/r;return V(HW(y)*r*s,y*1.17,q>0?front(s,q,y):-r*HB(y)*(-q)**.92)};
 const pick=()=>{for(;;){const u=V(R(-1,1),R(-.5,1),R(-1,1)),l=u.length();if(l>1||l<.1)continue;u.divideScalar(l);if(Math.random()<.10){u.set(R(-.4,.4),1,R(-.6,.35)).normalize()}const p=root(u);if(p.y>hairY(p)+R(-.05,.05)&&!(Math.abs(p.x)>.55&&p.y<.12&&p.z>-.28))return[u,p]}};
 const crown=V(.10,1.12,-.34),fall=(p,n)=>{const d=p.clone().sub(crown);d.addScaledVector(n,-d.dot(n));d.normalize();d.y-=.45;if(p.z>.1){d.x+=.55*(p.x>-.14?1:-1);d.z+=.12}d.addScaledVector(n,-d.dot(n)*.9);return d.normalize()};
 const clumps=[...Array(430)].map(()=>{const[u,p]=pick(),n=V(p.x/.7,p.y/1.37,p.z).normalize(),d=fall(p,n).add(V(R(-.35,.35),R(-.25,.2),R(-.35,.35))).normalize();return{p,d,n,l:mix(.24,.50,ss(-.1,.7,p.y))*R(.75,1.25)*len,t:Math.random(),red:bloody&&p.y<.1||Math.random()<bloody}});
 for(let i=0;i<N;i++){const[,p]=pick();let b=clumps[0],bd=9;for(const q of clumps){const e=q.p.distanceToSquared(p);if(e<bd){bd=e;b=q}}const n=V(p.x/.7,p.y/1.37,p.z).normalize(),l=b.l*R(.75,1.1),tip=b.p.clone().addScaledVector(b.d,l).lerp(p.clone().addScaledVector(b.d,l),.45),d=tip.sub(p);d.addScaledVector(n,-d.dot(n)*.9+R(.05,.20)*l).normalize().add(V(R(-.14,.14),R(-.14,.14),R(-.14,.14)));if(post)post(p);along(o,p.addScaledVector(n,-.006),d,n,l,R(.7,1.4));hr.setMatrixAt(i,o.matrix);const k=R(.6,1.3)*(.7+.6*b.t);hr.setColorAt(i,b.red?c.setRGB(.060*k,.007*k,.006*k):c.setRGB(tint[0]*k,tint[1]*k,tint[2]*k))}return hr}
export function yourHead(){
 const geo=warp(new THREE.SphereGeometry(1,240,200),v=>{const y=cl(v.y,-1,1),r=Math.sqrt(Math.max(1e-9,1-y*y)),s=v.x/r,c=v.z/r;if(r<1e-4){v.set(0,y*1.17,0);return}v.set(HW(y)*r*s,y*1.17,c>0?front(s,c,y):-r*HB(y)*(-c)**.92)});
 const open='float ax=abs(p.x),ex=(ax-.305)/.124,tt=1.-ex*ex,ey=p.y-.022-.010*ex,o=p.x>0.?.80:.55;float lid=max(ey-.060*tt*o,-ey-.036*tt);';
 const sk=proc({color:0xffffff,roughness:.5,clearcoat:.12,clearcoatRoughness:.5,sheen:.35,sheenRoughness:.5,sheenColor:new THREE.Color(.42,.13,.08)},{head:FLESH,pre:`{vec3 p=vP;${open}if(p.z>.35&&tt>0.&&lid<0.)discard;}`,
  height:`float ax=abs(p.x),h=-.0013*exp(-cell(p*62.)*6.)+.0050*fbm(p*15.);float f=smoothstep(.2,.5,p.z);
   h-=.0032*f*vn(p*vec3(5.,3.,5.)+7.)*smoothstep(.55,1.,sin(p.y*58.+7.*vn(p*vec3(3.2,1.5,3.))+1.6*vn(p*17.)))*smoothstep(.30,.40,p.y)*smoothstep(.62,.50,p.y);vec2 e=vec2(ax-.46,p.y-.01);h-=.0006*f*smoothstep(.5,1.,sin(atan(e.y,e.x)*11.+4.*vn(p*11.)))*smoothstep(.15,.05,length(e))*step(0.,e.x);
   h-=.0070*f*exp(-pow((p.y+.105+.10*(ax-.30)*(ax-.30)*6.)/.013,2.))*smoothstep(.17,.08,abs(ax-.30));h-=.0080*f*exp(-pow((p.y-.118+1.1*(ax-.31)*(ax-.31))/.010,2.))*smoothstep(.16,.10,abs(ax-.31));
   float lp=smoothstep(.20,.12,ax)*smoothstep(.115,.07,abs(p.y+.64))*f;h+=lp*.0060*vn(vec3(p.x*75.,p.y*9.,1.));return h;`,
  surf:`vec3 p=vP;${open}float a=fbm(p*3.),n=fbm(p*12.),f=smoothstep(.2,.55,p.z);C=sk(p,a,n);
   C=mix(C,C*vec3(1.18,.72,.66),f*(.75*exp(-pow(p.x/.13,2.)-pow((p.y+.30)/.12,2.))+.35*exp(-pow((ax-.42)/.16,2.)-pow((p.y+.22)/.14,2.))));
   C=mix(C,vec3(.255,.215,.215),.42*smoothstep(.05,-.9,p.y));                                                                  // blood has left the face
   float so=f*exp(-pow((ax-.29)/.165,2.)-pow((p.y-.005)/.115,2.));C=mix(C,vec3(.135,.070,.078),so*.62);
   float jaw=smoothstep(-.42,-.60,p.y+.10*n-.10*smoothstep(.3,.6,ax))*smoothstep(-.35,.05,p.z)+f*exp(-pow(p.x/.17,2.)-pow((p.y+.505)/.05,2.));float dotz=smoothstep(.62,.80,vn(p*vec3(85.,70.,85.)));C=mix(C,vec3(.10,.085,.082),clamp(jaw,0.,1.)*(.22+.55*dotz));
   float mw=clamp(1.-pow(p.x/.185,2.),0.,1.),lp=f*smoothstep(0.,.10,mw)*smoothstep(-.755,-.725,p.y)*smoothstep(-.545,-.565,p.y-.018*exp(-pow((ax-.05)/.035,2.)));C=mix(C,mix(vec3(.20,.095,.10),vec3(.26,.14,.13),n),lp*.9);G=mix(G,.34,lp);
   float mo=f*smoothstep(.02,.12,mw)*smoothstep(-.655-.052*mw-.012,-.655-.052*mw+.014,p.y)*smoothstep(-.592,-.612,p.y);C=mix(C,vec3(.022,.004,.004),mo);G=mix(G,.2,mo);
   C=mix(C,vec3(.03,.008,.007),f*exp(-pow((ax-.058)/.024,2.)-pow((p.y+.412)/.018,2.)));
   float rim=f*smoothstep(.020,.002,lid)*step(-.25,tt);C=mix(C,vec3(.24,.075,.065),rim*.85);G=mix(G,.16,rim);
   float hl=smoothstep(-.03,.09,p.y-(${HAIRLINE})+.16*(n-.5));C=mix(C,vec3(.022,.014,.010),hl*.93);float br=f*exp(-pow((p.y-.232-.05*sin((ax-.12)*7.))/.026,2.))*smoothstep(.10,.15,ax)*smoothstep(.50,.42,ax);C=mix(C,vec3(.05,.032,.022),br*.55);
   G=mix(.46+.20*(a-.5)-.10*f*exp(-pow(p.x/.16,2.)),1.,hl);
   float bl=exp(-pow((ax-.060-.012*sin(p.y*30.))/.020,2.))*step(p.y,-.40)*step(-.57,p.y)*f;bl+=f*exp(-pow((p.x-.135-.035*sin(p.y*8.))/(.026+.02*n),2.))*smoothstep(-.66,-.70,p.y);bl+=.9*f*exp(-pow((p.x+.02+.03*sin(p.y*11.))/(.040*n+.012),2.))*smoothstep(-.70,-.74,p.y);
   bl+=f*exp(-pow((p.x-.21+.13*(.6-p.y)+.02*sin(p.y*17.))/(.030*n+.008),2.))*smoothstep(-.02,.12,p.y);bl+=smoothstep(.635,.665,fbm(p*4.6+6.))+smoothstep(.80,.83,vn(p*13.+4.))*.9;bl+=smoothstep(-.86,-1.06,p.y+.35*(n-.5));bl=clamp(bl,0.,1.);
   float th=smoothstep(.25,.8,bl+n*.35);C=mix(C,mix(vec3(.21,.030,.020),mix(vec3(.13,.006,.005),vec3(.045,.002,.002),n),th),bl*.92);G=mix(G,.13+.18*(1.-th),bl);N=1.-.45*bl;`});
 const g=G(M(geo,sk)),o=new THREE.Object3D(),c=new THREE.Color();
 for(const s of[-1,1]){const e=G(eyeball(ER,'vec3(.16,.19,.17)','C=mix(C,vec3(.30,.30,.28),.22);'));e.position.set(s*EX,EY,EZ);e.rotation.set(s>0?-.20:-.27,s*.13-.05,0);g.add(e);
  // ear: a dished oval with a folded rim
  const ear=M(warp(new THREE.SphereGeometry(1,56,40),v=>{const q=Math.hypot(v.x,v.y),out=v.z>0?1:0,low=ss(-.35,-1,v.y),an=Math.atan2(v.y,v.x);let z=v.z*.040;if(out)z+=.050*gs(q,.86,.10)*(1-low)+.030*gs(q,.55,.10)*ss(-.4,.3,v.y)-.070*gs(Math.hypot(v.x-.15,v.y+.05),.0,.34)+.035*gs(v.x,.62,.14)*gs(v.y,-.12,.2);v.set(v.x*.165*(1-.38*low),v.y*.275,z+.012*Math.sin(an*3))}),sk.clone());
  ear.material=proc({color:0xffffff,roughness:.5,clearcoat:.2,side:THREE.DoubleSide},{head:FLESH,height:'return -.0012*exp(-cell(p*62.)*6.)+.004*fbm(p*20.);',surf:'float n=fbm(vP*12.);C=sk(vP,fbm(vP*6.),n)*vec3(1.05,.80,.76);C*=mix(.35,1.,smoothstep(-.045,.03,vP.z));float b=smoothstep(.60,.64,fbm(vP*7.+3.));C=mix(C,vec3(.10,.005,.004),b*.9);G=mix(G,.15,b);'});
  ear.position.set(s*.775,-.10,-.09);ear.rotation.set(0,s*(Math.PI/2-.42),s*-.12,'YXZ');if(s<0)ear.scale.x=-1;ear.material.side=THREE.DoubleSide;g.add(ear)}
 // teeth and tongue, just inside the lips
 const te=proc({color:0x8f8264,roughness:.22,clearcoat:.8},{surf:'C*=.75+.5*fbm(vP*30.);C=mix(C,vec3(.16,.012,.010),smoothstep(.46,.62,fbm(vP*22.+2.))*.85);C=mix(C,vec3(.12,.03,.02),smoothstep(.012,.035,vP.y));'}),tz=onFace(0,-.575).z-.075;
 for(let i=0;i<8;i++){const x=(i-3.5)*.043,w=[.8,.95,1,1.3,1.3,1,.95,.8][i];g.add(M(new THREE.SphereGeometry(.0235,14,10),te,[x+R(-.002,.002),-.602+R(-.004,.003),tz-x*x*3.0],[-.12,-x*4,R(-.06,.06)],[w*.92,1.5,.6]))}
 for(let i=0;i<8;i++){const x=(i-3.5)*.034;g.add(M(new THREE.SphereGeometry(.02,12,8),te,[x,-.692+R(-.003,.003),tz-.03-x*x*3.4],[.15,-x*4,R(-.1,.1)],[.85,1.3,.6]))}
 g.add(M(new THREE.SphereGeometry(.1,28,18),proc({color:0x3a1214,roughness:.25,clearcoat:.8},{height:'return .006*vn(p*70.);',surf:'C*=.6+.9*fbm(vP*18.);'}),[.01,-.672,tz-.10],[.2,0,0],[1.05,.30,1]));
 g.add(hair({}));
 // brows, lashes
 const bn=460,ln=130,fx=new THREE.InstancedMesh(strand(.0036,.25),new THREE.MeshStandardMaterial({color:0x1b110b,roughness:.6}),bn+ln);fx.frustumCulled=false;
 for(let i=0;i<bn;i++){const s=i%2?1:-1,t=Math.random(),x=s*mix(.115,.475,t),y=.225+.052*Math.sin(t*2.5)-.02*t+R(-.024,.024)*(1-.55*t),p=onFace(x,y);along(o,p,V(s*(.25+.9*t),.75-1.0*t+R(-.2,.2),.18),V(0,.1,1),R(.05,.085));fx.setMatrixAt(i,o.matrix)}
 for(let i=0;i<ln;i++){const s=i%2?1:-1,q=R(-.92,.95),up=i%5>0,k=1-q*q,op=s>0?.80:.55,y=.022+.010*q+(up?.060*k*op:-.036*k),x=s*(EX+q*.124),dd=(x-s*EX)**2+(y-EY)**2,p=V(x,y,EZ+Math.sqrt(Math.max(.001,LR*LR-dd))+.004);along(o,p,V(s*q*.7,up?-.10+.25*Math.random():-.5,.9),V(0,up?1:-1,.2),up?R(.05,.075):R(.022,.035),.8);fx.setMatrixAt(bn+i,o.matrix)}g.add(fx);
 // torn neck
 const mt=meat(),nk=M(warp(cyl(.45,.50,.80,96,24,true),v=>{const a=Math.atan2(v.x,v.z);const k=.05*gs(Math.abs(a),.55,.22)+.035*gs(a,0,.16)*gs(v.y,.05,.12);v.x*=1+k;v.z*=1+k;if(v.y<-.25)v.y+=.10*Math.sin(a*7)+.06*Math.sin(a*17+1)+.03*Math.sin(a*31)}),proc({color:0xffffff,roughness:.5,clearcoat:.3,side:THREE.DoubleSide},{head:FLESH,height:'return -.0012*exp(-cell(p*62.)*6.)+.005*fbm(p*12.)-.003*smoothstep(.6,1.,sin(p.y*30.+7.*vn(p*3.)));',surf:'float n=fbm(vP*12.);C=sk(vP,fbm(vP*3.),n)*vec3(.88,.86,.88);float b=smoothstep(.10,-.16,vP.y+.55*(vn(vec3(atan(vP.x,vP.z)*7.,1.,2.))-.5)+.2*(n-.5));C=mix(C,mix(vec3(.15,.006,.005),vec3(.05,.002,.002),n),b*.95);G=mix(G,.12,b);if(!gl_FrontFacing){C=vec3(.12,.008,.006)*(.5+n);G=.15;}'}),[0,-1.06,-.17]);
 g.add(nk,M(new THREE.SphereGeometry(.45,40,20),mt,[0,-1.36,-.17],[0,0,0],[1,.25,1]),M(cyl(.10,.12,.3,14),bone(),[0,-1.42,-.30]));
 for(let i=0;i<34;i++){const a=R(0,TAU),q=R(.30,.48);g.add(M(new THREE.SphereGeometry(R(.025,.075),12,8),mt,[Math.cos(a)*q,-1.40+R(-.07,.06),-.17+Math.sin(a)*q],[R(-.4,.4),0,R(-.4,.4)],[.7,R(1.2,2.6),.7]))}
 g.visible=false;return g}

/* ---------- his mask ---------- */
// plain-weave burlap: threads pass over and under, and fade to flat cloth before they can shimmer
const WEAVE=`vec2 W0;float WK;void wset(vec3 p){W0=1.7*vec2(vn(p*2.9),vn(p*3.3+9.));WK=1.-smoothstep(.25,.70,39.*length(fwidth(p))*.75);}
vec3 wv(vec3 p){vec2 q=vec2(atan(p.x,p.z)*.96,p.y)*39.+W0;float k=WK;vec2 i=floor(q),f=fract(q)-.5;
 float s=mod(i.x+i.y,2.)*2.-1.,a=.33+.20*h13(vec3(i.x,1.,3.)),b=.33+.20*h13(vec3(i.y,7.,2.));float u=clamp(1.-pow(abs(f.x)/a,2.),0.,1.)*(.62+.38*s*cos(3.1416*f.y)),v=clamp(1.-pow(abs(f.y)/b,2.),0.,1.)*(.62-.38*s*cos(3.1416*f.x));
 return vec3(mix(.62,max(u,v),k),u>v?h13(vec3(i.x,4.,1.)):h13(vec3(i.y,2.,8.)),k);}`;
export const sack=mask=>proc({color:0xffffff,roughness:.97,side:mask?THREE.FrontSide:THREE.DoubleSide},{pre:'wset(vP);',head:`const float MASK=${mask}.;`+WEAVE,
 height:'vec3 w=wv(p);return .0088*w.x+.0022*w.z*vn(p*120.)+.034*vn(p*3.4)+.020*vn(p*vec3(15.,4.,15.));',
 surf:`vec3 p=vP,w=wv(p);float d=fbm(p*2.6),n=fbm(p*9.);C=mix(vec3(.20,.135,.072),vec3(.335,.245,.145),d)*(.72+.56*w.y);C*=.22+1.05*w.x;C*=.72+.5*n;G=.97;
  if(p.z>0.&&MASK>.5){vec2 q=vec2(abs(p.x)-.40,p.y-.12+.05*sign(p.x));float eh=length(q*vec2(1.,1.22))+(fbm(p*9.)-.47)*.13+(vn(vec3(atan(q.y,q.x)*9.,1.,1.))-.5)*.030;if(eh<.182)discard;C=mix(C,vec3(.045,.018,.011),smoothstep(.40,.17,eh)*.82);
   float my=p.y+.62+.06*cos(p.x*5.);float sl=smoothstep(.030,.008,abs(my))*smoothstep(.50,.44,abs(p.x));C=mix(C,vec3(.010,.004,.003),sl);C=mix(C,vec3(.060,.008,.006),smoothstep(.55,.0,abs(p.x))*smoothstep(-.42,-.85,p.y+.35*n)*.60);}
  float g=smoothstep(.2,-.9,p.y)*.35+smoothstep(.55,1.3,p.y)*.30;C*=1.-g;                                                       // grease and dirt
  float s=fbm(p*2.7+8.),b=smoothstep(.555,.60,s),rg=smoothstep(.535,.56,s)*(1.-smoothstep(.57,.62,s));C=mix(C,vec3(.072,.011,.007)*(.45+.9*w.x),b*.90);C=mix(C,vec3(.05,.012,.007),rg*.6);G=mix(G,.62,b);`});
export function maskHead(){
 const hd=warp(new THREE.SphereGeometry(1,200,150),v=>{const a=Math.atan2(v.x,v.z),y=v.y,low=ss(-.2,-1,y),x0=v.x;let r=1+.034*Math.sin(a*5+y*4)*(1-y)*.5+.055*Math.sin(a*11-y*3+Math.sin(a*3))*ss(-.45,-.95,y)+.016*Math.sin(a*17+y*13);v.x*=(.90-.17*low)*r;v.z*=(1.0-.18*low)*r;v.y=y*1.30;
  if(v.z>0){const ax=Math.abs(v.x),Y=y,sg=Math.sign(v.x);let d=.15*gs(v.x,0,.14+.05*ss(.2,-.2,Y))*gs(Y,-.07,.21)+.075*gs(Y,.34,.12)*gs(ax,.30,.34)-.16*gs(ax,.40,.21)*gs(Y,.09,.17)+.05*gs(ax,.50,.18)*gs(Y,-.20,.14)-.075*gs(ax,.42,.16)*gs(Y,-.42,.15)+.075*gs(v.x,0,.26)*gs(Y,-.76,.12)-.055*gs(Y,-.475-.045*Math.cos(v.x*5),.030)*ss(.52,.40,ax);
   d+=.022*Math.sin((ax*1.1+Y*1.7)*26)*gs(ax,.42,.22)*gs(Y,-.24,.16)+.020*Math.sin((Y*1.4-ax*.5)*30+sg)*gs(ax,.18,.16)*gs(Y,.30,.12)+.018*Math.cos(v.x*48)*gs(Y,-.48,.075)*ss(.52,.40,ax);v.z+=d*ss(0,.35,v.z)}
  const sg=Math.sign(x0);if(y>.60){const k=(y-.60)/.40,c=gs(Math.abs(x0),.50,.2)*k;v.x+=c*sg*(sg>0?.05:.11)+k*k*.06;v.y+=c*(sg>0?.02:.11);v.z+=k*.05*Math.sin(a*4)}});
 const ps=hd.attributes.position,at=(x,y)=>{let b=V(),bd=9;for(let i=0;i<ps.count;i++){if(ps.getZ(i)<.1)continue;const d=(ps.getX(i)-x)**2+(ps.getY(i)-y)**2;if(d<bd){bd=d;b=V().fromBufferAttribute(ps,i)}}return b};
 const g=new THREE.Group(),blink={value:1},eyes=[];g.add(M(hd,sack(1)),M(new THREE.SphereGeometry(.80,32,24),new THREE.MeshStandardMaterial({color:0x050302,roughness:1}),[0,.05,-.16],[0,0,0],[1,1.25,.90]));
 // scarred skin and working eyelids behind each hole
 const lidm=proc({color:0xffffff,roughness:.42,clearcoat:.35,clearcoatRoughness:.4},{uniforms:{uL:blink},head:'uniform float uL;'+FLESH,pre:'{float x=vP.x/.118,t=1.-x*x,y=vP.y+.012*x;if(t>0.&&y<(-.045+.103*uL)*t&&y>-.045*t)discard;}',
  height:'float r=length(vP.xy);return .010*fbm(p*14.)-.0014*exp(-cell(p*55.)*6.)-.0055*smoothstep(.6,1.,sin(length(p.xy*vec2(1.,1.5))*105.+5.*vn(p*8.)))*smoothstep(.10,.16,r)-.008*exp(-pow((p.y-.098+2.2*p.x*p.x)/.010,2.));',
  surf:'vec3 p=vP;float n=fbm(p*14.),x=p.x/.118,t=1.-x*x,y=p.y+.012*x,e=max(y-(-.045+.103*uL)*t,-y-.045*t);C=sk(p+3.,fbm(p*5.),n)*vec3(.82,.60,.55);C=mix(C,vec3(.20,.055,.045),smoothstep(.45,.62,fbm(p*7.+5.))*.7);C=mix(C,vec3(.10,.035,.035),exp(-pow(length(p.xy*vec2(1.,1.3))/.15,2.))*.55);float rim=smoothstep(.020,.002,e)*step(-.3,t);C=mix(C,vec3(.27,.055,.045),rim);G=mix(.44,.14,rim);C*=smoothstep(.31,.17,length(p.xy))*.9+.1;'});
 for(const s of[-1,1]){const x=s*.40,y=.12-.05*s,z=at(x,y).z-.205,e=G(eyeball(.125,'vec3(.23,.27,.28)','C=mix(C,C*vec3(.95,.74,.55),.55);'));e.position.set(x,y,z);const lid=M(warp(new THREE.PlaneGeometry(.66,.60,60,54),v=>{const q=Math.hypot(v.x,v.y),R0=.140;v.z=smax(q<R0?Math.sqrt(R0*R0-q*q):-1,.045+.035*gs(v.y,.17,.06)-.35*Math.max(0,q-.16),.05)}),lidm,[x,y,z],[0,s*.16,s*-.08]);g.add(e,lid);eyes.push(e)}
 // twine through the mouth, frayed threads round the holes and over the cloth
 const tw=twine(),lipY=x=>-.62-.06*Math.cos(x*5);for(let i=0;i<8;i++){const x=(i-3.5)*.112+R(-.012,.012),l=.085+R(0,.03),k=R(-.045,.045),a=at(x-k,lipY(x)+l),b=at(x+k,lipY(x)-l),m=at(x,lipY(x));m.z=Math.max(m.z+.050,(a.z+b.z)/2+.026);a.z-=.02;b.z-=.02;g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a.clone().add(V(0,0,-.06)),a.clone().add(V(0,0,.022)),m,b.clone().add(V(0,0,.022)),b.clone().add(V(0,0,-.06))]),26,.021,9),tw))}
 {const e=at(.40,lipY(.40)-.10);g.add(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e,e.clone().add(V(.02,-.05,.05)),e.clone().add(V(.05,-.20,.05)),e.clone().add(V(.03,-.34,.02))]),20,.014,7),tw))}
 const n=1500,o=new THREE.Object3D(),fz=new THREE.InstancedMesh(strand(.0042,.5),new THREE.MeshStandardMaterial({color:0x6b4f2c,roughness:1}),n),no=hd.attributes.normal,c=new THREE.Color();fz.frustumCulled=false;
 for(let i=0;i<n;i++){let p,nr,d,l;if(i<300){const s=i%2?1:-1,a=R(0,TAU),q=R(.185,.215);p=at(s*.40+Math.cos(a)*q,.12-.05*s+Math.sin(a)*q/1.22);nr=V(0,0,1);d=V(-Math.cos(a)+R(-.9,.9),-Math.sin(a)+R(-.9,.9),R(.0,.7));l=R(.04,.12)}else{const k=Math.random()*ps.count|0;p=V().fromBufferAttribute(ps,k);nr=V().fromBufferAttribute(no,k);d=nr.clone().multiplyScalar(R(.25,1)).add(V(R(-1,1),R(-1,1),R(-1,1)));l=R(.025,.085)}if(d.lengthSq()<.01)d.set(0,1,0);along(o,p,d,nr.x||nr.y?V(nr.y,-nr.x,.3):V(0,1,0),l,R(.6,1.2));fz.setMatrixAt(i,o.matrix);const k=R(.35,1.2);fz.setColorAt(i,c.setRGB(k,k,k))}g.add(fz);
 return{g,eyes,blink}}
// rope: three strands laid round a ring (r = ring radius) or along a thin tube
export const twine=()=>proc({color:0x8d7a5c,roughness:.95},{height:'return .006*abs(sin(p.y*150.+p.x*70.))+.003*vn(p*140.);',surf:'C*=.30+.75*abs(sin(vP.y*150.+vP.x*70.))+.3*vn(vP*30.);C=mix(C,vec3(.09,.012,.008),smoothstep(.45,.65,vn(vP*9.))*.75);'});
export const rope=r=>proc({color:0x65502f,roughness:1},{head:`float rp(vec3 p){float a=atan(p.y,p.x)*26.,b=atan(p.z,length(p.xy)-${r.toFixed(2)});float q=a*2.+b*3.;float k=1.-smoothstep(.6,1.6,fwidth(q));return mix(.6,sqrt(abs(sin(q*.5))),k);}`,height:'return .030*rp(p)+.004*vn(p*vec3(60.));',surf:'float r=rp(vP);C*=(.18+1.0*r)*(.6+.7*fbm(vP*9.));'});

/* ---------- her: the same skull as yours, pulled out of true ---------- */
const bend=v=>{const Y=v.y,z=v.z,x=v.x,f=ss(.0,.45,z),jaw=mix(ss(-.12,-1.0,Y),ss(-.605,-.70,Y),ss(.36,.17,Math.abs(x))*f);                                                         // jaw unhinges, face twists, one eye slides
 v.x=x*(1-.20*gs(Y,-.46,.20)*(1-.6*f)-.10*jaw)+Math.sign(x)*.105*Math.sin(Math.PI*cl(Math.abs(x)/.62))*gs(Y,-.63,.13)*f;v.y=Y-.40*jaw+.085*gs(x,.31,.22)*gs(Y,.04,.2)*f-.10*gs(x,-.31,.20)*gs(Y,.02,.22)*f+.12*gs(Y,-.62,.06)*ss(.10,.24,Math.abs(x))*f*(x>0?1:.4);
 const a=.34*ss(.35,-1.1,Y),c=Math.cos(a),s=Math.sin(a),X=v.x;v.x=X*c+z*s-.10*ss(.2,-1,Y);v.z=z*c-X*s;v.x+=.05*ss(.2,1,Y);return v};
export function herHead(){
 const geo=new THREE.SphereGeometry(1,220,190),pa=geo.attributes.position,rest=new Float32Array(pa.count*3),v=V();
 for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);const y=cl(v.y,-1,1),r=Math.sqrt(Math.max(1e-9,1-y*y)),s=v.x/r,c=v.z/r;if(r<1e-4)v.set(0,y*1.17,0);else v.set(HW(y)*r*s*.96,y*1.17,c>0?front(s,c,y):-r*HB(y)*(-c)**.92);const x=v.x,f=ss(.3,.6,v.z);v.z-=(.085*gs(Math.abs(x),.31,.17)*gs(v.y,.05,.13)*ss(LR*.9,LR*1.35,Math.hypot(Math.abs(x)-EX,v.y-EY))+.05*gs(Math.abs(x),.42,.13)*gs(v.y,-.45,.2))*f;v.toArray(rest,i*3);bend(v);pa.setXYZ(i,v.x,v.y,v.z)}
 geo.setAttribute('aR',new THREE.BufferAttribute(rest,3));geo.computeVertexNormals();
 const lid='float ax=abs(p.x),ex=(ax-.305)/.128,tt=1.-ex*ex,ey=p.y-.020,lid=p.x>0.?max(ey-.098*tt,-ey-.080*tt):max(ey-.052*tt,-ey-.070*tt);';
 const sk=proc({color:0xffffff,roughness:.5,clearcoat:.25,clearcoatRoughness:.4},{vhead:'attribute vec3 aR;\n',vert:'vP=aR;',pre:`{vec3 p=vP;${lid}if(p.z>.35&&tt>0.&&lid<0.)discard;}`,
  height:'float f=smoothstep(.2,.5,p.z),v=1.-abs(2.*fbm(p*3.6+2.)-1.);float cr=smoothstep(.955,.995,1.-abs(2.*fbm(p*2.3+9.)-1.))*smoothstep(.35,.0,p.y);return .007*fbm(p*15.)-.0013*exp(-cell(p*60.)*6.)+.005*smoothstep(.93,.99,v)-.008*cr-.0028*f*smoothstep(.55,1.,sin(length(vec2(abs(p.x)-.3,p.y)*vec2(1.,1.4))*62.+4.*vn(p*6.)))*smoothstep(.42,.16,length(vec2(abs(p.x)-.3,p.y)))+.010*smoothstep(-.60,-.70,p.y)*vn(vec3(p.x*34.,p.y*2.,p.z*34.));',
  surf:`vec3 p=vP;${lid}float a=fbm(p*3.),n=fbm(p*12.),f=smoothstep(.2,.55,p.z);C=mix(vec3(.31,.105,.022),vec3(.52,.215,.050),smoothstep(.25,.72,a));C*=.78+.45*n;C=mix(C,vec3(.26,.20,.13),smoothstep(.52,.72,fbm(p*4.3+7.))*.55);
   float v=1.-abs(2.*fbm(p*3.6+2.)-1.);C=mix(C,vec3(.055,.018,.030),smoothstep(.925,.985,v)*.75);float cr=smoothstep(.955,.995,1.-abs(2.*fbm(p*2.3+9.)-1.))*smoothstep(.35,.0,p.y);C=mix(C,vec3(.05,.004,.003),cr);G=mix(.48,.15,cr);
   float e=length(vec2(ax-.305,(p.y-.02)*1.15));C=mix(C,vec3(.020,.007,.008),f*smoothstep(.27,.13,e)*.96);float run=f*smoothstep(.040,.006,abs(ax-.30-.03*sin(p.y*13.)+.04*(n-.5)))*smoothstep(.0,-.10,p.y)*smoothstep(-.60,-.30,p.y);C=mix(C,vec3(.014,.006,.007),run*.92);G=mix(G,.2,run);
   float mw=clamp(1.-pow(p.x/.185,2.),0.,1.),up=-.602,lo=-.655-.052*mw,mo=f*smoothstep(.0,.10,mw)*smoothstep(lo-.016,lo+.010,p.y)*smoothstep(up+.014,up-.008,p.y);float lp=f*smoothstep(-.02,.10,mw)*smoothstep(-.765,-.73,p.y)*smoothstep(-.535,-.560,p.y);C=mix(C,vec3(.075,.010,.010)*(.6+.9*vn(vec3(p.x*70.,p.y*8.,1.))),lp*.93);
   float st=f*smoothstep(.155,.20,ax)*smoothstep(.36+.10*(n-.5),.27,ax)*smoothstep(-.745,-.70,p.y+.06*(n-.5))*smoothstep(-.565,-.605,p.y+.06*(n-.5));C=mix(C,mix(vec3(.05,.003,.003),vec3(.32,.03,.02),smoothstep(.35,.65,vn(vec3(p.x*46.,p.y*5.,2.)))),st);G=mix(G,.12,max(st,lp));C=mix(C,vec3(.010,.001,.001),mo);C=mix(C,vec3(.02,.004,.004),f*exp(-pow((ax-.058)/.026,2.)-pow((p.y+.412)/.020,2.)));
   float hl=smoothstep(-.03,.09,p.y-(${HAIRLINE})+.16*(n-.5));C=mix(C,vec3(.012,.009,.010),hl*.93);G=mix(G,1.,hl);float bl=smoothstep(.66,.69,fbm(p*4.6+3.))*smoothstep(.2,.0,p.y)+f*lp*smoothstep(.5,.6,n);C=mix(C,vec3(.075,.004,.004),clamp(bl,0.,1.)*.85);G=mix(G,.14,clamp(bl,0.,1.));`});
 const fringe=hair({N:8000,len:1.15,tint:[.013,.010,.012],bloody:0,post:bend}),g=G(M(geo,sk),fringe),blink={value:1},eyes=[],o=new THREE.Object3D();
 for(const s of[-1,1]){const p=bend(V(s*EX,EY,EZ+(s>0?.045:-.01))),e=G(eyeball(ER*(s>0?1.10:.98),'vec3(.62,.58,.50)',s>0?'C=mix(C,vec3(.42,.35,.26),smoothstep(.30,.36,q)*smoothstep(.55,.40,q)*.6);C=mix(vec3(.001),C,smoothstep(.075,.095,q));':'C=mix(C,vec3(.36,.36,.33),smoothstep(.60,.30,q)*.8);'));e.position.copy(p);g.add(e);eyes.push(e)}
 // too many teeth
 const te=proc({color:0x9c8a62,roughness:.25,clearcoat:.8},{surf:'C*=.55+.8*fbm(vP*26.);C=mix(C,vec3(.10,.012,.008),smoothstep(.02,-.06,vP.y)*.9);'}),cone=warp(new THREE.CylinderGeometry(.003,.026,.20,9,6).translate(0,.06,0),v=>{v.z-=v.y*v.y*1.2}),tz=onFace(0,-.575).z-.085;
 for(let r=0;r<2;r++)for(const top of[1,0])for(let i=0;i<13-r*2;i++){const x=(i-(12-r*2)/2)*.0275,p=bend(V(x*.98,top?-.604:-.700,tz-x*x*4.2-r*.055)),t=M(cone,te,[p.x+R(-.006,.006),p.y,p.z],[top?Math.PI+R(-.12,.2):R(-.25,.1),R(-.4,.4),R(-.20,.20)],[R(.75,1.15),R(.65,1.35),R(.75,1.1)]);g.add(t)}
 {const p=bend(V(0,-.69,tz-.16));g.add(M(warp(new THREE.SphereGeometry(.13,26,18),v=>{v.z*=1.9;v.y=v.y*.35+.5*Math.max(0,v.z)*-.35}),proc({color:0x2c0a10,roughness:.18,clearcoat:1},{height:'return .008*vn(p*60.);'}),[p.x,p.y+.03,p.z+.02],[.25,.15,0]))}
 // long hair down past the shoulders
 const N=2600,lg=warp(new THREE.CylinderGeometry(.0035,.0085,1,3,10,true).translate(0,.5,0),v=>{v.z+=.10*Math.sin(v.y*2.6);v.x+=.035*Math.sin(v.y*7)*v.y}),lh=new THREE.InstancedMesh(lg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.34}),N),c=new THREE.Color();lh.frustumCulled=false;lh.castShadow=true;
 for(let i=0;i<N;i++){const s=i%2?1:-1,bk=Math.random()<.45,q=(i/2|0)%46/46,a=bk?R(1.9,3.14):mix(1.22,1.95,q),y=R(.15,.85),r=Math.sqrt(1-(y/1.17)**2),p=V(s*Math.sin(a)*.82*r,y,Math.cos(a)*1.0*r-.05);bend(p);const d=V(s*(bk?.05:.13)+R(-.035,.035)+.05*Math.sin(q*40),-1,(bk?-.12:.055)+.05*Math.sin(q*31)+R(-.03,.03)),n=V(s*Math.sin(a),0,Math.cos(a)),l=R(1.7,2.7)*(bk?1:.92);along(o,p,d,n,l,R(.8,1.7));o.scale.z=1;o.updateMatrix();lh.setMatrixAt(i,o.matrix);const k=R(.5,1.6);lh.setColorAt(i,c.setRGB(.013*k,.010*k,.012*k))}g.add(lh);
 return{g,eyes,blink,fringe}}
// burnt-orange silk laid over her head: it catches on brow and nose, then hangs in folds
export function veilCloth(){
 const m=proc({color:0xffffff,roughness:.72,sheen:1,sheenRoughness:.45,sheenColor:new THREE.Color(.40,.15,.04),side:THREE.DoubleSide},{height:'float a=atan(p.x,p.z);return .0022*vn(p*vec3(190.,190.,190.))+.05*vn(vec3(a*5.,p.y*1.3,2.))+.02*vn(vec3(a*13.,p.y*2.5,7.));',surf:'float n=fbm(vP*3.);C=mix(vec3(.30,.085,.012),vec3(.50,.165,.028),n);C*=.72+.5*vn(vec3(atan(vP.x,vP.z)*9.,vP.y*1.5,3.));float e=length(vec2(abs(vP.x)-.29,(vP.y-.04)*1.2));if(vP.z>0.)C=mix(C,vec3(.075,.018,.010),smoothstep(.24,.05,e)*.62);if(vP.z>0.)C=mix(C,vec3(.09,.010,.008),smoothstep(.42,.12,length(vec2(vP.x*1.3-.03,vP.y+.76)))*.75);C=mix(C,vec3(.10,.03,.012),smoothstep(-1.5,-1.95,vP.y+.25*n)*.7);if(!gl_FrontFacing)C*=.45;'});
 const g=new THREE.PlaneGeometry(1,1,150,110),q=g.attributes.position;for(let i=0;i<q.count;i++){const a=(q.getX(i))*TAU,t=.5-q.getY(i),y=t<.42?1.30*Math.cos(t/.42*Math.PI/2):-(t-.42)/.58*1.95,h=ss(.1,-1.9,y),sa=Math.sin(a),ca=Math.cos(a);let k=t<.42?Math.sin(t/.42*Math.PI/2):1;const fo=1+h*(.10*Math.sin(a*9+.6)+.05*Math.sin(a*17+2));let x=sa*k*(.95+.12*h)*fo,z=ca*k*(ca>0?1.05:1.12)*fo;const f=ss(.1,.6,z);
  z+=f*(.15*gs(x,-.02,.15+.05*ss(.1,-.3,y))*gs(y,-.24,.24)+.05*gs(y,.28,.09)*gs(Math.abs(x),.25,.22)-.09*gs(Math.abs(x),.30,.15)*gs(y,.05,.13)-.07*gs(x,.03,.17)*gs(y,-.76,.20)+.05*gs(x,0,.22)*gs(y,-1.16,.12));q.setXYZ(i,x,y,z)}g.computeVertexNormals();
 return M(g,m)}
