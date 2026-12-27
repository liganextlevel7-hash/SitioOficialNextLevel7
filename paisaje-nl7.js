// Variación de tono a tres escalas para conservar textura en la vista aérea.
function pastoNL(ctx,w,h,franjas=true){
 let sem=193
 const rnd=()=>((sem=sem*16807%2147483647)/2147483647)
 ctx.save()
 ctx.fillStyle=franjas?'#346f31':'#497934';ctx.fillRect(0,0,w,h)
 if(franjas)for(let i=0;i<14;i++){
  ctx.fillStyle=i%2?'#ffffff0c':'#0e3c1f12'
  ctx.fillRect(i*w/14,0,w/14+.5,h)
 }
 for(const [n,alpha] of [[19,.23],[96,.32],[360,.39]]){
  const c=document.createElement('canvas');c.width=n;c.height=Math.round(n*h/w)
  const g=c.getContext('2d'),im=g.createImageData(n,c.height)
  for(let i=0;i<im.data.length;i+=4){
   const v=rnd()
   im.data[i]=13+v*112;im.data[i+1]=60+v*112;im.data[i+2]=27+v*44;im.data[i+3]=255
  }
  g.putImageData(im,0,0);ctx.globalAlpha=alpha;ctx.drawImage(c,0,0,w,h)
 }
 ctx.globalAlpha=.28
 for(let i=0;i<62000;i++){
  ctx.fillStyle=i%2?'#bacf77':'#103923'
  ctx.fillRect(rnd()*w,rnd()*h,.5+rnd(),1+rnd()*4)
 }
 ctx.restore()
}
// Vegetación y césped del recorrido Next Level 7
function paisajeNextLevel(scene,centros){
 const T=THREE,obj=new T.Object3D()
 let seed=1287
 function azar(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function lienzo(n){const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d')}

 const arboles=Array.from({length:9},(_,i)=>[-46-azar()*2,(centros.length===2?-31:-32)-i*7.2])
 if(centros.length===1)for(let i=0;i<6;i++)arboles[i]=[-39+i*13,-46]
 const base=lienzo(512)
 pastoNL(base,512,512,false)
 const texBase=new T.CanvasTexture(base.canvas)
 texBase.encoding=T.sRGBEncoding;texBase.wrapS=texBase.wrapT=T.RepeatWrapping
 texBase.repeat.set(22,22);texBase.anisotropy=8
 const terreno=new T.Mesh(new T.PlaneGeometry(460,460),new T.MeshStandardMaterial({map:texBase,roughness:1}))
 terreno.rotation.x=-Math.PI/2;terreno.position.y=-.055;terreno.name='fondoNL';terreno.receiveShadow=true;scene.add(terreno)
 const entorno=scene
// Juego infantil azul con techo rojo, al costado de la cancha.
const azul=new THREE.MeshStandardMaterial({color:0x0877c9,roughness:.6}),amarillo=new THREE.MeshStandardMaterial({color:0xe8ba29,roughness:.6});
const juegos=new THREE.Group();juegos.position.set(-26,0,40);entorno.add(juegos);
function pieza(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);juegos.add(m);return m;}
for(const x of [-.9,.9])for(const z of [-.9,.9])pieza(new THREE.CylinderGeometry(.06,.06,3.5,6),amarillo,x,1.75,z);
pieza(new THREE.BoxGeometry(2,.12,2),azul,0,2.1,0);const roof=pieza(new THREE.ConeGeometry(1.7,.9,4),new THREE.MeshStandardMaterial({color:0xb42d25}),0,4,0);roof.rotation.y=Math.PI/4;

const coral=new THREE.MeshStandardMaterial({color:0xd62b22,roughness:.43})
const tubo13=(a,b,r,m)=>{
 const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v),p=v.clone().lerp(w,.5)
 const o=pieza(new THREE.CylinderGeometry(r,r,d.length(),12),m,p.x,p.y,p.z)
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())
}
const perfil=new THREE.CatmullRomCurve3([[0,2.14,.9],[0,2.09,1.36],[0,1.15,2.56],[0,.32,3.7],[0,.24,4.4]].map(a=>new THREE.Vector3(...a))).getPoints(26)
for(let i=1;i<perfil.length;i++){
 const a=perfil[i-1],b=perfil[i]
 for(let k of [-1,0,1]){
 const p=pieza(new THREE.BoxGeometry(k?.078:.88,k?.26:.085,a.distanceTo(b)+.029),k?coral:azul,-.47+k*.429,(a.y+b.y)/2+(k?.095:0),(a.z+b.z)/2)
 p.rotation.x=Math.atan2(a.y-b.y,b.z-a.z)
 }}


