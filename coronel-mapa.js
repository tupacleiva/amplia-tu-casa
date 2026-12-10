/* Mapa de Coronel por sectores — compartido por "Amplía tu casa" y "Poblaciones de Coronel".
   Datos: coronel-mapa.json (costa, calles, Ruta 160, tren y sectores, © OpenStreetMap).
   Para cambiar el nombre o la descripción de un sector, edita SECTORES. */
(function(){
const SECTORES=[
  {id:'norte',n:'Norte',b:'Villas nuevas del norte: Villa Mar, Pocuro, La Posada, Villa Verde'},
  {id:'escuadron',n:'Escuadrón',b:'Villa Escuadrón · Escuadrón Oriente · El Canelo · Praderas y Lomas de Coronel'},
  {id:'lagunillas',n:'Lagunillas',b:'Lagunillas 1 a 4 · Escuadrón Sur · Jorge Alessandri · Huertos Familiares'},
  {id:'camilo',n:'Camilo Olavarría',b:"Camilo Olavarría · O'Higgins · Pablo Neruda · La Peña"},
  {id:'villamora',n:'Villa Mora',b:'Villa Mora · Yobilo · Nuevo Horizonte'},
  {id:'costa',n:'Schwager',b:'Schwager · Maule · La Colonia · Palomares'},
  {id:'centro',n:'Centro',b:'Coronel Centro · Lo Rojas · Cerro Obligado · Playas Negras'},
  {id:'cerros',n:'Cerros',b:'Corcovado · Altos de Coronel · Esperanza Unida'},
  {id:'sur',n:'Sur',b:'Compañía de Lota · El Pueblito · Playa Blanca'},
  {id:'isla',n:'Isla Santa María',b:'Isla en el golfo de Arauco, a unos 30 km de la costa'}
];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let DATA=null;
function cargar(url){return fetch(url||'coronel-mapa.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>DATA=d)}
function xy(lon,lat){const p=DATA.proj;return [(lon-p.lon0)*p.c*p.k,(p.lat0-lat)*p.k]}
function label(x,y,t,o={}){return `<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||11}" font-weight="${o.w||400}" fill="${o.f||'var(--mute)'}" ${o.i?'font-style="italic"':''} ${o.r?`transform="rotate(${o.r} ${x} ${y})"`:''} style="paint-order:stroke;stroke:${o.h||'var(--paper)'};stroke-width:3px">${esc(t)}</text>`}
/* Dibuja las capas fijas una sola vez. Devuelve el svg listo para actualizar(). */
function dibujar(svg){
  const D=DATA;svg.setAttribute('viewBox',`0 0 ${D.W} ${D.H}`);
  const [bx,by]=xy(-73.168,-37.034),[ox,oy]=xy(-73.205,-36.93),[lx,ly]=xy(-73.1465,-36.986);
  let h=`<g font-family="Hanken Grotesk,system-ui,sans-serif">`;
  h+=`<rect width="${D.W}" height="${D.H}" fill="var(--sea)"/><path d="${D.tierra}" fill="var(--land)"/>`;
  const ib=D.isla_box;h+=`<rect x="${ib[0]}" y="${ib[1]}" width="${ib[2]}" height="${ib[3]}" rx="6" fill="var(--sea)" stroke="var(--mute)" stroke-dasharray="3 3"/>`;
  h+=`<g id="cm-sec"></g>`;
  h+=`<path d="${D.urbano_lota}" fill="var(--line)"/>`;
  h+=`<path d="${D.calles}" fill="none" stroke="var(--street)" stroke-width=".45" pointer-events="none"/>`;
  h+=`<path d="${D.avenidas}" fill="none" stroke="var(--street2)" stroke-width="1.1" pointer-events="none"/>`;
  h+=`<path d="${D.tren}" fill="none" stroke="var(--ink)" stroke-width="1" stroke-dasharray="4 3" pointer-events="none"/>`;
  h+=`<path d="${D.ruta160}" fill="none" stroke="var(--bg)" stroke-width="5" pointer-events="none"/><path d="${D.ruta160}" fill="none" stroke="var(--road)" stroke-width="2.6" pointer-events="none"/>`;
  h+=label(lx,ly,'Ruta 160',{s:10,w:700,f:'var(--road)',r:62});
  h+=label(ox,oy,'Océano Pacífico',{s:11,i:1,h:'var(--sea)',r:-82});
  h+=label(bx,by,'Bahía de Coronel',{s:10,i:1,h:'var(--sea)',a:'end'});
  h+=label(D.lota_c[0],D.lota_c[1]+8,'Lota',{s:11,w:600});
  h+=label(D.W/2+40,14,'↑ San Pedro de la Paz',{s:10});
  h+=`<g id="cm-lab" pointer-events="none"></g><g id="cm-pins" pointer-events="none"></g>`;
  h+=`<g transform="translate(${D.W-18},30)"><path d="M0 -10 L6 7 L0 2 L-6 7Z" fill="var(--ink)"/><text y="19" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)">N</text></g>`;
  svg.innerHTML=h+'</g>';
  return svg;
}
/* estado: {sel:id|null, lit:Set(ids), dim:Set(ids), sub:{id:texto}, pins:[{lon,lat,t,fuerte}], soloPins:false} */
function actualizar(svg,st){
  const D=DATA;st=st||{};const lit=st.lit||new Set(),dim=st.dim||new Set(),sub=st.sub||{};
  svg.querySelector('#cm-sec').innerHTML=SECTORES.map(s=>{const z=D.sectores[s.id];if(!z)return '';const on=st.sel===s.id||lit.has(s.id);
    return `<path class="zn" data-z="${s.id}" tabindex="0" role="button" aria-pressed="${st.sel===s.id}" aria-label="${esc(s.n)}" d="${z.path}" fill="${on?'var(--new)':'var(--zone)'}" opacity="${dim.has(s.id)?.4:1}" stroke="var(--ink)" stroke-width="${on?1.6:.8}" stroke-linejoin="round"/>`}).join('');
  svg.querySelector('#cm-lab').innerHTML=SECTORES.map(s=>{const z=D.sectores[s.id];if(!z)return '';const on=st.sel===s.id||lit.has(s.id),[x,y]=z.c,h=on?'var(--new)':'var(--zone)';
    return label(x,y,s.n,{s:s.id==='isla'?11:13,w:800,f:on?'#151515':'var(--ink)',h:s.id==='isla'?'var(--sea)':h})+(sub[s.id]?label(x,y+13,sub[s.id],{s:10,f:on?'#151515':'var(--mute)',h:s.id==='isla'?'var(--sea)':h}):'')}).join('');
  svg.querySelector('#cm-pins').innerHTML=(st.pins||[]).map(p=>{const [x,y]=xy(p.lon,p.lat);
    return p.fuerte?`<g pointer-events="none"><path transform="translate(${x},${y})" d="M0 0C-6-7-7-11-7-14A7 7 0 0 1 7-14C7-11 6-7 0 0Z" fill="var(--ink)"/><circle cx="${x}" cy="${y-14}" r="2.6" fill="var(--bg)"/>${p.t?label(x+9,y-10,p.t,{s:11,w:700,f:'var(--ink)',a:'start',h:'var(--bg)'}):''}</g>`
      :`<circle cx="${x}" cy="${y}" r="2.2" fill="var(--ink)" opacity=".7" pointer-events="none"/>`}).join('');
}
window.CoronelMapa={SECTORES,cargar,dibujar,actualizar,xy};
})();
