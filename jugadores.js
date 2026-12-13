const URL_JUGADORES = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=1940220650&single=true&output=csv";
const URL_EVENTOS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=645868286&single=true&output=csv";
const URL_PARTICIPACIONES = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=626975401&single=true&output=csv";
const URL_PARTIDOS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=1362473459&single=true&output=csv";

const SHEET_ID_EQUIPOS = "1BhDkqSWYzkahtaG19_uO28no5FQbQkDeomjZoMWBYfE";
const GID_EQUIPOS = "1894947293";
const URL_EQUIPOS_NL7 = `https://docs.google.com/spreadsheets/d/${SHEET_ID_EQUIPOS}/export?format=csv&gid=${GID_EQUIPOS}`;

let equiposID = {};
let logosEquipos = {};

async function cargarEquiposNL7() {
  const res = await fetch(URL_EQUIPOS_NL7);
  const txt = await res.text();
  const filas = txt.replace(/\r/g,'').trim().split("\n");
  const encabezado = filas[0].split(",").map(h => h.trim().toLowerCase());
  const colStatus = encabezado.indexOf("status");
  const idTmp = {}, logoTmp = {};
  for (let i = 1; i < filas.length; i++) {
    const c = filas[i].split(",");
    const id = c[0]?.trim();
    const nombre = c[1]?.trim();
    if (!id || !nombre) continue;
    const status = colStatus >= 0 ? (c[colStatus]?.trim().toLowerCase() || '') : '';
    if (status === 'baja') continue;
    idTmp[id] = nombre;
    logoTmp[id] = (c[4]?.trim() || c[3]?.trim() || '');
  }
  equiposID = idTmp;
  logosEquipos = logoTmp;
}

const PARTIDOS_BASE_ASISTENCIA = 13;
function porcentajeAsistencia(asistencias) {
  return Math.round((asistencias / PARTIDOS_BASE_ASISTENCIA) * 100) + '%';
}

// Compatibilidad con el HTML anterior al rediseño.
function prepararControlesJugadores() {
  const contenedor = document.querySelector('.contenedor-jugadores');
  const selector = document.getElementById('selector-equipo-jugador');
  if (!contenedor || !selector) return;
  let filtro = document.getElementById('filtro-equipo');
  if (!filtro) {
    filtro = document.createElement('div');
    filtro.id = 'filtro-equipo';
    filtro.hidden = true;
    const etiqueta = document.createElement('label');
    etiqueta.htmlFor = selector.id;
    etiqueta.textContent = 'Seleccionar equipo';
    const anterior = selector.closest('.card');
    contenedor.insertBefore(filtro, document.getElementById('lista-jugadores'));
    filtro.append(etiqueta, selector);
    if (anterior) anterior.remove();
  }
  if (!contenedor.querySelector('[data-jugadores-tab]')) {
    const tabs = document.createElement('div');
    tabs.className = 'jugadores-tabs';
    tabs.setAttribute('aria-label', 'Categorías de jugadores');
    tabs.innerHTML = '<button type="button" data-jugadores-tab="goleadores" aria-selected="true">Goleadores</button><button type="button" data-jugadores-tab="porteros" aria-selected="false">Porteros</button><button type="button" data-jugadores-tab="equipo" aria-selected="false">Por equipo</button>';
    contenedor.insertBefore(tabs, filtro);
  }
}
prepararControlesJugadores();

function tarjetaJugador(j, items) {
  return `<article class="pcard">
    <div class="pcard-header"><span class="pcard-equipo-nombre">${equiposID[Number(j.equipo)] || ''}</span><img class="pcard-logo-equipo" src="${logosEquipos[Number(j.equipo)] || j.logo}" alt="Escudo del equipo"></div>
    <div class="pcard-foto-wrap"><span class="pcard-numero">${j.numero ? '#' + j.numero : ''}</span><img src="${j.foto}" alt="${j.nombre}" class="pcard-foto-grande" onerror="this.onerror=null;this.src='${j.logo}';this.classList.add('pcard-foto-fallback')"></div>
    <div class="pcard-footer"><div class="pcard-nombre">${j.nombre}</div>${j.posicion ? `<span class="pcard-posicion">${j.posicion}</span>` : ''}</div>
    <div class="pcard-stats-left">${items.map(([l,v])=>`<div class="pcard-stat"><span class="pcard-val">${v}</span><span class="pcard-lbl">${l}</span></div>`).join('')}</div>
    <button type="button" class="pcard-ver-ficha">Ver ficha ↗</button>
  </article>`;
}
function playerCardHTML(j, goles, asistencias, amarillas, rojas) {
  return tarjetaJugador(j, [['Goles',goles],['Asistencia',porcentajeAsistencia(asistencias)],['🟨 Amarillas',amarillas],['🟥 Rojas',rojas]]);
}
function porteroCardHTML(j, asistencias, amarillas, rojas) {
  return tarjetaJugador(j, [['Goles recibidos',j.golesRecibidos],['Partidos',j.partidosJugados],['Promedio',j.promedio.toFixed(1)],['Asistencia',porcentajeAsistencia(asistencias)],['🟨 Amarillas',amarillas],['🟥 Rojas',rojas]]);
}
function jugadorCardHTML(j, goles, porcentaje, suspendido, golesRec, amarillas, rojas) {
  const esPortero = golesRec !== undefined && golesRec !== null;
  return tarjetaJugador(j, [[esPortero ? 'Goles recibidos' : 'Goles',esPortero ? golesRec : goles],['Asistencia',porcentaje],['🟨 Amarillas',amarillas||0],['🟥 Rojas',rojas||0],['Suspendido',suspendido]]);
}

