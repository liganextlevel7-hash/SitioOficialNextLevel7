window.tribunaNL=function(scene){
const T=THREE,{sin,cos,PI:pi}=Math,player=FutbolistasNL.V24.player
let playing=false
const atlas=new T.TextureLoader().load('simulador/rostros-grada-v27.jpg')
atlas.encoding=T.sRGBEncoding
let fans27=[],goal27=-100,side27=0
function buildFans27(mats){
 const stadium=new T.Group();stadium.name='Tribuna';scene.add(stadium)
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
 let size=1.46*(.955+.045*cos(i*2)),build=.92+.2*((i*7)%11)/10
 root.scale.multiplyScalar(size);root.scale.x*=build;root.scale.z*=build
 let uvFace=head.children[0].geometry.attributes.uv,cell=slot>6?slot-1:slot
 for(let h=0;h<uvFace.count;h++)uvFace.setXY(h,(cell%4+uvFace.getX(h)*7)/4,1-(Math.floor(cell/4)+(1-uvFace.getY(h))*1.5)/3)
 let cloth=clothes[i%24]
 root.traverse(m=>{
 if(!m.isMesh||m.parent===head)return
 let p=m.parent,kind=p===spine?0:limbs.some(l=>l.arm===p||l.fore===p)?1:2
 let g=m.geometry,v=g.attributes.position,uv=g.attributes.uv
 for(let j=0;j<v.count;j++){
 let y=p.o[1]-v.getY(j),n=j%23
 uv.setXY(j,(kind*128+2+124*n/22)/384,1-y/512)
 if(kind===2&&y>314&&y<430){v.setX(j,v.getX(j)*1.13);v.setZ(j,v.getZ(j)*1.17)}
 }
 m.material=cloth
 })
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
 else l.leg.rotation.z=-l.s*.065
 }
 let base=hip.position.y
 fans27.push((t,field)=>{
 r.position.z=z+(cafe?0:field)
 let dt=t-goal27-.1*(i%6),joy=playing&&dt>0&&dt<3.8&&(i%3===2||i%2===side27)?Math.min(1,dt*4,(3.8-dt)*2):0
 let beat=sin(9*t+i),clap=!walk&&((!playing&&i%3!==0)||joy>.15||i%7===1)
 if(walk){r.position.x=x+3*sin(t*.43+i);r.rotation.y=Math.atan2(cos(t*.43+i)*6,dir===0?1:-1)}
 head.rotation.y=.17*sin(i+t*.9)+.24*sin(i*3)
 head.rotation.x=(sit?-.17:0)+.06*cos(2*t+i)
 hip.position.y=base+(sit?0:joy*15*Math.abs(beat))
 spine.rotation.x=(sit?.19:.035)+.025*sin(i+2*t)-joy*.1
 spine.rotation.z=.022*sin(i+t)
 for(let {s,arm,fore,leg,shin} of limbs){
 arm.rotation.order='YXZ';arm.rotation.y=0;arm.rotation.z=-s*.18;fore.rotation.z=0;fore.rotation.y=0
 arm.rotation.x=sit?-.6:-.04+.07*sin(t+i);fore.rotation.x=sit?-.41:-.17
 if(clap){
 arm.rotation.x=-.84;arm.rotation.z=-s*.31
 let elbow=fore.position.clone().applyQuaternion(arm.quaternion).add(arm.position)
 let target=new T.Vector3(s*(9+14*(1+beat)),135,111).sub(elbow).applyQuaternion(arm.quaternion.clone().invert()).normalize()
 fore.quaternion.setFromUnitVectors(new T.Vector3(s*4,-82,0).normalize(),target)
 }
 if(joy>0&&i%3!==2){
 arm.rotation.z=s*joy*2.43;arm.rotation.x=-.21;fore.rotation.x=-.3-.38*beat;fore.rotation.z=s*.18
 }
 if(walk){let k=s*sin(t*5+i);leg.rotation.x=-.37*k;shin.rotation.x=.21*(1-k);arm.rotation.x=.42*k}
 }
 })
 }
 for(let side of [1,-1]){
 for(let n=0;n<26;n++){
 let x=-32+2.5*n
 if(Math.abs(x)<3||Math.abs(x-17.5)<.8||side<0&&n%4===1)continue
 let sit=n%4!==2
 person(x,side*(sit?29.25:27.85),side>0?pi:0,sit)
 if((n%3!==1||x>0)&&!(side<0&&n%2===0))person(x+1.08,side*(27.4+.47*sin(n)),side>0?pi:0)
 }
 person(-12,side*26,side>0?pi:0,false,false,true)
 }
 for(let z of [14,15.3,20,21.5,26])person(40.2,z,-pi/2,false,true)
}
buildFans27([new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide})])
return {anim(t,z,game){playing=game;for(const fn of fans27)fn(t,z)},goal(t,e){goal27=t;side27=e},reset(){goal27=-100}}
}
