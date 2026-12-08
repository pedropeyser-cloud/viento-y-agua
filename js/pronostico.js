/* Pronóstico de Open-Meteo (gratis, sin clave, uso no comercial): 5 modelos de viento y el resto del tiempo.
   Se guarda una copia por spot en el navegador para verlo sin señal en la orilla. */
{
  const VA = window.VA;
  const MOD = [['gfs_seamless', 'GFS'], ['icon_seamless', 'ICON'], ['ecmwf_ifs', 'ECMWF 9 km'], ['ecmwf_ifs025', 'ECMWF 25 km'], ['gem_seamless', 'GEM']];
  const BASE = 'https://api.open-meteo.com/v1/forecast';
  const ZONA = '&timezone=America%2FArgentina%2FCordoba&forecast_days=7';
  const VIGENCIA = 45 * 60 * 1000;
  const H0 = 5, H1 = 22; // horas que se guardan

  const pos = s => '?latitude=' + s.lat + '&longitude=' + s.lon;
  const urlViento = s => BASE + pos(s) + '&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m&models=' + MOD.map(m => m[0]).join(',') + '&wind_speed_unit=kn' + ZONA;
  const urlTiempo = s => BASE + pos(s) + '&hourly=temperature_2m,weather_code,precipitation_probability,cloud_cover&daily=sunrise,sunset' + ZONA;

  const mediana = a => {
    if (!a.length) return null;
    const b = [...a].sort((x, y) => x - y), m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  };
  const r1 = x => x == null ? null : Math.round(x * 10) / 10;

  function armar(w, x) {
    const H = w.hourly, X = x.hourly, dias = {}, idx = {};
    X.time.forEach((t, j) => { idx[t] = j; });
    H.time.forEach((t, i) => {
      const h = +t.slice(11, 13);
      if (h < H0 || h > H1) return;
      const mod = [];
      for (const [id, nom] of MOD) {
        const v = H['wind_speed_10m_' + id]?.[i], g = H['wind_gusts_10m_' + id]?.[i], d = H['wind_direction_10m_' + id]?.[i];
        if (v != null && d != null) mod.push([nom, r1(v), r1(g), Math.round(d)]);
      }
      if (!mod.length) return;
      const vs = mod.map(m => m[1]), gs = mod.map(m => m[2]).filter(g => g != null);
      let sx = 0, cy = 0;
      mod.forEach(m => { sx += Math.sin(m[3] * Math.PI / 180); cy += Math.cos(m[3] * Math.PI / 180); });
      const j = idx[t], f = t.slice(0, 10);
      const v = mediana(vs);
      (dias[f] = dias[f] || { fecha: f, horas: [] }).horas.push({
        h, v: r1(v), min: Math.min(...vs), max: Math.max(...vs), g: r1(Math.max(mediana(gs) ?? v, v)),
        dir: Math.round((Math.atan2(sx, cy) * 180 / Math.PI + 360) % 360), mod,
        temp: j != null ? X.temperature_2m[j] : null, pp: j != null ? X.precipitation_probability[j] : null,
        code: j != null ? X.weather_code[j] : null, nub: j != null ? X.cloud_cover[j] : null
      });
    });
    x.daily.time.forEach((f, i) => { if (dias[f]) dias[f].sol = [x.daily.sunrise[i].slice(11), x.daily.sunset[i].slice(11)]; });
    return { dias: Object.values(dias), bajado: Date.now() };
  }

  async function bajar(s) {
    const [a, b] = await Promise.all([fetch(urlViento(s)), fetch(urlTiempo(s))]);
    if (!a.ok || !b.ok) throw new Error('Open-Meteo respondió ' + (a.ok ? b.status : a.status));
    return armar(await a.json(), await b.json());
  }
  const clave = id => 'va:pron:' + id;
  function leer(id) { try { return JSON.parse(localStorage.getItem(clave(id))); } catch (e) { return null; } }
  function guardar(id, d) {
    try { localStorage.setItem(clave(id), JSON.stringify(d)); }
    catch (e) { // lleno: se borran las copias de otros spots y se reintenta
      try { Object.keys(localStorage).filter(k => k.startsWith('va:pron:') && k !== clave(id)).forEach(k => localStorage.removeItem(k)); localStorage.setItem(clave(id), JSON.stringify(d)); } catch (e2) { }
    }
  }

  VA.MODELOS = MOD;
  VA.pronostico = async function (s, forzar) {
    const c = leer(s.id);
    if (c && !forzar && Date.now() - c.bajado < VIGENCIA) return { ...c, origen: 'copia' };
    try {
      const d = await bajar(s);
      guardar(s.id, d);
      return { ...d, origen: 'red' };
    } catch (e) {
      if (c) return { ...c, origen: 'vieja', error: e.message };
      throw e;
    }
  };
}