const ang15=Math.atan2(2.12,1.78),len15=Math.hypot(2.12,1.78)
const chapa15=new THREE.MeshStandardMaterial({color:0xc02e24,metalness:.17,roughness:.44})
const lamina=pieza(new THREE.BoxGeometry(len15,.051,.94),chapa15,1.84,1.068,0)
lamina.rotation.z=-ang15
for(let i=1;i<=9;i++){
 const u=i/10,xx=.95+1.78*u,yy=2.128-2.12*u
 const liston=pieza(new THREE.BoxGeometry(.095,.071,.803),coral,xx+.04,yy+.039,0)
 liston.rotation.z=-ang15
 for(let d of [-1,1])pieza(new THREE.BoxGeometry(.045,.045,.026),chapa15,xx+.033,yy+.027,d*.405)
}
for(let d of [-1,1]){
 const z=d*.47
 tubo13([.94,2.13,z],[2.73,.012,z],.037,coral)
 tubo13([.94,3.02,z],[2.73,.9,z],.037,amarillo)
 for(let t of [0,.5,1])tubo13([.94+1.79*t,2.13-2.12*t,z],[.94+1.79*t,3.02-2.12*t,z],.032,amarillo)
}

pieza(new THREE.BoxGeometry(1.86,1.29,.09),coral,0,2.84,-.92)
pieza(new THREE.BoxGeometry(1.86,.17,.13),coral,0,2.04,-.92)

for(let [x,z,axis,len] of [[-.92,0,0,1.86],[.92,-.71,0,.44],[.92,.71,0,.44],[.47,.92,1,.89]]){
 pieza(new THREE.BoxGeometry(axis?len:.09,.54,axis?.09:len),coral,x,2.43,z)
 tubo13([x-axis*len/2,3.18,z-(1-axis)*len/2],[x+axis*len/2,3.18,z+(1-axis)*len/2],.05,coral)
 for(let v=-len/2+.1;v<len/2;v+=.2)tubo13([x+axis*v,2.66,z+(1-axis)*v],[x+axis*v,3.18,z+(1-axis)*v],.034,amarillo)
}

