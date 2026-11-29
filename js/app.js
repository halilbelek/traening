// Træning – app-logik. Alle data gemmes på telefonen (localStorage).
(function () {
  const VERSION = '1.0';
  const NOGLE = 'traening_v1';
  const $ = (s, r) => (r || document).querySelector(s);
  const main = $('#main');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kopi = (o) => JSON.parse(JSON.stringify(o));
  const tal = (v) => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
  const dk = (n, d) => (n == null ? '–' : Number(n).toLocaleString('da-DK', { maximumFractionDigits: d ?? 1 }));
  const idagStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const DAGE = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
  const MDR = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const kortDato = (s) => { const d = new Date(s); return d.getDate() + '. ' + MDR[d.getMonth()]; };

  // ---------- data ----------
  function nyData() {
    return { v: 1, program: kopi(STANDARD_PROGRAM), naeste: 'A', maal: 3, sessions: [], krop: [], aktiv: null, backup: null, oprettet: new Date().toISOString() };
  }
  let D;
  try { D = JSON.parse(localStorage.getItem(NOGLE)) || nyData(); } catch (e) { D = nyData(); }
  function gem() { try { localStorage.setItem(NOGLE, JSON.stringify(D)); } catch (e) { alert('Kunne ikke gemme: ' + e.message); } }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // ---------- hjælpere ----------
  function ugeStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); const w = (x.getDay() + 6) % 7; x.setDate(x.getDate() - w); return x; }
  function passerDenneUge() { const s = ugeStart(new Date()).getTime(); return D.sessions.filter((x) => new Date(x.start).getTime() >= s); }
  function sidsteFor(id) {
    for (let i = D.sessions.length - 1; i >= 0; i--) {
      const o = D.sessions[i].ovelser.find((x) => x.id === id && x.saet.some((s) => s.ok));
      if (o) return { dato: D.sessions[i].start, o };
    }
    return null;
  }
  function saetTekst(ex, s) {
    if (ex.type === 'tid') return (s.sek ?? '–') + ' sek';
    if (ex.type === 'reps') return (s.reps ?? '–') + ' reps';
    return (s.reps ?? '–') + ' × ' + dk(s.kg) + ' kg';
  }
  function resume(ex, o) {
    const ok = o.saet.filter((s) => s.ok);
    if (!ok.length) return '';
    if (ex.type === 'kg') {
      const kgs = [...new Set(ok.map((s) => s.kg))];
      if (kgs.length === 1) return ok.length + ' sæt: ' + ok.map((s) => s.reps).join('/') + ' reps @ ' + dk(kgs[0]) + ' kg';
    }
    return ok.map((s) => saetTekst(ex, s)).join(', ');
  }
  // Forslag til næste gang (dobbelt progression)
  function forslag(pi) {
    const ex = OV[pi.id], s = sidsteFor(pi.id);
    if (!s) return { kg: null, sek: null, tekst: ex.type === 'kg' ? 'Første gang: vælg en vægt du kan løfte ' + pi.max + ' gange med god teknik.' : '' };
    const ok = s.o.saet.filter((x) => x.ok);
    if (ex.type === 'kg') {
      const kg = Math.max(...ok.map((x) => x.kg || 0));
      const topSaet = ok.filter((x) => x.kg === kg);
      const allMax = topSaet.length >= pi.saet && topSaet.every((x) => (x.reps || 0) >= pi.max);
      const ondt = s.o.ondt;
      if (ondt) return { kg: Math.max(0, kg - ex.trin), tekst: 'Ryggen sagde fra sidst – prøv ' + dk(Math.max(0, kg - ex.trin)) + ' kg.', ned: true };
      if (allMax) return { kg: +(kg + ex.trin).toFixed(2), tekst: 'Du nåede ' + pi.max + ' reps i alle sæt – prøv ' + dk(kg + ex.trin) + ' kg.', op: true };
      return { kg, tekst: 'Samme vægt – sigt efter flere reps end sidst.' };
    }
    if (ex.type === 'tid') {
      const sek = Math.max(...ok.map((x) => x.sek || 0));
      const naa = ok.length >= pi.saet && ok.every((x) => (x.sek || 0) >= pi.max);
      return { sek: naa ? sek : Math.min(pi.max, sek + 5), tekst: naa ? 'Du holder ' + pi.max + ' sek – flot. Fokus på perfekt form.' : 'Prøv ' + Math.min(pi.max, sek + 5) + ' sek.' };
    }
    return { tekst: '' };
  }

  // ---------- figurer ----------
  let stopListe = [];
  function stopAnim() { stopListe.forEach((f) => f()); stopListe = []; }
  function startFigurer(rod) {
    (rod || document).querySelectorAll('svg[data-anim]').forEach((svg) => {
      const ex = OV[svg.dataset.anim];
      const faseEl = svg.dataset.fase ? document.getElementById(svg.dataset.fase) : null;
      stopListe.push(Figur.animer(svg, ex, (f) => {
        if (!faseEl) return;
        const T = ex.tempo || {};
        faseEl.textContent = f === 1 ? (T.l01 || '') : f === 3 ? (T.l10 || '') : '';
      }));
    });
  }
  const figurSvg = (id, faseId, kl) => `<svg class="${kl || 'figur'}" viewBox="0 0 240 240" data-anim="${id}"${faseId ? ` data-fase="${faseId}"` : ''} role="img" aria-label="Animation af ${esc(OV[id].navn)}"></svg>`;
  const stillSvg = (id, w) => `<svg viewBox="0 0 240 240" aria-hidden="true">${Figur.stillbillede(OV[id], w ?? 1, { ingenGuide: w !== 'fejl' })}</svg>`;
  function tipsHtml(ex) { return `<ol class="tips">${ex.tips.map((t, i) => `<li><b>${i + 1}</b><span>${esc(t.t)}</span></li>`).join('')}</ol>`; }
  function fejlHtml(ex) { return ex.fejl ? `<div class="fejlboks">${stillSvg(Object.keys(OV).find((k) => OV[k] === ex), 'fejl')}<p><b>Undgå:</b> ${esc(ex.fejl.t)}</p></div>` : ''; }

  // ---------- graf ----------
  function graf(punkter, opt) {
    opt = opt || {};
    const W = 340, H = 150, pl = 34, pr = 10, pt = 12, pb = 22;
    if (punkter.length === 0) return `<div class="tom-tekst">Ingen data endnu</div>`;
    const xs = punkter.map((p) => new Date(p.x).getTime()), ys = punkter.map((p) => p.y);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5; x1 += 864e5; }
    let y0 = Math.min(...ys), y1 = Math.max(...ys); const pad = (y1 - y0) * 0.15 || Math.max(1, Math.abs(y1) * 0.05); y0 -= pad; y1 += pad;
    const X = (t) => pl + (t - x0) / (x1 - x0) * (W - pl - pr), Y = (v) => pt + (1 - (v - y0) / (y1 - y0)) * (H - pt - pb);
    const farve = opt.farve || '#C6F432';
    let s = '';
    [0, 0.5, 1].forEach((k) => { const v = y0 + (y1 - y0) * (1 - k), y = pt + k * (H - pt - pb); s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="#262C35"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#A7B0BC">${dk(v, opt.dec ?? 1)}</text>`; });
    s += `<text x="${pl}" y="${H - 4}" font-size="10" fill="#A7B0BC">${kortDato(x0 + (xs.length > 1 ? 0 : 864e5))}</text><text x="${W - pr}" y="${H - 4}" font-size="10" fill="#A7B0BC" text-anchor="end">${kortDato(x1 - (xs.length > 1 ? 0 : 864e5))}</text>`;
    const pts = punkter.map((p, i) => X(xs[i]).toFixed(1) + ',' + Y(p.y).toFixed(1)).join(' ');
    if (punkter.length > 1) s += `<polyline points="${pts}" fill="none" stroke="${farve}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    punkter.forEach((p, i) => { s += `<circle cx="${X(xs[i]).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${i === punkter.length - 1 ? 4.5 : 2.5}" fill="${farve}"/>`; });
    return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label || 'Graf')}">${s}</svg>`;
  }

  // ---------- faner ----------
  let fane = D.aktiv ? 'traen' : 'idag';
  const tilstand = { kropPeriode: 90, fremOv: null, visFejl: {} };
  function vis(f) {
    if (f) fane = f;
    stopAnim();
    document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('aktiv', b.dataset.fane === fane));
    ({ idag: visIdag, traen: visTraen, krop: visKrop, fremgang: visFremgang, program: visProgram })[fane]();
    startFigurer(main);
    window.scrollTo(0, 0);
  }
  $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button[data-fane]'); if (b) vis(b.dataset.fane); });

  // ---------- I DAG ----------
  function visIdag() {
    const d = new Date();
    const uge = passerDenneUge();
    const pas = D.naeste, liste = D.program[pas];
    let ugeHtml = '';
    for (let i = 0; i < D.maal; i++) {
      if (i < uge.length) ugeHtml += `<div class="ok">${DAGE[new Date(uge[i].start).getDay()].slice(0, 3)} · ${uge[i].pas} ✓</div>`;
      else if (i === uge.length) ugeHtml += `<div class="naeste">Næste · ${pas}</div>`;
      else ugeHtml += `<div class="tom">Pas ${i + 1}</div>`;
    }
    const k = [...D.krop].sort((a, b) => a.dato.localeCompare(b.dato));
    const sidstV = [...k].reverse().find((x) => x.vaegt != null), sidstF = [...k].reverse().find((x) => x.fedt != null);
    const for4 = (felt) => { const graense = Date.now() - 28 * 864e5; const f = k.find((x) => x[felt] != null && new Date(x.dato).getTime() >= graense); const s = [...k].reverse().find((x) => x[felt] != null); return f && s && f !== s ? s[felt] - f[felt] : null; };
    const dv = for4('vaegt'), df = for4('fedt');
    const ryg = D.sessions.filter((s) => s.ryg != null).slice(-3);
    const sidstRyg = ryg.length ? ryg[ryg.length - 1].ryg : null;
    const dageSidenBackup = D.backup ? (Date.now() - new Date(D.backup).getTime()) / 864e5 : (D.sessions.length ? 999 : 0);

    main.innerHTML = `
      <div class="dato">${DAGE[d.getDay()][0].toUpperCase() + DAGE[d.getDay()].slice(1)} ${d.getDate()}. ${MDR[d.getMonth()]}</div>
      <h1>I dag</h1>
      ${sidstRyg != null && sidstRyg >= 4 ? `<div class="advar"><b>Ryggen: ${sidstRyg}/10 sidst.</b> Tag næste pas let (færre kilo), og spring øvelser over, der gør ondt. Bliver det ikke bedre, så tal med en fysioterapeut.</div>` : ''}
      ${dageSidenBackup > 30 ? `<div class="advar">Det er over en måned siden sidste backup. <button class="knap-kant" data-act="backup" style="margin-top:8px;width:100%">Tag backup nu</button></div>` : ''}
      <div class="kort">
        <div class="raekke lille" style="margin-bottom:10px"><span>Denne uge</span><b style="color:var(--tekst)">${uge.length} af ${D.maal} pas</b></div>
        <div class="uge" style="grid-template-columns:repeat(${D.maal},1fr)">${ugeHtml}</div>
      </div>
      <div class="kort">
        <div class="mark">${D.aktiv ? 'I GANG' : 'NÆSTE PAS'}</div>
        <h2 style="font-size:24px;margin:4px 0 2px">Pas ${pas} · Helkrop</h2>
        <div class="lille" style="margin-bottom:10px">5 min opvarmning + ${liste.length} øvelser · ca. 45 min</div>
        <div class="liste">${liste.map((pi) => { const f = forslag(pi), ex = OV[pi.id]; const v = ex.type === 'kg' ? (f.kg != null ? dk(f.kg) + ' kg' : 'ny') : ex.type === 'tid' ? pi.saet + ' × ' + (f.sek || pi.min) + ' sek' : pi.saet + ' × ' + pi.min + '–' + pi.max; return `<div><span>${esc(ex.navn)}${f.op ? ' <span style="color:var(--acc)">↑</span>' : ''}</span><span>${v}</span></div>`; }).join('')}</div>
        <button class="knap-acc fuld" style="margin-top:12px;min-height:52px;font-size:17px" data-act="start">${D.aktiv ? 'Fortsæt pas' : 'Start pas ' + pas}</button>
      </div>
      <div class="gitter2">
        <div class="kort" style="margin:0"><div class="lille">Vægt</div><div class="tal">${sidstV ? dk(sidstV.vaegt) + ' kg' : '–'}</div><div class="plus">${dv != null ? (dv > 0 ? '+' : '') + dk(dv) + ' kg på 4 uger' : 'Tilføj under Krop'}</div></div>
        <div class="kort" style="margin:0"><div class="lille">Fedtprocent</div><div class="tal">${sidstF ? dk(sidstF.fedt) + ' %' : '–'}</div><div class="plus">${df != null ? (df > 0 ? '+' : '') + dk(df) + ' point på 4 uger' : 'Tilføj under Krop'}</div></div>
      </div>
      ${ryg.length ? `<div class="kort" style="margin-top:12px"><div class="raekke"><span class="lille">Ryggen efter træning (0 = fin, 10 = meget ondt)</span><b>${ryg.map((r) => r.ryg).join(' · ')}</b></div></div>` : ''}`;
  }

  // ---------- TRÆN ----------
  function startPas() {
    if (!D.aktiv) {
      const pas = D.naeste;
      D.aktiv = {
        pas, start: new Date().toISOString(), idx: -1,
        ovelser: D.program[pas].map((pi) => {
          const f = forslag(pi);
          return { id: pi.id, saet: Array.from({ length: pi.saet }, () => ({ kg: f.kg ?? null, reps: null, sek: f.sek ?? null, ok: false })) };
        }),
      };
      gem();
    }
    vis('traen');
  }
  function visTraen() {
    if (!D.aktiv) return visBibliotek();
    const A = D.aktiv, pl = D.program[A.pas];
    const min = Math.floor((Date.now() - new Date(A.start).getTime()) / 60000);
    const top = `<div class="raekke"><button class="knap-kant" data-act="afbryd" style="min-height:40px">Afbryd</button><span class="lille">Pas ${A.pas} · ${A.idx < 0 ? 'opvarmning' : 'øvelse ' + (A.idx + 1) + ' af ' + A.ovelser.length}</span><b>${min} min</b></div>
      <div class="fremskridt"><button aria-label="Opvarmning" data-act="gaa" data-i="-1" class="${A.idx === -1 ? 'nu' : 'ok'}"></button>${A.ovelser.map((o, i) => `<button aria-label="Øvelse ${i + 1}" data-act="gaa" data-i="${i}" class="${i === A.idx ? 'nu' : o.saet.some((s) => s.ok) ? 'ok' : ''}"></button>`).join('')}</div>`;
    if (A.idx < 0) {
      main.innerHTML = top + `<h1>Opvarmning · 5 min</h1>
        <p class="lille" style="margin-top:-6px">Tre rolige øvelser, der vækker de muskler, som beskytter lænden.</p>
        ${OPVARMNING.map((w, i) => { const ex = OV[w.id]; return `<div class="kort"><div class="raekke" style="align-items:flex-start"><div><h2 style="margin-bottom:2px">${esc(ex.navn)}</h2><div class="lille">${esc(w.tekst)}</div></div></div>${figurSvg(w.id, 'fw' + i)}<div class="fase" id="fw${i}"></div>${tipsHtml(ex)}</div>`; }).join('')}
        <button class="knap-acc fuld" style="min-height:52px" data-act="gaa" data-i="0">Start første øvelse</button>`;
      return;
    }
    const o = A.ovelser[A.idx], pi = pl[A.idx] || { saet: 3, min: 8, max: 12, pause: 90 }, ex = OV[o.id];
    const s = sidsteFor(o.id), f = forslag(pi);
    const feltA = ex.type === 'kg' ? 'kg' : ex.type === 'tid' ? 'sek' : 'reps';
    const hovA = ex.type === 'kg' ? 'KG' : ex.type === 'tid' ? 'SEK' : 'REPS';
    const hovB = ex.type === 'kg' ? 'REPS' : '';
    const visF = tilstand.visFejl[o.id];
    main.innerHTML = top + `
      <h1 style="margin-bottom:6px">${esc(ex.navn)}</h1>
      <div>${ex.muskler.map((m) => `<span class="mchip">${esc(m)}</span>`).join('')}</div>
      <div class="kort" style="padding:10px;margin-top:8px">
        ${figurSvg(o.id, 'fase')}
        <div class="fase" id="fase"></div>
        ${tipsHtml(ex)}
        ${ex.fejl ? `<button class="knap-kant fuld" style="margin-top:10px;min-height:40px" data-act="fejl" data-id="${o.id}">${visF ? 'Skjul typisk fejl' : 'Vis typisk fejl'}</button>${visF ? fejlHtml(ex) : ''}` : ''}
      </div>
      <div class="forslag">
        <div><span class="lille">Sidst: </span>${s ? esc(resume(ex, s.o)) : 'første gang'}</div>
        ${f.tekst ? `<div class="${f.op ? 'op' : ''}">${esc(f.tekst)}</div>` : ''}
      </div>
      <div class="lille" style="margin-bottom:6px">Mål: ${pi.saet} sæt × ${pi.min}–${pi.max} ${ex.type === 'tid' ? 'sek' : 'reps'}${ex.enhed && ex.type === 'kg' && ex.enhed !== 'kg' ? ' · vægt angives ' + esc(ex.enhed) : ''}${ex.type === 'reps' && ex.enhed ? ' · ' + esc(ex.enhed) : ''} · pause ${pi.pause} sek</div>
      <div class="saethoved"><span>SÆT</span><span>${hovA}</span><span>${hovB}</span><span></span></div>
      ${o.saet.map((st, i) => `<div class="saet ${st.ok ? 'ok' : ''}">
        <span class="nr">${i + 1}</span>
        <label><span class="skjult">${hovA} sæt ${i + 1}</span><input inputmode="decimal" data-felt="${feltA}" data-i="${i}" value="${st[feltA] ?? ''}" placeholder="${ex.type === 'kg' ? 'kg' : ex.type === 'tid' ? pi.min + '–' + pi.max : pi.min + '–' + pi.max}"></label>
        ${ex.type === 'kg' ? `<label><span class="skjult">Reps sæt ${i + 1}</span><input inputmode="numeric" data-felt="reps" data-i="${i}" value="${st.reps ?? ''}" placeholder="${pi.min}–${pi.max}"></label>` : '<span></span>'}
        <button class="tjek" data-act="tjek" data-i="${i}" aria-label="Sæt ${i + 1} udført">✓</button>
      </div>`).join('')}
      <div class="gitter2" style="margin-top:6px">
        <button class="knap-kant" data-act="plussaet">+ sæt</button>
        <button class="${o.ondt ? 'knap-roed' : 'knap-kant'}" data-act="ondt">${o.ondt ? 'Ondt i ryggen ✓' : 'Ondt i ryggen?'}</button>
      </div>
      ${o.ondt ? `<div class="advar" style="margin-top:10px">Stop øvelsen her. Næste gang foreslår appen lettere vægt. Gør den ondt igen, så byt den ud under <b>Program</b>.</div>` : ''}
      <div class="gitter2" style="margin-top:14px">
        <button class="knap-kant" data-act="gaa" data-i="${A.idx - 1}">‹ Forrige</button>
        ${A.idx < A.ovelser.length - 1 ? `<button class="knap-acc" data-act="gaa" data-i="${A.idx + 1}">Næste ›</button>` : `<button class="knap-acc" data-act="afslut">Afslut pas</button>`}
      </div>
      ${A.idx < A.ovelser.length - 1 ? `<div class="lille" style="text-align:center;margin-top:8px">Næste: ${esc(OV[A.ovelser[A.idx + 1].id].navn)}</div>` : ''}`;
  }
  function visBibliotek() {
    const grupper = {};
    Object.keys(OV).forEach((id) => { (grupper[OV[id].gruppe] = grupper[OV[id].gruppe] || []).push(id); });
    main.innerHTML = `<h1>Øvelser</h1>
      <div class="kort"><div class="raekke"><div><div class="mark">INGEN TRÆNING I GANG</div><div class="lille">Næste er pas ${D.naeste}</div></div><button class="knap-acc" data-act="start">Start pas ${D.naeste}</button></div></div>
      ${Object.keys(GRUPPER).filter((g) => grupper[g]).map((g) => `<h3 style="margin-top:16px">${GRUPPER[g]}</h3><div class="bib">${grupper[g].map((id) => `<button data-act="info" data-id="${id}">${stillSvg(id, 1)}<span>${esc(OV[id].navn)}</span></button>`).join('')}</div>`).join('')}`;
  }
  function visInfo(id) {
    const ex = OV[id];
    visModal(`<div class="raekke"><h2 style="margin:0">${esc(ex.navn)}</h2><button class="knap-kant" data-act="luk" style="min-height:40px">Luk</button></div>
      <p class="lille">${esc(ex.kort)}</p><div>${ex.muskler.map((m) => `<span class="mchip">${esc(m)}</span>`).join('')}</div>
      ${figurSvg(id, 'mfase')}<div class="fase" id="mfase"></div>${tipsHtml(ex)}${fejlHtml(ex)}`);
  }

  // ---------- pausetimer ----------
  let pauseSlut = 0, pauseInt = null, lydCtx = null;
  function bip() {
    try {
      lydCtx = lydCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((t) => { const o = lydCtx.createOscillator(), g = lydCtx.createGain(); o.frequency.value = 880; g.gain.value = 0.25; o.connect(g); g.connect(lydCtx.destination); o.start(lydCtx.currentTime + t); o.stop(lydCtx.currentTime + t + 0.15); });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  function stopPause() { pauseSlut = 0; clearInterval(pauseInt); $('#pause').classList.add('skjult'); }
  function startPause(sek) {
    pauseSlut = Date.now() + sek * 1000;
    try { lydCtx = lydCtx || new (window.AudioContext || window.webkitAudioContext)(); lydCtx.resume(); } catch (e) {}
    clearInterval(pauseInt); pauseInt = setInterval(tegnPause, 250); tegnPause();
  }
  function tegnPause() {
    const el = $('#pause'), rest = Math.ceil((pauseSlut - Date.now()) / 1000);
    if (rest <= 0) { clearInterval(pauseInt); el.classList.add('skjult'); if (pauseSlut) bip(); pauseSlut = 0; return; }
    el.classList.remove('skjult');
    el.innerHTML = `<div class="indre"><div class="tid"><small>Pause</small>${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}</div><button class="knap-kant" data-act="p30">+30 s</button><button class="knap-kant" data-act="pslut">Spring over</button></div>`;
  }
  $('#pause').addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'p30') { pauseSlut += 30000; tegnPause(); }
    if (a.dataset.act === 'pslut') { pauseSlut = 0; clearInterval(pauseInt); $('#pause').classList.add('skjult'); }
  });

  // skærmen tændt under træning
  let wake = null;
  async function holdVaagen() { try { if (D.aktiv && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { holdVaagen(); if (pauseSlut) tegnPause(); } });

  // ---------- KROP ----------
  function visKrop() {
    const alle = [...D.krop].sort((a, b) => a.dato.localeCompare(b.dato));
    const g = tilstand.kropPeriode ? Date.now() - tilstand.kropPeriode * 864e5 : 0;
    const k = alle.filter((x) => new Date(x.dato).getTime() >= g);
    const serie = (felt) => k.filter((x) => x[felt] != null).map((x) => ({ x: x.dato, y: x[felt] }));
    const masse = k.filter((x) => x.vaegt != null && x.fedt != null);
    const sidst = (felt) => { const r = [...alle].reverse().find((x) => x[felt] != null); return r ? r[felt] : null; };
    const v = sidst('vaegt'), fe = sidst('fedt');
    const ny = alle.find((x) => x.dato === idagStr()) || {};
    main.innerHTML = `<h1>Krop</h1>
      <div class="kort">
        <h3>Ny måling</h3>
        <label class="felt" style="margin-bottom:8px">Dato<input type="date" id="kDato" value="${idagStr()}"></label>
        <div class="gitter3">
          <label class="felt">Vægt (kg)<input inputmode="decimal" id="kV" value="${ny.vaegt ?? ''}" placeholder="${v != null ? dk(v) : ''}"></label>
          <label class="felt">Fedt (%)<input inputmode="decimal" id="kF" value="${ny.fedt ?? ''}" placeholder="${fe != null ? dk(fe) : ''}"></label>
          <label class="felt">Talje (cm)<input inputmode="decimal" id="kT" value="${ny.talje ?? ''}"></label>
        </div>
        <button class="knap-acc fuld" style="margin-top:10px" data-act="gemkrop">Gem måling</button>
        <p class="lille" style="margin:8px 0 0">Mål helst om morgenen før morgenmad, på samme vægt hver gang. Fedtprocenten svinger fra dag til dag – kig på kurven over uger.</p>
      </div>
      <div class="chips">${[[28, '4 uger'], [90, '3 mdr'], [365, '1 år'], [0, 'Alt']].map(([n, t]) => `<button class="chip ${tilstand.kropPeriode === n ? 'valgt' : ''}" data-act="kperiode" data-n="${n}">${t}</button>`).join('')}</div>
      <div class="kort"><div class="raekke"><span class="lille">Vægt</span><b>${v != null ? dk(v) + ' kg' : '–'}</b></div>${graf(serie('vaegt'), { label: 'Vægt over tid' })}</div>
      <div class="kort"><div class="raekke"><span class="lille">Fedtprocent</span><b>${fe != null ? dk(fe) + ' %' : '–'}</b></div>${graf(serie('fedt'), { farve: '#7CC4FF', label: 'Fedtprocent over tid' })}</div>
      <div class="kort"><div class="raekke"><span class="lille">Taljemål</span><b>${sidst('talje') != null ? dk(sidst('talje')) + ' cm' : '–'}</b></div>${graf(serie('talje'), { farve: '#FFB86B', label: 'Taljemål over tid' })}</div>
      ${masse.length ? `<div class="kort"><h3>Fedt og muskler</h3><div class="gitter2" style="margin-bottom:8px"><div><div class="lille">Fedtmasse</div><div class="tal">${dk(masse[masse.length - 1].vaegt * masse[masse.length - 1].fedt / 100)} kg</div></div><div><div class="lille">Fedtfri masse</div><div class="tal">${dk(masse[masse.length - 1].vaegt * (1 - masse[masse.length - 1].fedt / 100))} kg</div></div></div>
        <div class="lille">Fedtfri masse (muskler, knogler, vand) – målet er at den holder sig eller stiger, mens fedtmassen falder.</div>${graf(masse.map((x) => ({ x: x.dato, y: x.vaegt * (1 - x.fedt / 100) })), { label: 'Fedtfri masse over tid' })}</div>` : ''}
      <div class="kort"><h3>Alle målinger</h3><div class="liste">${alle.length ? [...alle].reverse().map((x) => `<div><span>${kortDato(x.dato)} ${new Date(x.dato).getFullYear()}</span><span>${x.vaegt != null ? dk(x.vaegt) + ' kg' : ''} ${x.fedt != null ? '· ' + dk(x.fedt) + ' %' : ''} ${x.talje != null ? '· ' + dk(x.talje) + ' cm' : ''} <button class="ikonknap" data-act="sletkrop" data-d="${x.dato}" aria-label="Slet måling ${x.dato}">×</button></span></div>`).join('') : '<div class="tom-tekst">Ingen målinger endnu</div>'}</div></div>`;
  }

  // ---------- FREMGANG ----------
  function visFremgang() {
    const brugt = [...new Set(D.sessions.flatMap((s) => s.ovelser.filter((o) => o.saet.some((x) => x.ok)).map((o) => o.id)))];
    if (!tilstand.fremOv || !brugt.includes(tilstand.fremOv)) tilstand.fremOv = brugt[0] || null;
    const id = tilstand.fremOv, ex = id ? OV[id] : null;
    const punkter = [];
    if (id) D.sessions.forEach((s) => { const o = s.ovelser.find((x) => x.id === id); if (!o) return; const ok = o.saet.filter((x) => x.ok); if (!ok.length) return; const y = ex.type === 'kg' ? Math.max(...ok.map((x) => x.kg || 0)) : ex.type === 'tid' ? Math.max(...ok.map((x) => x.sek || 0)) : Math.max(...ok.map((x) => x.reps || 0)); punkter.push({ x: s.start, y }); });
    // rekorder
    const pr = brugt.map((i) => { const e = OV[i]; let best = null; D.sessions.forEach((s) => s.ovelser.filter((o) => o.id === i).forEach((o) => o.saet.filter((x) => x.ok).forEach((x) => { const v = e.type === 'kg' ? (x.kg || 0) * 1000 + (x.reps || 0) : e.type === 'tid' ? x.sek || 0 : x.reps || 0; if (!best || v > best.v) best = { v, x, d: s.start }; }))); return { i, e, best }; }).filter((r) => r.best);
    const md = new Date(); const mdStart = new Date(md.getFullYear(), md.getMonth(), 1).getTime();
    const iMd = D.sessions.filter((s) => new Date(s.start).getTime() >= mdStart).length;
    const ugeVol = passerDenneUge().reduce((sum, s) => sum + s.ovelser.reduce((a, o) => a + (OV[o.id].type === 'kg' ? o.saet.filter((x) => x.ok).reduce((b, x) => b + (x.kg || 0) * (x.reps || 0), 0) : 0), 0), 0);
    const ryg = D.sessions.filter((s) => s.ryg != null).map((s) => ({ x: s.start, y: s.ryg }));
    main.innerHTML = `<h1>Fremgang</h1>
      ${brugt.length ? `<div class="chips">${brugt.map((i) => `<button class="chip ${i === id ? 'valgt' : ''}" data-act="fremov" data-id="${i}">${esc(OV[i].navn)}</button>`).join('')}</div>
      <div class="kort"><div class="raekke"><span class="lille">${esc(ex.navn)} · ${ex.type === 'kg' ? 'tungeste sæt (kg)' : ex.type === 'tid' ? 'længste hold (sek)' : 'flest reps'}</span><b>${punkter.length ? dk(punkter[punkter.length - 1].y) : '–'}</b></div>${graf(punkter, { label: 'Udvikling for ' + ex.navn })}</div>`
        : `<div class="kort tom-tekst">Når du har gennemført dit første pas, kan du følge dine løft her.</div>`}
      <div class="gitter2" style="margin-bottom:12px">
        <div class="kort" style="margin:0"><div class="lille">Pas denne måned</div><div class="tal">${iMd}</div></div>
        <div class="kort" style="margin:0"><div class="lille">Løftet i alt denne uge</div><div class="tal">${ugeVol >= 1000 ? dk(ugeVol / 1000) + ' t' : dk(ugeVol, 0) + ' kg'}</div></div>
      </div>
      ${pr.length ? `<div class="kort"><h3>Personlige rekorder</h3><div class="liste">${pr.map((r) => `<div><span>${esc(r.e.navn)}</span><span>${esc(saetTekst(r.e, r.best.x))} · ${kortDato(r.best.d)}</span></div>`).join('')}</div></div>` : ''}
      ${ryg.length ? `<div class="kort"><h3>Ryggen efter træning</h3><div class="lille">0 = ingen gener · 10 = meget ondt</div>${graf(ryg, { farve: '#FF6B5B', dec: 0, label: 'Ryg-score over tid' })}</div>` : ''}
      <div class="kort"><h3>Seneste pas</h3><div class="liste">${D.sessions.length ? [...D.sessions].reverse().slice(0, 10).map((s) => `<div><span>${kortDato(s.start)} · Pas ${s.pas}</span><span>${s.minutter ?? '–'} min${s.ryg != null ? ' · ryg ' + s.ryg + '/10' : ''}</span></div>`).join('') : '<div class="tom-tekst">Ingen pas endnu</div>'}</div></div>`;
  }

  // ---------- PROGRAM ----------
  function visProgram() {
    const opts = (valgt) => Object.keys(GRUPPER).filter((g) => g !== 'opvarmning').map((g) => `<optgroup label="${GRUPPER[g]}">${Object.keys(OV).filter((i) => OV[i].gruppe === g).map((i) => `<option value="${i}" ${i === valgt ? 'selected' : ''}>${esc(OV[i].navn)}</option>`).join('')}</optgroup>`).join('');
    const pasHtml = (p) => `<div class="kort"><div class="raekke"><h2 style="margin:0">Pas ${p}</h2><button class="knap-kant" data-act="plusov" data-p="${p}" style="min-height:38px">+ øvelse</button></div>
      ${D.program[p].map((pi, i) => `<div class="prog-raekke">
        <label><span class="skjult">Øvelse ${i + 1}</span><select data-prog="${p}" data-i="${i}" data-k="id">${opts(pi.id)}</select></label>
        <div style="display:flex;gap:4px"><button class="ikonknap" data-act="infoid" data-id="${pi.id}" aria-label="Se ${esc(OV[pi.id].navn)}">?</button><button class="ikonknap" data-act="op" data-p="${p}" data-i="${i}" aria-label="Flyt op">↑</button><button class="ikonknap" data-act="sletov" data-p="${p}" data-i="${i}" aria-label="Fjern">×</button></div>
        <div class="prog-tal">
          <label>Sæt<input inputmode="numeric" data-prog="${p}" data-i="${i}" data-k="saet" value="${pi.saet}"></label>
          <label>${OV[pi.id].type === 'tid' ? 'Min sek' : 'Min reps'}<input inputmode="numeric" data-prog="${p}" data-i="${i}" data-k="min" value="${pi.min}"></label>
          <label>${OV[pi.id].type === 'tid' ? 'Max sek' : 'Max reps'}<input inputmode="numeric" data-prog="${p}" data-i="${i}" data-k="max" value="${pi.max}"></label>
          <label>Pause s<input inputmode="numeric" data-prog="${p}" data-i="${i}" data-k="pause" value="${pi.pause}"></label>
        </div></div>`).join('')}</div>`;
    main.innerHTML = `<h1>Program</h1>
      <div class="advar">Programmet er valgt, så lænden skånes: ryggen støttes eller holdes neutral, og der er ingen tunge foroverbøjninger. Har du en diagnose (fx prolaps), så vis programmet til en fysioterapeut, før du lægger vægt på.</div>
      <div class="kort"><div class="gitter2">
        <label class="felt">Næste pas<select data-set="naeste"><option ${D.naeste === 'A' ? 'selected' : ''}>A</option><option ${D.naeste === 'B' ? 'selected' : ''}>B</option></select></label>
        <label class="felt">Pas pr. uge<select data-set="maal">${[2, 3, 4].map((n) => `<option ${D.maal === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div><p class="lille" style="margin:8px 0 0">Pas A og B tages på skift. Når du når max reps i alle sæt, foreslår appen mere vægt næste gang.</p></div>
      ${pasHtml('A')}${pasHtml('B')}
      <div class="kort"><h3>Opvarmning (før hvert pas)</h3><div class="liste">${OPVARMNING.map((w) => `<div><span>${esc(OV[w.id].navn)}</span><span>${esc(w.tekst)}</span></div>`).join('')}</div></div>
      <div class="kort"><h3>Backup</h3><p class="lille" style="margin-top:0">Dine data ligger kun på telefonen. Tag en backup en gang om måneden og gem filen i Filer/iCloud.${D.backup ? ' Sidste backup: ' + kortDato(D.backup) + '.' : ''}</p>
        <div class="gitter2"><button class="knap-acc" data-act="backup">Tag backup</button><button class="knap-kant" data-act="hent">Hent backup</button></div>
        <input type="file" id="filInd" accept=".json,application/json" class="skjult">
        <button class="knap-kant fuld" style="margin-top:10px" data-act="nulstil">Nulstil program til standard</button>
      </div>
      <p class="lille" style="text-align:center">Træning v${VERSION}</p>`;
  }

  // ---------- modal ----------
  function visModal(html) { const m = $('#modal'); m.innerHTML = `<div class="indre">${html}</div>`; m.classList.remove('skjult'); startFigurer(m); }
  function lukModal() { $('#modal').classList.add('skjult'); $('#modal').innerHTML = ''; stopAnim(); startFigurer(main); }
  $('#modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') return lukModal();
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'luk') lukModal();
    if (act === 'gemryg') {
      const A = D.aktiv; const v = +$('#rygV').value;
      const slut = new Date();
      D.sessions.push({ id: Date.now(), pas: A.pas, start: A.start, slut: slut.toISOString(), minutter: Math.round((slut - new Date(A.start)) / 60000), ryg: v, ovelser: A.ovelser.map((o) => ({ id: o.id, ondt: !!o.ondt, saet: o.saet.filter((s) => s.ok) })) });
      D.naeste = A.pas === 'A' ? 'B' : 'A'; D.aktiv = null; gem(); stopPause();
      if (wake) { wake.release(); wake = null; }
      lukModal(); vis('idag');
    }
  });
  $('#modal').addEventListener('input', (e) => { if (e.target.id === 'rygV') $('#rygTal').textContent = e.target.value; });

  // ---------- handlinger ----------
  main.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act, A = D.aktiv;
    if (act === 'start') { startPas(); holdVaagen(); }
    if (act === 'gaa') { const i = +a.dataset.i; if (i >= -1 && i < A.ovelser.length) { A.idx = i; gem(); vis(); } }
    if (act === 'fejl') { tilstand.visFejl[a.dataset.id] = !tilstand.visFejl[a.dataset.id]; vis(); }
    if (act === 'tjek') {
      const o = A.ovelser[A.idx], s = o.saet[+a.dataset.i], ex = OV[o.id], pi = D.program[A.pas][A.idx] || {};
      if (!s.ok) {
        if (ex.type === 'kg' && (s.kg == null || s.reps == null)) { alert('Skriv kg og reps først.'); return; }
        if (ex.type === 'tid' && s.sek == null) s.sek = pi.min;
        if (ex.type === 'reps' && s.reps == null) s.reps = pi.min;
        s.ok = true;
        o.saet.forEach((x) => { if (!x.ok && x.kg == null && s.kg != null) x.kg = s.kg; });
        gem(); vis();
        const alleOk = A.ovelser[A.idx].saet.every((x) => x.ok);
        if (!alleOk) startPause(pi.pause || 90); else startPause(Math.min(120, (pi.pause || 90) + 30));
      } else { s.ok = false; gem(); vis(); }
    }
    if (act === 'plussaet') { const o = A.ovelser[A.idx], l = o.saet[o.saet.length - 1] || {}; o.saet.push({ kg: l.kg ?? null, reps: null, sek: l.sek ?? null, ok: false }); gem(); vis(); }
    if (act === 'ondt') { const o = A.ovelser[A.idx]; o.ondt = !o.ondt; gem(); vis(); }
    if (act === 'afslut') {
      const nOk = A.ovelser.reduce((n, o) => n + o.saet.filter((s) => s.ok).length, 0);
      if (!nOk && !confirm('Ingen sæt er markeret som udført. Afslut alligevel?')) return;
      visModal(`<h2>Godt gået!</h2><p class="lille">Hvordan har ryggen det lige nu?</p>
        <div class="raekke"><span class="lille">0 = fin</span><b id="rygTal" style="font-size:28px">0</b><span class="lille">10 = meget ondt</span></div>
        <input type="range" min="0" max="10" step="1" value="0" id="rygV" class="slider" aria-label="Ryg-score 0 til 10">
        <button class="knap-acc fuld" style="margin-top:12px" data-act="gemryg">Gem pas</button>`);
    }
    if (act === 'afbryd') { if (confirm('Afbryd passet? Det bliver ikke gemt.')) { D.aktiv = null; gem(); stopPause(); vis('idag'); } }
    if (act === 'info' || act === 'infoid') visInfo(a.dataset.id);
    if (act === 'gemkrop') {
      const dato = $('#kDato').value || idagStr(), v = tal($('#kV').value), fe = tal($('#kF').value), t = tal($('#kT').value);
      if (v == null && fe == null && t == null) { alert('Skriv mindst én værdi.'); return; }
      if (fe != null && (fe < 3 || fe > 60)) { alert('Fedtprocenten ser forkert ud.'); return; }
      const i = D.krop.findIndex((x) => x.dato === dato);
      const r = { dato, vaegt: v, fedt: fe, talje: t };
      if (i >= 0) D.krop[i] = Object.assign(D.krop[i], Object.fromEntries(Object.entries(r).filter(([, x]) => x != null))); else D.krop.push(r);
      gem(); vis();
    }
    if (act === 'sletkrop') { if (confirm('Slet målingen?')) { D.krop = D.krop.filter((x) => x.dato !== a.dataset.d); gem(); vis(); } }
    if (act === 'kperiode') { tilstand.kropPeriode = +a.dataset.n; vis(); }
    if (act === 'fremov') { tilstand.fremOv = a.dataset.id; vis(); }
    if (act === 'plusov') { D.program[a.dataset.p].push({ id: 'facepull', saet: 3, min: 8, max: 12, pause: 75 }); gem(); vis(); }
    if (act === 'sletov') { if (confirm('Fjern øvelsen fra pas ' + a.dataset.p + '?')) { D.program[a.dataset.p].splice(+a.dataset.i, 1); gem(); vis(); } }
    if (act === 'op') { const l = D.program[a.dataset.p], i = +a.dataset.i; if (i > 0) { [l[i - 1], l[i]] = [l[i], l[i - 1]]; gem(); vis(); } }
    if (act === 'nulstil') { if (confirm('Sæt pas A og B tilbage til standardprogrammet? Din historik bliver ikke slettet.')) { D.program = kopi(STANDARD_PROGRAM); gem(); vis(); } }
    if (act === 'backup') backup();
    if (act === 'hent') $('#filInd').click();
  });
  main.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.felt && D.aktiv) { const s = D.aktiv.ovelser[D.aktiv.idx].saet[+t.dataset.i]; s[t.dataset.felt] = tal(t.value); gem(); }
  });
  main.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.prog) {
      const pi = D.program[t.dataset.prog][+t.dataset.i];
      if (t.dataset.k === 'id') { pi.id = t.value; const ex = OV[t.value]; if (ex.type === 'tid') { pi.min = 20; pi.max = 40; } gem(); vis(); return; }
      const n = parseInt(t.value, 10); if (!isNaN(n) && n >= 0) pi[t.dataset.k] = n; gem();
    }
    if (t.dataset.set) { D[t.dataset.set] = t.dataset.set === 'maal' ? +t.value : t.value; gem(); }
    if (t.id === 'filInd' && t.files[0]) {
      const r = new FileReader();
      r.onload = () => { try { const ny = JSON.parse(r.result); if (!ny || !ny.program || !Array.isArray(ny.sessions)) throw new Error('Filen er ikke en træningsbackup'); if (confirm('Erstat alle data på telefonen med backuppen fra ' + (ny.backup ? kortDato(ny.backup) : 'filen') + '?')) { D = ny; gem(); vis('idag'); } } catch (err) { alert('Kunne ikke læse filen: ' + err.message); } };
      r.readAsText(t.files[0]);
    }
  });

  async function backup() {
    D.backup = new Date().toISOString(); gem();
    const navn = 'traening-backup-' + idagStr() + '.json';
    const blob = new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' });
    try {
      const fil = new File([blob], navn, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [fil] })) { await navigator.share({ files: [fil], title: 'Træning backup' }); vis(); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = navn; document.body.appendChild(a); a.click(); a.remove();
    vis();
  }

  // ---------- start ----------
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  vis();
  if (D.aktiv) holdVaagen();
  window.__app = { D: () => D, vis };
})();
