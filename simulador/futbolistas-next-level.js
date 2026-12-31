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

const V24=(()=>{
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x)),pulse=(x,c,w)=>x>0?Math.exp(-(((x-c)/w)**2)):0
const groups={"2": [["A20", "cuervos-0", true, "66"], ["A17", "cuervos-0", false, "11"], ["A18", "cuervos-0", false, "20"], ["A16", "cuervos-0", false, "19"], ["A21", "cuervos-0", false, "33"], ["A15", "cuervos-0", false, "10"], ["A106", "cuervos-0", false, "9"], ["A118", "cuervos-1", false, "67"], ["A119", "cuervos-1", false, "69"], ["A120", "cuervos-1", false, "0"], ["A136", "cuervos-1", false, "17"], ["A137", "cuervos-1", false, "55"], ["A138", "cuervos-1", false, "22"], ["A139", "cuervos-1", false, "8"], ["A140", "cuervos-2", true, "58"]], "4": [["A1", "soldados-del-amor-0", true, "13"], ["A2", "soldados-del-amor-0", false, "7"], ["A4", "soldados-del-amor-0", false, "5"], ["B2", "soldados-del-amor-0", false, "19"], ["B3", "soldados-del-amor-0", false, "17"], ["A7", "soldados-del-amor-0", false, "11"], ["A146", "soldados-del-amor-0", false, ""], ["A147", "soldados-del-amor-1", false, ""], ["A159", "soldados-del-amor-1", false, ""], ["A160", "soldados-del-amor-1", false, ""], ["A229", "soldados-del-amor-1", false, ""], ["A230", "soldados-del-amor-1", false, ""], ["A231", "soldados-del-amor-2", false, ""]], "3": [["A28", "pumas-0", true, "1"], ["A26", "pumas-0", false, "26"], ["A112", "pumas-0", false, "4"], ["A24", "pumas-0", false, "38"], ["A25", "pumas-0", false, "19"], ["A22", "pumas-0", false, "14"], ["A23", "pumas-0", false, "7"], ["A27", "pumas-1", false, "11"], ["A113", "pumas-1", false, "10"], ["A114", "pumas-1", false, "17"], ["A115", "pumas-1", false, "13"], ["A116", "pumas-1", false, "15"], ["A117", "pumas-1", false, "79"], ["A128", "pumas-1", false, "11"]], "5": [["A107", "rivera-fc-0", true, "1"], ["A111", "rivera-fc-0", false, "9"], ["A129", "rivera-fc-0", false, "57"], ["A29", "rivera-fc-0", false, "8"], ["A34", "rivera-fc-0", false, "18"], ["A30", "rivera-fc-0", false, "15"], ["A109", "rivera-fc-0", false, "13"], ["A35", "rivera-fc-1", false, "59"], ["A130", "rivera-fc-1", false, "17"], ["A131", "rivera-fc-1", false, "11"], ["A186", "rivera-fc-1", false, "12"], ["A187", "rivera-fc-1", false, "8"], ["A225", "rivera-fc-1", false, "30"]], "7": [["A170", "real-family-0", true, "1"], ["A163", "real-family-0", false, "2"], ["A169", "real-family-0", false, "17"], ["A185", "real-family-0", false, "21"], ["A43", "real-family-0", false, "9"], ["A173", "real-family-0", false, "5"], ["A184", "real-family-0", false, "7"], ["A44", "real-family-1", false, "99"], ["A45", "real-family-1", false, "10"], ["A46", "real-family-1", false, "14"], ["A47", "real-family-1", false, "19"], ["A48", "real-family-1", false, "4"], ["A49", "real-family-1", false, "12"], ["A209", "real-family-2", true, "1"], ["A210", "real-family-2", false, "18"]], "13": [["A90", "diablos-0", true, "1"], ["A87", "diablos-0", false, "26"], ["A132", "diablos-0", false, "78"], ["A89", "diablos-0", false, "11"], ["A181", "diablos-0", false, "7"], ["A88", "diablos-0", false, "18"], ["A91", "diablos-1", false, "87"], ["A178", "diablos-1", false, "12"], ["A179", "diablos-1", false, "8"], ["A180", "diablos-1", false, "3"], ["A182", "diablos-1", false, "71"], ["A183", "diablos-1", false, "9"]], "9": [["A57", "puebla-450-0", true, "2"], ["A58", "puebla-450-0", false, "3"], ["A59", "puebla-450-0", false, "4"], ["A60", "puebla-450-0", false, "5"], ["A61", "puebla-450-0", false, "6"], ["A62", "puebla-450-0", false, "7"], ["A206", "puebla-450-1", false, "8"], ["A207", "puebla-450-1", false, "9"], ["A211", "puebla-450-1", false, "10"], ["A212", "puebla-450-1", false, "11"], ["A213", "puebla-450-1", false, "12"]], "8": [["A53", "usg-warriors-0", true, "8"], ["A55", "usg-warriors-0", false, "5"], ["A135", "usg-warriors-0", false, "17"], ["A52", "usg-warriors-0", false, "39"], ["A56", "usg-warriors-0", false, "13"], ["A134", "usg-warriors-0", false, "7"], ["A133", "usg-warriors-1", false, "10"]], "16": [["A148", "sporting-0", true, "1"], ["A99", "sporting-0", false, "33"], ["A104", "sporting-0", false, "15"], ["A100", "sporting-0", false, "11"], ["A101", "sporting-0", false, "29"], ["A102", "sporting-0", false, "9"], ["A105", "sporting-0", false, "19"], ["A103", "sporting-1", false, "7"], ["A149", "sporting-1", false, "10"], ["A164", "sporting-1", false, "8"]]}
const SHEET24='https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?single=true&output=csv&gid=1940220650'
function csv24(t){const r=[];let f='',row=[],q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){row.push(f);f=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;row.push(f);f='';if(row.length>1||row[0])r.push(row);row=[]}else f+=c}if(f||row.length){row.push(f);r.push(row)}const h=r.shift().map(x=>x.trim());return r.map(a=>Object.fromEntries(h.map((k,i)=>[k,(a[i]||'').trim()])))}
const T=THREE,pi=Math.PI,cos=Math.cos,sin=Math.sin
const fitted=[[43.02721088435374,44.59183673469388,32.85714285714286,60.03389830508475,124.38775510204083,128.29931972789117,87.61904761904762,68.61016949152543,70.16949152542374,104.82993197278913,49.67687074829932,32.07482993197279,16.037414965986397,28.554421768707485],[56.34228187919463,51.71140939597315,43.22147651006711,67.48735244519393,124.26174496644295,133.5234899328859,86.44295302013423,69.03878583473862,71.36593591905564,134.2953020134228,52.48322147651007,32.80201342281879,16.97986577181208,28.55704697986577],[47.83362218370884,45.4419410745234,35.87521663778163,61.86206896551724,126.75909878682843,139.51473136915078,90.08665511265164,69.79310344827586,71.37931034482759,104.4367417677643,49.82668977469671,33.483535528596185,15.944540727902947,25.11265164644714],[45.14382402707276,47.478849407783414,35.025380710659896,60.8135593220339,122.97800338409475,129.20473773265653,85.6175972927242,67.05084745762713,67.83050847457628,106.63282571912013,45.922165820642974,31.522842639593907,17.901861252115058,26.85279187817259],[48.586030664395224,45.45144804088586,34.48040885860306,63.2597623089983,127.73424190800681,135.57069846678024,92.4701873935264,70.28862478777589,77.31748726655347,108.9267461669506,49.36967632027257,32.12947189097104,17.24020442930153,29.386712095400338],[54.26056338028169,48.59154929577465,35.63380281690141,59.61471103327495,120.66901408450704,124.71830985915493,83.41549295774648,64.44833625218914,65.2539404553415,130.38732394366198,48.59154929577465,29.154929577464788,15.79225352112676,26.725352112676056],[41.53321976149915,47.80238500851789,36.04770017035775,57.792869269949065,142.6235093696763,163.78194207836455,94.82112436115843,76.5365025466893,74.97453310696095,115.19591141396933,52.112436115843266,36.43952299829642,19.199318568994887,33.69676320272572],[51.27705627705628,51.77489177489178,45.303030303030305,60.32032032032032,138.8961038961039,162.7922077922078,94.0909090909091,70.45045045045045,69.06906906906907,160.3030303030303,56.753246753246756,37.586580086580085,26.385281385281385,42.316017316017316],[43.39622641509434,46.552315608919386,48.130360205831906,64.25894378194208,130.9777015437393,151.49228130360208,88.37049742710121,76.79727427597955,76.01362862010221,138.07890222984562,52.07547169811321,35.506003430531734,19.33104631217839,30.37735849056604],[46.859083191850594,49.202037351443124,36.706281833616295,57.98977853492334,124.95755517826825,144.48217317487266,82.78438030560271,68.96081771720613,68.17717206132879,110.11884550084889,49.202037351443124,32.020373514431235,17.96264855687606,27.724957555178268],[51.28644939965695,49.70840480274443,41.81818181818182,63.8013698630137,134.13379073756434,153.0703259005146,89.15951972555747,74.04109589041096,74.04109589041096,109.67409948542024,50.10291595197256,33.927958833619215,18.147512864493997,32.744425385934825],[44.82051282051282,51.89743589743589,40.888888888888886,61.90800681431005,121.09401709401709,138.39316239316238,85.7094017094017,70.52810902896081,72.87904599659284,131.31623931623932,52.29059829059829,32.23931623931624,18.478632478632477,29.09401709401709],[45.91943957968476,47.53064798598949,33.8353765323993,63.31010452961673,125.67425569176882,130.507880910683,87.8108581436077,65.71428571428572,68.91986062717771,103.92294220665498,47.933450087565674,32.22416812609457,15.709281961471103,27.390542907180386],null,[54.68531468531469,60.31468531468532,41.81818181818182,63.2,108.56643356643357,115,78.00699300699301,59.2,64.8,102.13286713286713,45.83916083916084,29.353146853146853,16.88811188811189,27.342657342657343],[46.078098471986415,48.421052631578945,38.26825127334465,61.38513513513514,122.61460101867571,127.30050933786077,86.68930390492359,63.716216216216225,64.49324324324324,126.5195246179966,48.811544991511035,31.62988115449915,16.791171477079796,28.505942275042443],[48.37931034482759,45.206896551724135,42.03448275862069,63.44827586206896,126.10344827586206,134.0344827586207,87.24137931034483,73.75862068965517,74.55172413793103,107.06896551724138,50.36206896551724,33.706896551724135,18.241379310344826,28.948275862068964],[43.470790378006875,46.63230240549828,35.56701030927835,59.96569468267582,117.76632302405498,125.6701030927835,83.78006872852234,67.06689536878217,67.85591766723843,106.70103092783505,50.58419243986254,31.219931271477662,16.993127147766323,24.896907216494846],[51.73010380622837,47.75086505190311,31.833910034602074,66.7357512953368,123.35640138408304,123.35640138408304,81.97231833910034,65.14680483592402,67.53022452504318,117.78546712802768,47.75086505190311,30.24221453287197,15.519031141868512,27.45674740484429],[50.083752093802346,52.39530988274707,39.2964824120603,67.1476510067114,117.88944723618091,122.51256281407035,81.6750418760469,63.288590604026844,64.83221476510067,97.0854271356784,47.77219430485762,30.435510887772196,16.566164154103852,24.2713567839196],[52.3448275862069,48.37931034482759,31.72413793103448,63.91080617495712,124.51724137931033,126.10344827586206,84.06896551724138,63.91080617495712,65.48885077186965,103.10344827586206,48.775862068965516,31.32758620689655,16.25862068965517,26.17241379310345],[44.744027303754265,48.66894197952219,36.10921501706485,63.60876897133221,135.80204778156997,146.00682593856655,93.41296928327645,77.57166947723441,76.79595278246205,114.60750853242321,54.16382252559727,35.71672354948806,18.447098976109217,33.36177474402731],[49.72972972972973,46.62162162162163,35.74324324324325,60.44368600682594,127.43243243243245,140.6418918918919,94.7972972972973,68.29351535836177,81.6382252559727,101.01351351351352,41.57094594594595,32.63513513513514,29.915540540540544,26.41891891891892]]
// La ficha del portal tiene una textura por persona. No reutilizar coordenadas del atlas del demo.
const materials6=new WeakMap()
let weave6
function surface6(base,kind){
 let set=materials6.get(base)
 if(!set){set={};materials6.set(base,set)}
 if(set[kind])return set[kind]
 const face=kind==='face'
 const options={map:base.map,color:base.color,vertexColors:true,side:base.side}
 const m=face?new T.MeshLambertMaterial(options):new T.MeshStandardMaterial({...options,roughness:.87})
 if(kind==='shirt'){
  if(!weave6){
   const pixels=new Uint8Array(128*128*4)
   for(let i=0;i<128*128;i++){
    const x=i%128,y=i>>7
    const v=128+28*sin((4*x+5*y)*pi/64)+14*cos((3*x-2*y)*pi/64)
    pixels.set([v,v,v,255],i*4)
   }
   weave6=new T.DataTexture(pixels,128,128,T.RGBAFormat)
   weave6.wrapS=weave6.wrapT=T.RepeatWrapping;weave6.magFilter=T.LinearFilter;weave6.needsUpdate=true
  }
  m.bumpMap=weave6;m.bumpScale=.003
 }
 set[kind]=m
 return m
}
function finish6(avatar){
 const {head,spine,root,slot}=avatar
 root.traverse(m=>{
  if(!m.isMesh||!m.material.map||m.userData.finished6)return
  m.userData.finished6=true
  const face=m.parent===head,shirt=m.parent===spine,g=m.geometry,v=g.attributes.position,uv=g.attributes.uv
  const base=m.material,profile=base.profile6
  const colors=new Float32Array(3*v.count)
  if(face)g.computeBoundingBox()
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),ax=Math.abs(x),y=m.parent.o[1]-v.getY(i),z=v.getZ(i)
   let light=1
   if(face){
    const h=(g.boundingBox.max.y-v.getY(i))/(g.boundingBox.max.y-g.boundingBox.min.y)
    if(profile==='A2'&&base.front6){
     const theta=(i%45/44-.5)*pi
     uv.setXY(i,i<v.count/2 ? .25+.179*sin(theta):.75+.17*sin(theta),.988-.972*h)
    }
    if(i<v.count/2){
     const x0=ax/(slot===6?29:21)
     const bump=(cx,cy,w,b)=>Math.exp(-(((x0-cx)/w)**2+((h-cy)/b)**2))
     const relief=1.35*bump(0,.59,.19,.125)-.85*bump(.39,.47,.24,.078)+.68*bump(.43,.57,.33,.11)+.62*bump(0,.89,.46,.08)
     v.setZ(i,z+relief*(base.customHead ? .28 : 1))
    }
    const taper=T.MathUtils.smoothstep(h,.25,.85)
    v.setX(i,x*(base.customHead ? .99 : .974-.073*taper))
    light=1.09+.055*taper-.075*Math.min(1,ax/23)**2
   }else if(shirt){
    const f=Math.exp(-(((y-209)/42)**2))
    const ripple=f*(1.6*sin(.22*y+.003*x*x)+.78*sin(y*.35+x*.13))
    v.setZ(i,z+(z/34)*ripple);v.setX(i,x*(1+.052*Math.exp(-(((y-130)/33)**2))-.03*f))
    light=.92-.19*(ax/60)**2-.12*Math.exp(-(((y-90)/15)**2))+.085*ripple
   }else light=.98-.12*Math.exp(-(((y-310)/13)**2))
   colors.fill(light,i*3,i*3+3)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  if(shirt)g.computeVertexNormals()
  m.material=surface6(base,face?'face':shirt?'shirt':'body')
  if(face&&base.front6)m.material.map=base.front6
 })
 return avatar
}
function raise6(arm,fore,s,rise,t){
 const pulse=.5+.5*cos(6.2*t+s*.13),bend=1-pulse,swing=sin(pi*rise)
 const tilt=Math.atan2(Math.abs(fore.position.x),-fore.position.y)
 arm.rotation.set(.1*(1-rise)-rise*(3.16-.21*bend),0,s*(.016*(1-rise)-tilt*rise+.09*swing),'XYZ')
 fore.rotation.set(-.18*(1-rise)-rise*(.12+.34*bend)-.67*swing,0,s*rise*(tilt-.105),'XYZ')
}
async function front6(){
 const response=await fetch(routesNL.A2,{signal:AbortSignal.timeout(6500)})
 if(!response.ok)throw Error('Vista frontal A2')
 const im=new Image();im.src=(await response.json())[0];await im.decode()
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d');ctx.fillStyle='#67473a';ctx.fillRect(0,0,512,256)
 ctx.drawImage(im,238,16,156,168,0,0,256,256)
 ctx.fillStyle='#37312e';ctx.fillRect(256,0,256,175)
 const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=4
 return map
}
function player(G,mat,slot){
 const measures=mat.custom?null:fitted[slot]
 const texSlot=0,id=slot>=14?(slot-14)%6:slot===12?2:slot===13?10:slot
 const H=G?603:468,S=(G?1.84:1.78)/(H-(G?16:9)),root=new T.Group()
 root.scale.setScalar(S)
 function pivot(parent,x,y,z=0){
  let p=new T.Group();parent.add(p);p.o=[x,y,z]
  let [a,b,c]=parent.o||[0,H,0];p.position.set(x-a,b-y,z-c);return p
 }
 const hip=pivot(root,0,G?328:269),spine=pivot(hip,0,G?291:239),head=pivot(spine,0,G?91:id<6?68:79)
 if(id<6){
   head.scale.set(1.094,1.057,1.035)
   head.position.y+=1.2;root.scale.multiplyScalar(1.013)
 }else if(!G){
   head.scale.set([.975,.97,.96,.975,.966][id-7],.871,.924)
   head.position.y+=3.4
 }
 let piece=0
 function shape(p,rows,face=false){
  let part=piece++;let v=[],uv=[],idx=[],[ox,oy,oz]=p.o,N=part<2?44:22
  if(id<6){
   const width=1,depth=1
   if(part===0){
    const jaw=1,hair=1
    rows=[[10,0,1,1],[12,0,10*hair,12],[16,0,16*hair,18],[22,0,20*hair,25],[29,0,21*hair,28],[37,0,21.3,28],[44,0,21,28],[51,0,20.7,27],[57,0,19.5*jaw,25,2],[62,0,18*jaw,23,4],[68,0,15*jaw,19,7],[72,0,12*jaw,15,7],[75,0,8,11,8],[76,0,0,0,9]]
   }else if(part===1){
    rows=[[58,0,12,14],[72,0,13,15],[76,0,14,16],[79,0,16,17],[82,0,20,18],[85,0,25,19],[89,0,36,22],[94,0,48,26],[104,0,57,30],[126,0,55,35],[148,0,51,33],[176,0,47,31],[206,0,45,30],[225,0,47,31],[241,0,49,32],[251,0,49,32],[252,0,1,1]]
   }else if(part===2)rows=[[236,0,48,31],[254,0,52,35],[273,0,53,36],[288,0,26,24],[293,0,0,0]]
   else{
    const s=part<8?-1:1,kind=(part-3)%5
    const parts=[
     [[94,48,2,3],[98,51,9,12],[107,54,14,16],[122,57,16,18],[141,61,15,16],[156,65,15,16],[160,66,12,13],[181,74,11.8,13],[190,75,6,8],[192,75,0,0]],
     [[170,71,4,6],[181,74,12,13],[202,77,12.6,14],[227,79,9,10],[238,79,8,9],[246,79,id?10:13,12],[260,78,id?10:14,11],[274,78,id?8:11,9],[281,77,4,6],[283,77,0,0]],
     [[246,26,20,24],[264,28,27,33],[291,33,26,31],[310,36,25,29],[316,37,24,27],[318,37,17,20],[334,43,16,18],[344,44,12,14],[350,45,0,0]],
     [[320,40,7,8],[334,44,16,18],[346,46,15,16],[365,49,16,19,-3],[381,51,15,18,-4],[401,54,12,15,-3],[423,57,9,11],[439,58,9,11],[444,58,5,7]],
     [[426,58,6,8],[433,58,11,15,2],[443,59,12,20,6],[450,60,13,27,12],[455,60,14,32,16],[461,61,14,33,16],[465,61,13,32,16],[467,61,12,30,16],[468,61,0,0,16]]
    ]
    rows=parts[kind].map(([y,x,w,d,z])=>[y,s*x,w,d,z])
   }
   rows=rows.map(([y,x,w,d,z])=>[y,part>=3&&(part-3)%5<2?x*.95:x,w*(part===0?1:width),d*(part===0?1:depth),z])
  }
   if(part===0&&id>=7&&!G){
     rows=[[10,0,1,1],[12,0,12,15],[17,0,19,22],[24,0,23,28],[33,0,24,31],[42,0,24,31],[50,0,23.6,31],[57,0,23.5,30],[63,0,22.5,29,1],[71,0,20,26,4],[80,0,17,22,6],[86,0,13,17,8],[90,0,8,13,9],[92,0,0,0,11]]
   }
   if(part===1&&id>=7){
     rows=[[60,0,13,14],[72,0,13.8,14],[77,0,14,15],[80,0,15,16],[83,0,17,17],[86,0,22,19],[90,0,32,22],[94,0,41,24],[99,0,48,28],[106,0,55,32],...rows.filter(r=>r[0]>106)]
   }
   if(id>=7&&part===1)rows=rows.map(([y,x,w,d])=>[y,x,y>106?w*.975:w,d])
   if(id>=7&&(part===3||part===8))rows=rows.map(([y,x,w,d])=>[y,x*.97,w*.94,d])
   if(part===1&&G)rows=[[70,0,16,17],[95,0,18,18],[101,0,22,21],[106,0,32,26],...rows.filter(r=>r[0]>106)]
   if(!G&&(part===5||part===10)){
    const sg=part===5?-1:1
    rows=[...rows.filter(r=>r[0]<318).map(([y,x,w,d])=>[y,x,y>=315?21:w,y>=315?22:d]),[318,sg*38,17,19],[328,sg*42,16,17],[335,sg*44,16,17],[342,sg*44,14,15],[347,sg*44,10,11],[350,sg*44,1,1]]
   }
   if(part===6||part===11){
    const sg=part===6?-1:1
    if(!G)rows=[[319,sg*44,1,1],[321,sg*44,8,8],[324,sg*44,12,12],[329,sg*44,15,15],[335,sg*44,16,17],[343,sg*45,15.8,16],...rows.filter(r=>r[0]>344)]
   }
  if(measures&&!G){
   const [hair,skull,jaw,profile,shoulder,arms,waist,chestDepth,hipDepth,pelvis,thigh,calf,ankle,shoe]=measures
   const sold=id>=7
   const fit=(x,ref,t=.64,limit=.084)=>1+Math.min(limit,Math.max(-limit,(x/ref-1)*t))
   const mix=(a,b,t)=>a+(b-a)*Math.min(1,Math.max(0,t))
   const base=fit(shoulder,sold?130:124,.72)
   rows=rows.map(([y,x,w,d,z=0])=>{
    let wide=1,depth=1
    if(part===0){
     const crown=fit(hair,48,.57),temple=fit(skull,48,.59),chin=fit(jaw,sold?41:36,.48,.092)
     wide=mix(mix(crown,temple,(y-24)/15),chin,(y-45)/23)
     depth=fit(profile,62,.75)
    }else if(part===1){
     const body=fit(waist,88,.9,.105)
     wide=y<83?fit(skull,48,.24,.04):mix(base,body,(y-114)/83)
     depth=y<84?1:mix(fit(chestDepth,69,.83),fit(hipDepth,70,.75),(y-141)/85)
    }else if(part===2){
     wide=fit(waist,88,.66);depth=fit(hipDepth,70)
    }else{
     const kind=(part-3)%5
     if(kind<=1){
      wide=fit(arms,sold?149:131,.66);depth=wide
      x*=mix(base,fit(arms,sold?149:131,.63),(y-115)/105)
     }else if(kind===2){
      wide=mix(fit(thigh,50,.68),fit(calf,33,.63),(y-301)/40);depth=wide
     }else if(kind===3){
      wide=mix(fit(calf,33,.77),fit(ankle,18,.6),(y-367)/61);depth=wide
     }else{
      wide=fit(shoe,29,.6);depth=fit(shoe,29,.37,.05)
     }
    }
    return [y,x,w*wide,d*depth,z]
   })
  }
  const Hf=face&&mat.facial
  if(Hf)rows=Hf.rows.map(([y,x,w,d,z],i)=>{
 const jaw=Math.max(0,(i-26)/7)
 return [y,x,w*(1-.39*jaw**2),d*(1-.17*jaw**2),z]
})
  for(let side of [1,-1]){
   let start=v.length/3
   rows.forEach(([y,x,w,d,z=0],j)=>{
    for(let i=0;i<=N;i++){
     let a=(i/N-.5)*pi,k=sin(a),u=x+w*k,b=cos(a)
     let nose=face&&side>0?Math.exp(-((k/.22)**2)-(((y-(G?62:id<6?48:56))/8)**2))*(id<6?4.2:7):0
     if(face&&side>0&&measures&&!G){
       const pos=(y-(id<6?48:56))/(id<6?1:1.2),l=Math.abs(k)
       const bump=(c,h,w,a)=>Math.exp(-(((l-c)/w)**2+((pos-h)/a)**2))
       nose=nose*(.75+measures[3]/310)+1.08*bump(.52,3,.22,5)-1.18*bump(.39,-5,.23,3)+.97*bump(.43,-10,.32,3)+.91*bump(0,12,.35,4)
     }
     if(Hf&&side>0){
      const h=(j/(rows.length-1)-Hf.eye)*65,abs=Math.abs(k)
      const relief=(cx,cy,sx,sy)=>Math.exp(-(((abs-cx)/sx)**2+((h-cy)/sy)**2))
      nose=3.9*relief(0,9,.21,4)+2*relief(0,4,.16,8)-1.55*relief(.40,0,.23,3)+1.1*relief(.48,6,.27,5)+1.2*relief(.34,-5,.3,3)+.9*relief(.1,16,.34,3)
     }
     v.push(u-ox,oy-y,z+side*d*b+nose-oz)
     const col=part<3?part:3+(part>=8?2:0)+((part-3)%5>=2?1:0)
     let sampleY=y
     if(Hf)uv.push(((side<0?256:0)+.5+i/N*255)/512,1-(.5+191*j/(rows.length-1))/192);else if(mat.custom)uv.push((col*192+(side<0?96:0)+1+i/N*94)/1344,1-((mat.facial&&part===1&&y<84?80+(y-76)*.26:y)-9+.5)/460);else if(face&&side>0&&measures&&!G){
      uv.push((texSlot%2*1792+8.5+i/N*239)/1792,1-(Math.floor(texSlot/2)*480+140.5+(y-10)/(id<6?66:82)*153)/480)
     }else uv.push((texSlot%2*1792+col*256+(side<0?128:0)+4.5+(i/N)*119)/1792,1-(Math.floor(texSlot/2)*480+10.5+(sampleY-(G?16:9))*(G?459/587:1))/480)
     if(i&&j){let m=start+j*(N+1)+i,n=m-N-1;idx.push(...(side>0?[n-1,m-1,m,n-1,m,n]:[n-1,m,m-1,n-1,n,m]))}
    }
   })
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
  const norm=geo.attributes.normal,half=rows.length*(N+1)
  for(let row=0;row<rows.length;row++)for(let edge of [0,N]){
    let h=row*(N+1)+edge,vec=new T.Vector3().fromBufferAttribute(norm,h).add(new T.Vector3().fromBufferAttribute(norm,h+half)).normalize()
    for(let i of [h,h+half])norm.setXYZ(i,vec.x,vec.y,vec.z)
  }
  if(face&&mat.profile6==='A17'&&!Hf){
   const coords=geo.attributes.uv
   for(let k=0;k<half;k++){
    const x=coords.getX(k)*1792-128,y=(1-coords.getY(k))*480-217
    const fade=(1-T.MathUtils.smoothstep(Math.abs(x),56,96))*(1-T.MathUtils.smoothstep(Math.abs(y),47,74))
    const eye=Math.exp(-(((x+36)/21)**2+(y/12)**2))
    const shift=fade*(-(.042+.022*Math.exp(-y*y/330))*x+eye*(-.27*y-.051*(x+36)))
    coords.setXY(k,coords.getX(k)+fade*(.025*y+1.1)/1792,coords.getY(k)-shift/480)
   }
  }
  const mesh=new T.Mesh(geo,Hf?Hf.mat:mat);mesh.castShadow=true;p.add(mesh)
 }
 shape(head,G?[[16,0,1,1],[18,0,10,14],[23,0,18,23],[31,0,25,30],[42,0,28,34],[50,0,28,35],[57,0,28,35],[62,0,28,35],[68,0,27,33,2],[77,0,24,30,4],[87,0,18,22,9],[95,0,10,13,13],[97,0,0,0,15]]:[[10,0,2,2],[11,0,16,18],[15,0,21,25],[25,0,25,28],[38,0,25,31],[46,0,24,31],[52,0,23,31],[56,0,23,31],[63,0,22,30],[74,0,19,25,4],[86,0,14,17,9],[91,0,4,6,14],[92,0,0,0,14]],true)
 shape(spine,G?[[70,0,19,19],[98,0,24,24],[105,0,36,29],[119,0,68,38],[142,0,71,43],[161,0,67,47],[190,0,61,42],[228,0,55,39],[259,0,56,42],[313,0,64,44],[314,0,1,1]]:[[65,0,17,18],[84,0,20,20],[95,0,44,26],[106,0,61,34],[136,0,55,38],[162,0,50,36],[195,0,47,34],[224,0,49,36],[256,0,56,38],[257,0,0,0]])
 shape(hip,G?[[293,0,56,36],[321,0,65,44],[347,0,60,38],[359,0,25,22],[361,0,0,0]]:[[241,0,47,31],[266,0,57,37],[284,0,54,33],[296,0,16,17],[297,0,0,0]])
 let limbs=[]
 for(let s of [-1,1]){
  function part(p,rows){shape(p,rows.map(([y,x,w,d,z])=>[y,x*s,w,d,z]))}
  const arm=pivot(spine,s*(G?68:55),G?142:121),fore=pivot(arm,s*(G?94:74),G?217:181),leg=pivot(hip,s*(G?35:29),G?327:269),shin=pivot(leg,s*(G?50:44),G?430:335),boot=pivot(shin,s*(G?67:58),G?558:436)
  limbs.push({s,arm,fore,leg,shin,boot})
  part(arm,G?[[118,62,1,1],[121,64,10,12],[138,69,19,21],[161,77,20,22],[190,86,20,21],[197,87,17,18],[218,94,17,17],[233,95,8,10],[235,95,0,0]]:[[102,50,1,1],[109,53,12,15],[126,57,16,17],[152,65,15,17],[182,74,14,14],[194,75,1,1]])
  part(fore,G?[[201,91,4,5],[216,94,17,17],[237,99,18,19],[264,103,15,16],[284,105,12,12],[291,105,13,14],[309,106,14,14],[326,102,20,16],[342,101,21,15],[361,99,14,11],[369,99,4,5],[370,99,0,0]]:[[168,70,3,3],[181,74,14,15],[202,79,15,15],[233,86,13,14],[248,86,10,10],[257,85,12,10],[271,84,13,10],[286,84,8,7],[295,84,1,1]])
  part(leg,G?[[304,35,23,29],[320,35,32,39],[355,38,36,40],[399,42,36,35],[404,43,27,28],[429,50,22,22],[441,51,15,16],[447,51,1,1]]:[[251,28,20,25],[266,29,29,34],[292,34,30,34],[316,37,29,32],[321,38,22,22],[335,44,20,21],[348,44,10,14],[350,44,1,1]])
  part(shin,G?[[411,48,4,4],[427,50,22,23],[445,55,23,23,-2],[469,60,23,25,-6],[493,62,21,23,-7],[532,65,15,16,-5],[566,67,14,15],[568,67,0,0]]:[[318,40,2,3],[335,44,20,21],[354,48,19,20,-2],[379,53,20,22,-5],[399,55,16,18,-5],[430,57,12,13],[445,58,10,11]])
  part(boot,G?[[551,67,11,12],[561,68,16,20,3],[579,72,20,30,11],[591,76,27,36,17],[601,76,26,36,17],[605,76,20,32,17],[606,76,0,0,17]]:[[431,58,10,11],[439,58,13,16],[450,62,17,25,9],[460,64,22,30,14],[467,65,20,30,14],[469,65,0,0,14]])
 }
 // Contacto, apoyo, impulso, vuelo y recuperación. Ángulos en radianes.
 const stride=[
 [-.55,-.48,.24,.54,.36,-.44,-1.15,-1.04],
 [.36,.84,.44,.59,1.48,1.96,1.68,.94],
 [0,0,.43,1.04,1.23,.97,.44,.08],
 [.83,.23,-.38,-.74,-.68,-.21,.47,.94]]
 function cycle(channel,u){
  const k=Math.floor(u),x=u-k,a=channel[(k+7)%8],b=channel[k%8],c=channel[(k+1)%8],d=channel[(k+2)%8]
  return b+.5*x*(c-a+x*(2*a-5*b+4*c-d+x*(3*(b-c)+d-a)))
 }
 const palm=()=>{root.updateWorldMatrix(true,true);const v=new T.Vector3()
   for(const {fore,s} of limbs){
 const d=hip.userData.action,L=hip.userData.L
 const carry=d?smooth((d.t-.87)/.41)*(1-smooth((d.t-1.87)/.39)):0
 v.addScaledVector(new T.Vector3(-s*3,G?-126:-77,3).applyMatrix4(fore.matrixWorld),1+(s===L?-1:1)*carry*.89)
}
   return v.multiplyScalar(.5)}
 function pose(j){
  hip.rotation.set(0,0,0,'ZXY');hip.userData.action=j.dv;hip.userData.L=j.dv?-j.dv.s*j.dir:0
  for(const {fore} of limbs)fore.rotation.set(0,0,0,"XYZ")

  const phase=j.step,f=sin(phase),go=Math.min(1,j.vel/1.9),run=(j.running||0)*(1-(j.dive||0)),a=go*(.38+.44*run)
  const t=j.clock,q=j.kick,prep=pulse(q,.47,.096),hit=pulse(q,.225,.127),weight=Math.min(1,prep+hit*1.36)
  const keeper=slot===0||slot===6||slot===21,dive=j.dive||0,ready=keeper?(1-dive)*(1-weight)*j.ready:0
  const joy=j.joy||0,side=keeper?j.side:0
  const effort=smooth((j.vel-3)/5),drive=run*(1-weight)*(1-joy),u=((phase/(2*pi)+.75)%1)*8
  hip.position.y=H-hip.o[1]
  hip.position.x=(go*.018*f+.044*weight+.011*sin(t*2))/S
  hip.rotation.y=.11*f*go+.085*drive*cos(phase)+.23*(prep-hit)
  spine.rotation.set(.035+(.18+.12*effort)*run+.26*ready+.18*prep-.11*hit-.14*joy+.014*sin(t*3),-.27*a*f-.21*drive*cos(phase)+.42*(prep-hit),.034*go*f-.19*hit-.09*prep)
  head.rotation.set(-spine.rotation.x*.72+.08*weight-.17*joy,-spine.rotation.y*.75+j.gaze,0)
  for(const {s,arm,fore,leg,shin,boot} of limbs){
   const lift=Math.max(0,s*cos(phase)),bend=go*(.12+lift*(.55+run*.96))+.52*ready
   let thigh=-s*a*f-bend*.52,knee=bend
   const z=u+(s<0?4:0),power=.82+.18*effort
   thigh+=(cycle(stride[0],z)*power-thigh)*run
   knee+=(cycle(stride[1],z)*(.78+.22*effort)-knee)*run
   if(s<0){thigh=thigh*(1-weight)+.52*prep-1.19*hit;knee=knee*(1-weight)+1.05*prep+.19*hit}
   else{thigh=thigh*(1-weight)-.19*weight;knee=knee*(1-weight)+.32*weight}
   leg.rotation.set(thigh-.31*dive,0,s*(-.18*go+.073*ready+.14*dive)+side*.16*f)
   shin.rotation.x=knee+dive*(s>0?.92:.35)
   boot.rotation.x=-(leg.rotation.x+shin.rotation.x)*.82+lift*go*.24+hit*(s<0?.35:0)
   const pump=cycle(stride[3],z)*power
   boot.rotation.x+=drive*(cycle(stride[2],z)*power-thigh-knee-boot.rotation.x)
   arm.rotation.set(s*f*a*.84+.1-.34*ready-.46*dive+s*.39*(prep-hit),0,s*(.016-.1*go+.31*ready+(.48+.18*s)*weight+2.42*dive+(2.18+.19*sin(6*t+s))*joy))
   fore.rotation.x=-.18-go*(.29+.7*run)-.22*s*f*a-.35*ready-.25*prep-.38*joy
   arm.rotation.x+=drive*(pump+.04-arm.rotation.x)
   fore.rotation.x+=drive*(-1.42+.31*pump-fore.rotation.x)
  }
  if(joy>.025&&!j.dv&&!j.outlet&&!j.seat){
   for(const {arm,fore,s} of limbs)raise6(arm,fore,s,smooth(joy),t)
   spine.rotation.z+=.045*joy*sin(t*5)
  }
  if(j.dv){
   const d=j.dv,t=d.t,L=-d.s*j.dir,h=d.h
   const ramp=(lo,hi)=>smooth((t-lo)/(hi-lo))
   const load=ramp(0,.15)*(1-ramp(.15,.38)),spring=ramp(.14,.69),land=ramp(.65,1.03),roll=ramp(.93,1.26),plant=ramp(1.25,1.75),rise=ramp(1.71,d.end),down=1-rise
   const reach=ramp(.16,.64)*(1-ramp(.78,1.19)),wrap=ramp(.77,1.17)*down
   const drop=(spring*(1.40-.54*h)+land*(.10+.54*h))*(1-plant)
   hip.rotation.set((.14*load+.40*roll+.22*plant)*down,-L*(.13*spring+.42*roll)*down,-L*(drop+.14*plant*down),'ZXY')
   spine.rotation.set(.22+.28*load-.22*reach+.23*wrap+.21*plant*down,-L*(.26*reach-.14*wrap),-L*(.28*load+.18*reach-.25*wrap))
   head.rotation.set(-.23-.21*load-.15*plant*down,L*(.35*reach+.14*wrap),L*(.23*spring+.23*wrap)*down)
   for(const {s,arm,fore,leg,shin,boot} of limbs){
    const near=s===L
    const fly=spring*(1-roll),tuck=roll*(1-plant),kneel=plant*down
    leg.rotation.set(-.31-.39*load+(near?-.37:.38)*fly-(near?.86:.27)*tuck-(near?.79:.23)*kneel,s*(.16*fly+.24*kneel),s*(.12+.12*load+(near?-.16:.04)*fly+.18*tuck))
    shin.rotation.x=.60+.67*load+(near?.27:-.33)*fly+(near?.93:.72)*tuck+(near?.64:1.58)*kneel
    boot.rotation.x=-.26+.37*fly-(near?.08:.76)*kneel
    arm.rotation.set(-.34+.42*load-(1.91+.18*h+(near?.09:0))*reach-(near?.13:.42)*wrap,0,s*(.28+.23*load-.48*reach-.43*wrap))
    fore.rotation.set(-.47+.09*reach-(near?.88:1.26)*wrap,0,-s*(.46*reach+.32*wrap))
    if(d.save){
     const secure=ramp(.98,1.42)*(near?ramp(1.78,2.16):1)
     arm.rotation.x+=(-.67-arm.rotation.x)*secure
     arm.rotation.z+=(-s*.28-arm.rotation.z)*secure
     fore.rotation.x+=(-1.30-fore.rotation.x)*secure
     fore.rotation.z+=(-s*.51-fore.rotation.z)*secure
    }
    if(near&&plant>0){const push=plant*(1-ramp(1.76,2.1));arm.rotation.x+=(-.80-arm.rotation.x)*push;arm.rotation.z+=(s*.24-arm.rotation.z)*push;fore.rotation.x*=1-push}
   }
   root.updateMatrixWorld(true)
   const inv=root.matrixWorld.clone().invert(),M=new T.Matrix4()
   let bottom=Infinity
   root.traverse(o=>{if(!o.isMesh)return
    const m=M.multiplyMatrices(inv,o.matrixWorld).elements,v=o.geometry.attributes.position.array
    for(let k=0;k<v.length;k+=6)bottom=Math.min(bottom,m[1]*v[k]+m[5]*v[k+1]+m[9]*v[k+2]+m[13])
   })
   hip.position.y-=bottom
   hip.position.x+=L*.105*plant*down/S
   return
  }
  if(j.outlet){
   const {t,long}=j.outlet,prepare=smooth((t-.29)/.39),release=smooth((t-.68)/.36),finish=smooth((t-1.1)/.48)
   const swing=prepare-release,active=1-finish
   spine.rotation.set(.22-.16*prepare+release*(long?.2:.53)*active,(-.34*swing+.22*release)*active,0)
   head.rotation.set(-spine.rotation.x*.76,.28*sin(7*t)*(1-prepare),0)
   for(const {s,arm,fore,leg,shin,boot} of limbs){
    const kicking=s<0,hand=s>0
    const bend=long?.04:.44*prepare*active
    leg.rotation.set(-.31-bend+(long&&kicking?(.88*swing-1.03*release)*active:0),0,s*.11)
    shin.rotation.x=.60+bend*1.8+(long&&kicking?1.01*swing-.36*release*active:0)
    boot.rotation.x=-.26
    arm.rotation.set(-.67,0,-s*.28);fore.rotation.set(-1.30,0,-s*.51)
    if(long){
     arm.rotation.x+=-.45*prepare+.94*release
     arm.rotation.z+=s*(.33*prepare+.62*release)
     fore.rotation.x+=1.04*prepare;fore.rotation.z+=s*.5*prepare
    }else{
     arm.rotation.x+=hand?1.22*prepare-2.16*release:-.36*swing+.92*release
     arm.rotation.z+=s*(hand?.43:.82)*prepare
     fore.rotation.x+=1.08*prepare;fore.rotation.z+=s*.48*prepare
    }
    arm.rotation.x+=( -.24-arm.rotation.x)*finish;arm.rotation.z+=(s*.29-arm.rotation.z)*finish
   }
  }
  const crouch=j.squat||0
  if(crouch){
   const set=(obj,x,z)=>{obj.rotation.x+=(x-obj.rotation.x)*crouch;obj.rotation.z+=(z-obj.rotation.z)*crouch}
   set(spine,.42,0);set(head,-.38,0)
   for(const {s,arm,fore,leg,shin,boot} of limbs){
    set(leg,-1.54,s*.13);set(shin,2.23,0);set(boot,-.69,0)
    set(arm,-.59,s*-.17);set(fore,-.43,0)
   }
  }
  if(j.seat){
   hip.rotation.set(0,0,0);spine.rotation.set(.11,0,0);head.rotation.set(-.06,j.gaze,0)
   for(const {s,arm,fore,leg,shin,boot} of limbs){
    leg.rotation.set(-1.53,0,s*.09);shin.rotation.set(1.52,0,0);boot.rotation.set(.01,0,0)
    arm.rotation.set(-.25,0,-.12*s);fore.rotation.set(-1,0,0)
   }
  }
  spine.scale.z=1+.018*sin(t*3)
  if(!j.dv&&!j.outlet&&!j.seat&&!weight)head.rotation.y+=.065*sin(t*1.75)
  root.updateMatrixWorld(true)
  let low=Infinity
  const pt=new T.Vector3(),local=root.matrixWorld.clone().invert()
  for(const {boot} of limbs){
   const m=boot.children[0],v=m.geometry.attributes.position
   for(let i=0;i<v.count;i+=2)low=Math.min(low,pt.fromBufferAttribute(v,i).applyMatrix4(m.matrixWorld).applyMatrix4(local).y*S)
  }
  hip.position.y+=((drive*(.055+.045*effort)*Math.pow(sin(pi*Math.max(0,(u%4-2.35)/1.65)),2))+(1-go)*.005*sin(t*3)-low)/S
 }
 function grip(){
   root.updateWorldMatrix(true,true)
   return new T.Vector3(-3,G?-126:-77,3).applyMatrix4(limbs[1].fore.matrixWorld)
 }
 function instep(){root.updateWorldMatrix(true,true);return new T.Vector3(0,-8,26).applyMatrix4(limbs[0].boot.matrixWorld)}
 const avatar={root,pose,slot,palm,grip,instep,head,hip,spine,limbs}
 return mat.crowd6?avatar:finish6(avatar)
}


// Los datos del registro solo se leen. Un ID sin ficha se representa con el modelo estándar.
const names={cuervos:2,pumas:3,soldadosdelamor:4,rivera:5,realfamilychautenco:7,realfamily:7,usgwarriors:8,warriors:8,puebla450:9,diablos:13,sporting:16}
const packs=new Map(),textures=new Map()
const key=t=>String(t.ID_Equipo||(/^[0-9]+$/.test(t.id)?t.id:names[normK(t.Nombre).replace(/^fc|fc$/g,'')])||'')
function pack(name){
 if(!packs.has(name)){
  const job=fetch('modelos3d/v24/'+name+'.json',{signal:AbortSignal.timeout(14000)}).then(res=>{
   if(!res.ok)throw Error(name);return res.json()
  }).catch(e=>{packs.delete(name);throw e})
  packs.set(name,job)
 }
 return packs.get(name)
}
async function material(src,face=false){
 const map=await new Promise((ok,no)=>new T.TextureLoader().load('data:image/webp;base64,'+src,ok,undefined,no))
 map.encoding=T.sRGBEncoding;map.anisotropy=4
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,color:face?0xf5f4f3:0xffffff})
}
async function loadProfile(d){
 const [id,group]=d
 if(!textures.has(id))textures.set(id,(async()=>{
  const m=(await pack(group))[id]
  const mat=await material(m.src)
  mat.profile6=id
  if(id==='A2'&&!m.head)mat.front6=await front6().catch(()=>null)
  if(m.head){mat.custom=true;mat.facial={eye:m.head.eye,rows:m.head.rows,mat:await material(m.head.src,true)}}
  if(mat.facial)mat.facial.mat.customHead=true
  return {mat,slot:m.slot}
 })().catch(e=>{textures.delete(id);throw e}))
 return textures.get(id)
}
let records
async function registered(){
 if(!records)records=fetch(SHEET24,{signal:AbortSignal.timeout(4500)}).then(r=>{if(!r.ok)throw Error('registro');return r.text()}).then(csv24).then(list=>{
  if(!list.some(j=>j.ID_Jugador))return null
  return new Map(list.map(j=>[j.ID_Jugador,j]))
 }).catch(()=>null)
 return records
}
function eligible(j,tid){
 return j&&String(j.Equipo)===tid&&!/baja|inactiv|suspendid/.test(normK(j.Satus||j.Status||j.Estatus))
}
const selected=new Map()
async function pick24(t,person,index,keeper){
 const tid=key(t),roster=groups[tid]
 if(!roster)return
 if(person)return eligible(person,tid)?roster.find(d=>d[0]===person.ID_Jugador):undefined
 if(!selected.has(tid)){
  const reg=await registered()
  const active=roster.filter(d=>!reg||eligible(reg.get(d[0]),tid))
  const gk=active.find(d=>d[2])
  const field=active.filter(d=>!d[2])
  selected.set(tid,{gk,field})
 }
 const {gk,field}=selected.get(tid)
 if(keeper)return gk
 return field[index==null?0:index-1]
}
const sheetNL=document.createElement('canvas');sheetNL.width=sheetNL.height=1254
const routesNL={
 "A20": "jugadores/cuervos/A20.json",
 "A17": "jugadores/cuervos/A17.json",
 "A18": "jugadores/cuervos/A18.json",
 "A16": "jugadores/cuervos/A16.json",
 "A21": "jugadores/cuervos/A21.json",
 "A15": "jugadores/cuervos/A15.json",
 "A106": "jugadores/cuervos/A106.json",
 "A118": "jugadores/cuervos/A118.json",
 "A119": "jugadores/cuervos/A119.json",
 "A120": "jugadores/cuervos/A120.json",
 "A136": "jugadores/cuervos/A136.json",
 "A137": "jugadores/cuervos/A137.json",
 "A138": "jugadores/cuervos/A138.json",
 "A139": "jugadores/cuervos/A139.json",
 "A140": "jugadores/cuervos/A140.json",
 "A1": "jugadores/soldados-del-amor/A1.json",
 "A2": "jugadores/soldados-del-amor/beto-7-v1.json",
 "A4": "jugadores/soldados-del-amor/A4.json",
 "B2": "jugadores/soldados-del-amor/B2.json",
 "B3": "jugadores/soldados-del-amor/B3.json",
 "A7": "jugadores/soldados-del-amor/A7.json",
 "A146": "jugadores/soldados-del-amor/A146.json",
 "A147": "jugadores/soldados-del-amor/A147.json",
 "A159": "jugadores/soldados-del-amor/A159.json",
 "A160": "jugadores/soldados-del-amor/A160.json",
 "A229": "jugadores/soldados-del-amor/A229.json",
 "A230": "jugadores/soldados-del-amor/A230.json",
 "A231": "jugadores/soldados-del-amor/A231.json",
 "A28": "jugadores/pumas/A28.json",
 "A26": "jugadores/pumas/A26.json",
 "A112": "jugadores/pumas/A112.json",
 "A24": "jugadores/pumas/A24.json",
 "A25": "jugadores/pumas/A25.json",
 "A22": "jugadores/pumas/A22.json",
 "A23": "jugadores/pumas/A23.json",
 "A27": "jugadores/pumas/A27.json",
 "A113": "jugadores/pumas/A113.json",
 "A114": "jugadores/pumas/A114.json",
 "A115": "jugadores/pumas/A115.json",
 "A116": "jugadores/pumas/A116.json",
 "A117": "jugadores/pumas/A117.json",
 "A128": "jugadores/pumas/A128.json",
 "A107": "jugadores/rivera-fc/rivera-A107.json",
 "A111": "jugadores/rivera-fc/rivera-A111.json",
 "A129": "jugadores/rivera-fc/rivera-A129.json",
 "A29": "jugadores/rivera-fc/rivera-A29.json",
 "A34": "jugadores/rivera-fc/rivera-A34.json",
 "A30": "jugadores/rivera-fc/rivera-A30.json",
 "A109": "jugadores/rivera-fc/rivera-A109.json",
 "A35": "jugadores/rivera-fc/rivera-A35.json",
 "A130": "jugadores/rivera-fc/rivera-A130.json",
 "A131": "jugadores/rivera-fc/rivera-A131.json",
 "A186": "jugadores/rivera-fc/rivera-A186.json",
 "A187": "jugadores/rivera-fc/rivera-A187.json",
 "A225": "jugadores/rivera-fc/rivera-A225.json",
 "A170": "jugadores/real-family/family-A170.json",
 "A163": "jugadores/real-family/family-A163.json",
 "A169": "jugadores/real-family/family-A169.json",
 "A185": "jugadores/real-family/family-A185.json",
 "A43": "jugadores/real-family/family-A43.json",
 "A173": "jugadores/real-family/family-A173.json",
 "A184": "jugadores/real-family/family-A184.json",
 "A44": "jugadores/real-family/family-A44.json",
 "A45": "jugadores/real-family/family-A45.json",
 "A46": "jugadores/real-family/family-A46.json",
 "A47": "jugadores/real-family/family-A47.json",
 "A48": "jugadores/real-family/family-A48.json",
 "A49": "jugadores/real-family/family-A49.json",
 "A209": "jugadores/real-family/family-A209.json",
 "A210": "jugadores/real-family/family-A210.json",
 "A90": "jugadores/diablos/A90.json",
 "A87": "jugadores/diablos/A87.json",
 "A132": "jugadores/diablos/A132.json",
 "A89": "jugadores/diablos/A89.json",
 "A181": "jugadores/diablos/A181.json",
 "A88": "jugadores/diablos/A88.json",
 "A91": "jugadores/diablos/A91.json",
 "A178": "jugadores/diablos/A178.json",
 "A179": "jugadores/diablos/A179.json",
 "A180": "jugadores/diablos/A180.json",
 "A182": "jugadores/diablos/A182.json",
 "A183": "jugadores/diablos/A183.json",
 "A57": "jugadores/puebla-450/puebla450-A57.json",
 "A58": "jugadores/puebla-450/puebla450-A58.json",
 "A59": "jugadores/puebla-450/puebla450-A59.json",
 "A60": "jugadores/puebla-450/puebla450-A60.json",
 "A61": "jugadores/puebla-450/puebla450-A61.json",
 "A62": "jugadores/puebla-450/puebla450-A62.json",
 "A206": "jugadores/puebla-450/puebla450-A206.json",
 "A207": "jugadores/puebla-450/puebla450-A207.json",
 "A211": "jugadores/puebla-450/puebla450-A211.json",
 "A212": "jugadores/puebla-450/puebla450-A212.json",
 "A213": "jugadores/puebla-450/puebla450-A213.json",
 "A53": "jugadores/usg-warriors/warriors-A53.json",
 "A55": "jugadores/usg-warriors/warriors-A55.json",
 "A135": "jugadores/usg-warriors/warriors-A135.json",
 "A52": "jugadores/usg-warriors/warriors-A52.json",
 "A56": "jugadores/usg-warriors/warriors-A56.json",
 "A134": "jugadores/usg-warriors/warriors-A134.json",
 "A133": "jugadores/usg-warriors/warriors-A133.json",
 "A148": "jugadores/sporting/sporting-A148.json",
 "A99": "jugadores/sporting/sporting-A99.json",
 "A104": "jugadores/sporting/sporting-A104.json",
 "A100": "jugadores/sporting/sporting-A100.json",
 "A101": "jugadores/sporting/sporting-A101.json",
 "A102": "jugadores/sporting/sporting-A102.json",
 "A105": "jugadores/sporting/sporting-A105.json",
 "A103": "jugadores/sporting/sporting-A103.json",
 "A149": "jugadores/sporting/sporting-A149.json",
 "A164": "jugadores/sporting/sporting-A164.json"
}
const buildsNL={"A20": 3, "A17": 1, "A18": 0, "A16": 4, "A21": 2, "A15": 2, "A106": 0, "A118": 1, "A119": 3, "A120": 4, "A136": 2, "A137": 1, "A138": 0, "A139": 3, "A140": 3, "A1": 3, "A2": 2, "A4": 4, "B2": 1, "B3": 3, "A7": 0, "A146": 2, "A147": 1, "A159": 4, "A160": 0, "A229": 2, "A230": 3, "A231": 1}
const boxesNL={"A1": [[55, 12, 250, 595], [385, 13, 227, 595], [722, 13, 113, 595], [985, 14, 190, 594], [45, 642, 259, 595], [364, 640, 201, 599], [720, 642, 118, 596], [967, 642, 213, 596]], "A2": [[123, 19, 389, 925, 0], [91, 13, 281, 867, 2], [181, 12, 172, 1001, 1], [521, 11, 292, 864, 2], [570, 12, 393, 1002, 1], [957, 11, 298, 864, 2], [1183, 12, 173, 1001, 1], [1402, 14, 280, 866, 2]], "A4": [[78, 12, 205, 586], [396, 12, 171, 591], [720, 13, 107, 589], [1012, 13, 157, 589], [72, 639, 204, 589], [383, 639, 165, 590], [722, 639, 113, 593], [980, 639, 189, 591]], "B2": [[92, 12, 191, 591], [408, 14, 174, 591], [732, 13, 102, 589], [1010, 11, 162, 592], [75, 640, 194, 593], [387, 642, 181, 593], [733, 642, 99, 591], [995, 641, 170, 596]], "B3": [[74, 9, 207, 584], [389, 8, 197, 588], [733, 9, 105, 585], [1017, 8, 164, 584], [67, 633, 215, 592], [387, 633, 180, 595], [725, 635, 108, 591], [987, 634, 187, 595]], "A7": [[82, 14, 194, 588], [397, 14, 179, 591], [721, 14, 99, 589], [1004, 13, 163, 590], [73, 638, 192, 595], [381, 638, 176, 598], [719, 639, 107, 596], [974, 639, 177, 597]]}
const widthsNL=[.91,.96,1,1.09,1.16]
function adjustNL(avatar,id,keeper){
 if(!keeper){let width=widthsNL[buildsNL[id]??2];avatar.root.scale.x*=width;avatar.root.scale.z*=width}
}
let pendingNL=0
const jobsNL=[]
function queueNL(id){
 return new Promise((resolve)=>{
  jobsNL.push(()=>photoNL(id).then(resolve).catch(e=>{console.warn('Se conserva el jugador articulado',id,e.message);resolve(null)}))
  pumpNL()
 })
}
function pumpNL(){
 while(pendingNL<4&&jobsNL.length){
   pendingNL++
   jobsNL.shift()().finally(()=>{pendingNL--;pumpNL()})
 }
}
async function photoNL(id){
 const resNL=await fetch(routesNL[id],{signal:AbortSignal.timeout(15000)})
 if(!resNL.ok)throw Error('Ficha '+resNL.status)
 const file=await resNL.json()
 if(id!=='A2'&&file.id!==id)throw Error('ID distinto')
 const p={boxes:boxesNL[id]||file.boxes,image:file.image,extra:id==='A2'?file:null}
 if(p.boxes?.length!==8)throw Error('Vistas incompletas')
 const index=Object.keys(routesNL).indexOf(id),im=sheetNL,inGame=true,selector={selectedIndex:buildsNL[id]??2},ratio=[]
 const imgs=await Promise.all((p.extra||[p.image]).map(async src=>{if(!/^data:image\/webp;base64,/.test(src))throw Error('Formato');let a=new Image;a.src=src;await a.decode();return a}))
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const c=cv.getContext('2d',{willReadFrequently:true})
const {sin,cos,PI,abs,max,min,hypot,atan2,exp}=Math,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,t)=>a+(b-a)*t
let angle=0,mode=0,t=0,paused=false,frameTime=0,W,H,scale,ground
function piece(x,y,w,h,path,patch){
 let a=document.createElement('canvas');a.width=w;a.height=h;let d=a.getContext('2d',{willReadFrequently:true});d.translate(-x,-y)
 if(path){d.clip(new Path2D(path))}
 d.drawImage(im,x,y,w,h,x,y,w,h)
 if(patch)patch(d)
 return {a,x,y}
}
function fill(d,path,color){d.fillStyle=color;d.fill(new Path2D(path))}
const pic=(p,x=0,y=0)=>c.drawImage(p.a,p.x-x,p.y-y)
function turn(x,y,a,f){c.save();c.translate(x,y);c.rotate(a);f();c.restore()}
let whole,rear,calf,heel,fist;let torsos=[],poses=[],sleeve,lower,other,thigh,shins,shoes,seat
const ranges=[[85,14,183,577],[381,13,177,582],[716,12,102,582],[1011,13,157,579],[83,640,186,580],[374,640,169,581],[717,641,111,580],[993,641,178,582]]
const torsoInfo=[
 [176,330,0,55,'M120 125L146 106V10H212V105L236 125L223 191L241 313H110L131 190Z'],
 [472,330,0,45,'M414 128L431 108L419 8H508L503 108L525 132L511 196L531 313H410L426 193Z'],
 [766,330,0,0,'M720 9H819V318H719Z'],
 [1085,330,0,42,'M1031 126L1054 105L1034 7H1127L1110 113L1126 128L1122 202L1144 313H1023L1043 182Z'],
 [176,959,0,55,'M115 754L146 731L130 635H218L207 731L239 758L224 826L241 943H109L130 820Z'],
 [462,959,0,41,'M417 755L440 734L424 637H513L493 732L514 752L503 822L523 941H397L420 820Z'],
 [780,959,0,0,'M719 635H831V940H719Z'],
 [1089,959,0,44,'M1035 755L1064 735L1035 636H1125L1111 738L1146 754L1128 825L1154 941H1033L1040 840Z']]
