// La mesa mira al campo. El borde de la carpa está en x=0.
window.mesaNL7=function(){
 const T=THREE,g=new T.Group()
 g.position.set(-3.4,0,26.7)
 g.rotation.y=Math.PI
 function add(geo,m,x,y,z=0){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o)
  o.castShadow=o.receiveShadow=true;return o
 }
 function box(w,h,d,m,x,y,z=0){return add(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c
 }
 function texture(c){const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
 // Reflejo del cielo, el césped y los claros entre los árboles.
 const env=new T.CubeTexture(Array.from({length:6},(_,i)=>canvas(256,256,c=>{
  const sky=c.createLinearGradient(0,0,0,256)
  for(const [p,col] of [[0,'#94c4ec'],[.41,'#ffffff'],[.51,'#e4ebc5'],[.53,'#263820'],[.7,'#6c894b'],[1,'#273524']])sky.addColorStop(p,col)
  c.fillStyle=i===2?'#cfebff':i===3?'#263420':sky;c.fillRect(0,0,256,256)
  if(i!==2&&i!==3)for(let k=0;k<6;k++){
   c.fillStyle=k%2?'#172b26':'#fffbe7';c.fillRect(13+k*44,90+(k*13+i*21)%43,9+k,46)
  }
 })))
 env.encoding=T.sRGBEncoding;env.needsUpdate=true
 const gold=new T.MeshPhongMaterial({color:0xffcc60,specular:0xfff6ce,shininess:95,envMap:env,reflectivity:.88,side:T.DoubleSide})
 const ebony=new T.MeshPhongMaterial({color:0x17191d,shininess:60})
 const cloth=new T.MeshStandardMaterial({color:0x103c34,roughness:1,side:T.DoubleSide})
 const trim=new T.MeshStandardMaterial({color:0xd9ad56,roughness:.48})
 const shade=texture(canvas(128,128,c=>{
  const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#000b');a.addColorStop(.55,'#0006');a.addColorStop(1,'#0000');c.fillStyle=a;c.fillRect(0,0,128,128)
 }))
 function shadow(w,d,y){
  const o=add(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,y)
  o.rotation.x=-Math.PI/2;o.castShadow=false
 }
 shadow(6.6,2.9,.048)
 for(const x of [-1.87,1.87])for(const z of [-.53,.53])box(.1,1.3,.1,ebony,x,.65,z)
 box(4.6,.1,1.54,cloth,0,1.25)
 for(let i=0;i<4;i++){
  const w=i%2?1.54:4.6,a=i*Math.PI/2,d=i%2?2.3:.77
  for(const band of [false,true]){
   const geo=new T.PlaneGeometry(w,1,Math.round(w*36),band?1:8),v=geo.attributes.position
   for(let j=0;j<v.count;j++){
    const x=v.getX(j),t=(band?.86:.0)+(.5-v.getY(j))*(band?.035:1)
    const fold=.043*Math.sin(x*24)+.018*Math.sin(x*39)
    v.setXYZ(j,x*(1+.018*t),1.3-t*(1.12+.018*Math.sin(13*x)),t*(.07+fold)+(band?.005:0))
   }
   geo.computeVertexNormals()
   add(geo,band?trim:cloth,Math.sin(a)*d,0,Math.cos(a)*d).rotation.y=a
  }
 }
 shadow(1.65,1.14,1.305)
 function label(str,w,h,y,z,bg,fg){
  const map=texture(canvas(1024,192,c=>{
   c.fillStyle=bg;c.fillRect(0,0,1024,192);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(9,9,1006,174)
   c.textAlign='center';c.fillStyle=fg;c.font='bold 108px sans-serif';c.fillText(str,512,135,940)
  }))
  add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),0,y,z).castShadow=false
 }
 label('NEXT LEVEL 7',1.94,.365,.79,.91,'#092a24','#ebcc80')
 box(.96,.08,.8,ebony,0,1.34);box(.9,.035,.74,gold,0,1.3975)
 box(.84,.265,.68,ebony,0,1.5475);box(.87,.035,.7,gold,0,1.6975)
 label('CAMPEÓN',.73,.155,1.55,.345,'#edcc80','#312111')
 const profile=[[0,1.715],[.36,1.715],[.36,1.76],[.31,1.79],[.28,1.81],[.18,1.85],[.11,1.96],[.09,2.07],[.135,2.12],[.14,2.16],[.11,2.2],[.22,2.24],[.32,2.3],[.4,2.39],[.46,2.52],[.5,2.68],[.53,2.87],[.57,2.95],[.57,2.98],[.54,2.98],[.49,2.88],[.44,2.61],[.33,2.4],[.19,2.31],[0,2.28]]
 add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80),gold,0,0)
 for(const [r,y] of [[.55,2.98],[.514,2.81],[.32,1.79],[.14,2.14]]){
  add(new T.TorusGeometry(r,.016,10,72),gold,0,y).rotation.x=Math.PI/2
 }
 for(const s of [-1,1]){
  const curve=new T.CatmullRomCurve3([[.51,2.85],[.73,2.99],[.85,2.91],[.8,2.69],[.57,2.51],[.39,2.38]].map(([x,y])=>new T.Vector3(x*s,y,0)))
  add(new T.TubeGeometry(curve,48,.038,12,false),gold,0,0)
 }
 return g
}
