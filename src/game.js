let g=document.getElementById('c').getContext('2d'),$=id=>document.getElementById(id);
const SUELO=400,RED=250,R=16,G=.28;
let congela=0,golpazo=null,gran=false,muerto=false,plan=3,falla=false,efx,mus,pub,nota=0,sig=0,cambiado=false,trans=null,bloq=false,sets=[0,0],temblor=0,saq=-1,fuerte=false,sabe=true,ult=0,rastro=[],chispas=[],fiesta=0,ac,maestro,P,B,pts,toques,lado,espera,activo=false,cpu=true,niv=1,aviso='',err=0;
const keys=[{},{}],mando=[{},{}],antesPad=[[],[]];
let bot={n:'4',c:'#222831'},fest={s:0,t:0};
let mirar=false,flot=false;
// selecciones: nombre, camiseta, bandera [sentido, colores]
const EQUIPOS=[['ESPAÑA','#d62332','h',['#c60b1e','#ffc400','#ffc400','#c60b1e']],['ITALIA','#1d5fd1','v',['#009246','#ffffff','#ce2b37']],
  ['JAPÓN','#b3122e','j',[]],['BRASIL','#ffb400','b',[]],['POLONIA','#f2f2f2','h',['#ffffff','#dc143c']],['FRANCIA','#223a8f','v',['#0055a4','#ffffff','#ef4135']],
  ['ARGENTINA','#6cb4ee','h',['#74acdf','#ffffff','#74acdf']],['EE. UU.','#14286b','u',[]]];
const eq=i=>EQUIPOS[(conf.eq||[0,1])[i]];
const asp=i=>{const b=i&&cpu?bot:conf.j[i],q=eq(i);return q?{n:b.n,c:q[1]}:b};
const une=(...o)=>Object.fromEntries(['l','r','j','s','p','c'].map(n=>[n,o.some(x=>x[n])]));
let des=[],zObj=1,bz=1,camx=0,seis=false,ctrl=[],dorsal=['10','4','23','31','8','12','5','17','2','14','6','9'],rally=0,dobles=false,turno=[0,0],antes2=-1,sac=null,toco=null,pausa=false,esperando=null;
const conf={pad:{j:0,s:5,c:1,p:4},form:1,vol:.8,fx:1,mus:.6,pub:.7,sin:false,pts:11,sets:1,j:[{n:'10',c:'#e5484d'},{n:'7',c:'#2f6fd6'}],
  t:[{l:'KeyA',r:'KeyD',j:'KeyW',s:'KeyS',p:'ControlLeft',c:'KeyE'},{l:'ArrowLeft',r:'ArrowRight',j:'ArrowUp',s:'ArrowDown',p:'ControlRight',c:'ShiftRight'}]};
