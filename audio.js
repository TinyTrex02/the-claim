// Original score and sound effects, synthesised live. Nothing here is a recording or a copy of an existing piece.
const hz=m=>440*2**((m-69)/12);
// two bars each, D minor: Dm, B flat, G minor, A
const CH=[[38,45,50,53,57],[34,41,50,53,58],[31,43,50,55,58],[33,45,49,52,57]];
export class Audio{
 constructor(ctx=new(window.AudioContext||window.webkitAudioContext)()){
  const c=this.c=ctx;this.out=c.createGain();this.out.gain.value=.8;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.004;this.out.connect(k);const cl=c.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i/512-1)*1.0;cv[i]=Math.tanh(x*1.15)*.92}cl.curve=cv;k.connect(cl);cl.connect(c.destination);
  this.music=c.createGain();this.music.gain.value=.62;this.music.connect(this.out);this.fx=c.createGain();this.fx.gain.value=2.6;this.fx.connect(this.out);
  const L=c.sampleRate*4.5|0,ir=c.createBuffer(2,L,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);let lp=0;for(let i=0;i<L;i++){const t=i/L;lp+=(Math.random()*2-1-lp)*(.5-.42*t);d[i]=lp*(1-t)**3.2}}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=1.1;this.rev.connect(rg);rg.connect(this.out);
  this.nz=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=this.nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const sh=new Float32Array(512);for(let i=0;i<512;i++)sh[i]=Math.tanh((i/256-1)*3);this.shape=sh;this.level=.15;this.next=0;this.step=0;this.on=false;
 }
 start(at=this.c.currentTime+.1){this.on=true;this.next=at;this.step=0;const c=this.c,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=130;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.30,at+5);
  for(const[fr,ty,v]of[[36.7,'sawtooth',.5],[36.95,'sawtooth',.5],[73.4,'triangle',.35],[55,'sine',.3]]){const o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.value=fr;q.gain.value=v;o.connect(q);q.connect(f);o.start(at)}
  const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.07;lg.gain.value=55;l.connect(lg);lg.connect(f.frequency);l.start(at);f.connect(g);g.connect(this.music);const s=c.createGain();s.gain.value=.3;g.connect(s);s.connect(this.rev)}
 env(t,a,v,dur,rel,dest,wet=.4){const g=this.c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,dur));g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a,dur)+rel);g.connect(dest);if(wet){const w=this.c.createGain();w.gain.value=wet;g.connect(w);w.connect(this.rev)}return g}
 osc(t,ty,f,dur,to,det=0,f2){const o=this.c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+dur+.1);return o}
 noise(t,dur,type,f,q,v,to=this.fx,wet=.12,f2){const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nz;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(b);b.connect(g);g.connect(to);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w);w.connect(this.rev)}s.start(t,Math.random()*2);s.stop(t+dur)}
 pad(t,notes,len,x){const f=this.c.createBiquadFilter();f.type='lowpass';f.Q.value=.6;f.frequency.setValueAtTime(180,t);f.frequency.linearRampToValueAtTime(420+1500*x,t+len*.55);f.frequency.linearRampToValueAtTime(220,t+len+2);const g=this.env(t,len*.42,.045+.05*x,len*.8,2.8,this.music,.7);f.connect(g);
  for(const n of notes)for(const d of[-9,2,8])this.osc(t,'sawtooth',hz(n),len+3,f,d+Math.random()*3)}
 cello(t,n,v){const f=this.c.createBiquadFilter();f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(260,t+.24);const g=this.env(t,.012,v,.06,.26,this.music,.35);f.connect(g);this.osc(t,'sawtooth',hz(n),.4,f,-6);this.osc(t,'sawtooth',hz(n),.4,f,7);this.osc(t,'square',hz(n-12),.4,f)}
 braam(t=this.c.currentTime,v=.5,root=26){const c=this.c,w=c.createWaveShaper();w.curve=this.shape;const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=1.4;f.frequency.setValueAtTime(110,t);f.frequency.exponentialRampToValueAtTime(1500,t+.35);f.frequency.exponentialRampToValueAtTime(120,t+4.2);const g=this.env(t,.09,v*.38,1.3,3.4,this.music,.8);w.connect(f);f.connect(g);const p=c.createGain();p.gain.value=.3;p.connect(w);
  for(const n of[0,12,19,24,25])for(const d of[-11,10])this.osc(t,'sawtooth',hz(root+n),4.8,p,d);this.boom(t,v)}
 boom(t=this.c.currentTime,v=.6){const g=this.env(t,.004,v,.05,1.5,this.music,.55);this.osc(t,'sine',92,1.7,g,0,29);this.noise(t,.22,'lowpass',420,.7,v*.7,this.music,.5)}
 tremolo(t,n,len,v){const g=this.env(t,len*.7,v,len*.8,.7,this.music,.8),a=this.c.createGain(),l=this.c.createOscillator(),lg=this.c.createGain();a.gain.value=.55;l.frequency.value=12.5;lg.gain.value=.45;l.connect(lg);lg.connect(a.gain);l.start(t);l.stop(t+len+1);a.connect(g);for(const k of[0,1,6.1])this.osc(t,'sawtooth',hz(n+k),len+.8,a,0,hz(n+k+.6))}
 bar(t,s){                                                      // one sixteenth step, a quarter second
  const x=this.level,b=s%32,bar=(s/16|0)%8,ch=CH[bar/2|0];
  if(b===0){this.pad(t,x<.3?ch.slice(0,3):ch,8,x);if(x>.35)this.boom(t,.35+.35*x);if(x>.6&&bar%4===0)this.braam(t,.35+.3*x,ch[0]-(ch[0]>36?12:0))}
  if(s%4===0){this.noise(t,.03,'bandpass',s%8?2300:3100,9,.20+.12*x,this.music,.5)}else if(x>.45&&s%2===0)this.noise(t,.02,'bandpass',4200,8,.08*x,this.music,.4);
  if(x>.35){const P=[0,0,12,0,15,12,0,7],i=s%8;if(x>.62||s%2===0)this.cello(t,ch[0]+(ch[0]<34?12:0)+(P[i]===15&&ch===CH[3]?16:P[i]),.05+.10*x*(i%4===0?1.3:.8))}
  if(x>.7&&(b===12||b===28||b===30))this.boom(t,.4*x);
  if(x>.72&&b===16)this.tremolo(t,81,3.6,.018*x);
  if(x<.4&&b===20)this.piano(t,[74,77,69,73][bar/2|0]);
 }
 piano(t,n){const g=this.env(t,.004,.11,.02,3.2,this.music,1);this.osc(t,'sine',hz(n),3.3,g);const q=this.env(t,.002,.03,.01,1.2,this.music,1);this.osc(t,'sine',hz(n)*2.01,1.3,q);this.osc(t,'triangle',hz(n-12),2,q)}
 tick(ahead=.5){if(!this.on)return;const now=this.c.currentTime;if(this.next<now-.3)this.next=now+.05;while(this.next<now+ahead){this.bar(this.next,this.step++);this.next+=.25}}

 /* effects */
 get t(){return this.c.currentTime}
 note(i){const f=[196,233,294,349][i]||196,g=this.env(this.t,.004,.13,.12,.5,this.fx,.5);this.osc(this.t,'triangle',f,.7,g);this.osc(this.t,'sine',f*2.01,.5,g)}
 zap(){const t=this.t;for(let i=0;i<7;i++)this.noise(t+i*.035,.03,'highpass',2600,1,.5,this.fx,.1);const g=this.env(t,.002,.14,.2,.08,this.fx,.1);this.osc(t,'sawtooth',110,.3,g)}
 gurgle(){const t=this.t;for(let i=0;i<14;i++){const g=this.env(t+i*.09+Math.random()*.05,.01,.12,.02,.07,this.fx,.15);this.osc(t+i*.09,'sine',150+Math.random()*160,.1,g,0,90)}this.noise(t,1.4,'bandpass',420,2,.3,this.fx,.1,240)}
 grunt(d=.5,v=.3){const t=this.t,o=this.c.createOscillator(),g=this.env(t,.05,v,d*.5,d*.5,this.fx,.35);o.type='sawtooth';o.frequency.setValueAtTime(92,t);o.frequency.linearRampToValueAtTime(118,t+d*.3);o.frequency.linearRampToValueAtTime(62,t+d);for(const[f,q,k]of[[480,4,1],[900,6,.5]]){const b=this.c.createBiquadFilter(),h=this.c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;h.gain.value=k*1.6;o.connect(b);b.connect(h);h.connect(g)}o.start(t);o.stop(t+d+.1)}
 saw(load,on){if(!this.cs){if(!on)return;const c=this.c,g=c.createGain(),w=c.createWaveShaper(),f=c.createBiquadFilter(),a=c.createOscillator(),b=c.createOscillator(),l=c.createOscillator(),lg=c.createGain();w.curve=this.shape;f.type='lowpass';f.frequency.value=1500;g.gain.value=0;a.type=b.type='sawtooth';l.type='square';l.frequency.value=27;lg.gain.value=.4;const m=c.createGain();m.gain.value=.6;a.connect(m);b.connect(m);l.connect(lg);lg.connect(m.gain);m.connect(w);w.connect(f);f.connect(g);g.connect(this.fx);a.start();b.start();l.start();this.cs={g,f,a,b,l}}const t=this.t,s=this.cs,q=on?70+75*load:40;s.a.frequency.setTargetAtTime(q,t,.08);s.b.frequency.setTargetAtTime(q*1.507,t,.08);s.l.frequency.setTargetAtTime(20+26*load,t,.08);s.f.frequency.setTargetAtTime(900+1900*load,t,.06);s.g.gain.setTargetAtTime(on?.055+.05*load:0,t,on?.06:.2)}
 heart(v=.5){for(const[d,k]of[[0,1],[.2,.65]]){const g=this.env(this.t+d,.005,v*k,.03,.16,this.fx,0);this.osc(this.t+d,'sine',64,.2,g,0,36)}}
 steel(t,v=.3,k=1){for(const[f,d]of[[2130,.5],[3370,.34],[5210,.2],[871,.28]]){const g=this.env(t,.001,v*.25,.01,d,this.fx,.4);this.osc(t,'sine',f*k,d+.1,g)}}
 whoosh(){this.noise(this.t,.24,'bandpass',500,1.2,.35,this.fx,.1,1900)}
 slam(){const t=this.t;const g=this.env(t,.002,.85,.03,.22,this.fx,.35);this.osc(t,'sine',150,.3,g,0,48);this.noise(t,.09,'lowpass',1400,1,1,this.fx,.35);this.steel(t,.12)}
 nail(){const t=this.t;this.steel(t,.6,1.25);this.squish(.5);const g=this.env(t,.002,.6,.02,.16,this.fx,.2);this.osc(t,'sine',120,.2,g,0,50)}
 crack(n=5){const t=this.t;for(let i=0;i<n;i++)this.noise(t+i*(.02+Math.random()*.045),.03+Math.random()*.05,'bandpass',900+Math.random()*2400,5,1.1+Math.random(),this.fx,.12)}
 squish(v=1){const t=this.t;for(let i=0;i<4;i++)this.noise(t+i*.05*Math.random(),.12+Math.random()*.16,'bandpass',260+Math.random()*420,2.5,v,this.fx,.05,180)}
 rip(){const t=this.t;for(let i=0;i<22;i++)this.noise(t+i*.028,.035,'bandpass',700+Math.random()*1600,3,.5+i*.03,this.fx,.08);this.squish(1)}
 stroke(wet){this.noise(this.t,.26,'bandpass',wet?620:2100,wet?1.6:3,wet?2.6:1.3,this.fx,.1,wet?380:3000)}
 snip(){const t=this.t;this.steel(t,.5,.7);this.noise(t,.03,'highpass',2500,1,.8,this.fx,.3)}
 creak(){this.noise(this.t,.3,'bandpass',420,14,.7,this.fx,.3,760)}
 good(){const g=this.env(this.t,.004,.10,.03,.35,this.fx,.5);this.osc(this.t,'triangle',587,.4,g);this.osc(this.t,'sine',1174,.3,g)}
 bad(){const g=this.env(this.t,.004,.2,.05,.25,this.fx,.1);this.osc(this.t,'square',98,.3,g,0,55)}
 cry(big){const c=this.c,t=this.t,d=big?1.7:.55,b=big?300:235,o=c.createOscillator(),o2=c.createOscillator();o.type=o2.type='sawtooth';for(const[q,k]of[[o,1],[o2,1.013]]){q.frequency.setValueAtTime(b*.7*k,t);q.frequency.linearRampToValueAtTime(b*1.35*k,t+d*.18);q.frequency.linearRampToValueAtTime(b*1.1*k,t+d*.6);q.frequency.linearRampToValueAtTime(b*.6*k,t+d);q.start(t);q.stop(t+d)}
  const l=c.createOscillator(),lg=c.createGain();l.frequency.value=8.5;lg.gain.value=big?16:7;l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);l.start(t);l.stop(t+d);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=big?1500:900;const g=this.env(t,.06,big?.34:.16,d*.6,d*.38,this.fx,.45);lp.connect(g);
  for(const[f,q,v]of[[720,5,1],[1180,7,.7],[2500,8,.22]]){const bp=c.createBiquadFilter(),v2=c.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;v2.gain.value=v;o.connect(bp);o2.connect(bp);bp.connect(v2);v2.connect(lp)}this.noise(t,d,'bandpass',1500,1,big?.14:.07,this.fx,.2)}
 ring(){const g=this.env(this.t,.3,.03,.8,3,this.fx,0);this.osc(this.t,'sine',6100,4,g)}
 drip(){const g=this.env(this.t,.001,.10,.004,.06,this.fx,.7);this.osc(this.t,'sine',1100,.08,g,0,480)}
 motor(load,on){const c=this.c;if(!this.dr){if(!on)return;const g=c.createGain(),f=c.createBiquadFilter(),a=c.createOscillator(),b=c.createOscillator(),n=c.createBufferSource(),ng=c.createGain();g.gain.value=0;f.type='bandpass';f.Q.value=.6;f.frequency.value=1100;a.type='sawtooth';b.type='square';n.buffer=this.nz;n.loop=true;ng.gain.value=.25;a.connect(f);b.connect(f);n.connect(ng);ng.connect(f);f.connect(g);g.connect(this.fx);a.start();b.start();n.start();this.dr={g,f,a,b}}
  const t=this.t,r=on?210-85*load:60,d=this.dr;d.a.frequency.setTargetAtTime(r,t,.07);d.b.frequency.setTargetAtTime(r*3.02,t,.07);d.f.frequency.setTargetAtTime(1300-600*load,t,.05);d.g.gain.setTargetAtTime(on?.07+.06*load:0,t,on?.05:.16)}
}
