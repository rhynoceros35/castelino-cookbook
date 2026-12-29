// The animated dish pictures. Every one is drawn from what its recipe says, as inline SVG,
// so there are no image downloads and they work offline. Motion lives in index.html (.dz-*).
// To add one: write a drawing in DRAW, then add a line to LIST and a word to MATCH.
window.Dishes = (() => {
  let seed = 1, uid = 0;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + R() * (b - a);
  const pick = a => a[Math.floor(R() * a.length)];
  const f = v => +v.toFixed(1);
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  // ---- shapes ----
  const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
  const S = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const C = (x, y, r, fill, e = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${e}/>`;
  const E = (x, y, a, b, fill, e = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${fill}" ${e}/>`;
  const G = (x, y, rot, k, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${k})">${inner}</g>`;
  // Placed by the outer group, moved by the inner one, so a CSS transform never fights the position
  const A = (cls, i, inner, st = '') => `<g class="dz ${cls}" style="--i:${i};${st}">${inner}</g>`;
  const blob = (r, k = .1, n = 12, sx = 1, sy = 1) => {
    const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = r * (1 + (R() - .5) * k); return [Math.cos(a) * q * sx, Math.sin(a) * q * sy]; });
    const m = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
    return 'M' + m(p[n - 1], p[0]) + p.map((a, i) => `Q${f(a[0])} ${f(a[1])} ${m(a, p[(i + 1) % n])}`).join('') + 'Z';
  };
  // Even scatter inside a circle, at least `gap` apart
  const scatter = (n, r, gap) => { const pts = []; let t = 0; while (pts.length < n && t++ < n * 60) { const a = R() * 6.2832, q = r * Math.sqrt(R()), p = [Math.cos(a) * q, Math.sin(a) * q]; if (pts.every(z => Math.hypot(z[0] - p[0], z[1] - p[1]) > gap)) pts.push(p); } return pts; };
  const shade = (d, x = 9, y = 14, o = .3) => P(d, '#2a0806', `opacity="${o}" transform="translate(${x} ${y})"`);
  // A solid piece: soft shadow, darker side, lit top
  const solid = (d, side, top, k = .93) => shade(d) + P(d, side) + P(d, top, `transform="translate(-2 -4) scale(${k})"`);
  // ---- dishes and pans ----
  const drop = u => C(420, 432, 372, `url(#s${u})`);
  const plate = u => drop(u) + C(400, 400, 350, `url(#p${u})`) + C(400, 400, 262, `url(#q${u})`) + C(400, 400, 252, 'var(--dz-in,#F7EFEC)');
  const bowl = (u, out, wall, fill, r = 268) => drop(u) + C(400, 400, 345, out) + C(400, 400, 345, 'none', 'stroke="#fff" stroke-opacity=".16" stroke-width="4"') + C(400, 400, 300, wall) + C(404, 410, r, fill);
  // ---- pieces of food ----
  const cilantro = (k = 1) => `<g transform="scale(${k})">` + S('M0 34Q4 14 0 0', '#4E8A34', 4) + [[0, -10], [-16, 2], [16, 0]].map(([x, y]) => `<g transform="translate(${x} ${y})">${P(blob(14, .45, 7), '#3F8A3A')}${P(blob(8, .4, 6), '#66AE4E', 'transform="translate(-2 -2)"')}</g>`).join('') + '</g>';
  const fleck = c => P(blob(rr(6, 10), .5, 6, 1.4, .8), c);
  const flecks = (n, r, cs, gap = 26) => scatter(n, r, gap).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, fleck(pick(cs)))).join('');
  const shrimp = (k = 1) => `<g transform="scale(${k})">` + S('M-24 26A34 34 0 1 1 30 18', '#2a0806', 27, 'opacity=".25" transform="translate(5 9)"') + S('M-24 26A34 34 0 1 1 30 18', '#E8744E', 27) + S('M-23 21A31 31 0 1 1 26 14', '#FBA983', 14) +
    [200, 240, 280, 320].map(a => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return S(`M${f(c * 22)} ${f(s * 22 - 4)}L${f(c * 45)} ${f(s * 45 - 4)}`, '#D9603B', 3.5); }).join('') + P('M24 16l22 4-8 10 6 14-24-10z', '#D9512F') + '</g>';
  const lime = (k = 1) => `<g transform="scale(${k})">` + shade('M-46 0A46 46 0 0 0 46 0Z', 5, 9, .28) + P('M-46 0A46 46 0 0 0 46 0Z', '#5E9B2C') + P('M-40 1A40 40 0 0 0 40 1Z', '#E6F3B8') + [[-24, 13], [-9, 24], [9, 24], [24, 13]].map(([x, y]) => P(`M0 4L${x * 1.35} ${y * 1.15}Q${x * .9} ${y * 1.6} ${x * .5} ${y * 1.35}Z`, '#B4D95A')).join('') + '</g>';
  const cube = (w, side, top) => { const d = `M${-w / 2} ${-w / 2 + 6}q0-6 6-6h${w - 12}q6 0 6 6v${w - 12}q0 6-6 6h${12 - w}q-6 0-6-6z`; return shade(d, 5, 8, .26) + P(d, side) + P(d, top, 'transform="translate(-1.500 -3) scale(.86)"'); };
  const berry = (k = 1) => `<g transform="scale(${k})">` + shade('M0 40C-40 14-44-20-22-30-10-35-4-30 0-26 4-30 10-35 22-30 44-20 40 14 0 40Z', 5, 8, .28) + P('M0 40C-40 14-44-20-22-30-10-35-4-30 0-26 4-30 10-35 22-30 44-20 40 14 0 40Z', '#D2222F') + P('M0 28C-24 10-27-11-15-18-7-21-3-18 0-14 3-18 7-21 15-18 27-11 24 10 0 28Z', '#F58A86') + P('M0 17C-9 7-11-3 0-9 11-3 9 7 0 17Z', '#FFE3DD') + '</g>';
  const leaf = (l, c, v) => `M0 0C${f(l * .18)} ${f(-l * .42)} ${f(l * .78)} ${f(-l * .4)} ${l} 0C${f(l * .78)} ${f(l * .4)} ${f(l * .18)} ${f(l * .42)} 0 0Z`;
  const spinach = l => { const d = leaf(l); return shade(d, 4, 9, .24) + P(d, pick(['#2F7236', '#3B8440', '#286530'])) + S(`M-14 0H${f(l * .85)}`, '#8CC07A', 3.5) + [.3, .5, .68].map(t => S(`M${f(l * t)} 0L${f(l * (t + .13))} ${f(-l * .2)}M${f(l * t)} 0L${f(l * (t + .13))} ${f(l * .2)}`, '#6AA95E', 2)).join(''); };
  const walnut = () => { const d = blob(24, .3, 9, 1.15, .9); return solid(d, '#8A5528', '#BC8145') + S('M-16 0Q-6-9 0 0T16-1M-8-10q3 7 0 18M9-11q-4 8 0 19', '#7A4820', 3); };
  const steam = (x = 400, y = 330) => `<g class="dz-steam" aria-hidden="true">` + [[-80, 0], [10, 1], [95, 2]].map(([dx, i]) => G(x + dx, y, 0, 1, A('dz-wisp', i, S('M0 60C-34 20 30-14 0-56S26-126 2-164', '#fff', 17)))).join('') + '</g>';
  // Noodles: many short arcs on rings, each with a dark edge so the strands read
  const noodles = (n, r, cs, edge, w = 12) => times(n, () => { const a = R() * 6.28, q = rr(r * .12, r * .92), l = rr(.9, 2.2), wob = rr(-14, 14), cx = rr(-22, 22), cy = rr(-22, 22); const p = Array.from({ length: 8 }, (_, i) => { const t = a + l * i / 7, z = Math.min(r - 6, q + Math.sin(i * 1.1) * wob); return [400 + cx * (1 - q / r) + Math.cos(t) * z, 400 + cy * (1 - q / r) + Math.sin(t) * z]; }); let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 1; i < 7; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f((p[i][0] + p[i + 1][0]) / 2)} ${f((p[i][1] + p[i + 1][1]) / 2)}`; return S(d, edge, w + 4) + S(d, pick(cs), w - 1); });

  const cookie = r => {
    const o = blob(r, .055, 18); let s = shade(o, r * .09, r * .14, .34) + P(o, '#B4702F') + P(o, '#DE9F56', 'transform="translate(-2 -4) scale(.955)"') + P(blob(r * .6, .12, 12), '#EDB970', `opacity=".7" transform="translate(${f(-r * .16)} ${f(-r * .2)})"`);
    s += times(7, () => { const a = R() * 6.28, q = r * rr(.1, .6), b = R() * 6.28, l = r * rr(.16, .32); return S(`M${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}q${f(Math.cos(b) * l * .5 + 5)} ${f(Math.sin(b) * l * .5 - 5)} ${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}`, '#A9642A', 3, 'opacity=".7"'); });
    return s + scatter(12, r * .8, r * .36).map(([x, y]) => { const c = r * rr(.085, .14), d = blob(c, .3, 7); return G(x, y, 0, 1, P(d, '#8E4F1E', `transform="translate(${f(c * .16)} ${f(c * .24)})"`) + P(d, '#3B1A10') + `<g class="dz dz-glint" style="--i:${f(R() * 9)}">${P(d, '#7A4230', `transform="translate(${f(-c * .2)} ${f(-c * .24)}) scale(.55)"`)}</g>`); }).join('');
  };

  const DRAW = {
    cookies: u => plate(u) + [[500, 300, 128], [292, 342, 134], [424, 512, 142]].map(([x, y, r], i) => G(x, y, 0, 1, A('dz-drop', i, A('dz-sway', i, cookie(r))))).join('') + scatter(9, 215, 60).map(([x, y]) => C(400 + x, 400 + y, rr(3, 6), '#B4702F')).join(''),

    pancakes: u => plate(u) + [[424, 432, 196], [388, 410, 194], [402, 388, 192]].map(([x, y, r], i) => G(x, y, 0, 1, A('dz-drop', i, (() => { const d = blob(r, .035, 18); return shade(d, 12, 18, .3) + P(d, '#EBC07A') + P(d, '#D99A4A', 'transform="scale(.965)"') + P(d, '#C27A30', 'transform="scale(.9)"') + P(blob(r * .74, .14, 14), '#D08C3F'); })()))).join('')
      + G(402, 388, 0, 1, A('dz-pour', 4, P('M-104-34C-92-98-22-116 36-102 104-88 124-34 112 16 106 44 120 92 100 104 80 114 74 74 62 62 44 46 34 88 32 150 31 184-3 184-3 150-3 104-14 76-38 72-60 70-58 112-78 112-100 111-92 70-104 38-114 12-110-10-104-34Z', '#7E3A0C', 'opacity=".9"') + P('M-88-34C-76-82-18-98 32-86 88-74 104-30 94 10 70-10 30-50-18-46-56-44-70-14-88-34Z', '#C46A1C', 'opacity=".75"') + S('M-66-52Q-30-84 22-76', '#FFD79A', 8, 'opacity=".75"')))
      + G(396, 366, -14, 1, A('dz-drop', 5, A('dz-melt', 0, P(blob(62, .22, 10), '#FFE9A0', 'opacity=".75"') + cube(72, '#EBC04A', '#FFE589')))) + steam(400, 250),

    guacamole: u => plate(u) + times(9, i => { const a = i * 40 + 12, t = a * Math.PI / 180; return G(400 + Math.cos(t) * 236, 400 + Math.sin(t) * 236, a + 90 + rr(-14, 14), 1, A('dz-drop', i * .5, A('dz-sway', i, (() => { const d = 'M-2-66Q4-72 9-64L62 40Q64 50 54 51L-54 47Q-63 46-59 37Z'; return solid(d, '#D99A35', '#F3C35C', .92) + scatter(6, 26, 15).map(([x, y]) => C(x, y + 16, rr(2, 4), '#C07F22')).join(''); })()))); })
      + C(410, 416, 196, '#1c0906', 'opacity=".28"') + C(400, 400, 190, '#4A4C50') + C(400, 400, 190, 'none', 'stroke="#fff" stroke-opacity=".2" stroke-width="4"') + C(400, 400, 164, '#33353A') + G(400, 402, 0, 1, P(blob(154, .06, 18), '#6F9A32') + P(blob(140, .1, 16), '#8DB944', 'transform="translate(-5 -8)"')) + times(1, () => scatter(20, 124, 44).map(([x, y]) => G(400 + x, 396 + y, R() * 360, 1, P(blob(rr(15, 26), .35, 8), pick(['#A6CF5C', '#7CA83A', '#B9DB74'])))).join(''))
      + scatter(17, 128, 42).map(([x, y], i) => G(400 + x, 396 + y, R() * 360, 1, A('dz-drop', 3 + i * .22, i % 3 == 0 ? cube(23, '#B8281F', '#E5503C') : i % 3 == 1 ? S('M-13 5Q0-13 13 5', '#8E3C78', 7) + S('M-12 3Q0-12 12 3', '#D9A3CC', 3) : cilantro(.6)))).join('')
      + G(520, 288, 38, 1, A('dz-dip', 0, solid('M-2-80Q4-86 10-77L70 46Q72 57 61 58L-61 54Q-71 53-67 43Z', '#D99A35', '#F7CB67', .92))),

    tacos: u => plate(u) + [[288, 398, -8], [404, 392, 0], [520, 400, 8]].map(([x, y, a], n) => G(x, y, a, 1, A('dz-drop', n * 1.2, (() => {
      const sh = 'M-46-168C-62-120-64 120-46 170Q0 194 46 170C64 120 62-120 46-168Q0-192-46-168Z';
      return shade(sh, 12, 16, .3) + P(sh, '#D29338') + P(sh, '#EFC069', 'transform="translate(-3 -3) scale(.93 .97)"') + scatter(12, 40, 17).map(([a1, b]) => C(a1, b * 3.7, rr(3, 6), '#C98A34', 'opacity=".7"')).join('')
        + P('M-22-160C-34-100-34 104-22 160Q0 172 22 160C34 104 34-100 22-160Q0-172-22-160Z', '#7B3F16')
        + times(11, i => G(rr(-13, 13), -146 + i * 29, rr(-40, 40), 1, P(blob(26, .5, 9), pick(['#6FAF3F', '#8BC653', '#A9D86F']))))
        + times(4, i => G(rr(-5, 5), -112 + i * 74, rr(-30, 50) + i * 70, 1, A('dz-sway', i + n, shrimp(.74))))
        + times(6, i => G(rr(-24, 24), -130 + i * 50, R() * 360, 1, i % 2 ? cube(17, '#B8281F', '#E5503C') : cilantro(.5)));
    })()))).join('') + G(214, 566, 38, 1, A('dz-drop', 4, A('dz-squeeze', 0, lime(.95)))) + G(596, 570, -30, 1, A('dz-drop', 4.6, lime(.95))),

    padthai: u => bowl(u, '#1F4E5A', '#173C46', '#8C4A1C') + times(1, () => noodles(62, 258, ['#E9B56B', '#F1C684', '#DDA253', '#F4D096'], '#A05E22'))
      + [[300, 300, 20], [508, 330, 120], [330, 500, 250], [470, 520, 190]].map(([x, y, a], i) => G(x, y, a, 1, A('dz-drop', i * .7, A('dz-sway', i, shrimp(1.15))))).join('')
      + scatter(7, 210, 90).map(([x, y], i) => G(400 + x, 400 + y, R() * 360, 1, A('dz-drop', 1 + i * .3, solid(blob(26, .35, 9, 1.2, .8), '#E3A81E', '#FBD75E')))).join('')
      + scatter(12, 225, 58).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, S('M-28 8Q0-14 26 4', '#C9BE98', 9) + S('M-28 8Q0-14 26 4', '#FBF6E2', 6) + E(28, 5, 7, 5, '#E8D46A'))).join('')
      + scatter(16, 228, 42).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, C(0, 0, 9, '#4F9A3C') + C(0, 0, 4.500, '#CFE9A8'))).join('') + G(412, 402, 10, 1, A('dz-drop', 4, cilantro(1.35)))
      + A('dz-lift', 0, S('M452 372Q440 420 462 462M474 366Q470 420 488 470M496 362Q500 410 486 452', '#A05E22', 15) + S('M452 372Q440 420 462 462M474 366Q470 420 488 470M496 362Q500 410 486 452', '#F1C684', 11) + S('M440 386 752 92', '#2a0806', 15, 'opacity=".28" transform="translate(12 20)"') + S('M440 386 752 92M494 392 786 142', '#7A2E1B', 15) + S('M440 383 752 89M494 389 786 139', '#B4543A', 5)) + steam(330, 300),

    poke: u => {
      const at = (deg, rad) => [400 + Math.cos(deg * Math.PI / 180) * rad, 400 + Math.sin(deg * Math.PI / 180) * rad];
      const zone = (a0, i, fn, n = 13) => times(1, () => A('dz-drop', i, times(n, k => { const [x, y] = at(a0 + 5 + (k * 37 % 50), 118 + (k * 53 % 125)); return G(x, y, R() * 360, 1, fn(k)); })));
      return bowl(u, '#E9E2DA', '#CFC5BB', '#F6F2EA') + scatter(90, 246, 19).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, E(0, 0, 11, 5, '#DDD5C7') + E(-1, -1, 10, 4, '#FFFDF7'))).join('')
        + zone(0, 0, () => cube(48, '#D8542F', '#FA8A62') + S('M-14-10 12-14M-14 2 12-2', '#FFC6AE', 3)) + zone(60, .8, () => cube(42, '#E39A15', '#FFC843'))
        + zone(120, 1.6, () => C(4, 7, 27, '#1c0906', 'opacity=".22"') + C(0, 0, 27, '#3E8B3D') + C(0, 0, 23, '#D8EFB4') + times(5, i => G(0, 0, i * 72, 1, E(11, 0, 5, 2.500, '#A9CF80'))))
        + zone(180, 2.4, () => shade(blob(15, .15, 8, 1.3, .9), 3, 6, .22) + P(blob(16, .12, 8, 1.3, .9), '#7DBB3C') + E(-4, -4, 8, 4, '#B9E27C'), 20)
        + zone(240, 3.2, () => S('M-30 6Q0-16 30 4', '#C9581A', 8) + S('M-30 4Q0-18 30 2', '#FF9440', 4), 18) + zone(300, 4, () => S('M-30 6Q-10-22 6 0T32-4', '#1E4D33', 9) + S('M-30 4Q-10-24 6-2T32-6', '#4C9463', 3), 18)
        + times(6, i => G(400 + i * 21 - 58, 386 + Math.abs(i - 2.500) * 7, -64 + i * 9, 1, A('dz-drop', 5 + i * .25, shade('M-62 0Q0-44 62 0 0 26-62 0Z', 3, 8, .22) + P('M-62 0Q0-44 62 0 0 26-62 0Z', '#5C8F2E') + P('M-54-1Q0-34 54-1 0 20-54-1Z', '#D5E48A'))))
        + scatter(34, 190, 26).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, E(0, 0, 6, 3.500, pick(['#FFF6DA', '#2B211C'])))).join('') + G(470, 330, 0, 1, A('dz-drop', 7, scatter(26, 32, 9).map(([x, y]) => C(x, y, 6, '#F2602B') + C(x - 2, y - 2, 2, '#FFC9A3')).join('')));
    },

    pasta: u => plate(u) + G(400, 402, 0, 1, shade(blob(226, .05, 20), 10, 16, .26)) + noodles(64, 226, ['#F2CE76', '#F7DB92', '#E9BE5E'], '#BC8630', 13)
      + G(400, 396, 0, 1, A('dz-drop', 1, P(blob(150, .22, 16), '#7E160E') + P(blob(140, .22, 16), '#B5281A', 'transform="translate(-3 -6)"') + scatter(34, 124, 30).map(([x, y]) => G(x, y, R() * 360, 1, solid(blob(rr(12, 20), .4, 8), '#5B2413', pick(['#8A3E22', '#97472A'])))).join('') + scatter(9, 120, 50).map(([x, y]) => G(x, y, R() * 360, 1, solid(blob(17, .3, 8), '#A51D12', '#E2482F'))).join('')))
      + flecks(18, 140, ['#3F7F33', '#5C9C45']) + scatter(20, 150, 34).map(([x, y], i) => G(400 + x, 392 + y, R() * 360, 1, A('dz-snow', i, P(blob(9, .5, 6, 1.7, .8), '#FFF3CF')))).join('') + steam(400, 300),

    steak: u => { const d = 'M-176-26C-170-112-92-140-14-126 40-116 74-138 124-118 186-92 196-20 170 34 146 84 96 74 54 100-4 136-86 134-134 92-166 64-180 22-176-26Z';
      return drop(u) + P('M560 520 742 716Q770 742 748 764 726 784 702 758L520 560Z', '#1D1D20') + C(400, 400, 342, '#1D1D20') + C(400, 400, 342, 'none', 'stroke="#fff" stroke-opacity=".16" stroke-width="4"') + C(400, 400, 304, '#2B2B2F') + times(11, i => { const x = -250 + i * 50, h = Math.sqrt(288 * 288 - x * x); return S(`M${400 + x} ${f(400 - h)}V${f(400 + h)}`, '#18181A', 15) + S(`M${397 + x} ${f(402 - h)}V${f(398 + h)}`, '#44444A', 5); })
        + G(400, 402, -12, 1.12, A('dz-drop', 1, A('dz-sizzle', 0, shade(d, 12, 20, .5) + P(d, '#E3BE8D') + P(d, '#6E3218', 'transform="scale(.955)"') + P(d, '#8E4824', 'transform="translate(-4 -7) scale(.9)"') + `<clipPath id="k${u}">${P(d, '#000', 'transform="scale(.93)"')}</clipPath><g clip-path="url(#k${u})">` + times(6, i => S(`M${-170 + i * 66} 150 ${-90 + i * 66}-150`, '#3A170B', 15, 'opacity=".9"')) + '</g>' + scatter(46, 118, 17).map(([x, y]) => C(x * 1.2, y * .8, rr(2, 5), pick(['#1E0E08', '#D9A25C', '#A8351C', '#F0D9A8']))).join('') + S('M-134-60Q-90-104-24-100', '#FFD2A0', 9, 'opacity=".5" class="dz-shine"'))))
        + times(12, i => { const a = i * .52 + .2; return G(400 + Math.cos(a) * 246, 402 + Math.sin(a) * 206, 0, 1, A('dz-spit', i, C(0, 0, rr(4, 8), '#F2C46D'))); }) + steam(390, 280); },

    salmon: u => { const d = 'M-206 34C-196-52-104-98 6-94 104-90 180-62 208-8 214 24 176 44 128 56 34 82-86 98-164 84-196 78-210 62-206 34Z';
      return plate(u) + G(404, 414, -14, 1, A('dz-pour', 0, P(blob(236, .16, 18, 1, .56), '#7A2A12', 'opacity=".32"') + P(blob(222, .16, 16, 1, .5), '#A04A20', 'opacity=".35" transform="translate(-4 -4)"'))) + G(400, 392, -14, 1.06, A('dz-drop', 1, shade(d, 10, 18, .36) + P(d, '#D8643A') + P(d, '#F58F63', 'transform="translate(-3 -7) scale(.94)"') + `<clipPath id="k${u}">${P(d, '#000', 'transform="translate(-3 -7) scale(.93)"')}</clipPath><g clip-path="url(#k${u})">` + times(10, i => S(`M${-196 + i * 44} 92Q${-150 + i * 44} 4 ${-196 + i * 44}-96`, '#FFD2B8', 6)) + P('M-210-10C-120-60 90-70 220-20V20C100-10-80 0-210 50Z', '#8A2C12', 'opacity=".72"') + `<g class="dz dz-sheen">${P('M-50-130H0L-40 130H-90Z', '#fff', 'opacity=".34"')}</g></g>` + scatter(22, 88, 26).map(([x, y]) => G(x * 1.8, y * .55 - 4, R() * 360, 1, pick([C(0, 0, 4, '#2B140C'), P(blob(6, .4, 6, 1.6, .8), '#D3261A')]))).join('')))
        + times(5, i => G(290 + i * 54, 572 - Math.abs(i - 2) * 9, 0, 1, A('dz-drop', 3 + i * .3, C(0, 0, 13, '#B4421E', 'opacity=".9"') + E(-4, -4, 5, 3, '#FFC49A')))) + steam(410, 300); },

    burger: u => plate(u) + [[300, 330, 128], [500, 486, 146]].map(([x, y, r], n) => G(x, y, n * 40, 1, A('dz-drop', n * 1.500, (() => { const b = blob(r, .02, 18); return C(12, 18, r * 1.08, '#2a0806', 'opacity=".3"') + P(blob(r * 1.17, .16, 26), '#5E9E37') + P(blob(r * 1.1, .15, 24), '#8CC653') + C(0, 0, r, '#5F2A14') + C(-2, -4, r * .93, '#874324') + scatter(16, r * .8, 26).map(([a, c]) => C(a, c, rr(4, 8), '#5F2A14')).join('') + P(`M0 ${-r * 1.08}L${r * 1.02} 0 0 ${r * 1.08} ${-r * 1.02} 0Z`, '#F5AE27') + [[-.34, -.3], [.36, -.2], [.02, .38]].map(([a, c]) => C(a * r, c * r, r * .4, '#B8261C') + C(a * r - 1, c * r - 2, r * .34, '#E85640') + times(4, k => G(a * r, c * r, k * 90 + 45, 1, E(r * .18, 0, r * .09, r * .06, '#FFC79A')))).join('')
        + A('dz-lid', n, C(8, 13, r, '#2a0806', 'opacity=".25"') + P(b, '#B8702A') + P(b, '#DE9C4C', 'transform="translate(-3 -5) scale(.94)"') + E(-r * .26, -r * .34, r * .42, r * .27, '#F3C27C', 'opacity=".75"') + scatter(26, r * .78, r * .22).map(([a, c]) => G(a, c, R() * 360, 1, E(1, 2, 8, 5, '#A8641F') + E(0, 0, 8, 5, '#FFF0CB'))).join('')); })()))).join(''),

    curry: u => bowl(u, '#A5612B', '#6E3A16', '#B8480F') + C(400, 400, 345, 'none', 'stroke="#E2A35C" stroke-width="7" stroke-opacity=".7"') + G(400, 406, 0, 1, A('dz-swirl', 0, P(blob(250, .06, 20), '#CF5E16') + times(7, i => { const a = i * .9; return S(`M${f(Math.cos(a) * 70)} ${f(Math.sin(a) * 70)}A${120 + i * 14} ${120 + i * 14} 0 0 1 ${f(Math.cos(a + 1.200) * (170 + i * 8))} ${f(Math.sin(a + 1.200) * (170 + i * 8))}`, '#EE8A2E', 15, 'opacity=".55"'); }) + scatter(20, 225, 48).map(([x, y]) => C(x, y, rr(6, 15), '#F6A93F', 'opacity=".65"')).join('')))
      + scatter(11, 190, 98).map(([x, y], i) => G(400 + x, 400 + y, R() * 360, 1, A('dz-drop', i * .4, A('dz-bob', i, (() => { const d = blob(rr(40, 52), .28, 9, 1.150, .9); return shade(d, 7, 12, .35) + P(d, '#A24A14') + P(d, '#E08B3A', 'transform="translate(-2 -5) scale(.88)"') + P(blob(20, .3, 8, 1.3, .7), '#F7BB6C', 'transform="translate(-8 -12)" opacity=".8"'); })())))).join('')
      + scatter(12, 215, 62).map(([x, y]) => G(400 + x, 400 + y, R() * 360, 1, S('M-28 8Q0-20 28 6', '#A0561C', 9) + S('M-28 6Q0-22 28 4', '#F2CB8D', 5))).join('')
      + [[372, 368, 10], [452, 440, 70], [318, 470, -40], [470, 316, 30]].map(([x, y, a], i) => G(x, y, a, 1, A('dz-drop', 4 + i * .4, cilantro(1.1)))).join('') + steam(400, 310),

    skewers: u => { const beef = () => solid(blob(37, .24, 9), '#4E2010', '#8B4526') + S('M-20-12 14 14M-6-22 24 4', '#331108', 6), cuke = () => C(5, 8, 32, '#1c0906', 'opacity=".25"') + C(0, 0, 32, '#33803A') + C(0, 0, 27, '#CFEBAE') + times(6, i => G(0, 0, i * 60, 1, E(14, 0, 6, 3, '#9CC777'))), tom = () => C(5, 8, 32, '#1c0906', 'opacity=".25"') + C(0, 0, 32, '#B71F18') + C(-3, -4, 27, '#E8432F') + E(-11, -13, 9, 6, '#FF9C84'), on = () => shade(blob(33, .1, 9, .7, 1), 4, 7, .22) + P(blob(35, .08, 9, .7, 1), '#B98CC0') + P(blob(29, .08, 9, .66, 1), '#F6E9F5'), feta = () => cube(50, '#DCD3C2', '#FFFCF3');
      return plate(u) + times(4, i => G(400, 268 + i * 90, -16, 1, A('dz-drop', i * .9, S('M-268 0H282', '#2a0806', 8, 'opacity=".25" transform="translate(6 12)"') + S('M-268 0H282', '#C99A55', 9) + S('M-268-2H282', '#EBC98C', 3) + A('dz-roll', i, [beef, cuke, feta, tom, beef, on].map((g, k) => G(-172 + k * 69, 0, rr(-12, 12), 1, [beef, cuke, feta, tom, beef, on][(k + i * 2) % 6]())).join(''))))) + flecks(26, 235, ['#3F7F33', '#6FAE52'], 38); },

    soup: u => drop(u) + P('M34 356Q8 400 34 444L96 436V364ZM766 356Q792 400 766 444L704 436V364Z', '#7A3E1C') + C(400, 400, 330, '#7A3E1C') + C(400, 400, 330, 'none', 'stroke="#D79A62" stroke-width="6" stroke-opacity=".6"') + C(400, 400, 290, '#E5CFA8') + C(404, 408, 266, '#6E3208') + G(400, 404, 0, 1, A('dz-swirl', 0, P(blob(248, .05, 18), '#8E4510') + scatter(22, 232, 44).map(([x, y]) => G(x, y, R() * 360, 1, S('M-36 10Q0-26 36 8', '#6E3208', 13) + S('M-36 8Q0-28 36 6', '#D99A48', 8))).join('')))
      + [[330, 330, -18], [482, 352, 24], [404, 494, 6]].map(([x, y, a], i) => G(x, y, a, 1, A('dz-drop', 1 + i, A('dz-bob', i, (() => { const d = blob(94, .05, 14, 1.140, .84); return shade(d, 8, 16, .4) + P(d, '#A8682A') + P(d, '#E9BF7C', 'transform="scale(.92)"') + P(blob(88, .2, 13, 1.150, .85), '#EFA92E') + P(blob(78, .22, 12, 1.120, .84), '#FFD468', 'transform="translate(-3 -5)"') + scatter(8, 58, 28).map(([p, q], k) => G(p, q, 0, 1, A('dz-bubble', k + i * 3, C(0, 0, rr(8, 13), '#C9761C') + C(-2, -2, 6, '#F6BE55')))).join(''); })())))).join('') + flecks(20, 225, ['#53752F', '#7A9A45'], 36) + steam(400, 300),

    salad: u => bowl(u, '#EDE6DF', '#D3C8BE', '#3E6B34') + times(34, i => { const a = i * 2.400, q = 238 - i * 5.800; return G(400 + Math.cos(a) * q, 400 + Math.sin(a) * q, a * 57.300 + 180 + rr(-40, 40), 1, A(i % 5 ? '' : 'dz-sway', i, spinach(rr(96, 132)))); })
      + scatter(10, 190, 96).map(([x, y], i) => G(400 + x, 400 + y, R() * 360, 1, A('dz-drop', i * .45, berry(rr(.95, 1.150))))).join('') + scatter(15, 215, 70).map(([x, y], i) => G(400 + x, 400 + y, R() * 360, 1, A('dz-drop', 3 + i * .2, i % 2 ? walnut() : solid(blob(19, .4, 8), '#D8D0C0', '#FFFDF6')))).join('')
      + `<path class="dz-drizzle" pathLength="1" d="M214 330C290 250 330 420 400 330S520 260 560 350 420 420 330 440 260 540 380 520 540 440 590 490" fill="none" stroke="#5B2412" stroke-width="9" stroke-linecap="round" opacity=".82"/>`,

    muffins: u => plate(u) + [[298, 300], [500, 310], [306, 498], [506, 506]].map(([x, y], n) => G(x, y, n * 23, 1, A('dz-drop', n, A('dz-sway', n, (() => { let z = 'M'; for (let i = 0; i < 48; i++) { const q = i % 2 ? 98 : 107, a = i / 48 * 6.2832; z += (i ? 'L' : '') + f(Math.cos(a) * q) + ' ' + f(Math.sin(a) * q); } return shade(z + 'Z', 9, 14, .3) + P(z + 'Z', '#C8D8EA') + times(24, i => G(0, 0, i * 15, 1, S('M86 0H102', '#8FA9C6', 3))) + P(blob(91, .05, 14), '#B9782E') + P(blob(85, .08, 13), '#E4AE5C', 'transform="translate(-2 -4)"') + P(blob(48, .2, 10), '#F5CD88', 'opacity=".8" transform="translate(-16 -20)"') + scatter(9, 66, 33).map(([a, b]) => G(a, b, 0, 1, P(blob(21, .3, 8), '#7A4A7C', 'opacity=".5"') + C(1, 2, 14, '#232B63') + C(-1, -1, 12, '#3F4B99') + E(-5, -5, 4, 3, '#A9B6EE'))).join('') + scatter(16, 74, 17).map(([a, b]) => P(`M${f(a)} ${f(b)}h4v4h-4z`, '#FFF6DD')).join(''); })())))).join('') + G(404, 404, 0, 1, A('dz-spin', 0, C(3, 5, 17, '#1c0906', 'opacity=".25"') + C(0, 0, 17, '#3F4B99') + E(-5, -6, 5, 3.500, '#A9B6EE'))) + steam(400, 270),

    shortcake: u => { const wedge = (r, a0, a1) => { const p = a => `${f(Math.cos(a * Math.PI / 180) * r)} ${f(Math.sin(a * Math.PI / 180) * r)}`; return `M0 0L${p(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}Z`; };
      const dollop = () => C(4, 7, 30, '#1c0906', 'opacity=".2"') + P(blob(33, .16, 9), '#EADFD6') + P(blob(25, .16, 8), '#FFFDFA') + S('M-12 2A12 12 0 1 1 6 11', '#E2D5CB', 4);
      const part = (a0, a1, n) => { const w = wedge(214, a0, a1), step = (a1 - a0) / n; return P(w, '#2a0806', 'opacity=".28" transform="translate(12 18)"') + P(w, '#E3B469') + P(wedge(209, a0, a1), '#FFF8F2') + P(wedge(186, a0, a1), '#F8EAE2') + times(n, i => { const a = (a0 + step * (i + .5)) * Math.PI / 180; return G(Math.cos(a) * 172, Math.sin(a) * 172, 0, 1, dollop()) + G(Math.cos(a) * 108, Math.sin(a) * 108, a * 57.300 - 90, 1, berry(.95)); }); };
      return plate(u) + G(396, 400, 0, 1, A('dz-drop', 0, part(62, 382, 8))) + G(396, 400, 0, 1, A('dz-drop', 2, A('dz-slice', 0, part(22, 62, 1)))) + G(396, 398, 0, 1, A('dz-drop', 3, berry(1.250))) + scatter(8, 235, 40).map(([x, y]) => C(400 + x, 400 + y, 4, '#E3B469')).join(''); }
  };

  // The rotation, in order. `title` ties a picture to its own recipe in the cookbook.
  const LIST = [
    ['cookies', 'Ryan’s Famous Chocolate Chip Cookies', 'Chocolate chip cookies on a plate'],
    ['curry', 'Chicken Curry', 'A bowl of chicken curry with onions and cilantro'],
    ['tacos', 'Shrimp/Chicken Tacos', 'Three shrimp tacos with lime'],
    ['pasta', 'Meat Sauce', 'Spaghetti with meat sauce and parmesan'],
    ['muffins', 'Blueberry Muffins', 'Four blueberry muffins'],
    ['poke', 'Poke Bowl', 'A poke bowl with fish, mango, cucumber, edamame and avocado'],
    ['steak', 'Steak', 'A steak in a grill pan'],
    ['pancakes', 'Pancakes', 'A stack of pancakes with butter and syrup'],
    ['salad', 'Spinach Salad with Strawberries & Walnuts', 'Spinach salad with strawberries, walnuts and goat cheese'],
    ['padthai', 'Pad Thai', 'Pad thai with shrimp, egg and bean sprouts'],
    ['burger', 'Hamburgers', 'Two hamburgers in sesame buns'],
    ['soup', 'Onion Soup', 'Onion soup with cheese toasts'],
    ['guacamole', 'Guacamole', 'Guacamole with tortilla chips'],
    ['salmon', 'Roasted Salmon with Hoisin Glaze', 'Salmon with a hoisin glaze'],
    ['skewers', 'Flank Steak & Greek Salad Skewers', 'Flank steak and Greek salad skewers'],
    ['shortcake', 'Strawberry ShortCake', 'Strawberry shortcake with a slice pulled out']
  ].map(([key, title, alt]) => ({ key, title, alt }));

  // Which picture suits a recipe: the first word that fits its name, then its section.
  const MATCH = [
    ['cookies', /cookie|brittle|fudge|square|brownie/], ['muffins', /muffin|bread|scone|loaf/], ['shortcake', /cake|brul|dessert|pie\b|tart(?!are)|pudding/],
    ['tacos', /taco|quesad|burrito|crema/], ['guacamole', /guac|salsa|\bdip\b|brie|bomba/], ['padthai', /pad thai|stir.?fry|noodle|ramen/], ['poke', /poke|sushi|tartare|katsu|korean/],
    ['burger', /burger/], ['skewers', /skewer|kebab|shrimp$|meatball(?!.*curry)/], ['salmon', /salmon|fish(?!.*(curry|masala))/], ['salad', /salad/], ['soup', /soup|gravy|risotto|stew|chowder|bake/],
    ['pasta', /pasta|sauce|alfredo|pesto|penne|orzo|lasagn|spaghetti|tomato/], ['steak', /steak|lamb|pork|rib|bbq|chicken|wings/], ['pancakes', /pancake|waffle|crepe|toast|granola/]
  ];
  const BY_SECTION = { Breakfast: 'pancakes', Appetizers: 'guacamole', Mexican: 'tacos', Asian: 'padthai', Pasta: 'pasta', 'Mains & Protein': 'steak', Indian: 'curry', 'Other Favourites': 'soup', 'Baked Goods': 'muffins', Desserts: 'shortcake' };
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
  const forRecipe = (title, section) => {
    const t = plain(title), own = LIST.find(d => plain(d.title) === t);
    if (own) return own;
    let key = section === 'Indian' ? (/kebab/.test(t) ? 'skewers' : 'curry') : (MATCH.find(([, rx]) => rx.test(t)) || [])[0];
    return LIST.find(d => d.key === (key || BY_SECTION[section])) || LIST[0];
  };
  const svg = key => {
    const d = LIST.find(x => x.key === key) || LIST[0], u = 'dz' + (++uid);
    seed = 7 + LIST.indexOf(d) * 97;
    const stop = (o, v, x = '') => `<stop offset="${o}" style="stop-color:${v}" ${x}/>`;
    return `<svg class="dish" viewBox="0 0 800 800" role="img" aria-label="${d.alt}" data-dish="${d.key}"><defs><radialGradient id="s${u}">${stop('.78', 'var(--dz-shadow,#4a040e)', 'stop-opacity=".45"')}${stop(1, 'var(--dz-shadow,#4a040e)', 'stop-opacity="0"')}</radialGradient><linearGradient id="p${u}" x2="1" y2="1">${stop(0, 'var(--dz-plate,#fff)')}${stop(1, 'var(--dz-rim,#EFE3DF)')}</linearGradient><linearGradient id="q${u}" x2="1" y2="1">${stop(0, 'var(--dz-rim,#EFE3DF)')}${stop(1, 'var(--dz-plate,#fff)')}</linearGradient></defs>${DRAW[d.key](u)}</svg>`;
  };
  const NOTE = { 'Lunch Ideas': 'burger', 'Quick Meals': 'tacos', Christmas: 'shortcake' };
  const forSection = name => LIST.find(d => d.key === (NOTE[name] || BY_SECTION[name])) || LIST[0];
  return { list: LIST, svg, forRecipe, forSection };
})();