function setup(){
 whole=piece(84,115,51,246,'M94 199L96 150Q100 126 118 122Q132 120 131 139L125 201L120 205Q123 228 113 270L110 301L115 318L115 353H86L86 302L90 250L95 206L88 204Z')
 rear=piece(103,937,77,136,'M115 942H175L168 1022L148 1063L111 1061L115 1021L104 1016Z')
 calf=piece(98,1044,58,142,'M109 1052H148L134 1178H103L100 1101Z')
 heel=piece(88,1156,62,69,'M106 1167H131L146 1221H89Z')
 fist=piece(85,214,40,146,'M97 220Q109 207 121 224L112 301L117 334H86L89 230Z',d=>{
 let g=d.createRadialGradient(96,311,2,103,319,20);g.addColorStop(0,'#c8875f');g.addColorStop(1,'#81432e')
 fill(d,'M92 299 Q85 309 89 322 Q90 329 104 328 Q116 327 115 317 L112 308 L109 299Z',g)
 d.drawImage(im,91,313,21,30,90,307,23,20)
 })
 poses=ranges.map(b=>piece(...b))
 torsos=torsoInfo.map(([x,y,_,s,path],i)=>piece(x-90,y-328,180,312,path,d=>{
 // Reutiliza la tela del mismo uniforme, debajo del dorsal.
 function fabric(outline,x0,y0,w,h){
  d.save();d.clip(new Path2D(outline))
  d.drawImage(im,150,894,51,34,x0,y0,w,h)
  const g=d.createLinearGradient(x0,0,x0+w,0)
  g.addColorStop(0,'rgba(0,0,0,.09)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.10)')
  d.fillStyle=g;d.fillRect(x0,y0,w,h);d.restore()
 }
 if(i===2||i===6){
 d.save();if(i===6){d.translate(1549,628);d.scale(-1,1)}
 fabric('M727 151 Q735 119 745 115 Q784 129 792 164 L800 310 H736 L743 243Z',726,113,76,199)
 d.restore()
 }
 if(i===1)fabric('M414 150L437 149L448 196L445 310H410L426 195Z',410,148,39,164)
 if(i===7)fabric('M1110 771L1145 777L1128 829L1154 940H1111Z',1109,770,46,172)
 if(i===3)fabric('M1090 158L1106 121L1128 148L1120 204L1147 313H1090L1089 244Z',1088,120,60,195)
 if(i===5)fabric('M417 762L438 767L454 806L452 869L448 940H396L421 819Z',395,760,61,182)

 }))
 sleeve=piece(86,117,52,134,'M92 204L95 144Q112 104 129 128L126 203L119 232Q110 255 94 232L101 202Z',d=>{d.drawImage(im,89,170,38,34,90,170,38,34)})
 lower=piece(85,214,40,146,'M97 220Q109 207 121 224L110 301L114 319L114 356H86L89 230Z')
 thigh=piece(103,302,78,149,'M117 311L174 311L178 335L169 400L148 433Q131 440 116 430L111 397L103 394L116 353Z')
 other=piece(176,310,76,138,'M178 312H234L236 355L246 395L234 400L236 433Q217 440 201 432L191 400L184 397Z')
 shins=[piece(100,403,59,151,'M118 414Q134 397 150 416L149 477L137 547L113 549L105 460Z'),piece(717,400,67,155,'M738 413Q757 398 779 415L761 526L756 546L724 548L719 454Z')]
 shoes=[piece(88,522,64,70,'M110 535Q129 520 139 535L149 591H90Z'),piece(711,528,108,66,'M728 538Q747 526 758 541L769 550L777 558L812 576V591H715Z',d=>{fill(d,'M756 540L761 540L764 551L783 555L794 564L771 561Z','#22242a')})]
 seat=piece(115,312,122,34,'M117 313H236L233 341H118Z')
}
const curve=(a,p)=>{let n=a.length,i=Math.floor(p*n),x=p*n-i,A=a[(i+n-1)%n],B=a[i%n],C=a[(i+1)%n],D=a[(i+2)%n];return B+.5*x*(C-A+x*(2*A-5*B+4*C-D+x*(3*(B-C)+D-A)))}
const down=(a,l)=>[sin(a)*l,cos(a)*l]
let sizes,originals
function pickBuild(){
 if(!originals) originals=[poses,torsos]
 let n=selector.selectedIndex
 sizes=[[-.11,-.11,-.12,-.11],[-.055,.025,-.06,-.03],[0,0,0,0],[.13,.16,.15,.12],[.15,.34,.19,.22]][n]
 const [chest,waist,arm,leg]=sizes
 ;[poses,torsos]=originals.map((group,type)=>group.map((part,i)=>{
 if(n===2)return part
 let src=part.a,w=src.width,h=src.height,a=document.createElement('canvas')
 a.width=w+100;a.height=h
 let d=a.getContext('2d',{willReadFrequently:true}),profile=i===2||i===6
 for(let j=0;j<h;j++){
 let y=j+part.y-ranges[i][1]
 let v=mix(0,chest,ease((y-79)/57))
 v=mix(v,waist,ease((y-158)/105))
 v=mix(v,leg,ease((y-264)/70))
 v=mix(v,leg*.48,ease((y-365)/70))
 v=mix(v,0,ease((y-455)/80))
 let shift=profile?(i===2?1:-1)*v*19*ease((y-145)/80)*(1-ease((y-271)/75)):0
 d.drawImage(src,0,j,w,1,50-w*v/2+shift,j,w*(1+v),1)
 }
 return {a,x:part.x-50,y:part.y}
 }))
}
let gait=0,stride=1,previousAngle=null
const styleNL=1+.043*sin(index*4.71+.6)
function pose(){
 let [chest,waist,armWidth,legWidth]=sizes
 let i=angle,dir=i*PI/4,side=sin(dir),face=cos(dir),depth=abs(side),sign=side<0?-1:1,run=mode===2,walk=mode===1,move=run||walk
 let p=walk?gait%1:(t*(run?1.48:.92))%1,k=t%2.45,prep=mode===3?exp(-(((k-.60)/.24)**2)):0,kick=mode===3?exp(-(((k-1.01)/.19)**2)):0,z=t%3.2,cheer=mode===4?ease((z-.1)/.75)*ease((3.12-z)/.86):0
 let pump=mode===4?.65*exp(-(((z-.33)/.19)**2))+.32*exp(-(((z-2.75)/.22)**2)):0,bounce=0,breath=sin(1.9*t),wave=move?cos(2*PI*p):0
 let lean=(run?.213:walk?.065:.012)*side+side*(.12*prep-.15*kick)+face*(.034*wave+.095*kick-.025*prep)+.007*breath
 lean+=face*(.092*cheer*sin(z*3.1)+.034*pump)+side*(.16*pump-.068*cheer)
 const shift=sin(2*PI*(p-.025)),rise=sin(2*PI*p)**2
 if(walk)lean=side*(.036+.012*wave)+face*.022*shift*stride+.005*breath
 let parts=[],low=-1e3
 for(let s of [-1,1]){
 let ph=(p+(s>0?.5:0))%1,front=s*face,lift=s===-1
 let a=move?curve(run?[.71,.39,-.1,-.55,-.36,.36,.96,.99]:[.40,.20,-.05,-.24,-.38,-.15,.26,.44],ph):0
 let bend=move?curve(run?[.46,.74,.74,.80,1.34,1.98,1.62,.93]:[.11,.14,.1,.1,.25,.94,1,.51],ph):0
 let pitchFoot=0
 if(walk){
  const stance=.54,u=cl((ph-stance)/(1-stance)),swingHeight=sin(PI*u)**2
  const travel=334*styleNL*stride
  const x=travel*(.27-ph+ease(u))
  pitchFoot=stride*curve([-.16,-.025,0,0,0,.12,.34,.49,.34,.12,-.08,-.20],ph)
  let contact=max(40*cos(pitchFoot)+56*sin(pitchFoot),42*cos(pitchFoot)-21*sin(pitchFoot))
  let y=252-(21-19*rise)*stride*stride-contact-stride*swingHeight*(24+12*sin(2*PI*u))
  let r=min(213.9,hypot(x,y))
  bend=Math.acos(cl((r*r-92*92-122*122)/(2*92*122)))
  a=atan2(x,y)+atan2(122*sin(bend),92+122*cos(bend))
 }
 if(lift){a+=1.36*kick-.60*prep;bend+=1.07*prep+.14*kick}
 a+=.39*pump;bend+=.69*pump;let shin=a-bend, hipX=front*29*(1+legWidth)+(walk?side*s*wave*3:move?wave*s*3:0),spread=front*(walk?.032+.052*(1-stride):move?.069:.14),ta=atan2(side*sin(a)+sin(spread),max(.07,cos(a))),sa=atan2(side*sin(shin)+sin(spread)*.69,max(-.48,cos(shin)))
 let tl=92*hypot(side*sin(a)+sin(spread),cos(a)),sl=122*hypot(side*sin(shin)+.69*sin(spread),max(.37*(1-depth),cos(shin)))
 if(walk){tl+=face*face*stride*5*cos(ph*2*PI);sl+=face*face*stride*5*cos(ph*2*PI)}
 let [dx,dy]=down(ta,tl),[sx,sy]=down(sa,sl)
 let kneeX=hipX+dx,kneeY=dy,fx=kneeX+sx,fy=kneeY+sy
 let toe=(move?curve(run?[.07,.03,.24,.85,1.25,1.08,.53,.04]:[-.26,0,0,0,.06,.46,.33,-.12],ph):0)+(lift?kick*.94+prep*.88:0)
 if(walk)toe=pitchFoot
 let footDrop=depth>.4?max(39*cos(toe)+57*sin(toe),42*cos(toe)-24*sin(toe)):42
 low=max(low,fy+footDrop-(walk?face*face*stride*10*cos(ph*2*PI):0))
 const shade=(s*side>0?'brightness(0.73)':'none')
 const leg=()=>{
 c.save();if(!inGame)c.filter=shade
 c.fillStyle='#a26646';c.beginPath();c.arc(kneeX,kneeY,16,0,7);c.fill()
 turn(fx,fy,toe*side,()=>{if(depth>.4){c.scale(sign*(.69+.31*depth),1);pic(shoes[1],742,544)}else{c.scale(-front,1);i===4?pic(heel,118,1173):pic(shoes[0],125,544)}})
 turn(kneeX,kneeY,-sa,()=>{c.scale((depth>.4?sign:-front)*(1+.55*legWidth),max(.27,sl/122));c.rotate(-.096);depth>.4?pic(shins[1],754,422):i===4?pic(calf,128,1051):pic(shins[0],135,422)})
 turn(hipX,0,-ta,()=>{
 c.scale((front>0?-1:1)*(1+.105*depth)*(1+legWidth),max(.42,tl/92));c.rotate(-.083)
 c.fillStyle=shortColor;c.beginPath();c.ellipse(0,8,33,30,0,0,7);c.fill()
 if(face<-.5)pic(rear,141,959);else if(s>0){c.scale(-1,1);pic(other,211,330)}else pic(thigh,143,330)
 })
 c.restore()
 }
 let swing=move?cos(2*PI*(ph+.07)):0
 let hum=-swing*(run?.81:.52)-.12+s*(kick-prep)*.72,elbow=(run?1.26:walk?.55:.16)+.16*swing
 if(walk){
   swing=cos(2*PI*(ph-.022))*stride
   hum=-.115-(.33+.027*sin(index*5))*swing
   elbow=.24-.107*swing+.04*sin(2*PI*ph)
 }
 let ra=front*(walk?.105+.024*swing:.13+.12*abs(wave)+.36*(kick+prep))+side*sin(hum),rb=cos(hum),ua=atan2(ra,rb),fa=atan2(front*.045+side*sin(hum+elbow),cos(hum+elbow))
 let ul=91*hypot(ra,rb),fl=82*hypot(front*.045+side*sin(hum+elbow),cos(hum+elbow))
 if(walk){
  let toward=-swing*face
  ul*=1+.042*toward;fl*=1+.065*toward
  fa+=front*(.014+.095*swing)
 }
 if(run&&depth<.1){
   const forward=.5-.5*swing
   ua=front*(.19+.035*swing)
   ul=81-14*swing*swing
   const cross=front*(7+34*forward)
   const drop=62-91*forward
   fa=atan2(-cross,drop)
   fl=hypot(cross,drop)*.79
 }
 const arm=()=>{
 c.save();if(!inGame)c.filter=shade
 let shoulderX=face*s*56*(1+chest)+side*(s*wave*9-6),shoulderY=-190-7*cheer+5*pump+(walk?2*swing:0)
 if(mode===4){
 let lift=ease((z-.1-(s>0?.12:0))/.72)*ease((3.1-z-(s<0?.1:0))/.81)
 let amount=s<0?2.36+.09*sin(4*z):2.12+.11*sin(3*z)
 let ax=face<0?-s:s
 let rot=ax*(.085+lift*amount)
 if(depth>.95)rot=side*(s<0?2.12:1.75)*lift
 else rot+=side*.18*lift
 turn(shoulderX,shoulderY,-rot,()=>{c.scale((ax>0?-1:1)*(1+armWidth),1-depth*lift*(s<0?.09:.28));c.rotate(-.095);pic(whole,118,141)})
 c.restore();return
 }
 if(walk){
  const reach=side*sin(hum+elbow*.51)+front*(.1-.032*swing)
  const downY=cos(hum+elbow*.51)
  const direction=atan2(reach,downY)
  turn(shoulderX,shoulderY,-direction,()=>{
   c.scale((front>0?-1:1)*(1+armWidth),hypot(reach,downY)*(1-.036*swing*face))
   c.rotate(-.095);pic(whole,118,141)
  })
  c.restore();return
 }
 let [ex,ey]=down(ua,ul)
 c.fillStyle='#aa6b49';c.beginPath();c.arc(shoulderX+ex,shoulderY+ey,12,0,7);c.fill()
 turn(shoulderX,shoulderY,-ua,()=>{c.scale((front>0?-1:1)*(1+armWidth),max(.48,ul/91));c.rotate(-.12);pic(sleeve,118,141)})
 turn(shoulderX+ex,shoulderY+ey,-fa,()=>{c.scale((front>0?-1:1)*(1+armWidth),max(.36,fl/82));c.rotate(-.102);pic(run?fist:lower,107,232)})
 c.restore()
 }
 parts.push({leg,arm,s,a})
 }
 let y=ground-low-32*bounce-(run?9*max(0,-cos((p-.12)*4*PI)):0)
 if(mode===0){
 let [x0,y0,w,h]=ranges[i],img=poses[i]
 let sc=570/(h-6)
 c.save();c.translate(0,ground);c.scale(sc*ratio[i],sc*(1+breath*.003));pic(img,x0+w/2,y0+h-4);c.restore();return
 }
 c.save();c.translate(walk?-face*shift*stride*5:0,y)
 if(side>0)parts.reverse()
 if(depth<.2&&parts[0].a>parts[1].a)parts.reverse()
 parts[0].leg()
 c.save();c.scale((1-.34*depth)*(1+legWidth),1);c.fillStyle=shortColor;c.beginPath();c.ellipse(0,-4,61,28,0,0,7);c.fill();pic(seat,176,330);c.restore()
 parts[1].leg()
 const upper=fn=>turn(0,0,lean,fn)
 if(!move||depth>.1||face<0)upper(parts[0].arm)
 if(run&&depth<.1&&face<0)upper(parts[1].arm)
 upper(()=>{let [x,y]=torsoInfo[i];c.scale(1+breath*.004,1+breath*.004);pic(torsos[i],x,y)})
 if(move&&depth<=.1&&face>0)upper(parts[0].arm)
 if(!(run&&depth<.1&&face<0))upper(parts[1].arm)
 c.restore()
}
let d=im.getContext('2d',{willReadFrequently:true});d.clearRect(0,0,1254,1254)
ranges.forEach(([X,Y,W,H],j)=>{let [x,y,w,h,k=0]=p.boxes[j];ratio[j]=w*H/(h*W);d.save();if(id==='A170'&&(j===1||j===2)){d.translate(2*X+W,0);d.scale(-1,1)}d.drawImage(imgs[k],x,y,w,h,X,Y,W,H);d.restore()})
 if(id==="A2")d.clearRect(146,512,58,83); 
 const px=d.getImageData(146,340,1,1).data
 const shortColor='rgb('+px[0]+','+px[1]+','+px[2]+')'
 setup();pickBuild()
 const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const mat=new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.17,depthWrite:true,toneMapped:false})
 const spr=new T.Sprite(mat);spr.center.set(.5,.038);spr.scale.setScalar(2.89);spr.visible=false;spr.raycast=()=>{}
 let last='',since=-1
 const world=new T.Vector3(),dirNL=new T.Vector3()
 let lensNL=null
 spr.onBeforeRender=(_,scene,cam)=>{lensNL=cam}
 return {spr,update(j,group,cam,small=false){
 const eye=cam||lensNL
 group.getWorldPosition(world);group.getWorldDirection(dirNL)
 let yaw=eye?Math.atan2(eye.position.x-world.x,eye.position.z-world.z):0
 const heading=(Math.atan2(dirNL.x,dirNL.z)-yaw)*4/Math.PI
 if(previousAngle===null||abs(((heading-previousAngle)%8+12)%8-4)>.57)previousAngle=(Math.round(heading)%8+8)%8
 angle=previousAngle
 mode=j.joy>.2?4:j.kick>.01?3:j.vel>2.85?2:j.vel>.2?1:0
 gait=j.travelNL||0;stride=j.lengthNL||.12
 if(mode!==4)since=-1;else if(since<0)since=j.clock
 t=mode===4?j.clock-since:mode===3?1.02-j.kick:mode===0?j.clock:j.step/(Math.PI*2*(mode===2?1.48:.92))
 const res=small?256:512
 if(cv.width!==res){cv.width=cv.height=res;last=''}
 const frame=angle+'-'+mode+'-'+Math.floor((mode===1?gait:t)*(mode===1?60:mode?28:4))
 if(frame===last)return;last=frame
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,512,512)
 c.setTransform(.81,0,0,.81,256,492);if(res===256)c.setTransform(.405,0,0,.405,128,246);ground=0;pose();tex.needsUpdate=true
 }}
}

