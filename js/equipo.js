/* Referencias de equipo, traje y estado del agua. Son información, no recomendaciones.
   Fuentes: velas de windsurf, Poole Harbour (base 70-80 kg, ±0,5 m² cada 10 kg); litros de tabla, regla de
   volumen para principiante/intermedio; kite, Airush (twin tip, se elige con la racha); wing, Windance;
   trajes, Rip Curl y O'Neill; estado del agua, escala Beaufort. Detalle en docs/investigacion/01. */
{
  const VA = window.VA;
  const f1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const r5 = x => Math.round(x / 5) * 5;

  VA.DEPORTES = [
    ['windsurf', 'Windsurf'], ['kite', 'Kite'], ['wing', 'Wing'], ['vela', 'Vela'],
    ['sup', 'SUP'], ['kayak', 'Kayak'], ['remo', 'Remo'], ['wake', 'Wake o esquí']
  ];

  const WS = [[8, 12, 7, 9], [12, 16, 6, 7], [16, 20, 5, 6], [20, 999, 3.5, 5]];
  function windsurf(v, g, p) {
    const o = { titulo: '', lineas: [] };
    if (v < 8) {
      o.titulo = 'Vela de 8 m² o más, o foil';
      o.lineas.push('La tabla de referencia empieza en 8 nudos de viento medio.');
    } else {
      const t = WS.find(t => v >= t[0] && v < t[1]), a = (p.peso - 75) / 10 * 0.5;
      o.titulo = 'Vela de ' + f1(t[2] + a) + ' a ' + f1(t[3] + a) + ' m²';
    }
    const aprende = p.nivel === 'aprende';
    o.lineas.push('Tabla: unos ' + r5(aprende ? 1.5 * p.peso + 70 : 1.3 * p.peso + 30) + ' litros ' + (aprende ? 'para aprender' : 'si ya planeás') + '.');
    return o;
  }

  const KT = [
    [[12, 14], [10, 11], [8, 9], [6, 7]],
    [[13, 15], [11, 12], [9, 10], [7, 8]],
    [[14, 17], [12, 13], [10, 11], [8, 9]],
    [[15, 17], [13, 14], [11, 12], [9, 10]]
  ];
  function kite(v, g, p) {
    const o = { titulo: '', lineas: [] };
    if (v < 10) {
      o.titulo = 'Menos viento que la tabla de cometas';
      o.lineas.push('La referencia arranca en 10 nudos de viento medio. Con foil se navega con unos 6 a 8 nudos menos.');
      return o;
    }
    if (g > 28) {
      o.titulo = 'Rachas por encima de la tabla';
      o.lineas.push('La referencia llega hasta 28 nudos de racha; hoy marca ' + Math.round(g) + '.');
      return o;
    }
    const fila = KT[p.peso < 70 ? 0 : p.peso < 80 ? 1 : p.peso < 90 ? 2 : 3];
    const c = fila[g < 14 ? 0 : g < 18 ? 1 : g < 23 ? 2 : 3];
    o.titulo = 'Cometa de ' + c[0] + ' a ' + c[1] + ' m²';
    o.lineas.push('Calculada con la racha (' + Math.round(g) + ' nudos), como pide la referencia. Twin tip, nivel principiante a intermedio.');
    return o;
  }

  const WT = [[8, 12, [5, 6], [6, 7]], [12, 16, [4.5, 5.5], [5, 6.5]], [16, 20, [4, 5], [4.5, 6]], [20, 25, [3, 4.5], [3.5, 5]], [25, 999, [2.5, 3.5], [3, 4]]];
  function wing(v, g, p) {
    const o = { titulo: '', lineas: [] };
    if (v < 8) {
      o.titulo = 'Menos viento que la tabla de wings';
      o.lineas.push('La referencia arranca en 8 nudos de viento medio.');
      return o;
    }
    const t = WT.find(t => v >= t[0] && v < t[1]), w = p.peso < 75 ? t[2] : t[3];
    o.titulo = 'Wing de ' + f1(w[0]) + ' a ' + f1(w[1]) + ' m²';
    if (v < 12) o.lineas.push('Entre 8 y 12 nudos, la fuente lo marca para quien ya tiene experiencia.');
    return o;
  }

  VA.equipo = function (dep, v, g, p) {
    if (dep === 'windsurf') return windsurf(v, g, p);
    if (dep === 'kite') return kite(v, g, p);
    if (dep === 'wing') return wing(v, g, p);
    const nombre = (VA.DEPORTES.find(d => d[0] === dep) || [0, dep])[1];
    return { titulo: null, lineas: ['En ' + nombre.toLowerCase() + ' no hay un tamaño de equipo que cambie con el viento: lo que importa es el viento, cómo entra en la orilla y el estado del agua.'] };
  };

  VA.traje = function (t) {
    if (t == null) return null;
    if (t >= 24) return 'lycra o shorty fino';
    if (t >= 20) return 'shorty o 3/2';
    if (t >= 15) return '3/2 a 4/3';
    if (t >= 13) return '4/3 con botines';
    return '5/4 con botines, capucha y guantes';
  };

  const BF = [[1, 0, 'Espejo'], [4, 1, 'Ondulaciones, sin crestas'], [7, 2, 'Olitas cortas que no rompen'],
    [11, 3, 'Olitas con alguna cresta'], [17, 4, 'Olas chicas con muchos borreguitos'],
    [22, 5, 'Olas moderadas, borreguitos por todos lados'], [28, 6, 'Crestas blancas por todos lados y algo de espuma'],
    [34, 7, 'Espuma en franjas, el agua se encrespa'], [9999, 8, 'Temporal']];
  VA.beaufort = function (v) {
    const b = BF.find(b => v < b[0]);
    return { fuerza: b[1], texto: b[2] };
  };
}
