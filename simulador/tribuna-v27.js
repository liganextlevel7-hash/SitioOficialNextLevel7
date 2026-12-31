window.tribunaNL=function(scene,compact=false){
let stadium,field=0,clock=0
const T=THREE,{sin,cos,PI:pi}=Math,player=FutbolistasNL.V24.player
let playing=false
const shirts=[[],[]]
const atlas=new T.TextureLoader().load('simulador/rostros-grada-v27.jpg')
atlas.encoding=T.sRGBEncoding
let fans27=[],goal27=-100,side27=0
function buildFans27(mats){
 stadium=new T.Group();stadium.name='Tribuna';scene.add(stadium)
 const palette=['#203048','#9c3842','#e9ddcb','#354f43','#21232b','#44638a','#ba7538','#6e435a','#869199','#206873','#e9eaef']
 const sphere=new T.SphereGeometry(1,12,10)
 function detail(p,x,y,z,w,h,d,c){
 let m=new T.Mesh(sphere,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 function wardrobe(i){
 let c=document.createElement('canvas');c.width=384;c.height=512
 let a=c.getContext('2d'),top=palette[(i*7+Math.floor(i/3))%11],jean=['#27364b','#465871','#24252b','#927f68','#303745'][i%5],skin=['#bf815f','#ae7254','#d59571','#be8364'][i%4],long=i%3!==1
 function fill(x,y,w,h,col){a.fillStyle=col;a.fillRect(x,y,w,h)}
 fill(0,0,384,512,skin)
 fill(0,84,128,185,top);fill(128,82,128,long?155:67,top);fill(256,0,128,451,jean)
 fill(256,428,128,40,i%3?'#282830':'#dedcd2');fill(256,458,128,54,'#ebe6d8')
 fill(256,251,128,6,'#191a20');fill(128,long?228:145,128,5,'#00000036')
 if(i%3===0){fill(58,84,12,180,'#f2efe6');fill(62,84,3,180,'#282828');fill(12,198,104,4,'#00000044')}
 if(i%5===2)for(let k=0;k<4;k++)fill(0,124+6*k,128,2,'#ffffff77')
 fill(84,125,10,6,'#ffffffaa')
 for(let x of [0,128,256]){
 let grad=a.createLinearGradient(x,0,x+128,0)
 for(let [p,col] of [[0,'#00000065'],[.32,'#0000000a'],[.61,'#ffffff0c'],[1,'#00000056']])grad.addColorStop(p,col)
 fill(x,0,128,512,grad)
 for(let n=0;n<34;n++){let y=100+(n*47+i*7)%330;a.beginPath();a.moveTo(x,y);a.lineTo(x+63,y+8*sin(n));a.lineTo(x,y+5);a.fillStyle='#00000011';a.fill()}
 }
 let t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding
 return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})}
 const clothes=Array.from({length:24},(_,i)=>wardrobe(i))
 let count=0
 function person(x,z,dir,sit=false,cafe=false,walk=false){
 let i=count++,slot=[1,9,4,8,2,11,5,7,3,10,0,12][i%12]
 if(slot===12)slot=4
 let a=player(false,mats[0],slot),{root,hip,head,spine,limbs}=a
 let r=new T.Group();stadium.add(r);r.add(root);r.position.set(x,0,z);r.rotation.y=dir+.12*sin(i*2)
 let size=(i%11===6&&!sit?1.12:1.46)*(.955+.045*cos(i*2)),build=.92+.2*((i*7)%11)/10
 root.scale.multiplyScalar(size);root.scale.x*=build;root.scale.z*=build
 let uvFace=head.children[0].geometry.attributes.uv,cell=slot>6?slot-1:slot
 for(let h=0;h<uvFace.count;h++)uvFace.setXY(h,(cell%4+uvFace.getX(h)*7)/4,1-(Math.floor(cell/4)+(1-uvFace.getY(h))*1.5)/3)
 let cloth=clothes[i%24]
 if(!cafe&&!walk&&i%4===1){
  cloth=wardrobe(i%24)
  shirts[Number(x>0)].push(cloth.map)
 }
 root.traverse(m=>{
 if(!m.isMesh||m.parent===head)return
 let p=m.parent,kind=p===spine?0:limbs.some(l=>l.arm===p||l.fore===p)?1:2
 let g=m.geometry,v=g.attributes.position,uv=g.attributes.uv
 for(let j=0;j<v.count;j++){
 let y=p.o[1]-v.getY(j),n=kind===0?(j%45)/2:j%23
 uv.setXY(j,(kind*128+2+124*n/22)/384,1-y/512)
 if(kind===2&&y>314&&y<430){v.setX(j,v.getX(j)*1.13);v.setZ(j,v.getZ(j)*1.17)}
 }
 m.material=cloth
 })
 FutbolistasNL.V24.finish6(a)
 let hair=[0x201817,0x37231b,0x46332a,0x574239,0x191618,0x625b56][i%6],female=i%5===2||i%7===3
 let old=slot<6
 if(female){
 spine.scale.x=.91;head.scale.x*=1.07
 detail(head,0,old?31:38,-12,old?23:26,32,23,hair)
 detail(head,0,3,-25,26,49,17,hair)
 for(let d of [-1,1])detail(head,d*21,5,-8,7,38,13,hair)
 }else if(i%4===0){
 detail(head,0,old?47:54,0,25,16,31,0x242934)
 detail(head,0,old?41:48,27,23,2.1,20,0x242934)
 }else if(i%6===5)detail(head,0,old?49:57,-4,23,15,29,hair)
 if(i%3===0)detail(spine,0,138,-26,49,30,19,0x222934)
 if(sit)hip.position.y=.815/root.scale.y+19
 for(let l of limbs){
 if(sit){let bend=Math.acos(Math.min(.9,(hip.position.y-133)/66));l.leg.rotation.x=-bend;l.shin.rotation.x=bend;l.leg.rotation.z=l.s*.08}
 else {l.leg.rotation.x=0;l.shin.rotation.x=0;l.leg.rotation.z=-l.s*.065}
 }
 let base=hip.position.y
 fans27.push((t,field)=>{
 r.position.z=z+(cafe?0:field)
 let dt=t-goal27-.1*(i%6),joy=playing&&dt>0&&dt<3.8&&(i%3===2||Number(x>0)===side27)?Math.min(1,dt*4,(3.8-dt)*2):0
 let beat=sin((8.4+.17*(i%7))*t+i),clap=!walk&&((!playing&&i%3!==0)||joy>.15||i%7===1)
 if(walk){r.position.x=x+3*sin(t*.43+i);r.rotation.y=Math.atan2(cos(t*.43+i)*6,dir===0?1:-1)}
 head.rotation.y=.17*sin(i+t*.9)+.24*sin(i*3)
 head.rotation.x=(sit?-.17:0)+.06*cos(2*t+i)
 hip.position.y=base+(sit?0:joy*15*Math.abs(beat))
 spine.rotation.x=(sit?.19:.035)+.025*sin(i+2*t)-joy*.1
 spine.rotation.z=.022*sin(i+t)
 for(let {s,arm,fore,leg,shin} of limbs){
 arm.rotation.order='YXZ';fore.rotation.order='XYZ';arm.rotation.y=0;arm.rotation.z=-s*.18;fore.rotation.z=0;fore.rotation.y=0
 arm.rotation.x=sit?-.6:-.04+.07*sin(t+i);fore.rotation.x=sit?-.41:-.17
 if(clap){
 arm.rotation.x=-.84;arm.rotation.z=-s*.31
 let elbow=fore.position.clone().applyQuaternion(arm.quaternion).add(arm.position)
 let target=new T.Vector3(s*(9+14*(1+beat)),135,111).sub(elbow).applyQuaternion(arm.quaternion.clone().invert()).normalize()
 fore.quaternion.setFromUnitVectors(new T.Vector3(s*4,-82,0).normalize(),target)
 }
 if(joy>.025&&i%3!==2){
 FutbolistasNL.V24.raise6(arm,fore,s,joy,t+i*.04)
 }
 if(walk){let k=s*sin(t*5+i);leg.rotation.x=-.37*k;shin.rotation.x=.21*(1-k);arm.rotation.x=.42*k}
 }
 })
 }
 for(let side of [1,-1]){
 for(let n=0;n<26;n++){
 let x=-32+2.5*n
 if(compact&&n%2===1&&n!==17)continue
 if(Math.abs(x)<3||Math.abs(x-17.5)<.8||side<0&&n%4===1)continue
 person(x,side*27.85,side>0?pi:0,false)
 if((n%3!==1||x>0)&&!(side<0&&n%2===0))person(x+1.08,side*(27.4+.47*sin(n)),side>0?pi:0)
 }
 person(-12,side*26,side>0?pi:0,false,false,true)
 }
 for(let z of [14,15.3,20,21.5,26])person(40.2,z,-pi/2,false,true)
}
const faceMat=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide})
faceMat.crowd6=true
buildFans27([faceMat])
const api={group:stadium,
 matchNL(z,teams,colors=[]){
 api.nlMatch=teams?{z,pair:teams.map((t,i)=>({nombre:t.Nombre||String(t),url:t.URL||t[i?'logo_visitante':'logo_local'],colorplayera:colors[i]?.isColor?'#'+colors[i].getHexString():t.Color_Playera}))}:null
 api.syncNL?.()
 },
 kits(colors){
  colors.forEach((color,side)=>{
   if(!color)return
   for(const map of shirts[side]){
    const ctx=map.image.getContext('2d')
    ctx.fillStyle='#'+color.getHexString();ctx.fillRect(0,84,128,179);ctx.fillRect(128,84,128,62)
    ctx.fillStyle=color.r+color.g+color.b>1.7?'#18242b':'#ffffff'
    ctx.fillRect(0,98,128,5);ctx.fillRect(128,139,128,6)
    ctx.font='bold 38px system-ui';ctx.textAlign='center';ctx.fillText('7',64,182);map.needsUpdate=true
   }
  })
 },get field(){return field},
 anim(t,z,game){clock=t;field=z;playing=game;if(stadium.visible)for(const fn of fans27)fn(t,z)},
 goal(t,e,color){goal27=t;side27=e;api.smoke?.(e,color)},score(e){api.goal(clock,e)},react(e){goal27=clock;side27=e},reset(){goal27=-100;api.matchNL()}}
 Object.defineProperty(scene.userData,"tribuna6",{value:api,configurable:true,writable:true})
 return api
}
// Vistas opcionales. La cámara propia de cada página sigue activa al volver a «Original».
window.camarasRolNL=function(scene,local,camera,canvas,panel){
 const T=THREE,dom=panel.shadowRoot||panel,box=dom.getElementById('panel27')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const managed=!!scene.userData.tribuna6
 const crowd=scene.userData.tribuna6||tribunaNL(local,true)
 const updateFX=efectosRol6(local,crowd,scene.getObjectByName("pasto27"),box)
 Object.defineProperty(scene.userData,"tribuna6",{value:crowd,configurable:true,writable:true})
 box.insertAdjacentHTML('afterbegin',`<label>Cámara<select id="vistaRol6">
 <option value="">Original</option><option value="orbit">Órbita</option>
 <option value="field">Panorámica</option><option value="low">Cancha baja</option>
 <option value="home">Afición local</option><option value="away">Afición visita</option>
 </select></label><label>Cancha<select id="campoRol6"><option value="">Activa</option><option value="0">Cancha 1</option><option value="-59">Cancha 2</option></select></label>
 <label>Acercamiento<input id="zoomRol6" type="range" min="50" max="180" value="100" style="width:104px"></label>
 <label>Afición<input id="fansRol6" type="checkbox" checked></label>`)
 const [mode,field,zoom,fans]=['vistaRol6','campoRol6','zoomRol6','fansRol6'].map(id=>dom.getElementById(id))
 const clamp=T.MathUtils.clamp,focus=new T.Vector3(),eye=new T.Vector3(),target=new T.Vector3()
 const orbitEye=new T.Vector3(),nativePos=new T.Vector3(),nativeRot=new T.Quaternion()
 let yaw=0,pitch=.47,drag=null,idle=0,init=true,clock=0,last=-1
 const preset=()=>{yaw=mode.value==='home'||mode.value==='away'?Math.PI:0
 pitch=mode.value==='field'?1.12:mode.value==='orbit'?.47:.13
 idle=0;zoom.value='100';init=true}
 mode.onchange=preset;field.onchange=preset;zoom.oninput=()=>{idle=0}
 fans.onchange=()=>{crowd.group.visible=fans.checked}
 function input(e){
  if(!mode.value||document.body.classList.contains('examining'))return
  if(e.type==='pointerdown'){drag=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId)}
  else if(e.type==='pointermove'&&drag&&e.pointerId===drag[2]){
   yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.005,.07,1.42)
   drag[0]=e.clientX;drag[1]=e.clientY
  }else if(e.type==='wheel'){zoom.value=clamp(+zoom.value*Math.exp(-e.deltaY*.001),50,180)}
  else if(e.type==='pointerup'||e.type==='pointercancel')drag=null
  if(e.type!=='pointermove'||drag)idle=0;e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
 }
 for(const ev of ['pointerdown','pointermove','pointerup','pointercancel','click','wheel'])canvas.addEventListener(ev,input,{capture:true,passive:false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){mode.value='';drag=null}})
 return (dt,draw)=>{
  updateFX(dt);clock+=dt
  const active=managed?crowd.field:local.position.z>30?-59:0
  const z=field.value===''?active:Number(field.value)
  if(!managed&&clock-last>.05){crowd.anim(reduced.matches?0:clock,active,true);last=clock}
  crowd.group.position.z=(mode.value?z:active)-crowd.field
  if(!mode.value){init=true;return draw()}
  idle+=dt
  if(mode.value==='orbit'&&!drag&&!reduced.matches&&idle>6)yaw+=dt*.05
  const stand=mode.value==='home'||mode.value==='away'
  const distance=mode.value==='low'?Math.min(22,19*100/Number(zoom.value)):
   (stand?6.5:mode.value==='field'?86:61)*100/Number(zoom.value)
  target.set(stand?(mode.value==='home'?-12:13):0,stand?1.52:1.25,z+(stand?28.6:0))
  eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance).add(target)
  local.localToWorld(eye);local.localToWorld(target)
  nativePos.copy(camera.position);nativeRot.copy(camera.quaternion)
  const step=init||reduced.matches?1:1-Math.exp(-4*dt)
  if(init)focus.copy(target)
  focus.lerp(target,step);orbitEye.lerp(eye,step);camera.position.copy(orbitEye);camera.lookAt(focus)
  init=false
  try{return draw()}finally{camera.position.copy(nativePos);camera.quaternion.copy(nativeRot);camera.updateMatrixWorld()}
 }
}