async function mount24({figura:j,contenedor:g,anterior,t,gk,puesto}){
 const profile=await pick24(t,j.s?.j,puesto,!!gk)
 if(!profile)return false
 const {slot,mat}=await loadProfile(profile)
 const avatar=player(slot===6,mat,slot)
 avatar.root.scale.multiplyScalar(1.42)
 if(anterior)avatar.root.scale.multiply(anterior.scale)
 const last=new T.Vector3(),motion={step:0,vel:0,clock:0,ready:0,side:0,gaze:0,kick:0,joy:0,running:0}
 adjustNL(avatar,profile[0],profile[2])
 let photo=null,distance=0
 const canShow=()=>!j.sentado&&!j.v24Dive&&!j.v24Out&&j.mode!=='kick'&&!(j.kick>0)&&(!gk&&j.photoNL?.())
 function preparePhoto(){
  if(photo===null&&canShow()){
   photo=false
   j.photoReadyNL=queueNL(profile[0]).then(pic=>{
    if(!pic)return
    photo=pic;pic.spr.scale.setScalar(2.80*(anterior?.scale.y||1));g.add(pic.spr)
   })
  }
 }
 let first=true,wasKick=false
 const update=dt=>{
  dt=Math.max(0,Math.min(.1,Number(dt)||0))
  const p=j.g.position,sp=first||!dt?0:Math.min(9,Math.hypot(p.x-last.x,p.z-last.z)/dt)
  last.copy(p);first=false
  const moving=j.marcha||j.mode==='walk'
  motion.vel+=((moving?Math.max(2,sp):sp)-motion.vel)*Math.min(1,dt*11)
  motion.step+=dt*Math.min(14,motion.vel*3.4);motion.clock+=dt*(j.idle?.timeScale||1)
  motion.running=smooth((motion.vel-2.3)/4)
  motion.seat=!!j.sentado
  motion.ready=gk?.62:0
  motion.dir=j.dir||1
  motion.dv=j.v24Dive||null
  motion.outlet=j.v24Out||null
  motion.dive=motion.dv?1:0
  const hit=j.mode==='kick'||j.kick>0
  motion.kick=hit&&!wasKick?.42:Math.max(0,motion.kick-dt);wasKick=hit
  motion.joy+=((j.mode==='cel'||j.cel>0||Math.abs(j.bI?.rotation.z||0)>1.6?1:0)-motion.joy)*Math.min(1,dt*9)
  motion.gaze=.075*Math.sin(motion.clock*1.7)
  preparePhoto()
  motion.lengthNL=Math.max(.18,Math.min(1,Math.sqrt(motion.vel/2.04)))
  distance+=(moving?Math.max(2,sp):sp)*dt/(1.53*motion.lengthNL)
  motion.travelNL=distance
  if(j.podio)motion.joy=j.festejoNL?1:0
  const usePhoto=photo&&canShow()&&motion.joy<.02
  if(photo)photo.spr.visible=!!usePhoto
  avatar.root.visible=!usePhoto
  if(usePhoto)photo.update(motion,g,null,!!j.matchNL)
  else avatar.pose(motion)
 }
 update(0)
 if(anterior)g.remove(anterior)
 g.add(avatar.root)
 j.v24=avatar;j.id24=profile[0];j.actualizarModelo=update
 if(j.desfile)j.idle={timeScale:1}
 j.g.userData.actualizarModelo=update
 return true
}
function replay(p){
 const button=document.getElementById('match24')
 if(!button)return
 const ids=[p.Equipo_Local,p.Equipo_Visita].map(String)
 const valid=ids.every(id=>Array.isArray(groups[id]))&&ids[0]!==ids[1]&&p.Ganado_Por!=='Penales'&&p.Estado==='Jugado'&&[p.Goles_Local,p.Goles_Visita].every(x=>/^\d{1,2}$/.test(String(x)))
 button.hidden=!valid
 if(valid)button.onclick=()=>{
  try{
   sessionStorage.setItem('nl7:replay',JSON.stringify({ids,goals:[+p.Goles_Local,+p.Goles_Visita],field:/2/.test(p.Cancha||'')?1:0}))
   location.assign('partido-v24.html?repetir=1')
  }catch{button.textContent='Activa almacenamiento'}
 }
}
return {finish6,raise6,adjustNL,queueNL,mount24,registered,pick24,loadProfile,player,groups,replay}
})()

