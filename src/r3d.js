// Gráficos 3D. Solo dibuja: la física y las reglas siguen en game.js
function crea3D(hud){
const T=THREE,cv=document.createElement('canvas');
cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
hud.parentNode.insertBefore(cv,hud);hud.style.position='relative';
const ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;
const sc=new T.Scene();sc.background=new T.Color('#070d18');sc.fog=new T.Fog('#070d18',26,48);
const cam=new T.PerspectiveCamera(36,16/9,.1,90);
const X=x=>(cambiado?400-x:x-400)/40,Y=y=>(SUELO-y)/60,Z=f=>(.5-f)*8;
const mats={},mat=(c,r=.75)=>mats[c+r]||(mats[c+r]=new T.MeshStandardMaterial({color:c,roughness:r}));
function malla(geo,m,pa,x=0,y=0,z=0,sombra=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sombra;pa.add(o);return o}
const caja=(w,h,d,c,pa,x,y,z)=>malla(new T.BoxGeometry(w,h,d),mat(c),pa,x,y,z,false);
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// luces de pabellón
sc.add(new T.HemisphereLight('#dbe8ff','#35302c',1.25));
const sol=new T.DirectionalLight('#fff4e0',2.1);sol.position.set(3,14,7);sol.castShadow=true;
sol.shadow.mapSize.set(1536,1536);Object.assign(sol.shadow.camera,{left:-12,right:12,top:8,bottom:-8});sol.shadow.bias=-.0004;sc.add(sol);
const contra=new T.DirectionalLight('#8fb4ff',.8);contra.position.set(-6,8,-9);sc.add(contra);
for(let x=-12;x<=12;x+=4)malla(new T.BoxGeometry(1.6,.18,.5),new T.MeshBasicMaterial({color:'#fffbe8',fog:false}),sc,x,7.6,-9,false);

// pista: 40 px por metro de textura
const suelo=lienzo(1200,720,g=>{
  g.fillStyle='#14569c';g.fillRect(0,0,1200,720);
  g.fillStyle='#e08a57';g.fillRect(300,180,600,360);
  g.fillStyle='#c96a43';g.fillRect(500,180,200,360);
  for(let y=180;y<540;y+=9){g.fillStyle=y%18?'#ffffff0d':'#0000000d';g.fillRect(300,y,600,9)}
  g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(300,180,600,360);
  for(const x of [500,600,700]){g.beginPath();g.moveTo(x,180);g.lineTo(x,540);g.stroke()}
});
const piso=malla(new T.PlaneGeometry(30,18),new T.MeshStandardMaterial({map:suelo,roughness:.42}),sc,0,0,0,false);
piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;

// red, postes y antenas
const trama=lienzo(1024,128,g=>{g.strokeStyle='#e8eef5';g.lineWidth=2;for(let x=0;x<=1024;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke()}for(let y=0;y<=128;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke()}});
const alto=Y(RED);
const malr=malla(new T.PlaneGeometry(9.4,1),new T.MeshBasicMaterial({map:trama,transparent:true,side:T.DoubleSide,depthWrite:false}),sc,0,alto-.5,0,false);
malr.rotation.y=Math.PI/2;
caja(.05,.09,9.4,'#ffffff',sc,0,alto,0);caja(.04,.05,9.4,'#ffffff',sc,0,alto-1,0);
for(const z of [-4.9,4.9]){
  malla(new T.CylinderGeometry(.07,.07,alto+.15),mat('#c9d2dc',.3),sc,0,(alto+.15)/2,z);
  malla(new T.CylinderGeometry(.19,.19,1.5),mat('#c62a33'),sc,0,.75,z);
  for(let k=0;k<6;k++)caja(.035,.14,.035,k%2?'#ffffff':'#e22b34',sc,0,alto+.07+k*.14,z*.92);
}

// vallas LED
const led=lienzo(1024,64,g=>{g.fillStyle='#10245c';g.fillRect(0,0,1024,64);g.fillStyle='#8ff6ea';g.font="40px 'Lilita One',sans-serif";g.textBaseline='middle';g.fillText('SPIKE LEGENDS',60,34);g.fillStyle='#ffd23f';g.fillText('SPIKE LEGENDS',570,34)});
led.wrapS=T.RepeatWrapping;led.repeat.x=2.4;
malla(new T.PlaneGeometry(26,.8),new T.MeshBasicMaterial({map:led}),sc,0,.45,-7.2,false);

// gradas y público
const gente=[],PIEL=['#e0ac82','#c98a5e','#8d5a3b','#f0c8a0'],ROPA=['#d93b45','#2f6fd6','#f2c230','#e8edf2','#1f8a5b','#7b3fe4','#33415c'];
for(let f=0;f<8;f++){
  const y=.6+f*.55,z=-8.2-f*.85;
  caja(32,.4,.85,f%2?'#16243d':'#1b2d4d',sc,0,y-.2,z);
  for(let x=-15;x<=15;x+=.62)if(Math.random()<.9)gente.push([x+Math.random()*.2,y,z,Math.random()*7]);
}
const inst=(geo,col)=>{const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),gente.length),c=new T.Color();gente.forEach((_,i)=>m.setColorAt(i,c.set(col[Math.random()*col.length|0])));sc.add(m);return m};
const torsos=inst(new T.CapsuleGeometry(.18,.3,2,6),ROPA),cabezas=inst(new T.SphereGeometry(.13,8,6),PIEL),brazos=inst(new T.TorusGeometry(.27,.05,4,8,Math.PI),PIEL);
const mo=new T.Object3D();
function publico(t){
  gente.forEach(([x,y,z,f],i)=>{
    const salto=fiesta?Math.abs(Math.sin(t*9+f))*.22:Math.sin(t*1.3+f)*.025,ola=fiesta&&i%3<2;
    mo.scale.setScalar(1);mo.position.set(x,y+.32+salto,z);mo.updateMatrix();torsos.setMatrixAt(i,mo.matrix);
    mo.position.y+=.47;mo.updateMatrix();cabezas.setMatrixAt(i,mo.matrix);
    mo.position.y-=.1;mo.scale.setScalar(ola?1:0);mo.updateMatrix();brazos.setMatrixAt(i,mo.matrix);
  });
  for(const m of [torsos,cabezas,brazos])m.instanceMatrix.needsUpdate=true;
}