function efectosRol6(scene,porra,pasto,box){
const Z2=-59,PW=74,PH=48.6,reducido=matchMedia("(prefers-reduced-motion: reduce)").matches;
const movil=innerWidth<=760,campos=[0,Z2];
const lienzoFx=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return new THREE.CanvasTexture(c)};

// Césped PBR: relieve (normal map) y rugosidad generados por código
const N=movil?256:512,alt=new Float32Array(N*N);for(let i=0;i<alt.length;i++)alt[i]=Math.random();
const mapa=f=>lienzoFx(N,x=>{const d=x.createImageData(N,N);for(let y=0;y<N;y++)for(let i=0;i<N;i++){const k=y*N+i;d.data.set(f(k,i,y),k*4)}x.putImageData(d,0,0)});

if(pasto){const m=pasto.material;
 m.normalMap=mapa((k,i,y)=>[128+(alt[k]-alt[y*N+(i+1)%N])*90,128+(alt[k]-alt[((y+1)%N)*N+i])*90,255,255]);
 m.roughnessMap=mapa(k=>{const v=200+alt[k]*55;return[v,v,v,255]});m.roughness=1;m.needsUpdate=true}

// Humo de porra: capas de partículas suaves que suben, crecen y se disipan
const nube=lienzoFx(128,x=>{for(let i=0;i<22;i++){const px=40+Math.random()*48,py=40+Math.random()*48,g=x.createRadialGradient(px,py,0,px,py,34);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}});
const humo=Array.from({length:movil?50:120},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:nube,transparent:true,depthWrite:false}));s.visible=false;scene.add(s);return{s,t:9,v:new THREE.Vector3()}});
let turnoHumo=0;
porra.smoke=function(e,color){
 if(reducido)return
 const z=porra.field;
 for(let i=0;i<humo.length/2;i++){const p=humo[turnoHumo++%humo.length];p.t=-Math.random()*1.2;
  p.s.position.set((e?1:-1)*(8+Math.random()*22),1,z+(i%2?1:-1)*(PH/2+2));
  p.s.material.color.set(color??(e?0xffffff:0xadf45b));p.v.set(.6+Math.random(),1+Math.random()*1.6,(Math.random()-.5)*.8)}};