juegos.rotation.y=Math.PI/2;juegos.scale.set(-1.45,1.45,1.45);
 // Grupos de hojas con silueta irregular, compartidos entre las ramas.
 function follaje(bambu){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');

  for(let j=0;j<30;j++){
   let side=j%2?1:-1,dx=side*(32+azar()*87),dy=azar()*147-123
   g.strokeStyle='#58712e';g.beginPath();g.moveTo(128,203);g.quadraticCurveTo(128+dx*.62,116+dy,128+dx,142+dy);g.stroke()
   for(let i=1;i<=16;i++){
    let t=i/17,a=128+dx*t,b=(1-t)**2*203+2*(1-t)*t*(116+dy)+t*t*(142+dy)
    g.save();g.translate(a,b);g.rotate(side*(azar()*.75+(i%2?.75:-.55)));g.scale(side,1)
    g.fillStyle='hsl('+(75+azar()*34)+',47%,'+(20+azar()*29)+'%)'
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,-6,29,8);g.quadraticCurveTo(10,3,0,0);g.fill();g.restore()
   }
  }

  const textura=new THREE.CanvasTexture(c);textura.encoding=THREE.sRGBEncoding;
  const mat=new THREE.MeshLambertMaterial({map:textura,side:THREE.DoubleSide,alphaTest:.34});
  const lote=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),mat,1000*centros.length);lote.count=0;scene.add(lote);
  return (x,y,z,w,h,angulo)=>{
   obj.position.set(x,y,z);obj.rotation.set(-azar()*.8,angulo,0,'YXZ');obj.scale.set(w,h,1);obj.updateMatrix();
   lote.setMatrixAt(lote.count++,obj.matrix);
  }
 }

 const brote=follaje(true)
 const bark=new THREE.MeshStandardMaterial({color:0x67513d,roughness:1})
 const segments=[],up=new THREE.Vector3(0,1,0)
 function branch(a,b,r){
  const v=b.clone().sub(a)
  obj.position.copy(a).lerp(b,.5);obj.scale.set(r,v.length()+.045,r);obj.quaternion.setFromUnitVectors(up,v.normalize());obj.updateMatrix();segments.push(obj.matrix.clone())
 }
 const clusters=[]
 for(let n=0;n<3;n++){
  const c=document.createElement('canvas');c.width=c.height=256
  const p=c.getContext('2d')
  for(let k=0;k<36;k++){
   let angle=azar()*6.28,dist=92*Math.sqrt(azar()),cx=128+dist*Math.cos(angle),cy=128+dist*Math.sin(angle)
   for(let j=0;j<28;j++){
    let a=azar()*6.28,r=azar()*31
    p.fillStyle='hsl('+(82+azar()*30)+', '+(35+azar()*24)+'%, '+(24+n*6+azar()*20-cy*.057)+'%)'
    p.beginPath();p.ellipse(cx+r*Math.cos(a),cy+r*Math.sin(a),3+azar()*6,2+azar()*2,a,0,7);p.fill()
   }
  }
  let tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding
  let mat=new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,alphaTest:.28})
  let leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(),mat,3200);leaves.count=0;leaves.castShadow=innerWidth>760;scene.add(leaves);clusters.push(leaves)
 }
 for(const [x,z] of arboles){
  const h=8.8+azar()*4.3,w=4.3+azar()*2.3,V=THREE.Vector3
  let root=new V(x,-.12,z),joint=new V(x+azar()-.5,h*.29,z+azar()-.5),top=new V(x+azar()-.5,h*.8,z+azar()-.5)
  branch(root,joint,.43);branch(joint,top,.26)
  for(let i=0;i<19;i++){
   let a=i*2.4+azar()*.6,r=w*(1-i*.034)*(.64+azar()*.36),base=joint.clone().lerp(top,i/19)
   let mid=base.clone().add(new V(Math.cos(a)*r*.56,h*.15,Math.sin(a)*r*.56))
   branch(base,mid,.17-i*.005)
   for(let k=-1;k<=1;k++){
    let end=mid.clone().add(new V(Math.cos(a+k*.84)*r*.68,h*(.11+azar()*.15),Math.sin(a+k*.84)*r*.68))
    branch(mid,end,.073)
    for(let d of [-1,1]){
      let twig=end.clone().add(new V(Math.sin(a)*d,azar()*1.35,-Math.cos(a)*d))
      branch(end,twig,.032)
    }
    for(let j=0;j<(innerWidth<760?5:9);j++){
     let l=clusters[Math.min(2,Math.floor(azar()*2+i/19))]
     obj.position.copy(end).add(new V(azar()*2-1,azar()*1.8-.9,azar()*2-1))
     obj.rotation.set(azar()*3.14,azar()*6.28,azar()*3.14)
     obj.scale.set(2.05+azar()*1.55,1.85+azar(),1);obj.updateMatrix();l.setMatrixAt(l.count++,obj.matrix)
    }
   }
  }
 }
 const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.56,1,1,9),bark,segments.length)
 segments.forEach((m,i)=>trunks.setMatrixAt(i,m));scene.add(trunks)


 const stems=[],V13=THREE.Vector3
 for(const centro of [centros[0]])for(let i=0;i<136;i++){
  const z=centro-29+azar()*56,h=6+azar()*5.7,x=-41.5-azar()*2.6,tilt=azar()*3-1.5,dx=azar()*2-1
  let prev=new V13(x,0,z)
  for(let j=1;j<=12;j++){
    let t=j/12,p=new V13(x+dx*t*t,h*t,z+tilt*t*t),dir=p.clone().sub(prev)
    obj.position.copy(prev).lerp(p,.5);obj.quaternion.setFromUnitVectors(up,dir.clone().normalize());obj.scale.set(.098-.038*t,dir.length(),.098-.038*t)
    obj.updateMatrix();stems.push(obj.matrix.clone())
    obj.position.copy(p);obj.scale.set(.119-.042*t,.052,.119-.042*t);obj.updateMatrix();stems.push(obj.matrix.clone())
    if(j>=9 || (j===6 && i%4===0))brote(p.x,p.y,p.z,1.3+azar()*1.4,1.3+azar(),1.57+azar()*1.6-.8)
    prev=p
  }
 }
 const reeds=new THREE.InstancedMesh(new THREE.CylinderGeometry(.93,1,1,7),new THREE.MeshStandardMaterial({color:0xb1be56}),stems.length)
 stems.forEach((m,i)=>reeds.setMatrixAt(i,m));scene.add(reeds)