// jugador articulado
const cap=(r,l,c,pa,y)=>malla(new T.CapsuleGeometry(r,l,3,10),mat(c),pa,0,y);
const nodo=(pa,x,y,z=0)=>{const o=new T.Group();o.position.set(x,y,z);pa.add(o);return o};
function modelo(piel,pelo){
  const r=new T.Group(),cad=nodo(r,0,.98),tr=nodo(cad,0,.05),m={r,cad,tr,pi:[],br:[],ropa:[]};
  const ropa=(geo,pa,y)=>{const o=malla(geo,mat('#888888'),pa,0,y);m.ropa.push(o);return o};
  cap(.17,.08,'#14213d',cad,0).scale.z=.75;
  const pecho=ropa(new T.CylinderGeometry(.25,.17,.56,14),tr,.33);pecho.scale.z=.62;
  ropa(new T.SphereGeometry(.25,14,8),tr,.6).scale.set(1,.45,.62);
  cap(.065,.1,piel,tr,.72);
  const cab=nodo(tr,0,.9);
  malla(new T.SphereGeometry(.135,16,12),mat(piel),cab).scale.y=1.15;
  malla(new T.SphereGeometry(.145,16,8,0,Math.PI*2,0,Math.PI*.52),mat(pelo,.9),cab,0,.035,-.012).rotation.x=-.3;
  for(const x of [-.048,.048])malla(new T.SphereGeometry(.017,6,4),mat('#14131a'),cab,x,.015,.128,false);
  m.num=malla(new T.PlaneGeometry(.26,.26),new T.MeshBasicMaterial({transparent:true}),tr,0,.36,.158,false);
  for(const l of [-1,1]){
    const h=nodo(cad,l*.11,-.03),rod=nodo(h,0,-.44);
    cap(.085,.3,piel,h,-.22);cap(.1,.1,'#14213d',h,-.08);cap(.062,.32,piel,rod,-.22);
    cap(.078,.04,'#eef1f4',rod,-.02);cap(.068,.1,'#ffffff',rod,-.38);
    caja(.13,.1,.28,'#f4f5f7',rod,0,-.48,.05);caja(.135,.03,.29,'#d93b45',rod,0,-.535,.05);
    m.pi.push([h,rod]);
    const s=nodo(tr,l*.29,.56),co=nodo(s,0,-.3);
    cap(.058,.2,piel,s,-.15);ropa(new T.CapsuleGeometry(.075,.08,3,10),s,-.05);
    cap(.045,.22,piel,co,-.13);cap(.052,.04,piel,co,-.32);
    m.br.push([s,co]);
  }
  sc.add(r);return m;
}
const dorsales={};
function viste(m,color,num){
  const k=color+num;if(m.k===k)return;m.k=k;
  for(const o of m.ropa)o.material=mat(color,.6);
  m.num.material.map=dorsales[k]||(dorsales[k]=lienzo(64,64,g=>{g.fillStyle=tinta(color);g.font="46px 'Lilita One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(num,32,34)}));
  m.num.material.needsUpdate=true;
}
// postura objetivo: cadera, rodilla (por pierna), hombro, codo (por brazo), inclinación
function postura(p,e,t,ix){
  const vuelo=p.y<SUELO-1,fin=!vuelo&&!p.vx&&fest.t>0,w=Math.sin(t*2+ix)*.03;
  let a={h:[-.25,-.2],k:[.45,.42],s:[-.3+w,-.3-w],c:[-.7,-.7],i:.14,z:[.14,-.14]};
  if(p.vx&&!vuelo){const f=Math.sin(p.x/13);a={h:[-.25+f*.8,-.25-f*.8],k:[.4+Math.max(0,-f)*1.2,.4+Math.max(0,f)*1.2],s:[-f*.9,f*.9],c:[-1.3,-1.3],i:.28,z:[.12,-.12]}}
  if(vuelo)a={h:[.15,-.25],k:[.9,.6],s:[-2.7,-2.7],c:[-.3,-.3],i:-.05,z:[.2,-.2]};
  if(p.carga){a.s=[-2.2,-3.6];a.c=[-.2,-1.5];a.i=-.28}
  if(p.rem){const q=Math.min(1,(22-p.rem)/9);a.s=[-1.2,-3.5+q*2.8];a.c=[-.6,-1.2+q*1.1];a.i=-.2+q*.65}
  if(p.blk){a.s=[-3,-3];a.c=[0,0];a.i=0;a.z=[.08,-.08]}
  if(p.coloca){a.s=[-2.4,-2.4];a.c=[-1.2,-1.2];a.z=[.35,-.35]}
  if(p.rcv)a={h:[-.95,-.7],k:[1.25,1.1],s:[-1.05,-1.05],c:[0,0],i:.45,z:[-.3,.3]};
  if(fin&&fest.s===e){const q=Math.sin(t*12+ix)*.3;a.s=[-2.8+q,-2.8-q];a.c=[-.3,-.3];a.z=[.5,-.5];a.i=-.08}
  else if(fin){a.s=[0,0];a.c=[-.1,-.1];a.i=.38}
  return a;
}
function mueve(m,a,k){
  const v=(o,p,n)=>o[p]+=(n-o[p])*k;
  m.pi.forEach(([h,r],i)=>{v(h.rotation,'x',a.h[i]);v(r.rotation,'x',a.k[i])});
  m.br.forEach(([s,c],i)=>{v(s.rotation,'x',a.s[i]);v(s.rotation,'z',-a.z[i]);v(c.rotation,'x',a.c[i])});
  v(m.tr.rotation,'x',a.i);
  v(m.cad.position,'y',.99-(a.k[0]+a.k[1])*.085);
}
const jug=[],PIELES=['#e0ac82','#c98a5e','#a8704a','#efc39c'],PELOS=['#24170f','#6b3b1f','#111318','#b98a46'];
const arbi=modelo('#d99a6c','#24170f');viste(arbi,'#e8edf2','1');
arbi.r.position.set(0,1.1,-5.7);mueve(arbi,{h:[0,0],k:[0,0],s:[0,0],c:[0,0],i:0,z:[.1,-.1]},1);
caja(.8,.1,.7,'#c62a33',sc,0,1.1,-5.7);for(const x of [-.33,.33])caja(.07,1.1,.07,'#c9d2dc',sc,x,.55,-5.5);

// balón, marcas y etiquetas
const tbal=lienzo(256,128,g=>{g.fillStyle='#ffd620';g.fillRect(0,0,256,128);g.strokeStyle='#1746a2';g.lineWidth=22;for(let x=-64;x<320;x+=64){g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+60,30,x-20,90,x+40,128);g.stroke()}});
const balon=malla(new T.SphereGeometry(.21,24,16),new T.MeshStandardMaterial({map:tbal,roughness:.45}),sc);
const estela=[...Array(8)].map((_,i)=>malla(new T.SphereGeometry(.03+i*.02,8,6),new T.MeshBasicMaterial({color:'#fff6d0',transparent:true,opacity:i*.045,depthWrite:false}),sc,0,-9,0,false));
const aro=malla(new T.RingGeometry(.3,.4,28),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85}),sc,0,.02,0,false);aro.rotation.x=-Math.PI/2;
const flechas=[0,1].map(()=>{const o=malla(new T.ConeGeometry(.16,.3,4),new T.MeshBasicMaterial({color:'#ffd23f'}),sc,0,0,0,false);o.rotation.x=Math.PI;return o});
const letras={},letra=l=>letras[l]||(letras[l]=new T.SpriteMaterial({map:lienzo(64,64,g=>{g.fillStyle='#000a';g.beginPath();g.arc(32,32,28,0,7);g.fill();g.fillStyle='#fff';g.font="40px 'Lilita One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(l,32,34)})}));
const roles=[...Array(12)].map(()=>{const s=new T.Sprite(letra('C'));s.scale.set(.32,.32,1);sc.add(s);return s});

// chispas, polvo y onda de impacto
const gp=new T.SphereGeometry(.045,5,4),mp={},bas=c=>mp[c]||(mp[c]=new T.MeshBasicMaterial({color:c}));
const polvo=[...Array(120)].map(()=>malla(gp,bas('#fff3b0'),sc,0,-9,0,false));
const onda=malla(new T.TorusGeometry(.35,.035,6,32),new T.MeshBasicMaterial({color:'#fff0aa',transparent:true}),sc,0,-9,0,false);
const mira=new T.Vector3(0,1.3,-.6),ojo=new T.Vector3(0,7.3,16.3);
let ancho=0,altura=0,camx=0,antes=performance.now(),cuadro=0;
return function(){
  const ahora=performance.now(),dt=Math.min(.05,(ahora-antes)/1000),t=ahora/1000,k=1-Math.pow(.001,dt*1.6);antes=ahora;cuadro++;
  if(cv.clientWidth!==ancho||cv.clientHeight!==altura){ancho=cv.clientWidth;altura=cv.clientHeight;ren.setSize(ancho,altura,false);cam.aspect=ancho/altura;
    cam.fov=Math.max(36,2*Math.atan(.578/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix()}
  if(fiesta)fiesta--;if(fest.t>0)fest.t--;
  bz+=((seis?[.82,.5,.18][zObj]:.45)-bz)*.08;
  P.forEach((p,ix)=>{
    const m=jug[ix]||(jug[ix]=modelo(PIELES[ix%4],PELOS[(ix*3+1)%4])),f=fondoDe(p),tumbado=p.dive||p.rec;
    viste(m,asp(p.e).c,ix>1||ix===1&&cpu?dorsal[ix]:asp(p.e).n);
    m.r.visible=true;m.r.position.set(X(p.x),Y(p.y)+(tumbado?.22:0),Z(f));
    const d=(tumbado?p.dir:p.e?-1:1)*(cambiado?-1:1);
    m.r.rotation.order='YXZ';m.r.rotation.y+=(d*(tumbado?1.57:1.1)-m.r.rotation.y)*k;
    m.r.rotation.x+=((tumbado?1.45:0)-m.r.rotation.x)*k;
    mueve(m,tumbado?{h:[.1,.2],k:[.3,.5],s:[-3,-3],c:[0,0],i:0,z:[.2,-.2]}:postura(p,p.e,t,ix),p.rem?.6:k);
    const s=roles[ix];s.visible=seis;if(seis){s.material=letra(p.rol);s.position.set(m.r.position.x,m.r.position.y+2.35,m.r.position.z)}
  });
  jug.forEach((m,i)=>{if(i>=P.length)m.r.visible=false});roles.forEach((s,i)=>{if(i>=P.length)s.visible=false});
  flechas.forEach((o,e)=>{const p=ctrl[e];o.visible=!repe&&dobles&&!!p&&(e===0||!cpu);if(o.visible)o.position.set(X(p.x),Y(p.y)+2.68+Math.sin(t*5)*.06,Z(fondoDe(p)));o.rotation.y=t*2});
  const bx=X(B.x),by=Y(B.y),bzz=Z(bz);
  balon.position.set(bx,by,bzz);if(!B.quieto&&!pausa){balon.rotation.z-=B.vx*(cambiado?-1:1)*.02;balon.rotation.x+=.05}
  const rapido=!B.quieto&&Math.hypot(B.vx,B.vy)>9;
  estela.forEach((o,i)=>{const n=estela[i+1]||balon;o.position.copy(n.position);o.visible=rapido});
  aro.visible=!B.quieto;
  if(aro.visible){let x=B.x,y=B.y,vx=B.vx,vy=B.vy;for(let n=0;n<200&&y<SUELO-R;n++){vy+=G;x+=vx;y+=vy}
    aro.position.set(X(x),.02,Z(seis?[.82,.5,.18][zObj]:.45));aro.material.color.set(x<100||x>700?'#ff5d62':'#ffffff')}
  if(cuadro%2===0)publico(t);
  led.offset.x=t*.04;
  camx+=(bx*.3-camx)*k*.5;
  const temb=temblor?(temblor--,(Math.random()-.5)*temblor*.012):0;
  chispas=chispas.filter(c=>c.v-->0);
  polvo.forEach((o,i)=>{const c=chispas[i];o.visible=!!c;if(!c)return;c.x+=c.vx;c.y+=c.vy;c.vy+=.25;o.material=bas(c.c||'#fff3b0');o.position.set(X(c.x),Math.max(.04,Y(c.y)),bzz);o.scale.setScalar(Math.min(1.4,c.v/16))});
  onda.visible=!!golpazo;
  if(golpazo){onda.position.set(X(golpazo.x),Y(golpazo.y),bzz);onda.scale.setScalar(1+(16-golpazo.t)*.18);onda.material.opacity=golpazo.t/16;if(--golpazo.t<=0)golpazo=null}
  // en la repetición la cámara baja y se acerca a la jugada
  const q=Math.min(1,k*.7);
  if(repe){ojo.lerp({x:bx*.55+3.5,y:3.4,z:10.5},q);mira.lerp({x:bx*.8,y:1.7,z:0},q)}
  else{ojo.lerp({x:camx*.85,y:7.3,z:16.3},q);mira.lerp({x:camx,y:1.3,z:-.6},q)}
  cam.position.set(ojo.x+temb,ojo.y+temb,ojo.z);cam.lookAt(mira);
  ren.render(sc,cam);
};
}
