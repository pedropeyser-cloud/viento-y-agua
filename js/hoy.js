/* Pantalla Hoy: el viento de una hora en un spot, cómo entra en esa orilla, el día entero y las referencias.
   Todo es información: la app no dice si ir o no. */
{
  const VA = window.VA, D = VA.D;
  VA.RUMBO = ['norte', 'nornoreste', 'noreste', 'estenoreste', 'este', 'estesureste', 'sureste', 'sursureste', 'sur', 'sursuroeste', 'suroeste', 'oestesuroeste', 'oeste', 'oestenoroeste', 'noroeste', 'nornoroeste'];
  const CORTO = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  VA.sector = d => Math.round(d / 22.5) % 16;
  VA.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f1 = x => String(x).replace('.', ',');
  const km = m => f1((m / 1000).toFixed(1));
  const R = x => Math.round(x);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const $ = q => document.querySelector(q);
  const BOLT = '<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M6 0 0 8h4l-1 6 7-9H6z" fill="currentColor"/></svg>';
  const arrow = d => '<svg class="ar" viewBox="-10 -10 20 20" aria-hidden="true"><path transform="rotate(' + ((d + 180) % 360) + ')" d="M0 -8 L5 3 L1 1.5 L1 8 L-1 8 L-1 1.5 L-5 3Z" fill="currentColor"/></svg>';

  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const hoyStr = () => ymd(new Date());
  const mananaStr = () => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); };
  const fechaDe = f => { const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d); };
  const fechaLarga = f => { const d = fechaDe(f); return cap(DIAS[d.getDay()]) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
  const fechaCorta = f => { const d = fechaDe(f); return cap(DIAS[d.getDay()].slice(0, 3)) + ' ' + d.getDate(); };
  const hhmm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  const st = VA.st = { spot: null, datos: null, dias: [], dia: 0, h: null, perfil: null, cargando: false, error: null, expl: false, editPerfil: false, detModelos: null, foco: null };

  const visibles = d => d.horas.filter(x => x.h >= 6 && x.h <= 21);
  const diaSel = () => st.dias[st.dia];
  const horaSel = () => { const d = diaSel(); if (!d) return null; const v = visibles(d); return v.find(x => x.h === st.h) || v[0] || d.horas[0]; };
  const nombreDep = id => (VA.DEPORTES.find(d => d[0] === id) || [0, id])[1];
  const tempAgua = (lago, f) => D.agua[lago] ? D.agua[lago][fechaDe(f).getMonth()] : null;

  function calidad(m) {
    if (m >= 1500) return 'Cruza ' + km(m) + ' km de lago antes de llegar, así que viene más parejo.';
    if (m >= 300) return 'Cruza poca agua antes de llegar (' + km(m) + ' km), así que puede venir algo racheado.';
    return 'Pasa por tierra antes de tocar el agua, así que viene más racheado y con huecos.';
  }
  function lectura(s, o) {
    const r = s.r[VA.sector(o.dir)], rel = D.rel[r[0]];
    let t = 'En esta orilla el viento llega <b>' + rel + '</b>. ' + calidad(r[1]);
    t += r[2] < 150 ? ' Si te arrastra, te lleva hacia esta misma costa.' : ' Si te arrastra, la otra costa queda a ' + km(r[2]) + ' km.';
    return { t, rel };
  }

  // Elige día y hora la primera vez: ahora si es de día; si ya es de noche, mañana a las 13.
  function ubicar() {
    const hoy = hoyStr();
    st.dias = st.datos ? st.datos.dias.filter(d => d.fecha >= hoy && visibles(d).length) : [];
    if (!st.dias.length) return;
    if (st.h == null) {
      const H = new Date().getHours();
      if (st.dias[0].fecha === hoy && H > 20 && st.dias[1]) { st.dia = 1; st.h = 13; }
      else { st.dia = 0; st.h = Math.min(21, Math.max(6, H)); }
    }
    st.dia = Math.min(st.dia, st.dias.length - 1);
  }

  function pintarEstado() {
    const d = st.datos;
    let t = '';
    if (st.cargando) t = 'Bajando el pronóstico…';
    else if (d && d.origen === 'vieja') t = 'Sin conexión: pronóstico de las ' + hhmm(d.bajado) + (ymd(new Date(d.bajado)) !== hoyStr() ? ' del ' + fechaCorta(ymd(new Date(d.bajado))) : '');
    else if (d) t = 'Pronóstico de las ' + hhmm(d.bajado);
    $('#est').textContent = t;
    $('#act').disabled = st.cargando;
  }

  function pintarDias() {
    const hoy = hoyStr(), man = mananaStr();
    $('#dias').innerHTML = st.dias.map((d, i) => {
      const mx = Math.max(...visibles(d).map(x => x.v));
      const lab = d.fecha === hoy ? 'Hoy' : d.fecha === man ? 'Mañana' : fechaCorta(d.fecha);
      return '<button type="button" role="tab" class="dia' + (i === st.dia ? ' on' : '') + '" aria-selected="' + (i === st.dia) + '" data-dia="' + i + '"><span>' + lab + '</span><small>hasta ' + R(mx) + ' nudos</small></button>';
    }).join('');
  }

  function pintarVacio() {
    const s = st.spot;
    $('#dias').innerHTML = '';
    $('#hero').innerHTML = '<div class="when">' + VA.esc(s.nombre) + '</div><p class="vacio">' +
      (st.cargando ? 'Bajando el pronóstico de los cinco modelos…' : st.error ? 'No se pudo bajar el pronóstico (' + VA.esc(st.error) + '). Cuando vuelva la señal, tocá Actualizar.' : 'Sin datos todavía.') + '</p>';
    $('#map').innerHTML = VA.mapa(s, null) + '<div class="nord">N ↑ · cuadrícula de 500 m</div>';
    ['#facts', '#hours', '#models', '#gear', '#agua'].forEach(q => { $(q).innerHTML = ''; });
  }

  function pintar() {
    pintarEstado();
    ubicar();
    if (!st.dias.length) { pintarVacio(); return; }
    const s = st.spot, d = diaSel(), o = horaSel(), hs = visibles(d);
    st.h = o.h;
    const L = lectura(s, o), ri = VA.sector(o.dir);
    const max = hs.reduce((a, b) => b.v > a.v ? b : a);
    const esHoy = d.fecha === hoyStr(), H = new Date().getHours();
    const tA = tempAgua(s.lago, d.fecha), mes = MESES[fechaDe(d.fecha).getMonth()];
    pintarDias();

    $('#hero').innerHTML =
      '<div class="when">' + fechaLarga(d.fecha) + ' · ' + o.h + ' h' + (esHoy && o.h === H ? ' <span class="now">ahora</span>' : '') + '</div>' +
      '<div class="kn"><b>' + R(o.v) + '</b><span>nudos<br>rachas de ' + R(o.g) + '</span></div>' +
      '<div class="k">del ' + VA.RUMBO[ri] + ' (' + o.dir + '°) · en km/h: ' + R(o.v * 1.852) + ', rachas de ' + R(o.g * 1.852) + '</div>' +
      '<p class="lect">' + L.t + ' <button type="button" class="mas" data-acc="expl" aria-expanded="' + st.expl + '">' + (st.expl ? 'Cerrar' : '¿Qué quiere decir?') + '</button></p>' +
      (st.expl ? '<p class="expl"><b>' + cap(L.rel) + ':</b> ' + VA.esc(D.expl[L.rel].charAt(0).toLowerCase() + D.expl[L.rel].slice(1)) + '</p>' : '') +
      '<div class="pills"><span class="pill">modelos: ' + R(o.min) + ' a ' + R(o.max) + ' nudos</span><span class="pill">máximo del día: ' + R(max.v) + ' a las ' + max.h + ' h</span><span class="pill">agua ' + (tA ? f1(R(tA)) + ' °C' : 'a confirmar') + '</span></div>';

    $('#map').innerHTML = VA.mapa(s, o.dir) + '<div class="nord">N ↑ · cuadrícula de 500 m</div>' +
      '<div class="cap">Viento del ' + CORTO[ri] + ': ' + L.rel + '. El punto es la salida al agua; las flechas, por dónde llega el viento.</div>';

    const tor = hs.filter(x => x.code >= 95);
    const facts = [
      ['Aire', o.temp == null ? '—' : R(o.temp) + ' °C'],
      ['Nubes', o.nub == null ? '—' : R(o.nub) + ' %'],
      ['Lluvia', o.pp == null ? '—' : R(o.pp) + ' %'],
      ['Tormenta', o.code >= 95 ? 'a esta hora' : tor.length ? 'a las ' + tor.slice(0, 3).map(x => x.h).join(', ') + ' h' : 'no figura'],
      ['Sale el sol', d.sol ? VA.esc(d.sol[0]) : '—'],
      ['Se pone', d.sol ? VA.esc(d.sol[1]) : '—']
    ];
    $('#facts').innerHTML = facts.map(f => '<div class="c' + (f[0] === 'Tormenta' && f[1] !== 'no figura' ? ' warn' : '') + '"><div class="k">' + f[0] + '</div><div class="v">' + f[1] + '</div></div>').join('');

    const mx = Math.max(20, ...hs.map(x => x.g)), PH = 110;
    $('#hours').innerHTML = '<h3>El día, hora por hora</h3><div class="k">número y barra: viento medio · raya: racha · flecha: hacia dónde sopla</div>' +
      '<div class="bars" style="grid-template-columns:repeat(' + hs.length + ',minmax(0,1fr))">' +
      hs.map(x => '<button type="button" class="bar' + (x.h === o.h ? ' on' : '') + (esHoy && x.h < H ? ' past' : '') + '" data-h="' + x.h + '" aria-pressed="' + (x.h === o.h) + '" aria-label="' + x.h + ' h: ' + R(x.v) + ' nudos, rachas de ' + R(x.g) + ', del ' + VA.RUMBO[VA.sector(x.dir)] + (x.code >= 95 ? ', tormenta' : '') + '">' +
        '<span class="tz">' + (x.code >= 95 ? BOLT : '') + '</span>' +
        '<span class="plot"><span class="col" style="height:' + (x.v / mx * PH).toFixed(0) + 'px"></span><span class="gu" style="bottom:' + (x.g / mx * PH).toFixed(0) + 'px"></span>' +
        '<span class="vv" style="bottom:' + (Math.max(x.v, x.g) / mx * PH + 4).toFixed(0) + 'px">' + R(x.v) + '</span></span>' +
        arrow(x.dir) + '<span class="hh">' + x.h + '</span></button>').join('') + '</div>';

    const esc = Math.max(20, o.max + 2);
    if (st.detModelos == null) st.detModelos = matchMedia('(min-width:900px)').matches;
    $('#models').innerHTML = '<details class="det"' + (st.detModelos ? ' open' : '') + '><summary><h3>Lo que dice cada modelo</h3><span class="k">' + R(o.min) + ' a ' + R(o.max) + ' nudos a las ' + o.h + ' h</span></summary>' +
      '<div class="rg" aria-hidden="true"><i style="left:' + (o.min / esc * 100).toFixed(1) + '%;width:' + Math.max(1.5, (o.max - o.min) / esc * 100).toFixed(1) + '%"></i><b style="left:' + (o.v / esc * 100).toFixed(1) + '%"></b></div>' +
      '<div class="ml"><span class="k">Modelo</span><span class="k">Viento</span><span class="k">Racha</span><span class="k">De</span>' +
      o.mod.map(m => '<span>' + m[0] + '</span><span>' + R(m[1]) + ' kn</span><span>' + (m[2] == null ? '—' : R(m[2]) + ' kn') + '</span><span>' + CORTO[VA.sector(m[3])] + '</span>').join('') + '</div>' +
      '<p class="k nota">Cada modelo es un cálculo distinto del pronóstico. Si coinciden, el dato es más firme; si se separan, hay más dudas.</p></details>';

    const p = st.perfil, e = VA.equipo(p.dep, o.v, o.g, p);
    $('#gear').innerHTML = '<div class="ghead"><h3>Tu equipo</h3><button type="button" class="mas" data-acc="perfil" aria-expanded="' + st.editPerfil + '">' + nombreDep(p.dep) + ' · ' + p.peso + ' kg · ' + (st.editPerfil ? 'cerrar' : 'cambiar') + '</button></div>' +
      (st.editPerfil ? formPerfil(p) : '') +
      (e.titulo ? '<div class="v">' + e.titulo + '</div>' : '') + e.lineas.map(l => '<p class="lin">' + l + '</p>').join('') +
      (e.titulo ? '<p class="k nota">Referencia con el viento de las ' + o.h + ' h y tu peso. Cada marca y cada persona mueven estos números.</p>' : '');

    const b = VA.beaufort(o.v), bg = VA.beaufort(o.g), tSR = D.agua.sanroque[fechaDe(d.fecha).getMonth()];
    $('#agua').innerHTML = '<h3>El agua</h3>' +
      '<div class="row"><span class="k">Temperatura</span><span>' + (tA ? f1(tA) + ' °C en ' + mes : 'a confirmar (en el San Roque, ' + f1(tSR) + ' °C en ' + mes + ')') + '</span></div>' +
      '<div class="row"><span class="k">Traje de referencia</span><span>' + cap(VA.traje(tA || tSR)) + (tA ? '' : ', tomando el San Roque') + '</span></div>' +
      '<div class="row"><span class="k">Cómo se ve</span><span>' + b.texto + ' (Beaufort ' + b.fuerza + ')' + (bg.fuerza > b.fuerza ? '; en las rachas, ' + bg.texto.toLowerCase() : '') + '</span></div>' +
      '<p class="k nota">Temperatura: INA, una medición por mes en la superficie del San Roque (2024).</p>';

    if (st.foco) { const el = document.querySelector(st.foco); if (el) el.focus({ preventScroll: true }); st.foco = null; }
  }

  function formPerfil(p) {
    return '<form class="perf" id="perf"><label>Deporte<select name="dep">' + VA.DEPORTES.map(d => '<option value="' + d[0] + '"' + (d[0] === p.dep ? ' selected' : '') + '>' + d[1] + '</option>').join('') + '</select></label>' +
      '<label>Peso (kg)<input name="peso" type="number" inputmode="numeric" min="30" max="150" step="1" value="' + p.peso + '" required></label>' +
      '<label>Nivel<select name="nivel"><option value="aprende"' + (p.nivel === 'aprende' ? ' selected' : '') + '>Estoy aprendiendo</option><option value="planea"' + (p.nivel !== 'aprende' ? ' selected' : '') + '>Ya planeo</option></select></label>' +
      '<button type="submit" class="ok">Guardar</button></form>';
  }

  async function cargar(forzar) {
    const s = st.spot;
    st.cargando = true;
    if (!st.datos) pintarVacio();
    pintarEstado();
    try { const d = await VA.pronostico(s, forzar); if (st.spot !== s) return; st.datos = d; st.error = null; }
    catch (e) { if (st.spot !== s) return; st.datos = null; st.error = e.message; }
    st.cargando = false;
    pintar();
  }

  VA.hoy = { pintar, cargar, pintarVacio };
}