try{Object.assign(conf,JSON.parse(localStorage.getItem('voley')||'{}'))}catch(e){}
conf.t.forEach((t,i)=>{if(!t.c)t.c=['KeyE','ShiftRight'][i]});
function audio(){
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();maestro=ac.createGain();const lim=ac.createDynamicsCompressor();
      lim.threshold.value=-16;lim.knee.value=6;lim.ratio.value=18;lim.attack.value=.002;lim.release.value=.25;
      maestro.connect(lim).connect(ac.destination);
      efx=ac.createGain();mus=ac.createGain();pub=ac.createGain();[efx,mus,pub].forEach(n=>n.connect(maestro));ambiente()}
    volumenes();ac.resume();
  }catch(e){}
}
function tono(f,f2,d,vol,tipo='sine',t=0,destino=efx){
  if(!ac)return;
  const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime+t;
  o.type=tipo;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f2,a+d);
  v.gain.setValueAtTime(vol,a);v.gain.exponentialRampToValueAtTime(.001,a+d);
  o.connect(v).connect(destino);o.start(a);o.stop(a+d);
}
function ruido(f,d,vol,subida=.005){
  if(!ac)return;
  const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);
  for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
  const o=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain(),a=ac.currentTime;
  o.buffer=b;q.type='bandpass';q.frequency.value=f;
  v.gain.setValueAtTime(.001,a);v.gain.exponentialRampToValueAtTime(vol,a+subida);v.gain.exponentialRampToValueAtTime(.001,a+d);
  o.connect(q).connect(v).connect(efx);o.start();
}
function volumenes(){
  if(!ac)return;
  maestro.gain.value=conf.vol*.65;efx.gain.value=conf.fx;pub.gain.value=conf.pub;mus.gain.value=conf.sin?0:conf.mus;
}
function ambiente(){
  const cv=ac.createConvolver(),ir=ac.createBuffer(2,ac.sampleRate*1.1,ac.sampleRate),mojado=ac.createGain();
  for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**3}
  cv.buffer=ir;mojado.gain.value=.18;efx.connect(cv);pub.connect(cv);cv.connect(mojado).connect(maestro);
  const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),x=b.getChannelData(0);
  let v=0;for(let i=0;i<x.length;i++){v=v*.98+(Math.random()*2-1)*.02;x[i]=v*3}
  const o=ac.createBufferSource(),q=ac.createBiquadFilter(),n=ac.createGain();
  o.buffer=b;o.loop=true;q.type='lowpass';q.frequency.value=320;n.gain.value=.035;
  o.connect(q).connect(n).connect(pub);o.start();
}
function aplauso(n,dur){
  if(!ac)return;
  for(let k=0;k<n;k++){
    const t=.08+Math.random()**1.4*dur;
    impacto(800+Math.random()*1800,'bandpass',.02+Math.random()*.035,.08+Math.random()*.2,t,pub);
  }
}
let rb;
function impacto(f,tipo,d,vol,t=0,destino=efx){
  if(!ac)return;
  if(!rb){rb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=rb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const o=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain(),a=ac.currentTime+t;
  o.buffer=rb;q.type=tipo;q.frequency.value=f;q.Q.value=.8;
  v.gain.setValueAtTime(vol,a);v.gain.exponentialRampToValueAtTime(.001,a+d);
  o.connect(q).connect(v).connect(destino);o.start(a,Math.random()*.5,d);
}
const cuerpo=(f,d,vol,t=0)=>tono(f,f*.45,d,vol,'sine',t);
const snd={
  toque(){impacto(2400,'lowpass',.045,.6);cuerpo(190,.1,.45)},
  recibe(){impacto(850,'lowpass',.08,1);cuerpo(140,.13,.6)},
  saque(){impacto(3200,'highpass',.02,.35);impacto(1500,'bandpass',.08,.9);cuerpo(170,.13,.55)},
  remate(){impacto(3800,'highpass',.025,.6);impacto(1200,'bandpass',.12,1.4);impacto(400,'lowpass',.1,.8);cuerpo(125,.2,.8)},
  chapa(){impacto(1700,'bandpass',.07,1.3);impacto(900,'lowpass',.11,1,.025);cuerpo(160,.15,.6)},
  suelo(){impacto(550,'lowpass',.12,1);cuerpo(100,.2,.8)},
  red(){impacto(1900,'bandpass',.2,.2);cuerpo(90,.12,.25)},
  salto(){impacto(3000,'bandpass',.04,.07);tono(1500,2100,.05,.015)},
  plancha(){impacto(700,'lowpass',.3,.45);tono(1900,1300,.09,.02,'sine',.05)}
};
function silbato(d,t){
  if(!ac)return;
  const a=ac.currentTime+t,v=ac.createGain(),l=ac.createOscillator(),p=ac.createGain();
  v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(.05,a+.02);v.gain.setValueAtTime(.05,a+d-.05);v.gain.linearRampToValueAtTime(0,a+d);
  l.frequency.value=28;p.gain.value=90;l.connect(p);l.start(a);l.stop(a+d);
  for(const f of [2250,2380]){const o=ac.createOscillator();o.frequency.value=f;p.connect(o.frequency);o.connect(v);o.start(a);o.stop(a+d)}
  v.connect(efx);
}
setInterval(()=>{
  if(!ac||ac.state!=='running')return;
  if(sig<ac.currentTime)sig=ac.currentTime+.05;
  const bajo=[110,110,87,98],mel=[440,0,523,659,0,587,523,0,392,440,0,523,587,0,659,0];
  while(sig<ac.currentTime+.3){
    const t=sig-ac.currentTime,k=nota%16,f=bajo[(nota>>4)%4];
    if(k%2===0)tono(k%4?f*2:f,k%4?f*2:f,.18,.12,'triangle',t,mus);
    if(mel[k])tono(mel[k],mel[k],.18,.06,'sine',t,mus);
    if(k%4===0)tono(140,45,.12,.16,'sine',t,mus);
    nota++;sig+=.2;
  }
},100);
function voz(f,t,d,vol,forma,f2=f){
  if(!ac)return;
  const a=ac.currentTime+t,o=ac.createOscillator(),q=ac.createBiquadFilter(),v=ac.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(f,a);o.frequency.linearRampToValueAtTime(f2,a+d);
  q.type='bandpass';q.frequency.value=forma;q.Q.value=2.5;
  v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(vol,a+d*.35);v.gain.linearRampToValueAtTime(0,a+d);
  o.connect(q).connect(v).connect(pub);o.start(a);o.stop(a+d);
}
function cantico(){
  [[196,0],[196,.45],[165,.9],[196,1.5],[220,1.8],[196,2.1]].forEach(([f,t])=>{
    for(let k=0;k<5;k++)voz(f*(1+(Math.random()-.5)*.025),t+Math.random()*.07,.45,.022,600);
  });
}
let ultima=-9;
function celebra(){
  fiesta=100;
  if(!ac||ac.currentTime-ultima<3)return;
  ultima=ac.currentTime;aplauso(90,2.2);
  for(let k=0;k<14;k++){const f=150+Math.random()*180;voz(f,Math.random()*.25,.8+Math.random()*.7,.03,650+Math.random()*400,f*1.3)}
  for(let k=0;k<12;k++)tono(230,160,.07,.06,'triangle',k*.17,pub);
}
setInterval(()=>{
  if(!ac||ac.state!=='running')return;
  for(let k=0;k<2;k++){const f=100+Math.random()*150;voz(f,Math.random()*.1,.15+Math.random()*.3,.012,350+Math.random()*550,f*(.85+Math.random()*.3))}
  if(Math.random()<.007)cantico();
},100);
function chispa(x,y,n){for(let i=0;i<n;i++)chispas.push({x,y,vx:(Math.random()-.5)*7,vy:(Math.random()-.7)*6,v:25})}
function jugador(x){return{x,y:SUELO,vx:0,vy:0,cd:0,dive:0,rec:0,dir:1,rcv:false,blk:false,aire:0,buf:0,bufc:0,rem:0,carga:false}}
function ajusta(){
  const d=Math.max(1.25,window.devicePixelRatio||1),cw=g.canvas.clientWidth||800,ch=g.canvas.clientHeight||450;
  const e=Math.min(d,2560/cw),w=Math.round(cw*e),h=Math.round(ch*e),z=Math.min(w/800,h/450);
  g.canvas.width=w;g.canvas.height=h;g.setTransform(z,0,0,z,(w-800*z)/2,(h-450*z)/2);
}
ajusta();
if(window.ResizeObserver)new ResizeObserver(ajusta).observe(g.canvas);
function poli(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()}
function saque(s){
  const n=seis?6:dobles?2:1;
  const rota=s!==antes2&&antes2>=0;
  if(rota)turno[s]=(turno[s]+1)%n;
  antes2=s;
  if(seis){
    P=Array.from({length:12},(_,k)=>{
      const e=k%2,j=k>>1,pos=CICLO[(j+turno[e])%6],[cx,lado3]=SITIO[pos],h=cx;
      return Object.assign(jugador(e?h:800-h),{e,casa:h,pos,rol:'CPMOPM'[j],blq:pos>=2&&pos<=4,z:e?lado3:2-lado3});
    });
    sac=P.find(p=>p.e===s&&p.pos===1);
    if(rota)aviso+=' · Rotación';
  }else{
    P=(dobles?[200,600,320,480]:[200,600]).map((x,k)=>Object.assign(jugador(x),{e:k%2}));
    sac=P[s+2*turno[s]];
  }
  sac.x=s?765:35;toco=null;rally=0;zObj=bz=seis?sac.z:1;
  if(dobles&&!seis){const c=P.find(p=>p.e===s&&p!==sac);c.x=s?480:320}
  B={x:s?715:85,y:215,vx:0,vy:0,quieto:true,giro:0};
  toques=0;lado=s;ult=s;saq=-1;fuerte=false;muerto=false;gran=false;plan=Math.random()<.65?3:2;espera=40;rastro=[];nuevoErr();elige();
}
// Posiciones 1-6 del 6 contra 6: [distancia (lado derecho), carril: 0 derecha del equipo ... 2 izquierda]
const SITIO={1:[640,0],2:[448,0],3:[444,1],4:[448,2],5:[610,2],6:[680,1]},CICLO=[1,6,5,4,3,2];
const PIE=[-68,-30,14],TAM=[.78,.89,1];
function caida(){
  let x=B.x,y=B.y,vx=B.vx,vy=B.vy;
  if(!B.quieto)for(let n=0;n<200&&!(y>300&&vy>0);n++){vy+=G;x+=vx;y+=vy}
  return x;
}
// hacia qué carril va el balón: recepción libre, colocación al colocador, ataque a un delantero
function apunta(){
  if(!seis||B.quieto)return;
  const e=caida()<400?0:1,n=e===lado?toques:0;
  const c=P.find(p=>p.e===e&&p.rol==='C');
  if(n===1)zObj=c.z;
  else if(n===2){const l=[0,1,2].filter(z=>z!==c.z);zObj=l[Math.random()*2|0]}
  else zObj=Math.random()*3|0;
}
// en cada equipo solo juega el balón el responsable de esa jugada (y tú lo controlas)
function elige(){
  if(!seis){ctrl=[P[0],P[1]];return}
  const x=caida();
  for(let e=0;e<2;e++){
    const eq=P.filter(p=>p.e===e),libres=eq.filter(p=>p!==toco),mio=e?x>400:x<400,n=mio&&lado===e?toques:0;
    const mejor=l=>l.reduce((a,p)=>Math.abs(p.z-zObj)*500+Math.abs(p.x-x)<Math.abs(a.z-zObj)*500+Math.abs(a.x-x)?p:a);
    let d;
    if(B.quieto)d=sac.e===e?sac:eq.find(p=>p.pos===3);
    else if(!mio)d=mejor(libres.filter(p=>p.blq));
    else if(n===1)d=libres.find(p=>p.rol==='C')||mejor(libres);
    else d=mejor(n>=2?libres.filter(p=>p.blq):libres);
    des[e]=ctrl[e]=d;
  }
}
function nuevoErr(){falla=Math.random()<[.2,.08,.02][niv];bloq=Math.random()<[0,.35,.6][niv];sabe=Math.random()<[.3,.65,.9][niv];err=(Math.random()-.5)*[90,44,14][niv]}
function empezar(solo){
  cpu=solo;fest.t=0;
  const usados=new Set(conf.j.map(j=>+j.n));
  dorsal=Array.from({length:12},(_,k)=>k).map(()=>{let n;do n=1+Math.floor(Math.random()*99);while(usados.has(n));usados.add(n);return String(n)});dobles=+conf.form>1;seis=+conf.form===6;turno=[0,0];antes2=-1;
  const libres=['#e5484d','#2f6fd6','#1f9d55','#ffb400','#7b3fe4','#f06595','#222831','#f2f2f2'].filter(c=>c!==conf.j[0].c);
  bot={n:String(1+Math.floor(Math.random()*99)),c:libres[Math.floor(Math.random()*libres.length)]};niv=+$('niv').value;pts=[0,0];sets=[0,0];aviso='';activo=true;cambiado=false;trans=null;
  $('menu').hidden=true;saque(0);
  document.activeElement.blur();
}
function nom(s){return s&&cpu?'BOT':'J'+(s+1)}
const gira=k=>cambiado?{...k,l:k.r,r:k.l}:k;
function punto(s){
  chispa(B.x,Math.min(B.y,SUELO),14);fiesta=90;
  snd.suelo();silbato(.22,.05);silbato(.4,.34);if(gran||rally>=10||fuerte&&B.x>=92&&B.x<=708)celebra();else aplauso(40,1.2);
  fest={s,t:35};pts[s]++;aviso='¡Punto '+nom(s)+'!';
  if(pts[s]>=conf.pts&&pts[s]-pts[1-s]>=2){
    sets[s]++;aviso='';fiesta=110;aplauso(90,2.5);
    silbato(1,.8);
    const fin=sets[s]>conf.sets/2;
    trans={t:0,s,fin,tit:(fin?'¡Gana ':'Set para ')+nom(s)+(fin?'!':''),res:pts[0]+' - '+pts[1]};
  }else saque(s);
}
function transicion(){
  const T=trans;T.t++;
  if(T.t===100){
    if(T.fin){
      activo=false;trans=null;
      $('msg').textContent='Gana '+nom(T.s)+(conf.sets>1?' por '+sets[T.s]+' sets a '+sets[1-T.s]:' por '+T.res);
      $('menu').hidden=false;return;
    }
    cambiado=!cambiado;pts=[0,0];saque(T.s);
  }
  if(T.t>=200)trans=null;
}
function ia(p,idx){
  // el bot razona como si siempre jugara a la derecha; para el equipo izquierdo se refleja
  const k={},e=p.e,X=v=>e?v:800-v;
  let x=B.x,y=B.y,vx=B.vx,vy=B.vy,n=0;
  if(!B.quieto)for(;n<200&&!(y>300&&vy>0);n++){vy+=G;x+=vx;y+=vy}
  const px=X(p.x),bx=X(B.x),fx=X(x),mio=lado===e;
  const o=dobles?P[(idx+2)%4]:null,jefe=!!o&&(idx===2||idx===3&&!cpu);
  // con un humano: si el esta delante, el bot baja a recibir; si esta atras, sube a bloquear
  const frente=seis?p.blq:jefe?Math.abs(o.x-400)>=165:idx>1;
  let voy=true;
  if(seis){
    voy=des[e]===p;if(voy)plan=3;
  }else if(dobles)voy=toco!==p&&(toco===o||jefe&&!frente&&!toco&&fx>530||Math.abs(x-p.x)<=Math.abs(x-o.x));
  if(B.quieto)voy=p===sac;
  const casa=seis?p.casa:dobles?(frente?(jefe?434:480):650):590;
  const meta=voy&&fx>400&&!(fx>708&&ult!==e&&!B.quieto)?fx+20+(B.quieto?0:err):casa;
  k.l=px>meta+6;k.r=px<meta-6;
  const cerca=voy&&bx>400&&Math.abs(bx-px)<60;
  k.j=B.quieto?cerca&&B.y>170&&B.y<310&&espera<=0:voy&&mio&&toques>=plan-1&&B.vy>0&&B.y>95&&B.y<185&&X(B.x+B.vx*10)>400&&Math.abs(X(B.x+B.vx*10)-px)<55;
  k.s=!B.quieto&&(p.y<SUELO||(!seis||voy)&&bx>390&&B.y>170&&Math.abs(bx-px)<110&&(mio&&toques>0||(fuerte?sabe:!falla)));
  const falta=Math.abs(fx-px);
  k.p=voy&&sabe&&!B.quieto&&fx>400&&fx<708&&n<24&&falta>65&&falta<210;
  if((!dobles||frente)&&(bloq||jefe&&!seis)&&(!seis||voy)&&saq<0&&!B.quieto&&!mio&&toques>=1&&bx>250&&bx<400){
    k.l=px>436;k.r=px<428;k.p=false;k.j=B.vy>0&&B.y>130&&bx>290;k.s=p.y<SUELO;
  }
  if(mio&&toques===1&&k.s&&p.y>=SUELO){k.c=true;k.s=false}
  if(!e)[k.l,k.r]=[k.r,k.l];
  return k;
}
function remate(dir){
  const tx=400+dir*(100+Math.random()*185);
  for(let T=22;T<90;T++){
    const vx=(tx-B.x)/T,vy=(SUELO-B.y-G*T*(T+1)/2)/T,t=(400-B.x)/vx;
    if(B.y+vy*t+G*t*(t+1)/2<RED-R-6){B.vx=vx;B.vy=vy;return}
  }
  B.vx=dir*5;B.vy=-8;
}
function lanza(tx,vy){
  const tope=-Math.sqrt(2*G*Math.max(30,B.y-34));
  vy=Math.max(vy,tope);
  for(;vy>=tope;vy-=.5){
    let T=0,y=B.y,v=vy;
    while(y<SUELO-R){v+=G;y+=v;T++}
    const vx=(tx-B.x)/T,t=(400-B.x)/vx;
    if((tx-400)*(B.x-400)>0||B.y+vy*t+G*t*(t+1)/2<RED-R-10){B.vx=vx;B.vy=vy;return}
  }
  B.vx=(tx-B.x)/110;B.vy=tope;
}
function paso(){
  if(!activo||pausa)return;
  if(trans){transicion();return}
  if(congela){congela--;return}
  if(espera>0)espera--;
  if(espera===0)aviso='';
  const b0=B;
  P.forEach((p,idx)=>{
    if(B!==b0||!activo||trans)return;
    const i=p.e,esBot=p!==ctrl[i]||i===1&&cpu||mirar;
    const k=esBot?ia(p,idx):gira(cpu?une(keys[0],keys[1],mando[0],mando[1]):une(keys[i],mando[i]));
    if(k.s)p.buf=10;else if(p.buf)p.buf--;
    if(k.c)p.bufc=10;else if(p.bufc)p.bufc--;
    p.coloca=!!k.c;
    const v=esBot?[3.4,4.4,5.4][niv]:5,dir=i?-1:1,suelo=p.y>=SUELO;
    const mueve=(k.r?1:0)-(k.l?1:0);
    p.rcv=!!k.s&&suelo&&!p.dive&&!p.rec&&!B.quieto;
    if(p.dive){p.dive--;p.vx=p.dir*(3+p.dive*.3);if(!p.dive)p.rec=18}
    else if(p.rec){p.rec--;p.vx=0}
    else if(k.p&&suelo&&!B.quieto){
      p.dive=24;p.dir=mueve||Math.sign(B.x-p.x)||dir;p.vx=p.dir*10;p.rcv=false;snd.plancha();
    }else{
      p.vx=mueve*v*(p.rcv?.6:1);
      if(k.j&&suelo){p.vy=-11;p.rcv=false;snd.salto()}
    }
    p.vy+=.5;p.x+=p.vx;p.y=Math.min(SUELO,p.y+p.vy);
    if(p.y===SUELO)p.vy=0;
    if(p.y>=SUELO&&p.aire>8)for(let n=0;n<8;n++)chispas.push({x:p.x,y:SUELO,vx:(Math.random()-.5)*6,vy:-Math.random()*1.5,v:16,c:'#f3d3a8'});
    p.aire=p.y<SUELO?p.aire+1:0;
    if(p.rem)p.rem--;p.carga=!!k.s&&p.y<SUELO-20&&lado===i;
    const fondoSaque=B.quieto&&p===sac;
    p.x=i?Math.max(fondoSaque?715:428,Math.min(786,p.x)):Math.max(14,Math.min(fondoSaque?85:372,p.x));
    if(p.cd>0)p.cd--;
    p.blk=!!k.s&&p.y<SUELO-20&&Math.abs(p.x-400)<75&&lado!==i&&!B.quieto&&saq<0&&!p.dive;
    if(saq===i||muerto||B.quieto&&p!==sac||dobles&&p===toco||seis&&p!==des[i])return;
    let cx=p.x,cy=p.y-58,rad=32;
    if(p.dive||p.rec){cx=Math.max(p.x+Math.min(0,p.dir*55),Math.min(p.x+Math.max(0,p.dir*55),B.x));cy=SUELO-18;rad=22}
    else if(p.rcv){cx=p.x+dir*14;cy=p.y-50;rad=36}
    else if(p.blk){cx=p.x+dir*24;cy=Math.max(p.y-125,Math.min(p.y-70,B.y));rad=16}
    const dx=B.x-cx,dy=B.y-cy,d=Math.hypot(dx,dy)||1;
    if(d>=R+rad||p.cd)return;
    if(!B.quieto&&!p.blk&&!p.dive&&!p.rec&&!p.buf&&!p.bufc)return;
    if(p.y<SUELO&&!B.quieto&&!p.blk&&!(k.s&&B.y<RED)&&!k.c)return;
    if(p.blk){
      ult=i;fuerte=false;
      const aTiempo=p.aire>=13&&p.aire<=27&&B.y>p.y-118&&Math.random()<.85;
      if(aTiempo){
        p.cd=18;lado=i;toques=0;temblor=12;gran=true;celebra();
        B.x=i?Math.min(B.x,400-R-5):Math.max(B.x,400+R+5);B.y=Math.min(B.y,RED-R);
        B.vx=dir*(2+Math.random()*3);B.vy=2;
        snd.chapa();chispa(B.x,B.y,14);aviso='¡Chapa!';
      }else{
        p.cd=40;B.vx=-dir*(2+Math.random()*3);B.vy=-5-Math.random()*3;
        snd.toque();chispa(B.x,B.y,5);
        aviso=p.aire<13?'Bloqueo tarde':p.aire>27?'Bloqueo pronto':'Toca las manos';
      }
      toco=null;espera=35;nuevoErr();apunta();elige();return;
    }
    const saca=B.quieto;toco=p;rally++;
    p.cd=18;B.quieto=false;ult=i;saq=-1;chispa(B.x,B.y,6);
    if(lado!==i){lado=i;toques=0}
    if(++toques>3){punto(1-i);return}
    const potente=fuerte;fuerte=false;gran=false;
    if(saca){
      saq=i;
      const largo=esBot?100+Math.random()*160:mueve===dir?260:mueve===-dir?90:180;
      lanza(400+dir*largo,-8);
      if(esBot?Math.random()<[.1,.3,.45][niv]:k.s){ // saque potente
        remate(dir);if(Math.random()<.12)B.vx*=1.18;fuerte=true;temblor=7;golpazo={x:B.x,y:B.y,t:16};p.rem=22;aviso='¡Saque potente!';espera=35;
      }else if(esBot?Math.random()<.3:k.c){flot=true;aviso='Saque flotante';espera=35}snd.saque();
    }else if(p.bufc&&toques<3&&!potente){
      lanza(400-dir*(esBot?35+Math.random()*100:45),-12);snd.toque();
    }else if(toques===3&&!potente&&!(k.s&&!suelo&&B.y<RED)){
      lanza(400+dir*(140+Math.random()*150),-11);snd.toque();
    }else if(p.dive||p.rec){
      lanza(400-dir*170,-11);snd.recibe();
    }else if(p.rcv||p.y>=SUELO&&p.buf){
      lanza(400-dir*(esBot?110+Math.random()*80:130),-11);snd.recibe();
    }else if(potente&&suelo){
      B.vx=(Math.random()-.5)*16;B.vy=-4-Math.random()*4;snd.recibe();
    }else if(potente){
      B.vx=dir*6;B.vy=-3;snd.toque();
    }else if(k.s&&!suelo&&B.y<RED){
      const r=esBot?(niv?Math.random():.6+Math.random()*.4):0;
      p.rem=22;
      if(r<.55){fuerte=true;temblor=9;congela=5;golpazo={x:B.x,y:B.y,t:16};remate(dir)}
      else if(r<.78){lanza(400+dir*(45+Math.random()*50),-5);aviso='¡Finta!';espera=35}
      else{lanza(400+dir*(220+Math.random()*60),-9);aviso='¡Globo!';espera=35}snd.remate();chispa(B.x,B.y,14);
    }else{
      snd.toque();
      B.vx=dir*3.2+dx/d*4+p.vx*.25;
      B.vy=Math.min(-7,-9.5+dy/d*-1.5);
    }
    B.x=cx+dx/d*(R+rad+1);B.y=Math.min(SUELO-R,cy+dy/d*(R+rad+1));
    nuevoErr();apunta();elige();
  });
  if(!activo||trans||B.quieto)return;
  B.vy+=G;B.x+=B.vx;B.y+=B.vy;B.giro+=B.vx*.04;
  if(B.y<R){B.y=R;punto(1-ult);if(activo)aviso='¡Techo! '+aviso;return}
  const nx=B.x-400,ny=B.y-Math.max(B.y,RED),d=Math.hypot(nx,ny);
  if(d<R+4){
    if(Math.hypot(B.vx,B.vy)>2)snd.red();
    if(B.y>=RED){
      // malla: el balón pierde fuerza y cae junto a la red, en el lado del que venía
      const lad=Math.sign(B.x-B.vx-400)||Math.sign(nx)||1;
      B.x=400+lad*(R+5);B.vx=lad*Math.min(Math.abs(B.vx)*.15,1.8);B.vy=Math.max(B.vy*.3,0);
    }else{
      // cinta: se queda cerca de la red, pasando o no
      const ux=d?nx/d:1,uy=d?ny/d:-1,dir=Math.sign(Math.abs(B.vx)>3?B.vx:nx||B.vx)||1;
      B.vx=dir*Math.max(1.2,Math.min(Math.abs(B.vx)*.2,2.5));B.vy=-Math.min(Math.abs(B.vy)*.3,3);
      B.x+=ux*(R+4-d);B.y+=uy*(R+4-d);
    }
  }
  const s=B.x<400?0:1;
  if(s!==lado){lado=s;toques=0;saq=-1;toco=null;plan=Math.random()<.65?3:2;elige()}
  
  if(B.y>SUELO-R||B.x<-R||B.x>800+R){
    const fuera=B.x<92||B.x>708;
    punto(fuera?1-ult:1-s);
    if(fuera&&activo)aviso='¡Fuera! '+aviso;
  }
}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function linea(a,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function texto(t,x,y,px,c){g.fillStyle=c;g.textAlign='center';g.font=px+"px 'Lilita One',sans-serif";g.fillText(t,x,y)}
// ---- cámara en perspectiva: x a lo largo de la pista, h altura, z fondo (0 cerca, 1 lejos) ----
const esc=z=>1.05-.37*z, suelo=z=>-38+446*esc(z);
function proy(x,h,z){const s=esc(z),X=(cambiado?800-x:x)-camx;return[400+(X-400)*s-(z-.45)*80,suelo(z)-h*s,s]}
const quad=(c,x1,x2,z1,z2)=>poli(c,...[[x1,z1],[x2,z1],[x2,z2],[x1,z2]].flatMap(([x,z])=>proy(x,0,z).slice(0,2)));
const raya=(x1,z1,x2,z2,c='#fff',w=3)=>linea([...proy(x1,0,z1).slice(0,2),...proy(x2,0,z2).slice(0,2)],c,w);
let grada=null;
// el pabellón se dibuja una sola vez y se reutiliza
function pintaGrada(){
  const c=document.createElement('canvas'),pant=g;c.width=2400;c.height=1300;
  g=c.getContext('2d');g.scale(2,2);g.translate(200,100);
  rect(-200,-100,1200,330,'#0c1a26');
  const piel=['#e0ac82','#c98a5e','#8d5a3b','#f0c8a0'],ropa=['#1f8a5b','#e8edf2','#f2c230','#2f6fd6','#1f8a5b','#3b4a5c'];
  const fila=(y,n,asiento)=>{for(let t=-196+(n%2)*7;t<1000;t+=14){let x=t;
    if(x>336&&x<464&&y>100)continue;
    const azar=m=>Math.random()*m|0,k=azar(4),dx=x+Math.random()*4-2;
    rect(x-6,y,12,13,asiento);
    if(Math.random()<.14)continue;
    x=Math.round(dx);rect(x-4.5,y+2,9,10,ropa[azar(6)]);circ(x,y-1-azar(3),3.6,piel[k]);
    if(Math.random()<.1){linea([x-4,y+4,x-7,y-6],piel[k%4],2);linea([x+4,y+4,x+7,y-6],piel[k%4],2)}
  }};
  for(let n=0;n<5;n++)fila(-4+n*15,n,'#175c46');
  rect(-200,72,1200,3,'#e0b21f');for(let x=-200;x<1000;x+=26)rect(x,72,2,14,'#e0b21f');
  rect(-200,86,1200,22,'#16264f');
  for(let x=-80;x<900;x+=190)texto('SPIKE LEGENDS',x,103,14,'#8ff0e4');
  rect(-200,108,1200,122,'#0f2033');
  for(let n=0;n<6;n++)fila(114+n*15,n,'#1d46a8');
  rect(338,112,124,120,'#1c222c');rect(352,126,96,100,'#05080d');texto('SALIDA',400,124,9,'#5df08a');
  for(const x of [-200,470]){rect(x,208,530,26,'#1a2c63');for(let t=x+80;t<x+500;t+=170)texto('SPIKE LEGENDS',t,227,17,'#e8fbff')}
  rect(330,226,140,14,'#9b6a3c');
  rect(-200,236,1200,370,'#1668b8');
  g=pant;return c;
}
function pista(){
  grada=grada||pintaGrada();
  g.drawImage(grada,-200,-100,1200,650);
  quad('#e99a86',100,700,0,1);
  quad('#e2705a',300,500,0,1);
  for(const x of [100,300,400,500,700])raya(x,0,x,1);
  raya(100,0,700,0);raya(100,1,700,1);
  for(let x=20;x<100;x+=22){raya(x,0,x+10,0);raya(800-x,0,790-x,0)}
}
function arbitro(){
  const [x,y,s]=proy(400,0,1.12);
  linea([x-9,y,x-5,y-62],'#d63a3a',5);linea([x+9,y,x+5,y-62],'#d63a3a',5);rect(x-10,y-66,20,5,'#d63a3a');
  linea([x-3,y-66,x-3,y-86],'#14243a',5);linea([x+3,y-66,x+3,y-86],'#14243a',5);
  linea([x,y-88,x,y-108],'#2f6fd6',13);circ(x,y-119,6.5,'#d99a6c');
  linea(fest.t>0?[x,y-104,x+((fest.s^cambiado)?22:-22),y-106]:[x-7,y-104,x-11,y-88],'#d99a6c',4);
}
// red como un plano que cruza la pista
function red(){
  const alto=SUELO-RED,p=(z,h)=>proy(400,h,z).slice(0,2);
  poli('#0b152544',...p(0,alto),...p(1,alto),...p(1,alto-72),...p(0,alto-72));
  for(let z=0;z<=1.001;z+=1/22)linea([...p(z,alto),...p(z,alto-72)],'#ffffff77',1);
  for(let h=alto-72;h<alto;h+=14)linea([...p(0,h),...p(1,h)],'#ffffff77',1);
  linea([...p(0,alto),...p(1,alto)],'#fff',5);linea([...p(0,alto-72),...p(1,alto-72)],'#fff',2);
  for(const z of [-.06,1.06]){
    linea([...p(z,0),...p(z,alto+26)],'#c9d2dc',5);linea([...p(z,0),...p(z,70)],'#cc2f36',11);
  }
}
const fondoDe=p=>seis?[.82,.5,.18][p.z]:dobles?(P.indexOf(p)>1?.66:.34):.45;
function muneco(p){
  const z=fondoDe(p),[x,y,s]=proy(p.x,0,z);
  g.save();g.translate(x,y);g.scale(cambiado?-s:s,s);g.translate(-p.x,-SUELO);
  if(p.dive||p.rec){
    g.fillStyle='#0004';g.beginPath();g.ellipse(p.x+p.dir*10,SUELO+3,52,7,0,0,7);g.fill();
    g.save();g.translate(p.x,SUELO-12);g.rotate(p.dir*1.5);figura({x:0,y:40,e:p.e,idx:P.indexOf(p)},p.e,false);g.restore();
  }else figura(p,p.e,true);
  g.restore();
}
function figura(p,i,sombra){
  if(p.e!==undefined)i=p.e;
  const ix=p.idx??P.indexOf(p),num=ix>1||ix===1&&cpu?dorsal[ix]:asp(i).n;
  const c=asp(i).c,piel=['#e0ac82','#c98a5e','#a8704a','#efc39c'][(ix+4)%4],pelo=['#2a1a12','#6b3b1f','#111318','#b98a46'][(ix*3+5)%4];
  const x=p.x,d=i?-1:1,ahora=performance.now();
  const quieto=p.y>=SUELO&&!p.vx&&!p.rcv&&!p.rem;
  const alegre=quieto&&fest.t>0&&fest.s===i,triste=quieto&&fest.t>0&&fest.s!==i;
  const y=p.y-(alegre?Math.abs(Math.sin(fest.t/6))*14:0),aire=y<SUELO-1;
  const b=quieto?Math.sin(ahora/280+ix*2)*1.2:0,ag=p.rcv?14:quieto&&!alegre&&!triste?4:0;
  const cad=y-48+ag,hom=y-84+ag+b,cab=y-99+ag+b+(triste?5:0),incl=p.rcv?d*7:p.vx?Math.sign(p.vx)*4:0;
  if(sombra){g.fillStyle='#0004';g.beginPath();g.ellipse(x,SUELO+3,24-(SUELO-y)/10,6,0,0,7);g.fill()}
  for(const l of [-1,1]){
    const zanc=aire?l*5:p.vx?Math.sin(x/13)*l*14:0;
    const px=x+l*(p.rcv?15:8)+zanc,py=y-(aire&&l<0?14:p.vx?Math.max(0,Math.cos(x/13)*l*9):0);
    const rx=(x+l*5+px)/2+d*(aire?8:ag*.8+2),ry=(cad+py)/2;
    linea([x+l*5,cad,rx,ry],piel,9);linea([rx,ry,px,py-4],piel,7);
    linea([x+l*5,cad,(x+l*5+rx)/2,(cad+ry)/2],'#16233c',11);
    circ(rx,ry,4.5,'#f2f4f6');linea([px,py-11,px,py-4],'#fff',7);linea([px-d*2,py-2,px+d*8,py-2],'#fff',6);
  }
  poli(c,x+incl-13,hom,x+incl+13,hom,x+8,cad,x-8,cad);
  linea([x+incl-13,hom+1,x+incl+13,hom+1],c,7);
  linea([x+incl-d*9,hom+4,x-d*6,cad-3],'#ffffff55',3);
  linea([x-7,cad,x+7,cad],'#16233c',9);
  g.save();g.translate(x+incl*.6,hom+17);if(cambiado)g.scale(-1,1);texto(num,0,0,13,tinta(c));g.restore();
  const ang=p.rem?-.5+Math.min(1,(22-p.rem)/10)*2.8:-.9,sx=x+incl+d*5,sy=hom+2;
  for(const l of [-1,1]){
    const o=x+incl+l*13;let m;
    if(p.rem||p.carga)m=l===d?[sx,sy,sx+d*Math.sin(ang)*20,sy-Math.cos(ang)*20,sx+d*Math.sin(ang+.25)*41,sy-Math.cos(ang+.25)*41]:[o,sy,x+d*12,sy-12,x+d*24,sy-27];
    else if(p.blk)m=[o,sy,x+l*9+d*14,sy-22,x+l*6+d*24,sy-43];
    else if(p.coloca)m=[o,sy,x+l*15+d*8,sy-10,x+l*5+d*13,sy-27];
    else if(p.rcv)m=[o,sy,x+d*18+l*5,sy+15,x+d*34+l,sy+25];
    else if(alegre){const w=Math.sin(ahora/90+l)*5;m=[o,sy,o+l*8,sy-18,o+l*5+w,sy-39]}
    else if(triste)m=[o,sy,o+l*2,sy+19,o,sy+37];
    else if(aire)m=[o,sy,o+l*9,sy-18,o+l*5+d*6,sy-38];
    else{const w=p.vx?Math.sin(x/13)*l*14:0;m=[o,sy,o+l*4+w/2,sy+18,o+w+d*12,sy+25]}
    linea(m,piel,6);linea([m[0],m[1],(m[0]+m[2])/2,(m[1]+m[3])/2],c,9);circ(m[4],m[5],p.blk?5:3.5,piel);
  }
  linea([x+incl,hom,x+incl,cab+6],piel,6);
  circ(x+incl,cab,9,piel);
  g.fillStyle=pelo;g.beginPath();g.arc(x+incl-d,cab-1.5,9.5,Math.PI*.85,Math.PI*2.15);g.fill();
  circ(x+incl+d*4,cab+1,1.5,'#14243a');
}
function pelota(){
  g.save();g.rotate(B.giro);circ(0,0,R,'#ffd620');
  g.beginPath();g.arc(0,0,R,0,7);g.clip();
  for(let k=0;k<3;k++){
    g.rotate(Math.PI*2/3);
    g.fillStyle='#1746a2';g.beginPath();g.moveTo(-1,1);g.bezierCurveTo(-2,-11,9,-15,17,-7);g.lineTo(17,4);g.bezierCurveTo(10,-6,3,-6,-1,1);g.fill();
    g.strokeStyle='#14243a';g.lineWidth=.8;g.beginPath();g.moveTo(2,4);g.quadraticCurveTo(10,1,15,8);g.stroke();
  }
  g.restore();
  const luz=g.createRadialGradient(-5,-6,1,0,0,R);luz.addColorStop(0,'#ffffffaa');luz.addColorStop(.4,'#ffffff00');luz.addColorStop(1,'#00000066');
  circ(0,0,R,luz);
  g.strokeStyle='#14243a';g.lineWidth=1.2;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
}
function dibuja(){
  if(r3){
    r3();
    g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);g.restore();
    marcador();return;
  }
  if(seis){bz+=(([.82,.5,.18][zObj])-bz)*.08;camx+=((cambiado?400-B.x:B.x-400)*.1-camx)*.04}
  else{bz=.45;camx+=((cambiado?400-B.x:B.x-400)*.05-camx)*.04}
  g.save();if(temblor){temblor--;g.translate((Math.random()-.5)*temblor,(Math.random()-.5)*temblor)}
  rect(-800,-500,2400,620,'#0c1a26');rect(-800,236,2400,600,'#1668b8');
  pista();
  if(fiesta){fiesta--;for(let k=0;k<14;k++)circ(Math.random()*800,Math.random()*200,2,'#fff')}
  arbitro();if(fest.t>0)fest.t--;
  const [sx,sy,se]=proy(B.x,0,bz);
  g.fillStyle='#0005';g.beginPath();g.ellipse(sx,sy,R*se*Math.max(.5,1-(SUELO-B.y)/600)+2,4,0,0,7);g.fill();
  if(!B.quieto){
    let x=B.x,y=B.y,vx=B.vx,vy=B.vy;
    for(let n=0;n<200&&y<SUELO-R;n++){vy+=G;x+=vx;y+=vy}
    const m=proy(x,0,seis?[.82,.5,.18][zObj]:.45);
    g.strokeStyle=x<100||x>700?'#ff5d62':'#fff';g.lineWidth=2;g.setLineDash([5,4]);
    g.beginPath();g.ellipse(m[0],m[1],18,6,0,0,7);g.stroke();g.setLineDash([]);
  }
  const orden=[...P].sort((a,b)=>fondoDe(b)-fondoDe(a));
  orden.filter(p=>fondoDe(p)>=.45).forEach(muneco);
  red();
  orden.filter(p=>fondoDe(p)<.45).forEach(muneco);
  if(dobles)P.forEach(p=>{
    const h=proy(p.x,SUELO-p.y+116,fondoDe(p)),yo=ctrl.slice(0,cpu?1:2).includes(p);
    if(yo)poli('#ffd23f',h[0]-8,h[1]-9,h[0]+8,h[1]-9,h[0],h[1]+2);
    else if(seis)texto(p.rol,h[0],h[1],11,'#ffffffcc');
  });
  const q=proy(B.x,SUELO-B.y,bz);
  rastro.push([q[0],q[1]]);if(rastro.length>9)rastro.shift();
  if(!B.quieto&&Math.hypot(B.vx,B.vy)>9)rastro.forEach((r,k)=>{if(k)linea([...rastro[k-1],...r],'rgba(255,255,255,'+k/14+')',k*1.7)});
  g.save();g.translate(q[0],q[1]);g.scale(q[2]*.95,q[2]*.95);pelota();g.restore();
  chispas=chispas.filter(c=>c.v-->0);
  chispas.forEach(c=>{c.x+=c.vx;c.y+=c.vy;c.vy+=.25;const m=proy(c.x,SUELO-c.y,bz);circ(m[0],m[1],c.v/9,c.c||'#fff3b0')});
  if(golpazo){
    const m=proy(golpazo.x,SUELO-golpazo.y,bz);
    g.strokeStyle='rgba(255,240,170,'+golpazo.t/16+')';g.lineWidth=4;g.beginPath();g.arc(m[0],m[1],14+(16-golpazo.t)*4,0,7);g.stroke();
    if(--golpazo.t<=0)golpazo=null;
  }
  g.restore();
  marcador();
}
// marcador de retransmisión y cortinilla de set
function marcador(){
  const iz=cambiado?1:0,de=1-iz;
  rect(12,12,236,20,'#e8173f');texto('SPIKE LEGENDS · SET '+(sets[0]+sets[1]+1),130,27,13,'#fff');
  [iz,de].forEach((e,k)=>{
    const y=32+k*28;
    rect(12,y,236,28,k?'#101c3aee':'#16264fee');rect(12,y,7,28,asp(e).c);if(eq(e))bandera(eq(e),40,y+6);
    g.textAlign='left';g.fillStyle='#fff';g.font="18px 'Lilita One',sans-serif";g.fillText(eq(e)?eq(e)[0]:e&&cpu?'BOT':'JUGADOR '+(e+1),eq(e)?72:28,y+20);
    if(!B.quieto?false:lado===e)circ(155,y+14,4,'#ffd23f');
    texto(sets[e],180,y+21,18,'#9fc0ff');rect(202,y,46,28,'#f4f6fb');texto(pts[e],225,y+22,22,'#101c3a');
  });
  const t=aviso||(B.quieto?'Saque '+nom(lado):(rally>=6?'Peloteo de '+rally+'  ·  ':'')+'Toques: '+toques+' de 3');
  rect(270,416,260,26,'#0b1530cc');rect(270,416,5,26,'#ffd23f');texto(t,402,435,16,'#fff');
  if(trans){
    const t=trans.t,suave=v=>1-(1-Math.max(0,Math.min(1,v)))**3;
    const x=-900+900*suave(t/30)+900*suave((t-165)/35);
    poli(asp(trans.s).c,x-60,0,x+860,0,x+800,450,x-120,450);
    poli('#0d1b2e',x-20,70,x+830,70,x+795,380,x-55,380);
    const c=x+390,z=1+Math.max(0,30-t)/40;
    texto(trans.tit,c,170,58*z,'#ffd23f');
    texto(trans.res,c,250,66,'#fff');
    if(conf.sets>1)texto('Sets: '+nom(iz)+' '+sets[iz]+' - '+sets[de]+' '+nom(de),c,300,24,'#fff');
    if(!trans.fin&&t>60)texto('⇄ Cambio de lado',c,348,28,'#ffd23f');
    for(let k=0;k<40;k++)circ(x+(k*137)%820,(k*71+t*(2+k%3))%450,3,['#ffd23f','#fff','#4ea8de'][k%3]);
  }
}

const acciones={l:'Izquierda',r:'Derecha',j:'Saltar',s:'Recibir/Rematar',p:'Plancha',c:'Colocar'};
const nombres={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ControlLeft:'Ctrl izq',ControlRight:'Ctrl der',ShiftLeft:'Mayús izq',ShiftRight:'Mayús der',Space:'Espacio',Enter:'Intro'};
const nombre=c=>nombres[c]||c.replace(/^(Key|Digit)/,'');
const guarda=()=>{try{localStorage.setItem('voley',JSON.stringify(conf))}catch(e){}};
const soltar=()=>keys.forEach(k=>{for(const n in k)k[n]=false});
function busca(code){
  for(let i=0;i<2;i++)for(const a in acciones)if(conf.t[i][a]===code)return[i,a];
  return code==='Space'?[0,'s']:null;
}
const botones={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT'};
function pintaTeclas(){
  const t=$('tec');t.innerHTML='<span></span><span>Jugador 1</span><span>Jugador 2</span><span>Mando</span>';estadoMando();
  for(const a in acciones){
    t.insertAdjacentHTML('beforeend','<span>'+acciones[a]+'</span>');
    for(let i=0;i<2;i++){
      const b=document.createElement('button');
      b.textContent=esperando&&esperando[0]===i&&esperando[1]===a?'Pulsa una tecla':nombre(conf.t[i][a]);
      b.onclick=()=>{esperando=[i,a];b.blur();pintaTeclas()};
      t.appendChild(b);
    }
    if(a==='l'||a==='r')t.insertAdjacentHTML('beforeend','<span>Stick</span>');
    else{
      const m=document.createElement('button');
      m.textContent=esperaPad===a?'Pulsa un botón':botones[conf.pad[a]]||'Botón '+conf.pad[a];
      m.onclick=()=>{esperaPad=a;m.blur();pintaTeclas()};
      t.appendChild(m);
    }
  }
}
function abrir(){
  pausa=true;soltar();
  $('tit').textContent=activo?'Pausa':'Ajustes';$('seg').textContent=activo?'Continuar':'Volver';$('sal').hidden=!activo;
  $('per').children[1].hidden=activo&&cpu;
  pintaTeclas();$('aj').hidden=false;
}
function cerrar(){esperaPad=null;pausa=false;esperando=null;$('aj').hidden=true;document.activeElement.blur()}
function resumen(){$('msg').textContent=(conf.sets>1?'Al mejor de '+conf.sets+' sets':'1 set')+' a '+conf.pts+' puntos'}
for(const [id,k] of [['pun','pts'],['set','sets'],['form','form']]){
  $(id).value=conf[k];$(id).onchange=e=>{conf[k]=+e.target.value;guarda();resumen()};
}
resumen();
let r3=null;
function pasos(v){$('p1').hidden=v;$('p2').hidden=!v}
$('jugar').onclick=()=>{audio();pasos(true)};
$('atras').onclick=()=>{resumen();pasos(false)};
$('salirj').hidden=!/Electron/.test(navigator.userAgent||'');
$('salirj').onclick=()=>window.close();
$('pau').onclick=$('abre').onclick=abrir;
$('seg').onclick=cerrar;
$('sal').onclick=()=>{
  cerrar();activo=false;aviso='';pts=[0,0];sets=[0,0];cambiado=false;trans=null;saque(0);
  resumen();pasos(false);$('menu').hidden=false;
};
for(const id of ['vol','mus','pub','fx']){
  const pinta=()=>{$(id+'-o').textContent=Math.round(conf[id]*100)+'%';$(id).style.setProperty('--v',conf[id]*100+'%')};
  $(id).value=conf[id]*100;pinta();
  $(id).oninput=e=>{conf[id]=e.target.value/100;pinta();audio();guarda()};
}
$('fx').onchange=()=>tono(440,660,.15,.3);
const rotulo=()=>$('nomus').textContent='Música: '+(conf.sin?'no':'sí');
$('nomus').onclick=()=>{conf.sin=!conf.sin;audio();guarda();rotulo();$('nomus').blur()};
rotulo();
addEventListener('pointerdown',audio,{once:true});
const paleta={'#e5484d':'Rojo','#2f6fd6':'Azul','#1f9d55':'Verde','#ffb400':'Amarillo','#7b3fe4':'Morado','#f06595':'Rosa','#222831':'Negro','#f2f2f2':'Blanco'};
const tinta=c=>c==='#f2f2f2'||c==='#ffb400'?'#14243a':'#fff';
conf.j.forEach((j,i)=>{
  $('per').insertAdjacentHTML('beforeend','<div class="tarjeta"><b>Jugador '+(i+1)+'</b><label>Número <input type="text" inputmode="numeric" maxlength="2"></label><div class="fila">Camiseta <button class="circulo" aria-label="Elegir color" aria-expanded="false"></button></div><div class="colores" hidden></div></div>');
  const caja=$('per').lastElementChild,n=caja.querySelector('input'),abreC=caja.querySelector('.circulo'),zona=caja.querySelector('.colores');
  n.value=j.n;n.oninput=()=>{n.value=n.value.replace(/\D/g,'');j.n=n.value;guarda()};
  if(!paleta[j.c])j.c=i?'#2f6fd6':'#e5484d';
  abreC.style.background=j.c;
  const despliega=v=>{zona.hidden=!v;abreC.setAttribute('aria-expanded',v)};
  abreC.onclick=()=>despliega(zona.hidden);
  for(const [c,nom] of Object.entries(paleta)){
    const b=document.createElement('button');
    b.className='circulo';b.style.background=c;b.title=nom;b.setAttribute('aria-label',nom);
    b.onclick=()=>{j.c=c;abreC.style.background=c;despliega(false);abreC.focus();guarda()};
    zona.appendChild(b);
  }
});
addEventListener('keydown',e=>{
  if(esperando){
    e.preventDefault();
    const [i,a]=esperando,antes=conf.t[i][a];
    if(e.code!=='Escape'){
      const otro=busca(e.code);
      if(otro&&conf.t[otro[0]][otro[1]]===e.code)conf.t[otro[0]][otro[1]]=antes;
      conf.t[i][a]=e.code;guarda();
    }
    esperando=null;pintaTeclas();return;
  }
  if((e.code==='Escape'||(e.code==='KeyP'&&!busca('KeyP')))&&!e.repeat&&e.target.type!=='text'){
    if(pausa)cerrar();else if(activo)abrir();
    return;
  }
  if(!activo||pausa)return;
  const m=busca(e.code);
  if(m||e.ctrlKey)e.preventDefault();
  if(m)keys[m[0]][m[1]]=true;
});
addEventListener('keyup',e=>{
  const m=busca(e.code);
  if(m){keys[m[0]][m[1]]=false;if(activo)e.preventDefault()}
});
addEventListener('blur',()=>{soltar();if(activo&&!pausa)abrir()});
$('uno').onclick=()=>{audio();empezar(true)};
$('dos').onclick=()=>{audio();empezar(false)};
pts=[0,0];saque(0);
let antes=performance.now(),acum=0;
addEventListener('mousedown',()=>document.body.classList.remove('mando'));
let esperaPad=null;
function navega(b){
  const raiz=!$('aj').hidden?$('aj'):!$('menu').hidden?$('menu'):null;
  if(!raiz)return;
  document.body.classList.add('mando');
  if(b===1&&raiz===$('aj')){cerrar();return}
  if(![0,12,13,14,15].includes(b))return;
  const els=[...raiz.querySelectorAll('button,select,input')].filter(e=>e.offsetParent);
  if(!els.length)return;
  let n=els.indexOf(document.activeElement);
  if(n<0){
    (els.find(e=>['jugar','uno','seg'].includes(e.id))||els[0]).focus();
    if(b!==0)return;
    n=els.indexOf(document.activeElement);
  }
  const e=els[n],v=b===15||b===13?1:-1;
  if(!e)return;
  if(b===0)e.click();
  else if((b===14||b===15)&&e.tagName==='SELECT'){e.selectedIndex=(e.selectedIndex+v+e.length)%e.length;if(e.onchange)e.onchange({target:e})}
  else if((b===14||b===15)&&e.type==='range'){e.value=+e.value+v*10;e.oninput({target:e})}
  else els[(n+v+els.length)%els.length].focus();
}
function pads(){
  try{return [...navigator.getGamepads()].filter(p=>p&&p.buttons.length>3).sort((a,b)=>(b.mapping==='standard')-(a.mapping==='standard'))}
  catch(e){return []}
}
function estadoMando(){
  const p=pads()[0];
  $('padn').textContent=(p?'Mando detectado: '+p.id.split('(')[0]:'Ningún mando detectado: pulsa un botón.')+' · Stick o cruceta para moverte, Start pausa.';
}
function leeMandos(){
  const lista=pads();
  for(let i=0;i<2;i++){
    const p=lista[i],on=n=>!!(p&&p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.5));
    const x=p&&p.axes[0]||0,y=p&&p.axes[1]||0,t=conf.pad;
    mando[i]={l:x<-.35||on(14),r:x>.35||on(15),j:on(t.j),s:on(t.s),c:on(t.c),p:on(t.p)};
    const ahora=[];
    if(p)for(let n=0;n<Math.max(16,p.buttons.length);n++)ahora[n]=on(n);
    // el stick izquierdo también mueve el cursor de los menús
    if(p){ahora[12]=ahora[12]||y<-.6;ahora[13]=ahora[13]||y>.6;ahora[14]=ahora[14]||x<-.6;ahora[15]=ahora[15]||x>.6}
    const antes=antesPad[i];antesPad[i]=ahora;
    ahora.forEach((v,n)=>{
      if(!v||antes[n])return;
      if(esperaPad){
        if(n!==9&&n<12){
          for(const a in t)if(t[a]===n)t[a]=t[esperaPad];
          t[esperaPad]=n;guarda();
        }
        esperaPad=null;pintaTeclas();
      }else if(n===9){if(pausa)cerrar();else if(activo)abrir()}
      else navega(n);
    });
  }
}
addEventListener('gamepadconnected',estadoMando);
addEventListener('gamepaddisconnected',estadoMando);
function bucle(t){
  leeMandos();
  acum+=Math.min(100,t-antes);antes=t;
  while(acum>=1000/60){paso();acum-=1000/60}
  dibuja();requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

if(document.fonts)document.fonts.load("20px 'Lilita One'").then(()=>{grada=null});
// gráficos 3D; si el equipo no los admite, sigue la vista 2D
try{if(window.THREE&&window.crea3D)r3=crea3D(g.canvas)}catch(e){console.warn('Sin 3D:',e.message)}
// ---- controles táctiles para jugar en el móvil (manejan al jugador 1) ----
{
  const est=document.createElement('style');
  est.textContent='#tactil{position:fixed;left:0;right:0;bottom:env(safe-area-inset-bottom,0px);z-index:1;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--t:clamp(54px,16vmin,88px)}#tactil[hidden],#gira[hidden]{display:none}#joy{position:absolute;left:18px;bottom:14px;width:calc(var(--t)*1.7);height:calc(var(--t)*1.7);border-radius:50%;background:#0b153077;border:2px solid #fff8;pointer-events:auto;touch-action:none}#pomo{position:absolute;left:28%;top:28%;width:44%;height:44%;border-radius:50%;background:#fffd}#tactil button{position:absolute;pointer-events:auto;touch-action:none;width:var(--t);height:var(--t);border-radius:50%;border:2px solid #fffa;background:#0b1530aa;color:#fff;font-size:clamp(11px,3.1vmin,16px);padding:0;box-shadow:none;right:calc(14px + var(--t)*var(--x));bottom:calc(10px + var(--t)*var(--y))}#tactil button.on{background:#ffd23f;color:#14324a}#tactil [data-t=js]{width:calc(var(--t)*1.25);height:calc(var(--t)*1.25);background:#e8173fcc}#gira{position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);z-index:1;background:#0b1530ee;color:#fff;padding:12px 16px;border-radius:12px;pointer-events:none;white-space:nowrap}';
  document.head.appendChild(est);
  const mandoT=document.createElement('div');mandoT.id='tactil';mandoT.hidden=true;
  mandoT.innerHTML='<div id="joy" aria-label="Joystick"><div id="pomo"></div></div>'+
    [['js','Remate',0,0],['j','Saltar',1.35,0],['s','Golpe',.2,1.35],['c','Colocar',1.35,1.1],['p','Plancha',2.45,0]].map(([k,n,x,y])=>'<button data-t="'+k+'" style="--x:'+x+';--y:'+y+'">'+n+'</button>').join('');
  const gira=document.createElement('div');gira.id='gira';gira.hidden=true;gira.textContent='Gira el móvil para jugar mejor';
  document.body.append(mandoT,gira);
  const joy=$('joy'),pomo=$('pomo'),botonesT=mandoT.querySelectorAll('button');
  let dedo=null;
  const palanca=e=>{
    const r=joy.getBoundingClientRect(),m=r.width*.33,dx=Math.max(-m,Math.min(m,e.clientX-r.left-r.width/2));
    pomo.style.transform='translateX('+dx+'px)';keys[0].l=dx<-m*.3;keys[0].r=dx>m*.3;
  };
  const centra=()=>{dedo=null;pomo.style.transform='';keys[0].l=keys[0].r=false};
  joy.onpointerdown=e=>{e.preventDefault();dedo=e.pointerId;try{joy.setPointerCapture(dedo)}catch(x){}audio();palanca(e)};
  joy.onpointermove=e=>{if(e.pointerId===dedo)palanca(e)};
  joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=centra;
  // "Remate" salta y golpea a la vez, con un solo dedo
  const pon=(b,v)=>{for(const k of b.dataset.t)keys[0][k]=v;b.classList.toggle('on',v)};
  botonesT.forEach(b=>{
    b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}audio();pon(b,true)};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>pon(b,false);
    b.oncontextmenu=e=>e.preventDefault();
  });
  const fila=document.createElement('label');fila.className='fila';
  fila.innerHTML='Controles táctiles <select><option value="auto">Automático</option><option value="si">Activados</option><option value="no">Desactivados</option></select>';
  $('tit').after(fila);
  const sel=fila.querySelector('select');sel.value=conf.tactil||'auto';
  sel.onchange=()=>{conf.tactil=sel.value;guarda()};
  let toquesVistos=0;
  setInterval(()=>{
    const usa=conf.tactil==='si'||conf.tactil!=='no'&&matchMedia('(pointer:coarse)').matches;
    const ver=usa&&activo&&!pausa&&$('menu').hidden;
    if(!ver&&!mandoT.hidden){botonesT.forEach(b=>pon(b,false));centra()}
    mandoT.hidden=!ver;gira.hidden=!(ver&&innerHeight>innerWidth);
    // vibración corta cuando tu jugador toca el balón
    if(ver&&rally>toquesVistos&&toco===ctrl[0]&&navigator.vibrate)try{navigator.vibrate(25)}catch(x){}
    toquesVistos=rally;
  },100);
}
// ---- repeticiones a cámara lenta y estadísticas ----
let rec=[],repe=null,est;
const ceroEst=()=>est={rem:[0,0],blq:[0,0],ace:[0,0]};
ceroEst();
{
  const avanzar=paso,anotar=punto,arrancar=empezar,pintar=marcador;
  const repite=()=>{
    const r=repe;
    r.vivo=r.vivo||{P,B,bz,zObj};
    const q=r.f[Math.min(r.f.length-1,r.i>>1)];
    P=q.P;B=q.B;bz=q.bz;zObj=q.zObj;
    const toca=[...keys,...mando].some(k=>k.j||k.s);
    if(!toca)r.listo=true; // solo se salta con una pulsación nueva
    if(++r.i>=r.f.length*2||toca&&r.listo){({P,B,bz,zObj}=r.vivo);repe=null;rastro=[]}
  };
  paso=function(){
    if(pausa)return;
    if(repe){repite();return}
    if(activo&&!trans&&!B.quieto){rec.push({P:P.map(p=>({...p})),B:{...B},bz,zObj});if(rec.length>80)rec.shift()}
    avanzar();
  };
  punto=function(s){
    const dentro=B.x>=92&&B.x<=708;
    if(rally===1&&ult===s)est.ace[s]++;else if(gran&&ult===s)est.blq[s]++;else if(fuerte&&dentro&&ult===s)est.rem[s]++;
    if((gran||rally>=8||fuerte&&dentro)&&rec.length>30)repe={f:rec.concat({P:P.map(p=>({...p})),B:{...B},bz,zObj}),i:0};
    rec=[];anotar(s);
  };
  empezar=function(solo){repe=null;rec=[];ceroEst();arrancar(solo)};
  $('sal').addEventListener('click',()=>{repe=null;rec=[]});
  marcador=function(){
    pintar();
    if(repe){rect(660,50,128,26,'#e8173f');texto('● REPETICIÓN',724,69,15,'#fff')}
    else if(trans&&trans.t>40&&trans.t<165){
      const iz=cambiado?1:0,de=1-iz,d=(n,k)=>n+' '+est[k][iz]+'–'+est[k][de];
      texto([d('Remates','rem'),d('Bloqueos','blq'),d('Saques directos','ace')].join('   ·   '),400,376,16,'#fff');
    }
  };
}
// ---- selecciones, modo espectador y velocidad de juego ----
function bandera([,,tipo,col],x,y){
  const w=24,h=16;
  if(tipo==='h')col.forEach((c,k)=>rect(x,y+k*h/col.length,w,h/col.length,c));
  else if(tipo==='v')col.forEach((c,k)=>rect(x+k*w/3,y,w/3,h,c));
  else if(tipo==='j'){rect(x,y,w,h,'#fff');circ(x+w/2,y+h/2,5,'#bc002d')}
  else if(tipo==='b'){rect(x,y,w,h,'#009c3b');poli('#ffdf00',x+2,y+h/2,x+w/2,y+2,x+w-2,y+h/2,x+w/2,y+h-2);circ(x+w/2,y+h/2,3.5,'#002776')}
  else{for(let k=0;k<7;k++)rect(x,y+k*h/7,w,h/7,k%2?'#fff':'#b22234');rect(x,y,11,9,'#3c3b6e')}
}
{
  const sacar=saque,arrancar=empezar,avanzar=paso,nombre=nom;
  saque=function(s){flot=false;sacar(s)};
  nom=function(s){return eq(s)?eq(s)[0]:nombre(s)};
  empezar=function(solo,ver){mirar=!!ver;arrancar(solo)};
  let resto=0;
  paso=function(){
    resto+=conf.vel||1;
    while(resto>=1){
      resto--;
      if(flot&&rally===1&&!B.quieto&&!pausa&&!repe)B.vx+=Math.sin(B.x/23)*.07; // el flotante se mueve en el aire
      avanzar();
    }
  };
  if(!conf.eq)conf.eq=[0,1];
  const opciones=EQUIPOS.map((q,k)=>'<option value="'+k+'">'+q[0]+'</option>').join('')+'<option value="-1">Mi camiseta</option>';
  const fila=document.createElement('div');fila.className='fila';fila.style.cssText='margin:0;justify-content:center';
  fila.innerHTML='<label>Tu selección <select id="eq0">'+opciones+'</select></label><label>Rival <select id="eq1">'+opciones+'</select></label><label>Velocidad <select id="vel"><option value="0.85">Lenta</option><option value="1">Normal</option><option value="1.15">Rápida</option></select></label>';
  $('uno').before(fila);
  for(const e of [0,1]){const s=$('eq'+e);s.value=conf.eq[e];s.onchange=()=>{conf.eq[e]=+s.value;guarda()}}
  $('vel').value=conf.vel||1;$('vel').onchange=()=>{conf.vel=+$('vel').value;guarda()};
  const ver=document.createElement('button');ver.id='ver';ver.textContent='Ver partido (espectador)';
  ver.onclick=()=>{audio();empezar(true,true)};$('dos').after(ver);
}
