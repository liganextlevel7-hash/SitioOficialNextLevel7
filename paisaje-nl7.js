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
  const z=centro-29+azar()*56,h=6+azar()*5.7,x=-44-azar()*2,tilt=azar()*3-1.5,dx=azar()*2-1
  let prev=new V13(x,0,z)
  for(let j=1;j<=12;j++){
    let t=j/12,p=new V13(x+dx*t*t,h*t,z+tilt*t*t),dir=p.clone().sub(prev)
    obj.position.copy(prev).lerp(p,.5);obj.quaternion.setFromUnitVectors(up,dir.clone().normalize());obj.scale.set(.062-.025*t,dir.length(),.062-.025*t)
    obj.updateMatrix();stems.push(obj.matrix.clone())
    obj.position.copy(p);obj.scale.set(.072-.022*t,.052,.072-.022*t);obj.updateMatrix();stems.push(obj.matrix.clone())
    if(j>=6)brote(p.x,p.y,p.z,1.6+azar()*1.7,1.45+azar(),1.57+azar()*1.6-.8)
    prev=p
  }
 }
 const reeds=new THREE.InstancedMesh(new THREE.CylinderGeometry(.93,1,1,7),new THREE.MeshStandardMaterial({color:0x819445}),stems.length)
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
}
