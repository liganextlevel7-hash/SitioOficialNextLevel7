const claveNL=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function horarioNL(f){
 const campos=Object.entries(f).map(([k,v])=>[claveNL(k),String(v||'').trim()])
 const buscar=re=>campos.find(([k,v])=>re.test(k)&&v)?.[1]||''
 const fecha=buscar(/^fecha(partido|juego|programada|hora|yhora)?$/)
 const hora=buscar(/^(hora(inicio|partido|juego|programada|delpartido|rio)?|inicio)$/)
 const raw=hora||fecha
 const m=raw.match(/(?:^|[ T])(\d{1,2}):(\d\d)(?::\d\d)?\s*([ap])?/i)
 let min=1440
 if(m&&+m[1]<24&&+m[2]<60)min=(m[3]?+m[1]%12+(/^p/i.test(m[3])?12:0):+m[1])*60+ +m[2]
 else if(/^0[.,]\d+$/.test(hora))min=Math.round(Number(hora.replace(',','.'))*1440)
 return {Fecha:fecha.split(/[ T](?=\d{1,2}:)/)[0],Hora:min<1440?String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0'):''}
}

function agendaNL(f){
 const {Fecha,Hora}=horarioNL(f)
 return [Fecha,Hora].filter(Boolean).join(' · ')
}

// Solo lecturas públicas de las hojas. Nunca almacenar accesos ni confirmaciones.
async function nlHoja(url,opciones){
 const guardar=/[?&]gid=(979195152|1894947293|1362473459|1783955716)(&|$)/.test(url) && !opciones;
 const clave='nl7-v1:'+url;
 const copia=csv=>({ok:true,status:200,text:async()=>csv});
 if(guardar)try{
   const d=JSON.parse(sessionStorage.getItem(clave));
   if(d && Date.now()>=d.fecha && Date.now()-d.fecha<60000 && typeof d.csv==='string')return copia(d.csv);
 }catch(e){}
 const ctrl=typeof AbortController==='function'?new AbortController():null;
 const config=Object.assign({},opciones);
 if(ctrl)config.signal=ctrl.signal;
 let reloj;
 try{
   const texto=await Promise.race([
     fetch(url,config).then(r=>{if(!r.ok)throw Error('Hoja no disponible');return r.text()}),
     new Promise((_,fallo)=>{reloj=setTimeout(()=>{fallo(Error('La consulta tardó demasiado. Vuelve a intentarlo.'));if(ctrl)ctrl.abort()},18000)})
   ]);
   if(/^\s*</.test(texto)||!texto.includes(','))throw Error('La hoja no devolvió datos válidos');
   if(guardar)try{sessionStorage.setItem(clave,JSON.stringify({fecha:Date.now(),csv:texto}))}catch(e){}
   return copia(texto);
 }finally{clearTimeout(reloj)}
}
/* Los cruces, marcadores y ganadores se leen de la hoja de Liguilla; no se calculan ni se escriben. */
(()=>{
'use strict';
const URL_LIGUILLA='https://docs.google.com/spreadsheets/d/e/2PACX-1vRs55yHIAY-lWfU6XccheWIPHUjF4aRue0jy68FbZ9fNtPJfeO1glwsWI46cWv-6cxXy2slGty-DgMd/pub?gid=1783955716&single=true&output=csv';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),norm=v=>String(v??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esPD=v=>!norm(v)||['tbd','por definir','por confirmar','pendiente','-'].includes(norm(v))||/^p+or\s+definir$/.test(norm(v));
function csv(text){const rows=[];let f='',row=[],q=false;for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);if(row.some(x=>x.trim()))rows.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);rows.push(row)}const h=(rows.shift()||[]).map(k=>norm(k.replace(/^\uFEFF/,'')));return rows.map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||'').trim()])));}
function adaptar(r){return {id:r.id_liguilla,ronda:r.ronda,idLocal:r.id_local,equipoLocal:r.equipo_local,golesLocal:r.goles_local,idVisita:r.id_visita,equipoVisita:r.equipo_visita,golesVisita:r.goles_visita,ganador:r.ganador,urlLocal:r.url_local,urlVisita:r.url_visita,rankingLocal:r.ranking_local,rankingVisita:r.ranking_lvisita||r.ranking_visita,estado:r.estado,fecha:agendaNL(r)};}
let partidos=[],solicitud=0;
const nombre=v=>esPD(v)?'Por definir':String(v).trim();
function urlSegura(v){try{const u=new URL(String(v||'').trim());return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(e){return '';}}
function escudo(nom,url){const src=!esPD(nom)&&urlSegura(url);return src?`<img class="lg-crest" src="${esc(src)}" alt="Escudo de ${esc(nombre(nom))}" loading="lazy" decoding="async">`:'<span class="lg-crest lg-placeholder" aria-label="Equipo por definir">?</span>';}
function ganador(p){if(!p||esPD(p.ganador))return null;const g=norm(p.ganador);if(!esPD(p.equipoLocal)&&(g===norm(p.equipoLocal)||g===norm(p.idLocal)&&g!==''))return {nombre:p.equipoLocal,url:p.urlLocal,lado:'local'};if(!esPD(p.equipoVisita)&&(g===norm(p.equipoVisita)||g===norm(p.idVisita)&&g!==''))return {nombre:p.equipoVisita,url:p.urlVisita,lado:'visita'};return {nombre:p.ganador,url:'',lado:null};}
function equipo(p,lado,w,jugado){const local=lado==='local',nom=local?p.equipoLocal:p.equipoVisita,url=local?p.urlLocal:p.urlVisita,r=local?p.rankingLocal:p.rankingVisita,gl=local?p.golesLocal:p.golesVisita;const hayGol=jugado&&String(gl??'').trim()!=='';return `<div class="lg-team ${w?.lado===lado?'winner':''}"><span class="lg-rank" title="Posición registrada">${!esPD(nom)&&String(r||'').trim()?'#'+esc(r):'—'}</span>${escudo(nom,url)}<span class="lg-team-name">${esc(nombre(nom))}</span><span class="lg-score" aria-label="${hayGol?'Goles':'Sin marcador'}">${hayGol?esc(gl):'—'}</span></div>`;}
function card(p){const jugado=norm(p.estado)==='jugado',programado=norm(p.estado)==='programado'||!!p.fecha?.match(/\d+:\d\d/),w=ganador(p),estado=jugado?'Jugado':programado?'Programado':p.estado||'Por programar';return `<article class="lg-match" data-id="${esc(p.id)}" aria-label="${esc(nombre(p.equipoLocal))} contra ${esc(nombre(p.equipoVisita))}"><div class="lg-match-top"><span>ID ${esc(p.id||'—')}</span><span class="lg-badge ${jugado?'played':programado?'scheduled':''}">${esc(estado)}</span></div>${equipo(p,'local',w,jugado)}${equipo(p,'visita',w,jugado)}<div class="lg-match-bottom"><span>${esc(p.fecha||'Fecha por definir')}</span><span>Local / Visitante</span></div>${w?'<p class="lg-winner-note">Ganador registrado: '+esc(w.nombre)+'</p>':''}</article>`;}
const copaSVG='<svg class="lg-cup" viewBox="0 0 80 88" fill="none" aria-hidden="true"><path d="M22 8h36v24c0 16-8 25-18 25S22 48 22 32V8Z" fill="currentColor"/><path d="M22 15H9v12c0 13 10 19 19 19M58 15h13v12c0 13-10 19-19 19" stroke="currentColor" stroke-width="5"/><path d="M40 56v15M25 79h30M30 71h20v8H30z" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="m40 17 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff1b9"/></svg>';
function copa(p){const w=ganador(p);return `<section class="lg-champion" aria-label="Campeón del torneo">${copaSVG}<div class="lg-champion-label">CAMPEÓN</div>${w?escudo(w.nombre,w.url):'<span class="lg-crest lg-placeholder" aria-label="Campeón por definir">?</span>'}<h3>${w?esc(w.nombre):'Por definir'}</h3><p>${w?'Ganador registrado en la final':'El campeón se mostrará cuando esté registrado.'}</p></section>`;}
function ronda(v){const n=norm(v);return ['cuartos','cuartos de final'].includes(n)?'Cuartos':['semifinal','semifinales'].includes(n)?'Semifinal':n==='final'?'Final':null;}
function renderBracket(lista,vista='Completa'){
 const defs=[['Cuartos','Cuartos de final','01','lg-quarter'],['Semifinal','Semifinales','02','lg-semi'],['Final','Final','03','lg-final']],seleccionadas=defs.filter(([k])=>vista==='Completa'||k===vista);
 let html='';for(const [k,titulo,n,cl] of seleccionadas){const a=lista.filter(p=>ronda(p.ronda)===k);let contenido;if(k==='Cuartos'){contenido='';for(let i=0;i<a.length;i+=2)contenido+='<div class="lg-pair">'+a.slice(i,i+2).map(p=>'<div class="lg-cell">'+card(p)+'</div>').join('')+'</div>';}else contenido=a.map(p=>'<div class="lg-cell">'+card(p)+'</div>').join('');if(!a.length)contenido='<p class="lg-empty">Todavía no hay encuentros registrados en esta ronda.</p>';if(k==='Final')contenido+=copa(a[0]);html+=`<section class="lg-round ${cl}" aria-label="${titulo}"><div class="lg-round-head"><span>${n}</span><h3>${titulo}</h3></div><div class="lg-games">${contenido}</div></section>`;}
 $('contenedor-bracket').innerHTML='<div class="lg-bracket '+(vista!=='Completa'?'lg-single':'')+'">'+html+'</div>';
}
async function cargarLiguilla(){const id=++solicitud;$('lg-status').textContent='Cargando la liguilla…';try{const r=await nlHoja(URL_LIGUILLA,{cache:'no-store'});if(!r.ok)throw Error('Respuesta '+r.status);const rows=csv(await r.text());if(rows.length&&!('ronda' in rows[0]))throw Error('Formato de hoja no reconocido');if(id!==solicitud)return;partidos=rows.filter(r=>r.id_liguilla||r.ronda).map(adaptar);renderBracket(partidos,$('selector-ronda').value);const extras=partidos.filter(p=>!ronda(p.ronda));$('lg-status').textContent=extras.length?'Hay '+extras.length+' registro(s) con una ronda no reconocida; revisa su nombre en la hoja.':partidos.length?'':'Todavía no hay encuentros registrados.';}catch(e){if(id!==solicitud)return;$('lg-status').innerHTML='No se pudo cargar la liguilla. <button class="lg-retry" id="lg-retry">Reintentar</button>';$('lg-retry').onclick=cargarLiguilla;}}
$('selector-ronda').addEventListener('change',e=>renderBracket(partidos,e.target.value));window.cargarLiguilla=cargarLiguilla;window.renderBracket=renderBracket;cargarLiguilla();
})();