async function vestir({figura,contenedor,anterior,t,esc,pla,col,gk,numero,puesto}){
 try{if(await V24.mount24({figura,contenedor,anterior,t,gk,puesto}))return}
 catch(error){console.warn('Ficha 3D no disponible. Se usará el uniforme del equipo.',error)}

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
 if(figura.podio){
  try{
   const ficha=await V24.pick24(t,figura.s.j,undefined,false)
   if(ficha){
    const {slot,mat}=await V24.loadProfile(ficha)
    const avatar=V24.player(slot===6,mat,slot)
    const cara=avatar.head.children[0]
    const bone=malla.skeleton.bones.find(b=>b.name==='Head')
    const geo=cara.geometry
    geo.computeBoundingBox()
    const size=geo.boundingBox.getSize(new THREE.Vector3())
    const mid=geo.boundingBox.getCenter(new THREE.Vector3())
    geo.translate(-mid.x,-mid.y,-mid.z)
    const xyz=geo.attributes.position
    for(let i=0;i<xyz.count;i++){
      const y=xyz.getY(i)/size.y+.5
      const u=Math.max(0,(y-.64)/.36)
      xyz.setX(i,xyz.getX(i)*(1-.17*u*u))
    }
    geo.computeBoundingSphere()
    cara.scale.set(.193/size.x,.261/size.y,.226/size.z)
    cara.position.set(0,1.694,.016)
    cara.material=cara.material.clone()
    cara.material.color.setScalar(.93)
    figura.cara=cara
    cara.material.onBeforeCompile=shader=>{
     shader.uniforms.pixelFace={value:new THREE.Vector2(1/cara.material.map.image.width,1/cara.material.map.image.height)}
     shader.fragmentShader='uniform vec2 pixelFace;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       vec2 dx=vec2(pixelFace.x*2.,0.);
       vec2 dy=vec2(0.,pixelFace.y*2.);
       vec4 src=texture2D(map,vUv);
       vec3 avg=.25*(texture2D(map,vUv+dx).rgb+texture2D(map,vUv-dx).rgb+texture2D(map,vUv+dy).rgb+texture2D(map,vUv-dy).rgb);
       src.rgb=clamp((src.rgb+clamp((src.rgb-avg)*.74,-.075,.075)-.45)*1.06+.45,0.,1.);
       diffuseColor*=mapTexelToLinear(src);
     `)
    }
    malla.add(cara);bone.attach(cara)
    avatar.root.traverse(o=>o.geometry?.dispose())
    figura.id24=ficha[0]
   }
  }catch(err){console.warn('Rostro de podio',err)}
 }
 malla.material=malla.material.clone();
 malla.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uni);
  shader.vertexShader='varying vec3 cuerpo;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cuerpo=position;');
  shader.fragmentShader='varying vec3 cuerpo;uniform float mangaPumas;uniform sampler2D frente,dorsal;uniform vec3 tonoBase, tonoShort, tonoMedias;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float y=cuerpo.y, x=abs(cuerpo.x);
 ${figura.id24?'if(y>1.609 && x<.19) discard;':''}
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
 malla.material.customProgramCacheKey=()=> (figura.id24?"rostro-":"base-")+(uniforme===uniformesLocales.sanfrancisco?"asf-celeste":uniforme===uniformesLocales.realfamily?'real-family-blanca':uniforme===uniformesLocales.soldadosdelamor?'manga-larga':'manga-corta');
 /* animación: Idle_Loop / Walk_Loop mezclados por peso */
 const mixer=new THREE.AnimationMixer(modelo),idle=mixer.clipAction(MODELO.clips[0]),walk=mixer.clipAction(MODELO.clips[1]);
 walk.timeScale=1.3;idle.play();walk.play();idle.setEffectiveWeight(1);walk.setEffectiveWeight(0);mixer.update(Math.random()*3);

  if(figura.desfile){
    contenedor.add(g);
    Object.assign(figura,{mixer,idle,walk});
    return;
  }
  if(figura.podio)g.scale.set(1,1,1);else g.scale.copy(anterior.scale);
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
 if(j.v24){j.actualizarModelo(dt);return}
 j.w+=((j.marcha?1:0)-j.w)*Math.min(1,dt*8);
 j.walk.setEffectiveWeight(j.w);j.idle.setEffectiveWeight(1-j.w);j.mixer.update(dt);
}
window.FutbolistasNL={V24,vestir,uniformeLocal,preparar,representante,animarFigura,numTex};
})();