const fibras=lienzo(512)
fibras.fillStyle='#929292';fibras.fillRect(0,0,512,512)
for(let n=0;n<74000;n++){
 const x=azar()*512,y=azar()*512,l=2+azar()*7
 fibras.strokeStyle=['#202422','#626860','#eef6cf','#b9c38d','#434932'][n%5]
 fibras.beginPath();fibras.moveTo(x,y);fibras.lineTo(x+azar()*5-2.5,y-l);fibras.stroke()
}
const micro=new T.CanvasTexture(fibras.canvas);micro.wrapS=micro.wrapT=T.RepeatWrapping;micro.anisotropy=8
scene.traverse(o=>{
 if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width>=36&&o.material.map&&o.rotation.x===-Math.PI/2){
 o.material.roughness=.97;
 o.material.onBeforeCompile=shader=>{
 shader.uniforms.blades={value:micro}
 shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n groundXZ=(modelMatrix*vec4(position,1.)).xz;')
 shader.fragmentShader='uniform sampler2D blades; varying vec2 groundXZ;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=0.57+0.86*texture2D(blades,groundXZ*.36).rgb;')
 }
 }
})
 // Bancos individuales de tres listones con estructura metálica.
 const plazas=[]
 for(const z of centros){
  const lateral=centros.length===2?z+29.5:z+(z===-4?32:28)
  for(let i=0;i<26;i++) plazas.push([-32+i*2.5,lateral])
 }
 function piezas(color,componentes){
  const lote=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color,roughness:.72}),plazas.length*componentes.length)
  let n=0
  obj.rotation.set(0,0,0)
  for(const [x,z] of plazas)for(const [a,b,c,w,h,d] of componentes){
   obj.position.set(x+a,b,z+c);obj.scale.set(w,h,d);obj.updateMatrix();lote.setMatrixAt(n++,obj.matrix)
  }
  lote.castShadow=lote.receiveShadow=true;scene.add(lote)
 }
 piezas(0xb47a43,[-.29,0,.29].map(d=>[0,.76,d,1.46,.11,.27]))
 piezas(0x323934,[-.46,.46].flatMap(x=>[[x,.65,0,.09,.11,.82],[x,.32,.31,.09,.64,.09],[x,.32,-.31,.09,.64,.09]]))

 const sun=scene.children.find(o=>o.isDirectionalLight)
 const ambient=scene.children.find(o=>o.isHemisphereLight)
 if(sun){
  sun.position.set(-99,165,89);sun.intensity=1.43
  const px=innerWidth<=760?1024:2048
  sun.shadow.mapSize.set(px,px)
  Object.assign(sun.shadow.camera,{left:-110,right:110,bottom:-110,top:110,near:2,far:410})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00016;sun.shadow.normalBias=.035
 }
 if(ambient){ambient.color.set(0xfff9ee);ambient.groundColor.set(0xa2b991);ambient.intensity=.82}
 scene.fog=new T.Fog(0xe1ecee,125,435)