(function() {
  if (document.getElementById("jugadores-card-style")) return;
  const style = document.createElement("style");
  style.id = "jugadores-card-style";
  style.textContent = `

    body { margin:0; background:#080f16; color:#edf3fc; font-family:Arial,sans-serif; }
    body > header { background:radial-gradient(ellipse at top,#193123,#0b1714); border-bottom:1px solid #293a28; padding:24px 16px; text-align:center; }
    header .logo-liga { width:80px; height:80px; object-fit:contain; }
    header h1 { font-size:clamp(25px,5vw,36px); color:#edf3fc; letter-spacing:3px; margin:10px 0; text-shadow:none; }
    header .subtitulo { color:#aebcae; margin:8px 0 18px; }
    header nav { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; }
    header nav a { color:#d0e8bd; background:#17261c; border:1px solid #34472c; padding:11px 16px; border-radius:10px; text-decoration:none; }
    .contenedor-jugadores { width:100%; max-width:1040px; margin:24px auto; padding:0 12px 32px; box-sizing:border-box; }
    .jugadores-tabs { display:flex; gap:5px; padding:5px; border:1px solid #28392b; border-radius:13px; background:#111f18; max-width:560px; margin:0 auto 22px; }
    .jugadores-tabs button { flex:1; min-width:0; padding:12px 6px; border:0; border-radius:9px; color:#b9c7b3; background:transparent; font:600 13px Arial; cursor:pointer; }
    .jugadores-tabs button[aria-selected=true] { background:#a7e267; color:#16240d; }
    #filtro-equipo { max-width:480px; margin:0 auto 18px; }
    #filtro-equipo label { display:block; color:#b9c7b3; margin-bottom:8px; }
    #selector-equipo-jugador { width:100%; box-sizing:border-box; padding:13px; font-size:16px; background:#132139; color:#edf3fc; border:1px solid #415571; border-radius:10px; }
    .pcards-section { margin-bottom:18px; }
    .pcards-title { font-size:18px; font-weight:700; color:#d8c58c; letter-spacing:1px; margin-bottom:10px; text-align:center; }
    .pcard { background:linear-gradient(150deg,#192f50,#0c1a30); border:1px solid #aa914e; border-radius:18px; overflow:hidden; width:100%; box-sizing:border-box; box-shadow:0 15px 36px #0005; }
    .pcard-header { display:flex; justify-content:space-between; align-items:center; gap:8px; padding:10px 16px; min-height:38px; border-bottom:1px solid #ffffff12; }
    .pcard-equipo-nombre { font-size:12px; color:#ddca92; text-transform:uppercase; letter-spacing:1px; overflow-wrap:anywhere; }
    .pcard-logo-equipo { width:36px; height:36px; object-fit:contain; }
    .pcard-foto-wrap { height:230px; position:relative; background:radial-gradient(ellipse,#355375,#10223c); }
    .pcard-numero { position:absolute; top:12px; left:14px; color:#fff; font-size:23px; font-weight:700; text-shadow:0 2px 5px #000; z-index:1; }
    .pcard-foto-grande { width:100%; height:100%; object-fit:contain; display:block; }
    .pcard-foto-fallback { padding:32px; box-sizing:border-box; }
    .pcard-footer { padding:13px 14px 8px; text-align:center; }
    .pcard-nombre { color:#f4f7ff; font-size:18px; font-weight:700; overflow-wrap:anywhere; line-height:1.25; }
    .pcard-posicion { display:inline-block; color:#b8e38f; font-size:12px; margin-top:6px; }
    .pcard-stats-left { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; padding:8px 14px 12px; }
    .pcard-stat { background:#ffffff07; border-radius:9px; padding:8px 3px; display:flex; flex-direction:column; align-items:center; gap:3px; text-align:center; }
    .pcard-lbl { font-size:11px; color:#bac9dd; }
    .pcard-val { font-size:23px; font-weight:700; color:#f4f7ff; }
    .pcard-ver-ficha { display:block; width:calc(100% - 28px); margin:0 14px 14px; padding:12px; border:0; border-radius:9px; background:#a7e267; color:#17240e; font-size:14px; font-weight:700; cursor:pointer; }
    .pj-carrusel-wrap { position:relative; width:100%; max-width:960px; margin:auto; height:690px; overflow:hidden; touch-action:pan-y; }
    .pj-slide { position:absolute; top:50%; left:50%; width:300px; transition:transform .4s,opacity .4s,filter .4s; transform:translate(-50%,-50%) scale(.4); opacity:0; pointer-events:none; filter:brightness(.45); }
    .pj-slide.pj-c { transform:translate(-50%,-50%); opacity:1; z-index:5; pointer-events:auto; filter:none; }
    .pj-slide.pj-l1 { transform:translate(calc(-50% - 245px),-50%) scale(.76); opacity:.65; z-index:4; pointer-events:auto; }
    .pj-slide.pj-r1 { transform:translate(calc(-50% + 245px),-50%) scale(.76); opacity:.65; z-index:4; pointer-events:auto; }
    .pj-slide.pj-l2 { transform:translate(calc(-50% - 390px),-50%) scale(.55); opacity:.3; z-index:3; }
    .pj-slide.pj-r2 { transform:translate(calc(-50% + 390px),-50%) scale(.55); opacity:.3; z-index:3; }
    .pj-flecha { position:absolute; top:50%; transform:translateY(-50%); width:44px; height:44px; border:1px solid #66834b; border-radius:50%; color:#d3efb5; background:#132518ed; font-size:22px; cursor:pointer; z-index:10; }
    .pj-fl { left:3px; } .pj-fr { right:3px; }
    .pj-dots { display:flex; justify-content:center; flex-wrap:wrap; gap:2px; }
    .pj-dot { width:28px; height:28px; border:0; background:transparent; cursor:pointer; padding:9px; }
    .pj-dot:after { content:''; display:block; width:8px; height:8px; border-radius:50%; background:#4c5a4c; }
    .pj-dot.pj-on:after { background:#a7e267; }
    .fls-top { text-align:center; } .fls-nombre { display:block; font-size:19px; color:#fff; }
    .fls-equipo { color:#ddca92; text-align:center; margin:8px 0 12px; }
    .fls-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
    .fls-item { display:flex; flex-direction:column; align-items:center; gap:5px; padding:8px; background:#ffffff07; border-radius:8px; }
    [hidden] { display:none !important; }
    @media(max-width:600px) {
      body > header { padding:18px 12px; } header .logo-liga { width:65px; height:65px; }
      .contenedor-jugadores { margin-top:18px; padding-left:6px; padding-right:6px; }
      .pj-slide { width:min(300px,calc(100vw - 88px)); }
      .pj-slide:not(.pj-c) { opacity:0; pointer-events:none; }
      .pcard-foto-wrap { height:215px; } .pcard-nombre { font-size:17px; }
      .pj-carrusel-wrap { height:700px; }
    }
    @media(prefers-reduced-motion:reduce) { .pj-slide { transition:none; } }

  `;
  document.head.appendChild(style);
})();