// Banderas en las esquinas con simulación de tela (Verlet)
const C=11,F=7,DX=.28,banderas=[],palo=new THREE.CylinderGeometry(.06,.06,5,6),gris=new THREE.MeshStandardMaterial({color:0xdddddd,metalness:.7,roughness:.35});
campos.forEach(cz=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz],n)=>{
 const x=sx*(PW/2+.8),z=cz+sz*(PH/2+.8),g=new THREE.PlaneGeometry((C-1)*DX,(F-1)*DX,C-1,F-1),a=g.attributes.position;
 for(let i=0;i<a.count;i++)a.setXYZ(i,(i%C)*DX,4.9-Math.floor(i/C)*DX,0);
 const tela=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:n%2?0xffffff:0xadf45b,roughness:.8,side:THREE.DoubleSide}));tela.position.set(x,0,z);tela.castShadow=true;tela.frustumCulled=false;
 const m=new THREE.Mesh(palo,gris);m.position.set(x,2.5,z);scene.add(tela,m);
 const p=Float32Array.from(a.array),union=[];
 for(let i=0;i<a.count;i++){if(i%C<C-1)union.push(i,i+1);if(i+C<a.count)union.push(i,i+C)}
 banderas.push({cz,side:sx<0?0:1,tela,g,a,p,antes:p.slice(),union,n,fase:n*1.7+cz})}));