const hills11=new T.BufferGeometry(),verts11=[]
for(let i=0;i<=300;i++){let a=i*Math.PI/150,r=305+Math.sin(a*7)*14,h=23+11*Math.sin(5*a)+6*Math.sin(13*a)+azar()*3
 verts11.push(Math.sin(a)*r,-3,Math.cos(a)*r,Math.sin(a)*r,h,Math.cos(a)*r)}
hills11.setAttribute('position',new T.Float32BufferAttribute(verts11,3));hills11.setIndex(Array.from({length:600},(_,i)=>[i,i+1,i+2]).flat())
const ridge=new T.Mesh(hills11,new T.MeshBasicMaterial({color:0x617b80,side:T.DoubleSide}));scene.add(ridge)
const sky11=new T.Mesh(new T.SphereGeometry(580,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}',fragmentShader:`varying vec3 v;uniform float night;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.2,63.7)))*4135.37);}
float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);}
void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec2 p=d.xz/(h+.055)*3.;float f=noise(p)*.58+noise(p*2.4)*.28+noise(p*5.)*.14;
vec3 c=mix(vec3(.98,.91,.79),vec3(.17,.5,.84),pow(h,.48));c=mix(c,vec3(1.,.98,.94),smoothstep(.51,.8,f)*.78);float s=max(0.,dot(d,normalize(vec3(-99,165,89))));c+=vec3(1.,.85,.62)*(pow(s,42.)*.34+pow(s,2300.));gl_FragColor=vec4(mix(c,mix(vec3(.16,.22,.35),vec3(.012,.024,.085),pow(h,.37))+pow(s,4500.),night),1.);}`}))
scene.add(sky11)
 sky11.renderOrder=-100;sky11.frustumCulled=false;sky11.name='cieloVisita'
 const sombra=lienzo(128)
 const grad=sombra.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(12,29,9,.48)');grad.addColorStop(.57,'rgba(12,29,9,.23)');grad.addColorStop(1,'rgba(12,29,9,0)')
 sombra.fillStyle=grad;sombra.fillRect(0,0,128,128)
 const soft=new T.MeshBasicMaterial({map:new T.CanvasTexture(sombra.canvas),transparent:true,depthWrite:false})
 const huellas=[]
 for(const [x,z] of arboles)huellas.push([x+2.5,z-2.4,16,13])
 for(let i=0;i<15;i++)huellas.push([-42,centros[0]-27+i*3.8,9,7])
 huellas.push([-25,40,12,9])
 for(const [x,z] of plazas)huellas.push([x+.15,z-.14,2.6,1.9])
 const sombras=new T.InstancedMesh(new T.PlaneGeometry(),soft,huellas.length)
 huellas.forEach(([x,z,w,h],i)=>{obj.position.set(x,-.039,z);obj.rotation.set(-Math.PI/2,0,0);obj.scale.set(w,h,1);obj.updateMatrix();sombras.setMatrixAt(i,obj.matrix)})
 scene.add(sombras)
 juegos.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 trunks.castShadow=reeds.castShadow=true

 cafeteriaNL(scene)
}
function cafeteriaNL(parent){
 const scene=new THREE.Group()
 scene.name='Cafetería Next Level'
 const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=64
 const ctx=lienzo.getContext('2d');ctx.strokeStyle='#465957';ctx.lineWidth=2.5
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(64,64);ctx.moveTo(0,64);ctx.lineTo(64,0);ctx.stroke()
 const malla=new THREE.CanvasTexture(lienzo)
 malla.wrapS=malla.wrapT=THREE.RepeatWrapping
 const tejido=new THREE.MeshBasicMaterial({map:malla,transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false})
 function cilindro(r,h,m,x,y,z){
  const a=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),m)
  a.position.set(x,y,z);scene.add(a)
 }
const obst=[],geoCaja=new THREE.BoxGeometry(),materiales=new Map()
function caja(x,y,z,w,h,d,color,solido=false){
 if(!materiales.has(color))materiales.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}))
 const a=new THREE.Mesh(geoCaja,materiales.get(color));a.position.set(x,y,z);a.scale.set(w,h,d);scene.add(a)
 if(solido)obst.push([x,z,w/2+.32,d/2+.32])
 return a
}
const tinta=0x182525,crema=0xf0dfbf,rojo=0xa84a32,acero=0x304244
{
const blanco=0xfafaf4, muro=0xf2f3f4, verde=0xe4e7ec, cemento=0xc0c4c8
function pared(x,z,w,d,h=3.9,c=muro){return caja(x,h/2,z,w,h,d,c,true)}
function red(x,z,w,h,y,rot=0){
 const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/.16,uv.getY(i)*h/.2)
 const a=new THREE.Mesh(g,tejido);a.rotation.y=rot;a.position.set(x,y,z);scene.add(a)
}
function oval(x,y,z,w,h,d,c){
 const o=new THREE.Mesh(new THREE.SphereGeometry(1,24,14),new THREE.MeshStandardMaterial({color:c}))
 o.scale.set(w,h,d);o.position.set(x,y,z);scene.add(o)
}
// Fachada hacia el Campo 1. Los huecos se miden a lo largo de Z.
for(const [a,b] of [[-24.5,-23.3],[-21.7,-20.7],[-19.4,-18.1],[-16.8,-15.6],[-14.3,-10]])pared(43.9,(a+b)/2,.22,b-a)
for(const [a,b] of [[-23.3,-21.7],[-20.7,-19.4],[-18.1,-16.8],[-15.6,-14.3],[-10,-3.1],[-3.1,11.5]]){
 const z=(a+b)/2
 const base=a===-10?1.08:.45

 const faceX=a< -10?43.9:41.5
 pared(faceX,z,.22,b-a,base)
 caja(faceX,3.66,z,.22,.48,b-a,muro)
 if(a>=-10)red(faceX,z,b-a,3.42-base,(3.42+base)/2,Math.PI/2)
 for(const y of [base,3.41])caja(faceX,y,z,.25,.075,b-a,verde)
}
pared(54.5,-6.5,.2,36)
{
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const g=c.getContext('2d')
 let seed=87
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 g.fillStyle='#bcae99';g.fillRect(0,0,1024,512)
 for(let r=0;r<12;r++)for(let j=-1;j<8;j++){
  let a=j*128+(r%2)*64,b=r*512/12
  g.fillStyle='#794032';g.fillRect(a+2,b+2,124,39)
  g.fillStyle='hsl('+(9+rnd()*7)+',56%,'+(38+rnd()*13)+'%)'
  g.fillRect(a+3,b+3,122,36)
  g.fillStyle='#ffceb64a';g.fillRect(a+3,b+3,122,1.8)
 }
 for(let i=0;i<85000;i++){g.fillStyle=rnd()<.5?'#44180026':'#ffc69826';g.fillRect(rnd()*1024,rnd()*512,2,1.5)}
 const map=new THREE.CanvasTexture(c)
 map.encoding=THREE.sRGBEncoding;map.wrapS=map.wrapT=THREE.RepeatWrapping
 map.repeat.set(9,2.5);map.anisotropy=8
 const wall=pared(54.5,20.75,.22,18.5,2.6,0xa44731)
 const brick=new THREE.MeshStandardMaterial({map,roughness:.95})
 const edge=wall.material
 wall.material=[brick,brick,edge,edge,edge,edge]
 for(let i=0;i<=5;i++)pared(54.5,11.5+3.7*i,.3,.28,i===0?3.96:2.68,cemento)
 caja(54.5,2.64,20.75,.29,.08,18.5,cemento)
}

 {
 const logo17=new THREE.TextureLoader().load('data:image/webp;base64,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',()=>{escudo17.visible=true})
 logo17.encoding=THREE.sRGBEncoding
 logo17.anisotropy=4
 const escudo17=new THREE.Mesh(new THREE.PlaneGeometry(3*1296/1213,3),new THREE.MeshBasicMaterial({map:logo17,transparent:true,alphaTest:.01,depthWrite:false,toneMapped:false}))
 escudo17.position.set(54.387,1.95,5.8)
 escudo17.rotation.y=-Math.PI/2
 escudo17.visible=false;scene.add(escudo17)
}
pared(49.685,-24.5,5.57,.2)
const negro15=0x101319
const hierro15=new THREE.MeshStandardMaterial({color:negro15,roughness:.52,metalness:.24})
function reja15(x,y,w,h,z=-24.48,d=.075){
 const p=caja(x,y,z,w,h,d,negro15);p.material=hierro15
}
obst.push([45.4,-24.48,1.8,.38])
for(let x of [44.035,46.765])reja15(x,1.96,.085,3.86)
for(let y of [.115,1.07,2.79,3.844])reja15(45.4,y,2.76,.074)
for(let i=1;i<24;i++)reja15(44.035+i*2.73/24,1.97,i===12?.082:.032,3.72)
for(const j of [-1,1]){
 reja15(45.4+j*.046,1.447,.053,2.64)
 for(let y of [.45,1.46,2.47])reja15(45.4+j*1.314,y,.064,.135,-24.422)
}
reja15(45.58,1.12,.20,.31,-24.43)
caja(45.61,1.17,-24.345,.223,.039,.082,0x868986)

pared(41.5,-3.1,.38,.4,3.95,cemento)
pared(41.5,11.43,.42,.42,3.95,cemento)
for(const z of [-6.5,.6,4.2,7.8]){
 const base=z<0?1.08:.45
 caja(41.5,(base+3.44)/2,z,.07,3.44-base,.07,verde)
}

caja(48,.011,.75,13,.06,21.5,0xe4e6e8)
caja(49.2,.011,-17.25,10.6,.06,14.5,0xe4e6e8)
for(let z=-24;z<11.5;z+=1.2)caja(z<-10?49.2:48,.043,z,z<-10?10.6:13,.004,.016,cemento)
for(let x=42;x<54.5;x+=1.2)caja(x,.043,x<43.9?.75:-6.5,.016,.004,x<43.9?21.5:36,cemento)

// Entrada sin puerta desde la lona
pared(48.875,11.5,3.75,.2,1.08)
red(48.875,11.5,3.75,2.55,2.355)
pared(47,11.5,.13,.17,3.9,acero)
for(const y of [1.09,3.63])caja(48.875,y,11.5,3.75,.09,.23,verde)
pared(52.625,11.5,3.75,.22,3.9,muro)
caja(46.18,3.78,11.5,9.14,.28,.22,verde)
// Losa con hueco para escalera y cubierta acanalada
caja(48.15,4,-17.25,8.7,.24,14.9,cemento)
caja(53.6,4,-12,2.2,.24,4.4,cemento)
caja(48,4,1,13.6,.16,22,blanco)
for(let z=-9.95;z<12;z+=.33)caja(48,4.105,z,13.6,.07,.07,0x853325)
for(const z of [-9.8,-3,3.8,10.8])caja(48,3.83,z,13,.17,.12,acero)
pared(47.4,-3.1,.54,.54,3.95,cemento)
for(let i=0;i<22;i++){
 const h=(i+1)*.186,z=-23.66+i*.44
 pared(53.48,z,1.8,.44,h,cemento)
 caja(53.48,h,z,1.8,.04,.45,0x888d89)
 if(i%3===0)pared(52.59,z,.06,.06,h+.88,acero)
}
caja(52.59,3.03,-19.02,.075,.075,10.2,acero).rotation.x=-.4
// Tinaco sobre la losa de los baños
caja(50,4.26,-14,2.9,.28,2.9,cemento)
const tanque=new THREE.MeshStandardMaterial({color:0x24292a,roughness:.72})
function deposito(a,b,h,y){
 const t=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,40),tanque)
 t.position.set(50,y,-14);scene.add(t)
}
deposito(1.13,1.08,1.83,5.315)
for(const y of [4.58,5.04,5.51,6.01])deposito(1.16,1.16,.057,y)
deposito(.5,1.13,.34,6.4);deposito(.55,.55,.13,6.63)
caja(51.22,4.69,-14,.36,.09,.09,acero)
caja(51.4,4.39,-14,.09,.68,.09,acero)
// Barra en L y refrigeradores
for(const [x,z,w,d] of [[49.45,-7.35,1,5.3],[50.4,-3.95,3.25,1.5]]){
 pared(x,z,w,d,1.04,verde);caja(x,1.1,z,w+.16,.12,d+.14,0xe6c490)
}

function redondo(x,y,z,w,h,d,r,c){
 const shape=new THREE.Shape(),a=d/2-r,b=h/2-r
 shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);shape.quadraticCurveTo(a,-b,a,-b+r);shape.lineTo(a,b-r);shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);shape.quadraticCurveTo(-a,-b,-a+r,-b)
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:w-2*r,bevelSize:r,bevelThickness:r,bevelSegments:4}),new THREE.MeshStandardMaterial({color:c,roughness:.34,metalness:.12}))
 m.rotation.y=Math.PI/2;m.position.set(x-w/2+r,y,z);scene.add(m);return m
}
for(const z of [-8.35,-.45]){
 caja(53.94,.1,z,.73,.12,.78,0x24292b)
 redondo(53.94,1.03,z,.78,1.85,.87,.034,0x737b80)
 obst.push([53.9,z,.84,.76])
 caja(53.54,1.035,z,.04,1.813,.84,0x34383a)
 for(const [y,h] of [[.743,1.218],[1.658,.557]]){
  redondo(53.49,y,z,.104,h,.866,.024,0xb7bdc1)
  const cy=y<1?1.076:1.57,hh=y<1?.43:.27
  caja(53.37,cy,z+.33,.042,hh,.045,0x434a50)
  for(let k of [-1,1])caja(53.4,cy+k*(hh/2-.025),z+.33,.088,.045,.044,0x434a50)
 }
 caja(53.433,1.832,z-.293,.012,.04,.137,acero)
}
for(let i=0;i<30;i++)caja(48.938,.55,-9.89+.174*i,.03,.94,.15,i%3===0?0x906241:0xac7950)
for(let i=0;i<18;i++)caja(48.92+.174*i,.55,-3.19,.15,.94,.03,i%3===0?0x906241:0xac7950)
for(let z of [-8,-5.6]){
 caja(54.17,2.26,z+1.27,.52,.065,2.1,0x845936)
 for(let i=0;i<5;i++)cilindro(.078,.216,new THREE.MeshStandardMaterial({color:i%2?0xece9de:0x657368}),54.05,2.4,z+.56+i*.33)
}

const nieve=0xeceef1,aluminio=0x929ba4
pared(42.7,-10,2.4,.19,3.9,nieve)
pared(49.67,-10,5.54,.18,3.9,nieve)
pared(49.67,-17.55,5.54,.18,3.9,nieve)
pared(52.45,-17.25,.15,14.5,3.9,nieve)
for(const [a,b] of [[-24.5,-20.1],[-18.3,-16.55],[-14.65,-10]])pared(46.9,(a+b)/2,.17,b-a,3.9,nieve)
}
for(const z of [13.5,28.5])for(const x of [41.5,52.5])caja(x,2,z,.13,4,.13,acero,true)
caja(47,4,21,11.3,.16,15.3,0x101719)
for(const z of [17,24]){
 caja(47,1,z,5,.14,1.5,0xb78a5e,true)
 for(const k of [-1,1]){
  caja(47,.54,z+1.2*k,5,.14,.52,0xb78a5e,true)
  for(const x of [45,49]){caja(x,.5,z+.45*k,.15,1,.15,acero);caja(x,.27,z+1.2*k,.15,.54,.15,acero)}
 }
}

 const grupos=new Map()
 for(const a of [...scene.children]){
  if(a.geometry!==geoCaja||Array.isArray(a.material))continue
  if(!grupos.has(a.material))grupos.set(a.material,[])
  a.updateMatrix();grupos.get(a.material).push(a.matrix.clone());scene.remove(a)
 }
 for(const [mat,matrices] of grupos){
  const lote=new THREE.InstancedMesh(geoCaja,mat,matrices.length)
  matrices.forEach((m,i)=>lote.setMatrixAt(i,m))
  lote.castShadow=lote.receiveShadow=true;scene.add(lote)
 }
 parent.add(scene)
}