// ===== HELPER: crear carrusel generico =====
function crearCarrusel(containerId, cardsHTML, statsArr) {
  const wrap = document.getElementById(containerId);
  fichasNL[containerId] = statsArr;
  if (!cardsHTML.length) {
    wrap.innerHTML = '<p style="color:rgba(255,255,255,0.4);text-align:center;padding:20px;">Sin datos disponibles</p>';
    return;
  }

  let activo = 0;
  const total = cardsHTML.length;

  const slidesHTML = cardsHTML.map((html, i) => `<div class="pj-slide" data-idx="${i}">${html}</div>`).join('');
  const dotsHTML = cardsHTML.map((_, i) => `<button type="button" aria-label="Ver jugador ${i+1}" class="pj-dot${i===0?' pj-on':''}" data-idx="${i}"></button>`).join('');

  wrap.innerHTML = `
    <div class="pj-carrusel-wrap">
      ${slidesHTML}
      ${total > 1 ? `<button type="button" class="pj-flecha pj-fl" aria-label="Jugador anterior">&#8592;</button><button type="button" class="pj-flecha pj-fr" aria-label="Siguiente jugador">&#8594;</button>` : ''}
    </div>
    ${total > 1 ? `<div class="pj-dots">${dotsHTML}</div>` : ''}
  `;

  const slides = wrap.querySelectorAll('.pj-slide');
  const dots = wrap.querySelectorAll('.pj-dot');

  function actualizar() {
    slides.forEach((slide, i) => {
      slide.className = 'pj-slide';
      slide.inert = i !== activo;
      const diff = ((i - activo) % total + total) % total;
      let cls = '';
      if (diff === 0) cls = 'pj-c';
      else if (diff === 1) cls = 'pj-r1';
      else if (diff === 2) cls = 'pj-r2';
      else if (diff === total - 1) cls = 'pj-l1';
      else if (diff === total - 2) cls = 'pj-l2';
      if (cls) slide.classList.add(cls);
    });
    dots.forEach((d, i) => d.classList.toggle('pj-on', i === activo));
  }

  function mover(dir) {
    activo = ((activo + dir) % total + total) % total;
    actualizar();
  }

  slides.forEach((slide, i) => {
    slide.querySelector('.pcard-ver-ficha').addEventListener('click', e => {
      e.stopPropagation();
      abrirFotoCompleta(containerId, i);
    });
    slide.addEventListener('click', e => {
      if (!slide.classList.contains('pj-c')) {
        activo = i;
        actualizar();
      }
    });
    slide.addEventListener('dblclick', e => {
      const img = slide.querySelector('.pcard-foto-grande');
      if (img) abrirFotoCompleta(containerId, i);
    });
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { activo = i; actualizar(); });
  });

  const flIzq = wrap.querySelector('.pj-fl');
  const flDer = wrap.querySelector('.pj-fr');
  if (flIzq) flIzq.addEventListener('click', () => mover(-1));
  if (flDer) flDer.addEventListener('click', () => mover(1));

  // Swipe
  let touchStartX = 0;
  const carruselWrap = wrap.querySelector('.pj-carrusel-wrap');
  carruselWrap.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
  carruselWrap.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) mover(diff > 0 ? 1 : -1);
  });

  actualizar();
}

function statsFicha(j, items) {
  return { jugador: j, nombre: j.nombre, posicion: j.posicion, equipo: equiposID[Number(j.equipo)] || '', items };
}

const fichasNL = {};
// Ajustes por imagen, incluidos los uniformes de portero.
const coloresNL = {
  "https://i.imgur.com/AQI1Xrh.png": "465161 db1646",
  "https://i.imgur.com/WqN4dd3.png": "087571 ec9161",
  "https://i.imgur.com/MmMPdSI.png": "164491 bdcaf1",
  "https://i.imgur.com/IKsHER9.png": "ba1639 119867",
  "https://i.imgur.com/i4Jo9ML.png": "164491 bdcaf1",
  "https://i.imgur.com/91LTpHx.png": "00ac65 1e4190",
  "https://i.imgur.com/Osx3S91.png": "8997b4 324484",
  "https://i.imgur.com/EQAfs6O.png": "b11140 dfbd87",
  "https://i.imgur.com/alaDvjs.png": "223fa1 e51c44",
  "https://i.imgur.com/DM5peTr.png": "223fa1 e51c44",
  "https://i.imgur.com/pmtgNxa.png": "343844 e8ae37",
  "https://i.imgur.com/zqeaL5I.png": "008465 d22037",
  "https://i.imgur.com/khTpZLG.png": "455170 e41d33",
  "https://i.imgur.com/jk6zT46.png": "008465 d22037"
};
function detectarColoresNL(src, aplicar) {
  if (coloresNL[src]) return aplicar(coloresNL[src]);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 48;
      const ctx = canvas.getContext('2d');
      // Muestrear la camiseta sin tomar el rostro ni los bordes.
      ctx.drawImage(img,img.width*.18,img.height*.38,img.width*.64,img.height*.49,0,0,48,48);
      const px = ctx.getImageData(0,0,48,48).data;
      const bins = new Map();
      for(let k=0;k<px.length;k+=4){
        if(px[k+3]<160) continue;
        const rgb = Array.from(px.slice(k,k+3));
        const key = rgb.map(v=>v>>6).join('');
        const bin = bins.get(key) || {n:0,rgb:[0,0,0]};
        bin.n++;
        rgb.forEach((v,c)=>bin.rgb[c]+=v);
        bins.set(key,bin);
      }
      const tones = [...bins.values()].sort((a,b)=>b.n-a.n)
        .map(b=>b.rgb.map(v=>Math.round(v/b.n)));
      if(!tones.length) return;
      const a = tones[0], b = tones.find(t=>Math.hypot(...t.map((v,k)=>v-a[k]))>110) || a;
      const hex = t=>t.map(v=>Math.round(36+v*.64).toString(16).padStart(2,'0')).join('');
      aplicar(coloresNL[src] = hex(a)+' '+hex(b));
    } catch { /* Conservar el fondo base si el servidor impide leer píxeles. */ }
  };
  img.src = src;
}

function abrirFotoCompleta(containerId, index) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
*{box-sizing:border-box}dialog{margin:0;background:#06080f;color:white;font:16px Arial,sans-serif}dialog:before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse at 43% 48%,var(--a),transparent 57%),radial-gradient(ellipse at 68% 65%,var(--b),transparent 48%),linear-gradient(#070913,#06060a);opacity:.77;z-index:-2}
header,nav,footer,.club,main,section{display:flex;align-items:center}header,footer{justify-content:space-between;padding:3vh 5vw}strong,h1,h2,big,b{font-weight:1000;font-style:italic;text-transform:uppercase}strong{font-size:24px;letter-spacing:-1px}small,footer,#pos{font-size:12px;text-transform:uppercase;letter-spacing:2px}nav{border:1px solid #ffffff38;border-radius:40px;padding:4px;background:#05060955}button{border:none;border-radius:30px;padding:12px 18px;font:bold 14px Arial;background:transparent;color:white;cursor:pointer}button:hover{background:#ffffff26}button.on{background:white;color:#111}
main{position:relative;min-height:75svh;justify-content:space-between;padding:0 8vw;isolation:isolate;overflow:hidden}article,aside{width:28%;z-index:1;text-shadow:0 2px 9px #0007}.club{font-size:clamp(15px,1.5vw,27px);gap:12px;margin-bottom:4vh}#logo{width:5vw;height:6vw;object-fit:contain}h1{font-size:clamp(25px,4vw,82px);line-height:1;letter-spacing:-.045em;overflow-wrap:anywhere;margin:15px 0}big{font-size:5vw;color:transparent;-webkit-text-stroke:1.5px white}h2{font-size:2vw}section{justify-content:space-between;padding:15px 0;border-bottom:1px solid #ffffff42;font-size:clamp(15px,1.4vw,26px)}section b{font-size:1.55em}aside{padding:2vw;border-radius:20px;background:#07091566}p{font-size:13px;margin-bottom:0}
figure{margin:0;position:relative;width:44%;height:71svh;display:grid;place-items:center;perspective:950px;touch-action:pan-y;cursor:grab;user-select:none}figure:active{cursor:grabbing}figure img{position:absolute;object-fit:contain;pointer-events:none}#mark{width:125%;height:100%;opacity:.19;filter:grayscale(1);z-index:-1}#player{width:94%;height:82%;top:4%;filter:drop-shadow(0 20px 18px #0009)}figure:after{content:'';position:absolute;width:84%;height:6%;bottom:9%;border-radius:100%;border:1px solid #fffd;box-shadow:0 0 23px var(--b),inset 0 0 16px var(--b);background:radial-gradient(#000b,transparent 65%);z-index:-1}figcaption{position:absolute;bottom:1%;font-size:14px}
.arrow{position:absolute;top:46%;width:44px;height:44px;border:1px solid #fff9;padding:0;font:32px/1 Arial;background:#05061050;z-index:3}#prev{left:2%}#next{right:2%}footer button{border:1px solid #fff6}#count{font-size:16px}
@media(max-width:800px){header{flex-wrap:wrap;gap:14px;padding:16px 5vw}nav{order:3;width:100%}nav button{flex:1;font-size:12px;padding:10px 4px}main{flex-direction:column;padding:0 5vw;min-height:0}article,aside{width:100%}article{text-align:center}.club{justify-content:center;margin:0 0 6px}#logo{width:37px;height:40px}h1{display:inline;font-size:clamp(20px,5.6vw,36px)}big{font-size:6vw;margin-left:10px}#pos{display:block;margin-bottom:4px;font-size:10px}figure{width:82%;height:43svh;min-height:270px}.arrow{top:43%}aside{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;padding:6px 14px;margin-top:12px}h2{display:none}section{font-size:13px;padding:8px 0}aside p{grid-column:1/-1}footer{font-size:10px;letter-spacing:1px;padding:16px 5vw}footer button{font-size:12px;padding:10px}strong{font-size:20px}}

dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;isolation:isolate;overflow:auto}
dialog::backdrop{background:#06080f}
#close,select{background:#151925;color:white;border:1px solid #fff5;border-radius:24px;padding:10px 15px}
select{display:block;margin:auto;max-width:84%} [hidden]{display:none!important}
header,footer{padding-block:12px}section{padding:10px 0}
@media(max-width:800px){select{margin-bottom:10px}section{font-size:12px;gap:4px}aside{gap:0 10px}}
</style>
<dialog aria-label="Ficha del jugador"><header><strong>Next Level</strong><nav><button>Por equipo</button><button>Goleadores</button><button>Porteros</button></nav><button id="close" aria-label="Cerrar ficha" autofocus>✕</button></header><select aria-label="Equipo" id="teams"></select>
<main><button class=arrow id=prev aria-label=Anterior>‹</button><article><div class=club><img id=logo alt=""><b id=club></b></div><span id=pos></span><h1 id=nombre></h1><big id=num></big></article>
<figure id=stage><img id=mark alt=""><img id=player alt=""><figcaption>↔ &nbsp; Arrastra para girar</figcaption></figure><aside><h2>Estadísticas</h2><div id=stats style="display:contents"></div></aside><button class=arrow id=next aria-label=Siguiente>›</button></main>
<footer><span>Fútbol 7</span><span id=count></span><button id=pause></button></footer>
</dialog>`;
  const $ = id=>root.getElementById(id);
  const dialog = root.querySelector('dialog'), tabs = root.querySelectorAll('nav button');
  const stage = $('stage'), photo = $('player'), selector = $('teams');
  const ids = ['carrusel-equipo','carrusel-goleadores','carrusel-porteros'];
  const original = document.getElementById('selector-equipo-jugador');
  let group = ids.indexOf(containerId), i = index, list = fichasNL[containerId];
  let angle=0, phase=0, drag=null, frame, last=performance.now(), revision=0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let auto = !reduced;
  const previousOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  for(const option of original.options) if(option.value) selector.add(new Option(option.text,option.value));
  selector.value = group===0 ? original.value : list[i].jugador.equipo;
  if(selector.selectedIndex<0) selector.selectedIndex=0;

  function show(){
    const token = ++revision;
    tabs.forEach((tab,k)=>tab.classList.toggle('on',group===k));
    selector.hidden = group!==0;
    for(const id of ['prev','next']) $(id).hidden=list.length<2;
    if(!list.length){
      $('nombre').textContent='Sin jugadores';
      for(const id of ['club','pos','num','stats','count']) $(id).textContent='';
      for(const id of ['logo','mark','player','stage']) $(id).hidden=true;
      return;
    }
    i=(i+list.length)%list.length;
    const {jugador:j,equipo,items}=list[i];
    const logo=logosEquipos[j.equipo]||j.logo;
    const src=j.foto||logo;
    function paint(pair){
      if(token!==revision)return;
      const [a,b]=pair.split(' ');
      dialog.style.setProperty('--a','#'+a);
      dialog.style.setProperty('--b','#'+b+'a8');
    }
    paint('27466a 396553');
    if(src) detectarColoresNL(src,paint);
    for(const id of ['logo','mark','player']){
      const el=$(id);
      el.hidden=false;
      el.onerror=()=>{
        el.onerror=()=>{el.hidden=true};
        if(id==='player' && logo && src!==logo) el.src=logo;
        else el.hidden=true;
      };
      el.src=id==='player'?src:logo;
    }
    stage.hidden=false;
    photo.alt=j.nombre;
    $('nombre').textContent=j.nombre;
    $('num').textContent=j.numero?'#'+j.numero:'';
    $('club').textContent=equipo;
    $('pos').textContent=(group?'Puesto '+(i+1)+' · ':'')+(j.posicion||'Jugador');
    $('stats').replaceChildren();
    for(const item of items){
      const row=document.createElement('section'), value=document.createElement('b');
      const key=item.l.replace(/^[^A-Z]+/i,'').toLowerCase();
      row.textContent=({'gol rec':'Goles recibidos',pj:'Partidos',prom:'Promedio'})[key]||key.charAt(0).toUpperCase()+key.slice(1);
      value.textContent=item.v;
      row.append(value);
      $('stats').append(row);
    }
    if(items.some(item=>item.l.includes('GOL REC'))){
      const note=document.createElement('p');
      note.textContent='Goles recibidos y partidos del equipo.';
      $('stats').append(note);
    }
    $('count').textContent=(i+1)+' / '+list.length;
    angle=phase=0;
    drag=null;
    if(!reduced) photo.animate([{opacity:0,translate:'40px'},{opacity:1,translate:'0px'}],{duration:400});
  }
  function switchGroup(k){
    group=k;
    if(k===0){
      original.value=selector.value;
      original.dispatchEvent(new Event('change'));
    }
    document.querySelectorAll('[data-jugadores-tab]').forEach(tab=>{if(tab.dataset.jugadoresTab===ids[k].slice(9))tab.click()});
    list=fichasNL[ids[k]]||[];
    i=0;
    show();
  }
  tabs.forEach((tab,k)=>tab.onclick=()=>switchGroup(k));
  selector.onchange=()=>switchGroup(0);
  $('prev').onclick=()=>{i--;show()};
  $('next').onclick=()=>{i++;show()};
  dialog.onkeydown=e=>{
    if(e.target===selector)return;
    if(e.key==='ArrowRight')$('next').click();
    if(e.key==='ArrowLeft')$('prev').click();
  };
  $('close').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    cancelAnimationFrame(frame);
    document.documentElement.style.overflow=previousOverflow;
    host.remove();
  };
  function label(){$('pause').textContent=auto?'Ⅱ  Pausar giro':'▷  Activar giro'}
  $('pause').onclick=()=>{auto=!auto;label()};
  stage.onpointerdown=e=>{drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId)};
  stage.onpointermove=e=>{if(drag)angle=Math.max(-54,Math.min(54,drag[1]+(e.clientX-drag[0])*.35))};
  stage.onlostpointercapture=()=>drag=null;
  function loop(t){
    const dt=Math.min(50,t-last);
    last=t;
    if(auto&&!drag){
      phase+=dt*.00082;
      angle+=(25*Math.sin(phase)-angle)*dt*.006;
    }
    photo.style.transform='translateY('+4*Math.sin(phase*2)+'px) rotateY('+angle+'deg)';
    frame=requestAnimationFrame(loop);
  }
  show();
  label();
  dialog.showModal();
  frame=requestAnimationFrame(loop);
}

