/* Mapa del lago alrededor del spot, con el viento dibujado como flechas. Coordenadas en metros (y hacia abajo). */
{
  const VA = window.VA;
  const W = 4200, H = 3150, PASO = 500;
  const n0 = x => x.toFixed(0);

  VA.mapa = function (s, dir) {
    const L = VA.D.lagos[s.lago], [sx, sy] = s.xy, a = s.agua * Math.PI / 180;
    const cx = sx + Math.sin(a) * 900, cy = sy - Math.cos(a) * 900;
    const v = [cx - W / 2, cy - H / 2, W, H];
    let o = '<svg viewBox="' + v.map(n0).join(' ') + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa de ' + VA.esc(s.nombre) + (dir == null ? '' : ' con el viento del ' + VA.RUMBO[VA.sector(dir)]) + '">';
    o += '<rect x="' + n0(v[0]) + '" y="' + n0(v[1]) + '" width="' + W + '" height="' + H + '" fill="var(--land)"/>';
    o += L.p.map(d => '<path d="' + d + '" fill="var(--water)" stroke="var(--shore)" stroke-width="7" fill-rule="evenodd"/>').join('');
    for (let g = Math.ceil(v[0] / PASO) * PASO; g < v[0] + W; g += PASO) o += '<line x1="' + g + '" x2="' + g + '" y1="' + n0(v[1]) + '" y2="' + n0(v[1] + H) + '" stroke="var(--grid)" stroke-width="5"/>';
    for (let g = Math.ceil(v[1] / PASO) * PASO; g < v[1] + H; g += PASO) o += '<line y1="' + g + '" y2="' + g + '" x1="' + n0(v[0]) + '" x2="' + n0(v[0] + W) + '" stroke="var(--grid)" stroke-width="5"/>';
    // flechas: salen de donde viene el viento y pasan por el spot
    if (dir != null) {
      const ux = Math.sin(dir * Math.PI / 180), uy = -Math.cos(dir * Math.PI / 180), px = -uy, py = ux, R = 1500;
      for (const off of [-420, 0, 420]) {
      const x1 = sx + ux * R + px * off, y1 = sy + uy * R + py * off, x2 = sx + px * off - ux * 380, y2 = sy + py * off - uy * 380;
      const op = off ? 0.5 : 1;
      o += '<line x1="' + n0(x1) + '" y1="' + n0(y1) + '" x2="' + n0(x2) + '" y2="' + n0(y2) + '" stroke="var(--wind)" stroke-width="' + (off ? 14 : 22) + '" stroke-linecap="round" opacity="' + op + '"/>';
      o += '<path d="M' + n0(x2 - ux * 90) + ' ' + n0(y2 - uy * 90) + ' L' + n0(x2 - px * 60) + ' ' + n0(y2 - py * 60) + ' L' + n0(x2 + px * 60) + ' ' + n0(y2 + py * 60) + 'Z" fill="var(--wind)" opacity="' + op + '"/>';
      }
    }
    o += '<circle cx="' + sx + '" cy="' + sy + '" r="55" fill="var(--acc)" stroke="var(--bg)" stroke-width="16"/>';
    // el nombre va del lado de tierra, detrás del punto
    const lx = sx - Math.sin(a) * 300, ly = sy + Math.cos(a) * 300 + 45;
    o += '<text x="' + n0(lx) + '" y="' + n0(ly) + '" text-anchor="middle" font-size="125" font-weight="800" font-family="var(--fb)" fill="var(--ink)" stroke="var(--bg)" stroke-width="28" paint-order="stroke">' + VA.esc(s.corto) + '</text>';
    return o + '</svg>';
  };
}