;(()=>{
const CSV_PARTIDOS = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=1362473459&single=true&output=csv';
const CSV_EQUIPOS  = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=1894947293&single=true&output=csv';
const normK=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const frontalSporting='uniformes/sporting.webp';
const uniformesLocales={
 pumas:{color:'#00cb70', frente:'uniformes/pumas.webp'},
 realalcoholicos:{color:'#dddde0', frente:'uniformes/realalcoholicos.webp'},
 usgwarriors:{color:'#25312e', frente:'uniformes/usgwarriors.webp'},
 sanfrancisco:{color:'#a6cbe8', frente:'uniformes/atletico-san-francisco.webp'},
 galacticos:{color:'#191a1e', frente:'uniformes/galacticos.webp'},
 realfamily:{color:'#f1f1f3', frente:'uniformes/real-family-chautenco.webp'},
 rivera:{color:'#bd1422', frente:'uniformes/rivera.webp'},
 diablos:{color:'#ebe6df', frente:'uniformes/diablos.webp'},
 union:{color:'#f0f1f6', frente:'uniformes/union.webp'},
 deportivoazul:{color:'#f1f1f3', frente:'uniformes/deportivoazul.webp'},
 soldadosdelamor:{color:'#165848', frente:'uniformes/soldadosdelamor.webp'},
 sporting:{color:'#dfd3ba', frente:frontalSporting},
 puebla:{color:'#f2f2f6', frente:'uniformes/puebla.webp'},
 cuervos:{color:'#19191b', frente:'uniformes/cuervos.webp'}
};
function uniformeLocal(nombre){
 const clave=normK(nombre).replace(/^fc|fc$/g,'');
 const alias={realcoholicos:'realalcoholicos',warriors:'usgwarriors',atleticosanfrancisco:'sanfrancisco',deportivosanfrancisco:'sanfrancisco',sportin:'sporting',puebla450:'puebla',union8:'union',realfamilychautenco:'realfamily',realfamilycuautenco:'realfamily',realfamilycuautlancingo:'realfamily'};
 return uniformesLocales[alias[clave]||clave];
}
const panel=box
const states=campos.map((z,i)=>{
 const label=document.createElement('label'),select=document.createElement('select')
 label.append('Banderas '+(i+1),select);panel.append(label)
 select.add(new Option('Automático','auto'))
 select.add(new Option('Pumas vs Rivera','demo'))
 select.add(new Option('Cuervos vs Sporting','demo2'))
 const info=document.createElement('div');info.style.cssText='font:12px system-ui;color:#d3edbd;padding:0 6px 6px';panel.append(info)
 return {z,select,info,items:[],id:null}
})
function csv(s){
 let rows=[],row=[],v='',q=false
 for(let i=0;i<=s.length;i++){
 let c=s[i]??'\n'
 if(c==='"'){if(q&&s[i+1]==='"'){v+='"';i++}else q=!q}
 else if(!q&&(c===','||c==='\n')){row.push(v.trim());v='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
 else v+=c
 }
 const keys=rows.shift().map(k=>k.toLowerCase().replace(/[^a-z0-9]/g,''))
 return rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]||''])))
}
function time(p){
 const m=p.fecha?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/),h=p.hora?.match(/(\d{1,2}):(\d\d)/)
 if(!m||!h)return NaN
 let hr=+h[1];if(/[ap]\.?\s*m/i.test(p.hora))hr=hr%12+(/p/i.test(p.hora)?12:0)
 return Date.UTC(+m[3],m[2]-1,+m[1],hr+6,+h[2])
}
function paint(state,e,side){
 let col=e.colorplayera||''
 if(!/^#[\da-f]{6}$/i.test(col))col=uniformeLocal(e.nombre)?.color||(side?'#eeeeef':'#234e35')
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=460
 const ctx=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding
 const mats=banderas.filter(b=>b.cz===state.z&&b.side===side).map(b=>b.tela.material)
 const prev=mats[0].map
 for(const mat of mats){mat.color.set(0xffffff);mat.map=tex;mat.needsUpdate=true}
 if(prev)prev.dispose()
 function draw(img){
 if(mats[0].map!==tex)return
 ctx.fillStyle=col;ctx.fillRect(0,0,768,460)
 for(const y of [26,426]){ctx.fillStyle='#ffffff99';ctx.fillRect(0,y,768,7)}
 ctx.beginPath();ctx.arc(384,230,175,0,Math.PI*2);ctx.fillStyle='white';ctx.fill()
 ctx.strokeStyle='#132935';ctx.lineWidth=7;ctx.stroke()
 if(img){const f=274/Math.max(img.width,img.height);ctx.drawImage(img,384-img.width*f/2,230-img.height*f/2,img.width*f,img.height*f)}
 else{ctx.fillStyle='#132935';ctx.font='900 102px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.nombre.split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase(),384,234,265)}
 tex.needsUpdate=true
 }
 draw()
 const urls=[e.url,side?e.logovisitante:e.logolocal,e.logolocal].filter(Boolean)
 function next(){if(!urls.length||mats[0].map!==tex)return
 const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.onload=()=>draw(img);img.onerror=next
 try{const u=new URL(urls.shift(),document.baseURI);if(u.protocol==='https:')img.src=u.href;else next()}catch{next()}}
 next()
}
let teams=new Map(),status='Consultando calendario'
function update(s,force=false){
 const choice=s.select.value,now=Date.now()
 let m=choice==='auto'?s.items.find(p=>p.t>now-3600000):s.items.find(p=>p.id===choice)
 const demo=choice==='demo2'||(choice==='auto'&&!s.items.length&&s.z!==0)
 const names=demo?['Cuervos','Sporting']:['Pumas','Rivera']
 const pair=m?m.pair:names.map(n=>[...teams.values()].find(e=>e.nombre.toLowerCase().includes(n.toLowerCase()))||{nombre:n})
 if(choice==='auto' && s.live){
 const pair=s.live.map(e=>{let found=[...teams.values()].find(t=>normK(t.nombre)===normK(e.nombre));return {...found,...e,url:e.url||found?.url}})
 s.info.textContent='En cancha · '+pair.map(e=>e.nombre).join(' vs ')
 const key='live'+JSON.stringify(pair)
 if(force||s.id!==key){s.id=key;pair.forEach((e,i)=>paint(s,e,i))}
 return
 }
 if(choice==='auto'&&!m){
 s.info.textContent=status
 if(s.id!=='liga'||force){s.id='liga';[0,1].forEach(i=>paint(s,{nombre:'Next Level 7',url:'escudos/nl7-liga.webp',colorplayera:i?'#ffffff':'#adf45b'},i))}
 return
 }
 const id=m?.id||names.join()
 s.info.textContent=(m?m.fecha+' '+m.hora:'Muestra'+(choice==='auto'?' · '+status:''))+' · '+pair.map(e=>e.nombre).join(' vs ')
 if(!force&&s.id===id)return
 s.id=id;pair.forEach((e,i)=>paint(s,e,i))
}
function syncNL(){
 for(const s of states){
 s.live=porra.nlMatch?.z===s.z?porra.nlMatch.pair:null
 update(s)
 }}
 porra.syncNL=syncNL
 for(const s of states)s.select.onchange=()=>update(s)
async function refresh(){
 try{
 const [eq,part]=await Promise.all([CSV_EQUIPOS,CSV_PARTIDOS].map(async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return csv(await r.text())}))
 if(!eq[0]?.idequipo||!part.length)throw Error()
 teams=new Map(eq.map(e=>[e.idequipo,e]));status='Sin próximo partido'
 for(const s of states){
 const val=s.select.value
 s.items=part.map(p=>({...p,id:'p'+(p.idpartido||p.fecha+p.hora+p.cancha),t:time(p),pair:[teams.get(p.equipolocal),teams.get(p.equipovisita)]})).filter(p=>p.pair.every(e=>e?.nombre)&&Number(p.cancha?.match(/\d+/)?.[0])===states.indexOf(s)+1&&Number.isFinite(p.t)&&!/jugado|cancel|suspend|aplaz|finalizado/i.test(p.estado)).sort((a,b)=>a.t-b.t)
 while(s.select.length>3)s.select.remove(3)
 for(const p of s.items)s.select.add(new Option(p.fecha+' '+p.hora+' '+p.pair.map(e=>e.nombre).join(' vs '),p.id))
 s.select.value=val;if(s.select.selectedIndex<0)s.select.value='auto'
 }
 }catch{status='Sin conexión al calendario'}
 states.forEach(s=>update(s,true))
}
syncNL();refresh();setInterval(refresh,300000);setInterval(()=>states.forEach(s=>update(s)),30000)
})()


