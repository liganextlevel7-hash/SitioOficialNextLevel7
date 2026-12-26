// Vegetación y césped del recorrido Next Level 7
function paisajeNextLevel(scene,centros){
 const T=THREE,obj=new T.Object3D()
 let seed=1287
 function azar(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function lienzo(n){const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d')}
 const fondo=Math.min(...centros)-40
 const arboles=Array.from({length:9},(_,i)=>[-41+i*10,fondo-azar()*6])
 for(const z of centros)arboles.push([-52,z-19],[-51,z+11])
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
  let leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(),mat,5800);leaves.count=0;leaves.castShadow=false;scene.add(leaves);clusters.push(leaves)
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
    for(let j=0;j<(innerWidth<760?4:8);j++){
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
 for(const centro of centros)for(let i=0;i<136;i++){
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
  for(let i=0;i<14;i++) plazas.push([4.5+i*2,lateral])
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
 piezas(0xb47a43,[-.29,0,.29].map(d=>[0,.76,d,1.22,.11,.27]))
 piezas(0x323934,[-.46,.46].flatMap(x=>[[x,.65,0,.09,.11,.82],[x,.32,.31,.09,.64,.09],[x,.32,-.31,.09,.64,.09]]))
}
