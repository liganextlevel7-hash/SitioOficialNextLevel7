(function(){
'use strict';
const loader=new THREE.TextureLoader();
let carga;
const MODELO={};
async function cargarModelo(){
  const gl=new THREE.GLTFLoader(),leer=u=>new Promise((ok,no)=>gl.load(u,ok,undefined,no));
  const [m,a]=await Promise.all([leer('modelos3d/jugador.glb'),leer('modelos3d/animaciones.glb')]);
  MODELO.base=m.scene;
  MODELO.clips=['Idle_Loop','Walk_Loop'].map(n=>{const c=a.animations.find(x=>x.name===n).clone();c.tracks=c.tracks.filter(k=>!k.name.endsWith('.scale')&&!k.name.endsWith('.position'));return c});
}
const normK=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const coloresHoja={azul:'#1952ad',azulmarino:'#122545',blanco:'#ffffff',negro:'#141414',rojo:'#cb2028',verde:'#15834b',amarillo:'#f3cf24',naranja:'#ff782b',gris:'#777777',rosa:'#e474ad',morado:'#763986',celeste:'#73cbee',dorado:'#cfaa43',blanca:'#ffffff',negra:'#141414',roja:'#cb2028',verdes:'#15834b',blancas:'#ffffff',negras:'#141414',rojas:'#cb2028',azules:'#1952ad'};
function colorHoja(v){v=String(v||'').trim();if(coloresHoja[normK(v)])return coloresHoja[normK(v)];if(!v||!CSS.supports('color',v))return null;const c=document.createElement('canvas').getContext('2d');c.fillStyle=v;return c.fillStyle}
/* recorta la zona de tela de la foto de la playera y saca su color dominante */
function estampar(im){
  try{
    const tmp=document.createElement('canvas'),k=Math.min(1,768/Math.max(im.width,im.height));
    tmp.width=Math.max(1,Math.round(im.width*k));tmp.height=Math.max(1,Math.round(im.height*k));
    const c=tmp.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,tmp.width,tmp.height);
    const {width:w,height:h}=tmp,d=c.getImageData(0,0,w,h).data,fondo=[d[0],d[1],d[2]],trans=d[3]<32;
    let iz=w,der=-1,arr=h,ab=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);
      if(d[i+3]<100||(!trans&&Math.abs(fondo[0]-d[i])<32&&Math.abs(fondo[1]-d[i+1])<32&&Math.abs(fondo[2]-d[i+2])<32))continue;
      iz=Math.min(iz,x);der=Math.max(der,x);arr=Math.min(arr,y);ab=Math.max(ab,y)}
    if(der<=iz||ab<=arr){iz=arr=0;der=w-1;ab=h-1}
    const W=der-iz+1,H=ab-arr+1,sx=iz+.205*W,sy=arr+.18*H,sw=.59*W,sh=.74*H,hist=new Map();
    for(let y=Math.floor(sy);y<sy+sh;y+=2)for(let x=Math.floor(sx);x<sx+sw;x+=2){const i=4*(y*w+x);if(d[i+3]<128)continue;
      const key=(d[i]>>5)*64+(d[i+1]>>5)*8+(d[i+2]>>5),a=hist.get(key)||[0,0,0,0];a[0]++;for(let n=0;n<3;n++)a[n+1]+=d[i+n];hist.set(key,a)}
    const gr=[...hist.values()].sort((a,b)=>b[0]-a[0])[0]||[1,20,100,69],color='rgb('+gr.slice(1).map(v=>Math.round(v/gr[0])).join(',')+')';
    const tela=document.createElement('canvas');tela.width=tela.height=512;const x=tela.getContext('2d');
    x.fillStyle=color;x.fillRect(0,0,512,512);x.drawImage(tmp,sx,sy,sw,sh,0,0,512,512);
    return {tela,color};
  }catch(e){return null}
}
const cacheE={},texTela=c=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
// Frontal rectificado de la camiseta de Sporting. Se comparte entre sus jugadores.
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

