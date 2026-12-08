/* Arranque: elige el spot guardado, arma el selector, conecta los toques y registra el modo sin conexión. */
{
  const VA = window.VA, D = VA.D, st = VA.st, $ = q => document.querySelector(q);
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };

  const PERFIL0 = { dep: 'windsurf', peso: 75, nivel: 'planea' };
  st.perfil = { ...PERFIL0, ...leer('va:perfil', {}) };
  st.spot = D.spots.find(s => s.id === leer('va:spot', '')) || D.spots[0];

  $('#spot').innerHTML = Object.entries(D.lagos).map(([id, L]) =>
    '<optgroup label="' + L.nombre + '">' + D.spots.filter(s => s.lago === id).map(s => '<option value="' + s.id + '"' + (s === st.spot ? ' selected' : '') + '>' + VA.esc(s.nombre) + '</option>').join('') + '</optgroup>').join('');

  $('#spot').addEventListener('change', e => {
    st.spot = D.spots.find(s => s.id === e.target.value);
    guardar('va:spot', st.spot.id);
    st.datos = null; st.expl = false;
    VA.hoy.cargar(false);
  });
  $('#act').addEventListener('click', () => VA.hoy.cargar(true));

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-dia],[data-h],[data-acc]');
    if (!t) return;
    if (t.dataset.dia != null) { st.dia = +t.dataset.dia; st.foco = '.dia.on'; }
    else if (t.dataset.h != null) { st.h = +t.dataset.h; st.foco = '.bar.on'; }
    else if (t.dataset.acc === 'expl') { st.expl = !st.expl; st.foco = '[data-acc=expl]'; }
    else if (t.dataset.acc === 'perfil') { st.editPerfil = !st.editPerfil; st.foco = st.editPerfil ? '#perf select' : '[data-acc=perfil]'; }
    VA.hoy.pintar();
  });

  document.addEventListener('submit', e => {
    if (e.target.id !== 'perf') return;
    e.preventDefault();
    const f = new FormData(e.target), peso = Math.round(+f.get('peso'));
    st.perfil = { dep: f.get('dep'), peso: peso >= 30 && peso <= 150 ? peso : st.perfil.peso, nivel: f.get('nivel') };
    guardar('va:perfil', st.perfil);
    st.editPerfil = false; st.foco = '[data-acc=perfil]';
    VA.hoy.pintar();
  });

  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('det')) st.detModelos = e.target.open; }, true);

  // flechas del teclado: hora anterior o siguiente
  document.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || (e.target.closest && e.target.closest('input,select,textarea')) || !st.dias.length) return;
    const hs = st.dias[st.dia].horas.filter(x => x.h >= 6 && x.h <= 21).map(x => x.h);
    const i = hs.indexOf(st.h) + (e.key === 'ArrowRight' ? 1 : -1);
    if (i < 0 || i >= hs.length) return;
    e.preventDefault(); st.h = hs[i]; st.foco = document.activeElement && document.activeElement.classList.contains('bar') ? '.bar.on' : null;
    VA.hoy.pintar();
  });

  // al volver a la app después de un rato, se refresca solo si la copia venció
  document.addEventListener('visibilitychange', () => { if (!document.hidden && st.datos && Date.now() - st.datos.bajado > 45 * 60 * 1000) VA.hoy.cargar(false); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });

  VA.hoy.cargar(false);
}