async function cargarJugadores() {
  await cargarEquiposNL7();

  const [resJ, resE, resP, resPart] = await Promise.all([
    fetch(URL_JUGADORES), fetch(URL_EVENTOS),
    fetch(URL_PARTICIPACIONES), fetch(URL_PARTIDOS)
  ]);
  const [txtJ, txtE, txtP, txtPart] = await Promise.all([
    resJ.text(), resE.text(), resP.text(), resPart.text()
  ]);

  const jugadoresFilas = txtJ.replace(/\r/g,'').trim().split("\n");
  const eventosFilas   = txtE.replace(/\r/g,'').trim().split("\n");
  const partFilas      = txtP.replace(/\r/g,'').trim().split("\n");
  const partidosFilas  = txtPart.replace(/\r/g,'').trim().split("\n");

  function camposJugador(linea) {
    const campos = [];
    let valor = '', comillas = false;
    for (let i=0; i<linea.length; i++) {
      const ch=linea[i];
      if (ch === '"') {
        if (comillas && linea[i+1] === '"') { valor += ch; i++; }
        else comillas = !comillas;
      } else if (ch === ',' && !comillas) { campos.push(valor.trim()); valor=''; }
      else valor+=ch;
    }
    campos.push(valor.trim());
    return campos;
  }
  const estadoJugador = camposJugador(jugadoresFilas[0]).findIndex(h=>/^(satus|status|estatus|estado)$/i.test(h));
  const jugadores = [];
  for (let i = 1; i < jugadoresFilas.length; i++) {
    const c = camposJugador(jugadoresFilas[i]);
    if (/^baja$/i.test(c[estadoJugador] || '')) continue;
    if (!c[1]?.trim()) continue;
    jugadores.push({
      id: c[0]?.trim(), nombre: c[1]?.trim(), equipo: c[2]?.trim(),
      numero: c[3]?.trim(), posicion: c[4]?.trim() || '',
      logo: c[5]?.trim(), foto: c[6]?.trim() ? c[6].trim() : c[7]?.trim()
    });
  }

  const golesMap = {}, amarillasMap = {}, rojasMap = {};
  eventosFilas.slice(1).forEach(f => {
    const e = f.split(",");
    const id = e[2]?.trim(), tipo = e[3]?.trim();
    if (!id) return;
    if (tipo === "Gol")      golesMap[id]     = (golesMap[id]     || 0) + 1;
    if (tipo === "Amarilla") amarillasMap[id] = (amarillasMap[id] || 0) + 1;
    if (tipo === "Roja")     rojasMap[id]     = (rojasMap[id]     || 0) + 1;
  });

  const asistMap = {};
  const asistenciasContadas = new Set();
  partFilas.slice(1).forEach(f => {
    const p = f.split(",");
    const id = p[4]?.trim();
    const partido = p[1]?.trim();
    if (!partido || !id || p[5]?.trim() !== "TRUE") return;
    const clave = JSON.stringify([id, partido]);
    if (asistenciasContadas.has(clave)) return;
    asistenciasContadas.add(clave);
    asistMap[id] = (asistMap[id] || 0) + 1;
  });

  const golesRecibidosMap = {}, partidosEquipoMap = {}, partidosInfo = {};
  partidosFilas.slice(1).forEach(f => {
    const p = f.replace(/\r/g,'').split(",");
    if (p[6]?.trim() !== "Jugado") return;
    const idP = p[0]?.trim();
    const eqL = p[2]?.trim(), eqV = p[3]?.trim();
    const gL = parseInt(p[4]?.trim()) || 0, gV = parseInt(p[5]?.trim()) || 0;
    if (idP) partidosInfo[idP] = { eqL, eqV, gL, gV };
    if (eqL) {
      golesRecibidosMap[eqL] = (golesRecibidosMap[eqL] || 0) + gV;
      partidosEquipoMap[eqL] = (partidosEquipoMap[eqL] || 0) + 1;
    }
    if (eqV) {
      golesRecibidosMap[eqV] = (golesRecibidosMap[eqV] || 0) + gL;
      partidosEquipoMap[eqV] = (partidosEquipoMap[eqV] || 0) + 1;
    }
  });


  const goleadores = jugadores
    .filter(j => j.nombre !== "Penal" && j.nombre !== "Default" && j.nombre !== "Autogol")
    .filter(j => (golesMap[j.id] || 0) > 0)
    .sort((a, b) => (golesMap[b.id] || 0) - (golesMap[a.id] || 0))
    .slice(0, 5);

  const porteros = jugadores
    .filter(j => j.posicion === "Portero" && j.nombre !== "Penal" && j.nombre !== "Default")
    .map(j => {
      // A cada portero se le asignan TODOS los goles que recibió su equipo
      const rec = golesRecibidosMap[j.equipo] || 0;
      const pj  = partidosEquipoMap[j.equipo] || 0;
      return { ...j, golesRecibidos: rec, partidosJugados: pj, promedio: pj ? rec / pj : 0 };
    })
    .filter(j => j.partidosJugados > 0)   // sin partidos jugados no entra al ranking
    .sort((a, b) => a.golesRecibidos - b.golesRecibidos || a.promedio - b.promedio || b.partidosJugados - a.partidosJugados)
    .slice(0, 5);

  const htmlGolArr = goleadores.map(j => playerCardHTML(j,
    golesMap[j.id] || 0, asistMap[j.id] || 0,
    amarillasMap[j.id] || 0, rojasMap[j.id] || 0
  ));

  const htmlPortArr = porteros.map(j => porteroCardHTML(j, asistMap[j.id] || 0, amarillasMap[j.id] || 0, rojasMap[j.id] || 0));

  // Estadisticas que se ven al dar doble clic a la tarjeta
  const statsGolArr = goleadores.map(j => statsFicha(j, [
    { l: '⚽ GOLES', v: golesMap[j.id] || 0 }, { l: 'Asistencia', v: porcentajeAsistencia(asistMap[j.id] || 0) },
    { l: '🟡 AMARILLAS', v: amarillasMap[j.id] || 0 }, { l: '🔴 ROJAS', v: rojasMap[j.id] || 0 }
  ]));
  const statsPortArr = porteros.map(j => statsFicha(j, [
    { l: '🥅 GOL REC', v: j.golesRecibidos }, { l: '🧤 PJ', v: j.partidosJugados }, { l: '📊 PROM', v: j.promedio.toFixed(1) }, { l: 'Asistencia', v: porcentajeAsistencia(asistMap[j.id] || 0) },
    { l: '🟡 AMARILLAS', v: amarillasMap[j.id] || 0 }, { l: '🔴 ROJAS', v: rojasMap[j.id] || 0 }
  ]));

  const listaJugadores = document.getElementById("lista-jugadores");

  listaJugadores.innerHTML = `
    <div id="tops-section">
      <div class="pcards-section">
        <div class="pcards-title">⚽ Top 5 Goleadores</div>
        <div id="carrusel-goleadores"></div>
      </div>
      <div class="pcards-section">
        <div class="pcards-title">🧤 Top 5 Porteros</div>
        <div id="carrusel-porteros"></div>
      </div>
    </div>
    <div id="equipo-jugadores-section" style="display:none;">
      <div class="pcards-section">
        <div class="pcards-title" id="titulo-equipo-jugadores">Jugadores</div>
        <div id="carrusel-equipo"></div>
      </div>
    </div>
  `;

  crearCarrusel('carrusel-goleadores', htmlGolArr, statsGolArr);
  crearCarrusel('carrusel-porteros', htmlPortArr, statsPortArr);

  const tabs = document.querySelectorAll('[data-jugadores-tab]');
  let tabActual = 'goleadores';
  function mostrarTab(nombre) {
    tabActual = nombre;
    tabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.jugadoresTab === nombre)));
    document.getElementById('filtro-equipo').hidden = nombre !== 'equipo';
    document.getElementById('tops-section').style.display = nombre === 'equipo' ? 'none' : 'block';
    document.getElementById('carrusel-goleadores').parentElement.hidden = nombre !== 'goleadores';
    document.getElementById('carrusel-porteros').parentElement.hidden = nombre !== 'porteros';
    document.getElementById('equipo-jugadores-section').style.display = nombre === 'equipo' && document.getElementById('selector-equipo-jugador').value ? 'block' : 'none';
  }
  tabs.forEach(b => b.addEventListener('click', () => mostrarTab(b.dataset.jugadoresTab)));
  mostrarTab(tabActual);

  // Selector equipo
  const selector = document.getElementById("selector-equipo-jugador");
  Object.entries(equiposID).forEach(([id, nombre]) => {
    selector.innerHTML += `<option value="${id}">${nombre}</option>`;
  });

  function mostrarJugadoresEquipo(soloGoleadores = false, jugadorID = null) {
    const equipoID = selector.value;
    const tops = document.getElementById("tops-section");
    const equipoSection = document.getElementById("equipo-jugadores-section");

    if (!equipoID) {
      tops.style.display = 'none';
      equipoSection.style.display = 'none';
      return;
    }

    tops.style.display = 'none';
    equipoSection.style.display = 'block';

    document.getElementById('titulo-equipo-jugadores').textContent = '👕 ' + (equiposID[equipoID] || 'Jugadores');

    const lista = jugadores.filter(j =>
      j.equipo === equipoID && (!jugadorID || j.id === jugadorID) &&
      j.nombre !== "Penal" && j.nombre !== "Default" && j.nombre !== "Autogol"
    );

    if (soloGoleadores) {
      const goleadoresEquipo = lista.filter(j => golesMap[j.id] > 0)
        .sort((a, b) => golesMap[b.id] - golesMap[a.id] || a.nombre.localeCompare(b.nombre, 'es'));
      const titulo = document.getElementById('titulo-equipo-jugadores');
      titulo.textContent = '⚽ Goleadores · ' + equiposID[equipoID];
      crearCarrusel('carrusel-equipo', goleadoresEquipo.map(j =>
        playerCardHTML(j, golesMap[j.id], asistMap[j.id] || 0, amarillasMap[j.id] || 0, rojasMap[j.id] || 0)
      ), goleadoresEquipo.map(j => statsFicha(j, [{ l: '⚽ GOLES', v: golesMap[j.id] }])));
      requestAnimationFrame(() => titulo.scrollIntoView({ block: 'start' }));
      return;
    }

    const htmlEquipoArr = [], statsEquipoArr = [];
    lista.forEach(j => {
      const goles = golesMap[j.id] || 0;
      const rojas = rojasMap[j.id] || 0;
      const amarillas = amarillasMap[j.id] || 0;
      const asist = asistMap[j.id] || 0;
      const porcentaje = porcentajeAsistencia(asist);
      const suspendido = rojas > 0 ? "Sí" : "No";
      // Si es portero, se le cargan todos los goles que recibió su equipo (misma regla que el Top 5 Porteros)
      const golesRec = j.posicion === "Portero" ? (golesRecibidosMap[j.equipo] || 0) : null;
      htmlEquipoArr.push(jugadorCardHTML(j, goles, porcentaje, suspendido, golesRec, amarillas, rojas));
      statsEquipoArr.push(statsFicha(j, [
        golesRec !== null ? { l: '🥅 GOL REC', v: golesRec } : { l: '⚽ GOLES', v: goles },
        ...(golesRec !== null ? [{ l: '🧤 PJ', v: partidosEquipoMap[j.equipo] || 0 }] : []),
        { l: '🎯 ASISTENCIA', v: porcentaje },
        { l: '🟡 AMARILLAS', v: amarillas },
        { l: '🔴 ROJAS', v: rojas },
        { l: '⛔ SUSPENDIDO', v: suspendido }
      ]));
    });

    crearCarrusel('carrusel-equipo', htmlEquipoArr, statsEquipoArr);
    if (jugadorID) {
      const titulo = document.getElementById('titulo-equipo-jugadores');
      titulo.textContent = lista[0].nombre + ' · ' + equiposID[equipoID];
      requestAnimationFrame(() => titulo.scrollIntoView({ block: 'start' }));
    }
  }

  selector.addEventListener('change', () => mostrarJugadoresEquipo());
  const parametros = new URLSearchParams(location.search);
  const nombreSolicitado = parametros.get('equipo');
  const jugadorSolicitado = parametros.get('jugador');
  const ficha = jugadorSolicitado && jugadores.find(j => j.id === jugadorSolicitado &&
    equiposID[j.equipo] && !/^(penal|default|autogol)$/i.test(j.nombre));
  if (ficha) {
    selector.value = ficha.equipo;
    mostrarTab('equipo');
    mostrarJugadoresEquipo(false, ficha.id);
  } else if (nombreSolicitado) {
    const normalizar = nombre => nombre.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const clave = normalizar(nombreSolicitado);
    const coincidencias = Object.entries(equiposID).filter(([, nombre]) => clave && normalizar(nombre) === clave);
    if (coincidencias.length === 1) {
      selector.value = coincidencias[0][0];
      mostrarTab('equipo');
      mostrarJugadoresEquipo(true);
    }
  }
}

cargarJugadores();

