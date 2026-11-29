// Figur-motor: tegner en udfyldt figur set fra siden ud fra led-positioner
// og animerer mellem to stillinger. Figuren vender mod højre.
(function () {
  const HUD = '#C9D1DB', HUD2 = '#8E98A5', TROJE = '#8D99A8', SHORTS = '#4A5563',
    SKO = '#2F363F', M1 = '#C6F432', M2 = '#7E9A1E', GUIDE = '#7CC4FF', FEJL = '#FF6B5B';

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const len = (a) => Math.hypot(a[0], a[1]) || 1;
  const unit = (a) => mul(a, 1 / len(a));
  const perp = (a) => unit([a[1], -a[0]]); // torso: ryg-side · lemmer: forside
  const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const rot = (v, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const f = (n) => Math.round(n * 10) / 10;
  const P = (p) => f(p[0]) + ',' + f(p[1]);

  const LED = ['hip', 'sh', 'kn', 'an', 'el', 'ha', 'kn2', 'an2', 'el2', 'ha2', 'hd'];
  const TAL = ['bend', 'fa', 'fa2'];

  // Udfyld manglende felter (bagerste arm/ben følger forreste med lille forskydning)
  function norm(p) {
    const q = Object.assign({ bend: 0, fa: 0 }, p);
    const off = q.off || [-3, -3];
    ['kn', 'an', 'el', 'ha'].forEach((k) => { if (!q[k + '2']) q[k + '2'] = add(q[k], off); });
    if (q.fa2 === undefined) q.fa2 = q.fa;
    if (!q.hd) q.hd = [0, 0];
    return q;
  }
  function blend(a, b, t) {
    const o = {};
    LED.forEach((k) => { o[k] = lerpP(a[k], b[k], t); });
    TAL.forEach((k) => { o[k] = a[k] + (b[k] - a[k]) * t; });
    return o;
  }

  const ln = (a, b, c, w, extra) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`;
  const ci = (a, r, c, extra) => `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r}" fill="${c}"${extra || ''}/>`;
  const segPart = (a, b, t0, t1, side, d, c, w) => ln(add(lerpP(a, b, t0), mul(side, d)), add(lerpP(a, b, t1), mul(side, d)), c, w);
  const mc = (v) => (v === 1 ? M1 : M2);

  // Tegn én stilling. m = muskler {quad,hams,glute,chest,back,core,shoulder,biceps,triceps,calf}
  function tegn(p, ex, opt) {
    opt = opt || {};
    const m = opt.ingenMuskler ? {} : (ex.m || {});
    const fejl = !!opt.fejl;
    const v = sub(p.sh, p.hip), back = perp(v), front = mul(back, -1);
    const head = add(add(p.sh, mul(unit(v), 25)), p.hd);
    const ctrl = add(lerpP(p.hip, p.sh, 0.5), mul(back, p.bend * 1.6));
    const toe = add(p.an, rot([22, 0], p.fa)), toe2 = add(p.an2, rot([22, 0], p.fa2));
    let s = '';
    const eq = ex.udstyr ? ex.udstyr(p) : { bag: '', for: '' };
    s += eq.bag || '';
    // bagerste arm og ben
    s += ln(p.hip, p.kn2, HUD2, 19) + ln(p.kn2, p.an2, HUD2, 16) + ln(p.an2, toe2, SKO, 9);
    s += ln(p.sh, p.el2, HUD2, 12) + ln(p.el2, p.ha2, HUD2, 10) + ci(p.ha2, 5.5, HUD2);
    // torso som kurve (bend > 0 = rund ryg)
    const torsoFarve = fejl ? '#6B4A4A' : TROJE;
    s += `<path d="M${P(p.hip)} Q${P(ctrl)} ${P(p.sh)}" fill="none" stroke="${torsoFarve}" stroke-width="31" stroke-linecap="round"/>`;
    s += ci(p.hip, 14, SHORTS);
    if (m.core) s += segPart(p.hip, p.sh, 0.12, 0.5, front, 9, mc(m.core), 9);
    if (m.chest) s += segPart(p.hip, p.sh, 0.62, 0.9, front, 9, mc(m.chest), 10);
    if (m.back) s += segPart(p.hip, p.sh, 0.4, 0.86, back, 9 + p.bend * 0.8, mc(m.back), 10);
    if (m.glute) s += ci(add(p.hip, mul(back, 9)), 10, mc(m.glute));
    // hals og hoved
    s += ln(p.sh, lerpP(p.sh, head, 0.6), HUD, 11) + ci(head, 14, HUD);
    // forreste ben
    s += ln(p.hip, p.kn, HUD, 21) + ln(p.hip, lerpP(p.hip, p.kn, 0.45), SHORTS, 23);
    const lf = perp(sub(p.kn, p.hip));
    if (m.quad) s += segPart(p.hip, p.kn, 0.45, 0.88, lf, 4, mc(m.quad), 10);
    if (m.hams) s += segPart(p.hip, p.kn, 0.45, 0.88, mul(lf, -1), 4, mc(m.hams), 10);
    s += ln(p.kn, p.an, HUD, 17);
    if (m.calf) s += segPart(p.kn, p.an, 0.15, 0.6, mul(perp(sub(p.an, p.kn)), -1), 3, mc(m.calf), 8);
    s += ln(p.an, toe, SKO, 10);
    // forreste arm
    if (m.shoulder) s += ci(p.sh, 10, mc(m.shoulder));
    s += ln(p.sh, p.el, HUD, 13);
    const af = perp(sub(p.el, p.sh));
    if (m.biceps) s += segPart(p.sh, p.el, 0.25, 0.8, af, 3, mc(m.biceps), 7);
    if (m.triceps) s += segPart(p.sh, p.el, 0.25, 0.8, mul(af, -1), 3, mc(m.triceps), 7);
    s += ln(p.el, p.ha, HUD, 11) + ci(p.ha, 6, HUD);
    s += eq.for || '';
    // ryglinje
    if (ex.ryglinje !== false && !opt.ingenGuide) {
      const off = 19 + Math.max(0, p.bend) * 0.9;
      const a = add(p.hip, mul(back, off)), b = add(p.sh, mul(back, off));
      s += ln(a, b, fejl ? FEJL : GUIDE, 2.5, ' stroke-dasharray="6 5" opacity="0.9"');
    }
    // nummererede punkter til tips
    if (opt.punkter && ex.tips) {
      ex.tips.forEach((t, i) => {
        if (!t.at || !p[t.at]) return;
        const c = add(p[t.at], t.d || [16, -16]);
        s += ci(c, 9, '#111418', ` stroke="${GUIDE}" stroke-width="2"`) + `<text x="${f(c[0])}" y="${f(c[1] + 4)}" text-anchor="middle" font-size="11" font-weight="700" fill="${GUIDE}" font-family="Inter,system-ui,sans-serif">${i + 1}</text>`;
      });
    }
    if (fejl) s += `<g stroke="${FEJL}" stroke-width="5" stroke-linecap="round"><line x1="196" y1="14" x2="222" y2="40"/><line x1="222" y1="14" x2="196" y2="40"/></g>`;
    return s;
  }

  const gulv = (y) => `<line x1="6" y1="${y}" x2="234" y2="${y}" stroke="#39414C" stroke-width="3" stroke-linecap="round"/>`;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  // Start animation i et <svg>-element. Returnerer stop-funktion.
  function animer(svg, ex, onFase) {
    const a = norm(ex.p0), b = norm(ex.p1);
    const T = ex.tempo || {};
    const h0 = T.h0 ?? 0.5, d01 = T.d01 ?? 1.2, h1 = T.h1 ?? 0.4, d10 = T.d10 ?? 1.8;
    const tot = h0 + d01 + h1 + d10;
    let raf, sidstFase = -1, start = performance.now();
    function frame(now) {
      const t = ((now - start) / 1000) % tot;
      let k, fase;
      if (t < h0) { k = 0; fase = 0; }
      else if (t < h0 + d01) { k = ease((t - h0) / d01); fase = 1; }
      else if (t < h0 + d01 + h1) { k = 1; fase = 2; }
      else { k = 1 - ease((t - h0 - d01 - h1) / d10); fase = 3; }
      svg.innerHTML = gulv(ex.gulv || 222) + tegn(blend(a, b, k), ex, { punkter: true });
      if (fase !== sidstFase) { sidstFase = fase; if (onFase) onFase(fase); }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  function stillbillede(ex, which, opt) {
    let p;
    if (which === 'fejl') p = norm(Object.assign({}, ex.p1, ex.fejl.p));
    else p = norm(which === 1 ? ex.p1 : ex.p0);
    return gulv(ex.gulv || 222) + tegn(p, ex, Object.assign({ fejl: which === 'fejl', ingenMuskler: which === 'fejl' }, opt || {}));
  }

  // Hjælpere til udstyr
  const U = {
    ln, ci,
    rect: (x, y, w, h, c, r) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r ?? 3}" fill="${c || '#5A6573'}"/>`,
    hv: (p, vinkel) => { // håndvægt i hånden
      const d = unit(rot([1, 0], vinkel || 0));
      const a = add(p, mul(d, -11)), b = add(p, mul(d, 11));
      return ln(a, b, '#6B7684', 6) + ln(a, add(a, mul(d, 6)), '#39414C', 14) + ln(b, add(b, mul(d, -6)), '#39414C', 14);
    },
    kabel: (a, b) => ln(a, b, '#A7B0BC', 1.8),
    stak: (x, y, h) => { let s = U.rect(x, y, 22, h, '#262C35', 4); for (let i = 0; i < 4; i++) s += U.rect(x + 3, y + h - 14 - i * 13, 16, 10, '#5A6573', 2); return s; },
    pude: (a, b, w) => ln(a, b, '#5A6573', w || 13),
    add, sub, mul, unit, perp, lerpP,
  };

  window.Figur = { animer, stillbillede, U, norm };
})();