function tejer(b,t,h){const q=b.a.array,o=b.antes;
 for(let i=0;i<b.a.count;i++){if(i%C===0)continue;const k=i*3,r=Math.sin(t*3+b.fase+(i%C)*.7);
  const f=[9+r*3,-5,Math.sin(t*4.3+b.fase+(i%C)*.9+Math.floor(i/C)*.4)*6];
  for(let j=0;j<3;j++){const v=q[k+j];q[k+j]+=(v-o[k+j])*.97+f[j]*h*h;o[k+j]=v}}
 for(let it=0;it<4;it++)for(let u=0;u<b.union.length;u+=2){const i=b.union[u],j=b.union[u+1],A=i*3,B=j*3,
  x=q[B]-q[A],y=q[B+1]-q[A+1],z=q[B+2]-q[A+2],d=Math.hypot(x,y,z)||1,s=(d-DX)/d,wa=i%C?1:0,wb=j%C?1:0,w=wa+wb;if(!w)continue;
  q[A]+=x*s*wa/w;q[A+1]+=y*s*wa/w;q[A+2]+=z*s*wa/w;q[B]-=x*s*wb/w;q[B+1]-=y*s*wb/w;q[B+2]-=z*s*wb/w}
 b.a.needsUpdate=true;b.g.computeVertexNormals()}

let t=0
return dt=>{
 const h=Math.min(dt,1/30);t+=h;
 if(!reducido)for(const b of banderas)tejer(b,t,h);
 for(const p of humo){p.t+=h;const vivo=p.t>0&&p.t<5;p.s.visible=vivo;if(!vivo)continue;
  p.s.position.addScaledVector(p.v,h);p.s.scale.setScalar(2+p.t*1.6);p.s.material.opacity=.7*Math.min(1,p.t*3)*(1-p.t/5)}
}
}