async function vestir({figura,contenedor,anterior,t,esc,pla,col,gk,numero}){
 try{
  carga ??= cargarModelo();
  await carga;
  const g=new THREE.Group();
 const modelo=THREE.SkeletonUtils.clone(MODELO.base);modelo.scale.setScalar(1.42);g.add(modelo);
 modelo.traverse(o=>{if(o.isMesh)o.castShadow=true});
 const cuerpo=modelo.getObjectByName('SuperHero_Male'),malla=cuerpo.isSkinnedMesh?cuerpo:cuerpo.children.find(o=>o.isSkinnedMesh);
 /* uniforme: color/foto de playera + short y calcetas de la hoja (si faltan: short más oscuro y calcetas claras) */
 const campo=(...ks)=>{for(const [n,v] of Object.entries(t))if(ks.includes(normK(n)))return v;return ''};
 const uniforme=!gk && uniformeLocal(t.Nombre);
 const sporting=uniforme===uniformesLocales.sporting;
 const est=!uniforme&&!gk&&pla?.image?(cacheE[t.id]||(cacheE[t.id]=estampar(pla.image))):null;
 const base=new THREE.Color(uniforme?uniforme.color:gk?gk:est?est.color:'#'+col.getHexString());
 let tex;
 if(uniforme){
   uniforme.textura ??= new Promise((ok,no)=>loader.load(uniforme.frente,t=>{
     t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
     ok(t);
   },undefined,()=>{const c=document.createElement("canvas");c.width=c.height=64;const ctx=c.getContext("2d");ctx.fillStyle=uniforme.color;ctx.fillRect(0,0,64,64);ok(texTela(c))}));
   tex=await uniforme.textura;
 }else if(est)tex=est.tex||(est.tex=texTela(est.tela));
 else{const tela=document.createElement('canvas');tela.width=tela.height=512;const x=tela.getContext('2d');x.fillStyle='#'+base.getHexString();x.fillRect(0,0,512,512);
   if(!gk&&t.URL&&esc?.image){try{x.drawImage(esc.image,326,126,84,84)}catch(e){}}tex=texTela(tela)}
 const lin=c=>new THREE.Color(c).convertSRGBToLinear(),cs=colorHoja(campo('colorshort','short','shortcolor')),cm=colorHoja(campo('colorcalcetas','calcetas','colormedias','calcetascolor'));
 const uni={dorsal:{value:numero},mangaPumas:{value:uniforme===uniformesLocales.pumas?1:0},frente:{value:tex},tonoBase:{value:lin(base)},tonoShort:{value:uniforme===uniformesLocales.sanfrancisco?lin("#f5f5f5"):cs?lin(cs):lin((sporting||uniforme===uniformesLocales.realfamily)?'#111c38':base.clone().multiplyScalar(.48))},tonoMedias:{value:lin(cm||'#e9e9db')}};
 if(uniforme===uniformesLocales.soldadosdelamor && !malla.geometry.getAttribute('manga')){
   const geo=malla.geometry,indices=geo.getAttribute('skinIndex'),pesos=geo.getAttribute('skinWeight');
   const datos=new Float32Array(indices.count*2);
   const zonas=malla.skeleton.bones.map(b=>{
     const nombre=normK(b.name);
     if(/hand|wrist|finger|thumb/.test(nombre))return 2;
     return /arm|elbow|shoulder/.test(nombre)?1:0;
   });
   for(let i=0;i<indices.count;i++)for(let k=0;k<4;k++){
     const zona=zonas[indices.array[i*4+k]];
     if(zona)datos[i*2+zona-1]+=pesos.array[i*4+k];
   }
   geo.setAttribute('manga',new THREE.BufferAttribute(datos,2));
 }
 // Short deportivo: volumen adicional en los muslos, sin modificar el GLB compartido.
 malla.geometry=malla.geometry.clone();
 const pos=malla.geometry.getAttribute('position');
 const suav=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q)};
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
   if(y<.69||y>1.014||Math.abs(x)>.26)continue;
   const f=suav(.69,.725,y)*(1-suav(.94,1.014,y));
   const centro=x<0?-.09:.09;
   pos.setXYZ(i,x+(x-centro)*.32*f,y,z*(1+.20*f));
 }
 pos.needsUpdate=true;malla.geometry.computeVertexNormals();malla.geometry.computeBoundingSphere();
 malla.material=malla.material.clone();
 malla.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uni);
  shader.vertexShader='varying vec3 cuerpo;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cuerpo=position;');
  shader.fragmentShader='varying vec3 cuerpo;uniform float mangaPumas;uniform sampler2D frente,dorsal;uniform vec3 tonoBase, tonoShort, tonoMedias;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float y=cuerpo.y, x=abs(cuerpo.x);
 float cuello=1.506+.055*smoothstep(.065,.145,x);
 vec3 hilo=dot(tonoBase,vec3(.299,.587,.114))>.48?vec3(.035,.05,.09):vec3(.94);
 if(y<.105){
   diffuseColor.rgb=y<.029?vec3(.32):vec3(.014,.019,.027);
   if(y>.055 && y<.076 && cuerpo.z>.05)diffuseColor.rgb=mix(tonoBase,hilo,.55);
 }
 else if(y<.48){
   diffuseColor.rgb=tonoMedias*(.96+.04*cos(420.*x));
   if(y>.423)diffuseColor.rgb=tonoBase;
   if(abs(y-.442)<.006 || abs(y-.462)<.005)diffuseColor.rgb=hilo;
   if(y<.135)diffuseColor.rgb*=.72;
 }
 else if(y>.715 && y<1.014 && x<.31){
   diffuseColor.rgb=tonoShort*(.93+.07*cos(x*81.+y*9.));
   if(y>.982)diffuseColor.rgb*=.60;
   if(y<.734 || (x>.165 && abs(cuerpo.z)<.027))diffuseColor.rgb=mix(tonoBase,hilo,.28);
   if(y>.741 && y<.748)diffuseColor.rgb=hilo;
   if(cuerpo.x>.069 && cuerpo.x<.159 && cuerpo.z>.035 && y>.777 && y<.88){
    vec4 dorsalShort=texture2D(dorsal,vec2((cuerpo.x-.069)/.09,(y-.777)/.103));
    diffuseColor.rgb=mix(diffuseColor.rgb,dot(tonoShort,vec3(.3,.6,.1))>.46?vec3(.02):vec3(.98),dorsalShort.a);
   }
 }
 else if(y>=1.014 && y<cuello && x<.405){
${uniforme===uniformesLocales.sanfrancisco ? `
   float asfV=clamp((y-1.014)/.492,0.,1.);
   vec2 asfUV=vec2((472.+cuerpo.x*1740.)/950.,(52.+774.*asfV)/950.);
   vec3 asfTex=sRGBToLinear(texture2D(frente,asfUV)).rgb;
   float asfMask=smoothstep(.005,.06,cuerpo.z)*(1.-smoothstep(.107,.122,x));
   diffuseColor.rgb=mix(tonoBase,asfTex,asfMask);
   float asfTrim=(1.-smoothstep(.074,.09,x))*smoothstep(cuello-.017,cuello-.012,y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.018,.044),asfTrim);
` : uniforme===uniformesLocales.realfamily ? `
   // Foto de Real Family (1179 x 1334). Centrar el eje de la franja por altura.
   float rfY=clamp((y-1.014)/.492,0.,1.);
   float rfFila=1280.-1080.*rfY;
   float rfCentro=448.+36.*smoothstep(0.77,1.,rfY);
   float rfAncho=1930.+440.*smoothstep(.785,.854,rfY);
   vec2 rfUV=vec2((rfCentro+cuerpo.x*rfAncho)/1179.,1.-rfFila/1334.);
   vec3 rfFrente=sRGBToLinear(texture2D(frente,rfUV)).rgb;
   float rfPanel=smoothstep(.005,.055,cuerpo.z)*(1.-smoothstep(.093,.112,x));
   diffuseColor.rgb=mix(tonoBase,rfFrente,rfPanel);
   float rfCuello=(1.-smoothstep(.083,.105,x))*smoothstep(cuello-.024,cuello-.016,y);
   float rfPuno=smoothstep(.215,.25,x)*(1.-smoothstep(1.036,1.047,y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.012,.035),max(rfCuello,rfPuno));
` : `
   vec2 uvTela=clamp(vec2(.5+cuerpo.x/.47,(y-1.014)/.514),0.,1.);
   vec3 estampado=sRGBToLinear(texture2D(frente,uvTela)).rgb;
   float panel=smoothstep(.005,.065,cuerpo.z)*(1.-smoothstep(.19,.25,x));
   diffuseColor.rgb=mix(tonoBase,estampado,panel);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.012,.028),mangaPumas*smoothstep(.20,.25,x));
`}
   if(y>cuello-.017 && x<.112)diffuseColor.rgb=mix(tonoBase,hilo,.68);
   if(y<1.034)diffuseColor.rgb*=.74;
   diffuseColor.rgb*=.97+.03*cos(y*74.+sin(cuerpo.x*35.));
   if(cuerpo.z<-.015 && x<.11 && y>1.18 && y<1.43){
     vec4 n=texture2D(dorsal,vec2(.5-cuerpo.x/.22,(y-1.18)/.25));
     diffuseColor.rgb=mix(diffuseColor.rgb,n.rgb,n.a);
   }
 }`);
  if(uniforme===uniformesLocales.soldadosdelamor){
   shader.vertexShader='attribute vec2 manga; varying vec2 pesosManga;\n'+shader.vertexShader.replace('cuerpo=position;', 'cuerpo=position; pesosManga=manga;');
   shader.fragmentShader='varying vec2 pesosManga;\n'+shader.fragmentShader.replace('#include <alphamap_fragment>',`
     if(pesosManga.x>.18 && pesosManga.y<.54)
       diffuseColor.rgb=mix(tonoBase,vec3(.49,.018,.022),smoothstep(.15,.35,pesosManga.y));
     #include <alphamap_fragment>`);
  }
 };
 malla.material.customProgramCacheKey=()=>uniforme===uniformesLocales.sanfrancisco?"asf-celeste":uniforme===uniformesLocales.realfamily?'real-family-blanca':uniforme===uniformesLocales.soldadosdelamor?'manga-larga':'manga-corta';
 /* animación: Idle_Loop / Walk_Loop mezclados por peso */
 const mixer=new THREE.AnimationMixer(modelo),idle=mixer.clipAction(MODELO.clips[0]),walk=mixer.clipAction(MODELO.clips[1]);
 walk.timeScale=1.3;idle.play();walk.play();idle.setEffectiveWeight(1);walk.setEffectiveWeight(0);mixer.update(Math.random()*3);

  if(figura.desfile){
    contenedor.add(g);
    Object.assign(figura,{mixer,idle,walk});
    return;
  }
  g.scale.copy(anterior.scale);
  contenedor.remove(anterior);
  contenedor.add(g);
  const huesos=Object.fromEntries(malla.skeleton.bones.map(b=>[b.name,b]));
  const anteriorPos=new THREE.Vector3();
  let inicial=true,peso=0;
  const cambios=[],rot=new THREE.Quaternion(),padre=new THREE.Quaternion(),eje=new THREE.Vector3();
  const raiz=new THREE.Quaternion();
  const inclinar=(nombre,x,z)=>{
    if(Math.abs(x)+Math.abs(z)<.001)return;
    const b=huesos[nombre];
    if(!b)return;
    cambios.push([b,b.quaternion.clone()]);
    b.parent.getWorldQuaternion(padre).invert().multiply(raiz);
    for(const [angulo,ax,az] of [[x,1,0],[z,0,1]])if(angulo){
      eje.set(ax,0,az).applyQuaternion(padre);
      b.quaternion.premultiply(rot.setFromAxisAngle(eje,angulo));
    }
  };
  figura.actualizarModelo=(dt)=>{
    for(const [b,q] of cambios)b.quaternion.copy(q);
    cambios.length=0;
    const p=figura.g.position;
    const avanza=!inicial&&Math.hypot(p.x-anteriorPos.x,p.z-anteriorPos.z)>.2*dt;
    inicial=false;anteriorPos.copy(p);
    peso+=((avanza||figura.mode==='walk'?1:0)-peso)*Math.min(1,dt*8);
    walk.setEffectiveWeight(peso);idle.setEffectiveWeight(1-peso);mixer.update(dt);
    modelo.getWorldQuaternion(raiz);
    const izq=figura.bI||figura.brazoI,der=figura.bD||figura.brazoD;
    // El brazo situado a la izquierda del espectador es el derecho del modelo.
    if(Math.abs(izq.rotation.z)>.45 || Math.abs(der.rotation.z)>.45){
      inclinar('upperarm_r',0,izq.rotation.z+.16);
      inclinar('upperarm_l',0,der.rotation.z-.16);
    }
    if(figura.sentado){
      for(const lado of ['l','r']){inclinar('thigh_'+lado,-1.45,0);inclinar('calf_'+lado,1.5,0)}
    }else if(figura.mode==='kick'||figura.kick>0){
      inclinar('thigh_l',figura.pD.rotation.x,0);
      inclinar('calf_l',figura.rodillas[1].rotation.x,0);
    }
    inclinar('spine_01',figura.up.rotation.x,figura.up.rotation.z);
    inclinar('Head',(figura.cab||figura.cabeza).rotation.x,0);
  };
  figura.g.userData.actualizarModelo=figura.actualizarModelo;
 }catch(error){
   if(figura.desfile)throw error;
   if(!vestir.avisado){console.warn('Modelo 3D no disponible. Se usa la figura de respaldo.',error);vestir.avisado=true}
 }
}
const numCache={};
function numTex(n,claro){const k=n+(claro?'c':'o');return numCache[k]||(numCache[k]=(()=>{const c=document.createElement('canvas');c.width=64;c.height=80;const x=c.getContext('2d');x.font='bold 62px Roboto,Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=7;x.strokeStyle=claro?'rgba(0,0,0,.55)':'rgba(255,255,255,.7)';x.strokeText(n,32,42);x.fillStyle=claro?'#fff':'#111';x.fillText(n,32,42);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx})())}
const preparar=()=>carga??=cargarModelo();
async function representante(t,i,{esc,pla,col}){
 const g=new THREE.Group(),j={g,t,desfile:true,fase:Math.random()*9,w:0,marcha:false};
 const color=new THREE.Color(uniformeLocal(t.Nombre)?.color||col);
 const numero=numTex(t.id==='pd'?'':i+1,color.r*.3+color.g*.59+color.b*.11<.55);
 await vestir({figura:j,contenedor:g,t,esc,pla,col,numero});
 g.scale.setScalar(1.96);
 const hit=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,4.4,8),new THREE.MeshBasicMaterial({visible:false}));
 hit.position.y=2.1;hit.userData.j=j;g.add(hit);j.hit=hit;
 return j;
}
function animarFigura(j,dt){
 j.w+=((j.marcha?1:0)-j.w)*Math.min(1,dt*8);
 j.walk.setEffectiveWeight(j.w);j.idle.setEffectiveWeight(1-j.w);j.mixer.update(dt);
}
window.FutbolistasNL={vestir,uniformeLocal,preparar,representante,animarFigura,numTex};
})();
