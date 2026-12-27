// Palco: arte do lugar (modo Cena), desenhada em SVG a partir do nome e das cores do mundo, e som ambiente gerado no aparelho.
const TIPO_MUNDO = { valdoria: 'campo', nevoa: 'interior', cinturao: 'maquina', sertao: 'seco', farois: 'agua', ramal: 'cidade' };
const TIPO_LUGAR = [['vila', /\bvila\b|feira|mercado|aldeia|povoado/], ['mata', /bosque|\bmata\b|floresta|jardim|mangue|selva/], ['agua', /\bmar\b|\bmares?\b|ilha|lago|\bbarra\b|estaleiro|cais|praia|\bfarol\b|porto|\brio\b/], ['interior', /salao|quarto|hotel|arquivo|\bcasa\b|elevador|cozinha|corredor|delegacia|radio|central|biblioteca|lavanderia|\bsala\b|porao/]];
function tipoLugar(s) { const w = mundoDe(s), n = semAcento(w.lugares[s.lug][0]), base = s.mundo.base || s.mundo.id; const t = (TIPO_LUGAR.find(([, r]) => r.test(n)) || [TIPO_MUNDO[base] || 'campo'])[0]; return base === 'cinturao' && t === 'interior' ? 'maquina' : t; }
const mistura = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

function arteLugar(s) {
  const w = mundoDe(s), nome = w.lugares[s.lug][0], tipo = tipoLugar(s), [c0, c1] = w.cores; let x = 7; for (const l of nome + w.nome) x = (x * 31 + l.charCodeAt(0)) >>> 0;
  const al = (a, b) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return a + (x >>> 16) % (b - a + 1); };
  const longe = mistura(c0, c1, .32), meio = mistura(c0, '#0b141d', .35), perto = '#0b111a', luz = mistura(c1, '#fff3cf', .45), R = (x, y, a, b, f, e = '') => `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${f}" ${e}/>`, P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`, C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const morro = (y, a, f) => { let d = `M0 150V${y}`; for (let i = 0; i < 8; i++) d += `Q${i * 50 + 25} ${y - al(0, a)} ${i * 50 + 50} ${y - al(0, a / 2)}`; return P(d + 'V150Z', f); };
  const janelas = (px, py, a, b, q) => { let g = ''; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (al(0, 9) < q) g += R(px + i * 8, py + j * 11, 4, 6, luz, `opacity="${al(4, 9) / 10}"`); return g; };
  let g = `<defs><linearGradient id="ceuc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mistura(c0, '#05080d', .45)}"/><stop offset=".75" stop-color="${mistura(c0, c1, .45)}"/><stop offset="1" stop-color="${mistura(c0, c1, .7)}"/></linearGradient></defs>${R(0, 0, 400, 150, 'url(#ceuc)')}`;
  if (tipo === 'interior') {
    const par = mistura(c0, '#0b141d', .25), q = al(0, 1);
    g += R(0, 0, 400, 150, par) + P('M0 0H400L300 30H100Z', mistura(par, '#000000', .45)) + P('M0 150H400L300 104H100Z', mistura(par, c1, .22)) + P('M0 0L100 30V104L0 150Z', mistura(par, '#000000', .28)) + P('M400 0L300 30V104L400 150Z', mistura(par, '#000000', .36));
    for (let i = 0; i < 5; i++) g += P(`M${100 + i * 50} 104L${i * 100} 150`, 'none', `stroke="#0b141d" stroke-opacity=".5"`);
    g += R(178, 46, 44, 58, '#0b111a') + R(183, 51, 34, 53, mistura(c1, '#0b141d', .35)) + C(211, 80, 2, luz) + P('M183 104H217L262 150H138Z', luz, 'opacity=".16"') + P(q ? 'M118 48H158V76H118ZM242 48H282V76H242Z' : 'M120 42H164V84H120ZM240 52H284V72H240Z', '#0b111a') + P(q ? 'M121 51H155V73H121Z' : 'M123 45H161V81H123Z', mistura(c0, c1, .55)) + P(q ? 'M245 51H279V73H245Z' : 'M243 55H281V69H243Z', mistura(c0, c1, .3));
    g += P('M200 0V16M190 16H210L216 24H184Z', '#0b111a', 'stroke="#0b111a" stroke-width="1.5"') + P('M184 24H216L250 104H150Z', luz, 'opacity=".13"') + P(`M0 150V112H${al(38, 60)}V150ZM${al(330, 350)} 150V104H400V150Z`, perto);
  } else if (tipo === 'maquina') {
    for (let i = 0; i < 46; i++) g += C(al(0, 400), al(0, 110), al(4, 12) / 10, '#dff3ff', `opacity="${al(3, 9) / 10}"`);
    g += C(300, 58, 34, mistura(c1, '#0b141d', .2)) + P('M252 70A52 13 -14 1 0 348 46', 'none', `stroke="${luz}" stroke-width="3" opacity=".6"`) + P('M0 0H400V22L330 30H70L0 22ZM0 150V122L60 108H340L400 122V150Z', '#0e1721') + P('M70 30L52 108H60L82 30ZM318 30L340 108H348L330 30ZM196 30H204V108H196Z', '#0e1721') + P('M0 128H400M0 138H400M20 6V20M380 6V20', 'none', `stroke="${mistura(c0, c1, .4)}" stroke-width="2" opacity=".6"`);
    for (let i = 0; i < 12; i++) g += C(18 + i * 33, 118 + (i % 2) * 14, 1.8, al(0, 2) ? c1 : '#ff8379');
  } else {
    g += C(al(60, 340), al(36, 60), tipo === 'seco' ? 30 : 19, luz, 'opacity=".92"') + C(al(60, 340), 48, 48, luz, 'opacity=".08"') + morro(96, tipo === 'cidade' ? 14 : 44, longe);
    if (tipo === 'agua') {
      g += R(0, 100, 400, 50, mistura(c0, '#0b141d', .15)); for (let i = 0; i < 15; i++) { const y = 103 + i * 3, a = al(0, 360); g += P(`M${a} ${y}q8 -3 16 0t16 0`, 'none', `stroke="${luz}" stroke-width="1.1" opacity="${al(2, 6) / 10}"`); }
      const f = al(60, 330); g += P(`M${f - 34} 112Q${f} 84 ${f + 40} 112Z`, perto) + P(`M${f - 9} 94L${f - 6} 44H${f + 6}L${f + 9} 94Z`, '#141c27') + R(f - 8, 34, 16, 10, luz) + P(`M${f - 10} 34L${f} 25L${f + 10} 34Z`, perto) + P(`M${f} 39L${f > 200 ? 0 : 400} 14V66Z`, luz, 'opacity=".17"');
      const b = (f + 160) % 330 + 20; g += P(`M${b} 118H${b + 46}L${b + 38} 127H${b + 8}ZM${b + 22} 116V88L${b + 40} 112H${b + 24}ZM${b + 19} 114V94L${b + 7} 114Z`, perto);
    } else if (tipo === 'mata') {
      for (const [y, f, n, h] of [[112, meio, 15, 50], [134, perto, 9, 86]]) for (let i = 0; i < n; i++) { const a = i * 400 / n + al(0, 20), t = h + al(-12, 16); g += n > 10 ? P(`M${a} ${y}L${a + 12} ${y - t}L${a + 24} ${y}Z`, f) : P(`M${a + 8} 150L${a + 10} ${y - t}H${a + 15}L${a + 19} 150Z`, f) + C(a + 12, y - t, al(17, 25), f) + C(a - 2, y - t + 12, al(10, 16), f) + C(a + 27, y - t + 10, al(10, 16), f); }
      for (let i = 0; i < 12; i++) g += C(al(5, 395), al(60, 140), al(10, 20) / 10, luz, `opacity="${al(4, 9) / 10}"`);
    } else if (tipo === 'vila') {
      for (const [y, f, n] of [[108, meio, 9], [132, perto, 6]]) for (let i = 0; i < n; i++) { const a = i * 400 / n + al(-6, 8), l = 400 / n - al(4, 14), h = al(20, 34); g += P(`M${a} 150V${y - h}L${a + l / 2} ${y - h - al(10, 20)}L${a + l} ${y - h}V150Z`, f) + (n < 9 ? R(a + l * .25, y - h + 9, 7, 9, luz, 'opacity=".85"') + (al(0, 1) ? R(a + l * .62, y - h + 9, 7, 9, luz, 'opacity=".6"') : '') : ''); }
    } else if (tipo === 'cidade') {
      for (const [n, a, b, f, q] of [[11, 50, 88, meio, 3], [7, 34, 78, perto, 4]]) for (let i = 0; i < n; i++) { const l = 400 / n - al(3, 10), px = i * 400 / n, h = al(a, b); g += R(px, 150 - h, l, h, f) + janelas(px + 5, 156 - h, Math.floor((l - 6) / 8), Math.floor(h / 11) - 1, q); }
      g += P('M336 150V84Q336 78 344 78H354', 'none', 'stroke="#0b111a" stroke-width="3"') + C(356, 80, 3.5, luz) + P('M354 82L330 150H384Z', luz, 'opacity=".14"');
    } else if (tipo === 'seco') {
      g += morro(118, 12, meio) + R(0, 122, 400, 28, mistura(c0, '#0b141d', .55)); for (let i = 0; i < 9; i++) { const a = al(0, 380); g += P(`M${a} ${al(126, 146)}l12 -4l9 6l14 -5`, 'none', `stroke="${mistura(c1, '#0b141d', .5)}" stroke-width="1.3"`); }
      for (let i = 0; i < 4; i++) { const a = 30 + i * 100 + al(-20, 20), h = al(38, 62); g += P(`M${a} 136V${136 - h}M${a} ${128 - h / 3}H${a - 13}V${112 - h / 3}M${a} ${120 - h / 3}H${a + 12}V${100 - h / 3}`, 'none', `stroke="${perto}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"`); }
    } else {
      const a = al(50, 260); g += morro(116, 26, meio) + P(`M${a} 130V52l6 -8 7 6 8 -12 9 9 8 -5V130ZM${a + 38} 130V86H${a + 58}V130ZM${a + 58} 130V78q22 -22 44 0V130H${a + 92}V96q-12 -14 -24 0V130Z`, perto) + R(a + 14, 66, 7, 12, luz, 'opacity=".85"') + morro(136, 10, '#080d14');
    }
  }
  if (s.cena.t === 'luta') g += R(0, 0, 400, 150, '#7a1414', 'opacity=".26"');
  return `<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${g}</svg>`;
}

// ----- Entrada dos inimigos: cada um aparece do seu jeito. Quem não está na lista surge da sombra.
const ENTRADAS = [['sobe', /ralo|junco|redemoinho|espuma|coral|mare|minerador|barro|submersa|golem|esqueleto/], ['desce', /drone|harpia|duto|noiva|guindast|dragao/], ['corre', /loba|bandido|mercenaria|vaqueiro|jagunco|saqueador|entregador|maquinista/], ['falha', /sinal|espelho|vigia|perito|404|diretor|voz do|sem rosto|locutora/]];
const entradaDe = nome => (ENTRADAS.find(([, r]) => r.test(semAcento(nome))) || ['sombra'])[0];

// ----- Som ambiente. Nada é baixado: ruído filtrado e tons graves, com pequenos sinais por cima. Fica desligado até o jogador ligar.
// r: ruídos [tipo de filtro, frequência, volume, balanço em Hz]; t: tons [frequência, volume]; p: sinais [frequência, duração, volume, intervalo médio em s]
const SONS = {
  campo: { r: [['lowpass', 420, .5, .07], ['bandpass', 900, .1, .13]], t: [], p: [1900, .07, .02, 7] }, mata: { r: [['bandpass', 1500, .12, .1], ['lowpass', 300, .35, .06]], t: [], p: [3100, .05, .03, 2.2] },
  agua: { r: [['lowpass', 520, .8, .11], ['bandpass', 1300, .14, .11]], t: [], p: [1250, .12, .02, 9] }, vila: { r: [['bandpass', 520, .22, .09], ['lowpass', 260, .3, .05]], t: [], p: [660, .3, .02, 8] },
  interior: { r: [['lowpass', 170, .6, .05]], t: [[58, .05], [87.3, .018]], p: [210, .09, .05, 6] }, cidade: { r: [['lowpass', 340, .6, .04], ['bandpass', 1800, .05, .3]], t: [[50, .03]], p: [480, .5, .012, 11] },
  maquina: { r: [['lowpass', 240, .45, .03]], t: [[55, .07], [110.6, .03]], p: [1450, .08, .015, 5] }, seco: { r: [['bandpass', 700, .3, .08], ['highpass', 5200, .025, 5]], t: [], p: [4300, .03, .016, 3] },
  luta: { r: [['lowpass', 210, .7, .5]], t: [[43.6, .1], [46.2, .08]], p: [62, .22, .3, .95] },
};
function SomAmbiente() {
  let ctx = null, saida = null, ruido = null, grupo = null, tipo = '', volume = 1;
  const solta = g => { if (!g) return; clearTimeout(g.relogio); const t = ctx.currentTime; g.ganho.gain.setValueAtTime(g.ganho.gain.value, t); g.ganho.gain.linearRampToValueAtTime(0, t + 1); setTimeout(() => { g.fontes.forEach(f => f.stop()); g.ganho.disconnect(); }, 1200); };
  function toca(novo) {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ctx = new A(); saida = ctx.createGain(); saida.gain.value = .35 * volume; saida.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; // laço de 4 s: a emenda some no filtro
    }
    if (ctx.state !== 'running') ctx.resume(); if (novo === tipo) return true; solta(grupo); tipo = novo;
    const m = SONS[novo] || SONS.campo, g = grupo = { fontes: [], ganho: ctx.createGain(), relogio: 0 }, liga = (f, n) => { f.connect(n); f.start(); g.fontes.push(f); };
    g.ganho.gain.value = 0; g.ganho.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5); g.ganho.connect(saida);
    for (const [tp, hz, v, lfo] of m.r) { const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), n = ctx.createGain(), o = ctx.createOscillator(), p = ctx.createGain(); b.buffer = ruido; b.loop = true; f.type = tp; f.frequency.value = hz; n.gain.value = v * .65; o.frequency.value = lfo; p.gain.value = v * .35; liga(o, p); p.connect(n.gain); liga(b, f); f.connect(n); n.connect(g.ganho); }
    for (const [hz, v] of m.t) { const o = ctx.createOscillator(), n = ctx.createGain(); o.frequency.value = hz; n.gain.value = v; liga(o, n); n.connect(g.ganho); }
    const [hz, dur, v, cada] = m.p, sinal = () => { if (g !== grupo) return; const o = ctx.createOscillator(), n = ctx.createGain(), t = ctx.currentTime; o.frequency.value = hz * (novo === 'luta' ? 1 : .8 + Math.random() * .5); n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(v, t + dur * .2); n.gain.linearRampToValueAtTime(0, t + dur); o.connect(n); n.connect(g.ganho); o.start(t); o.stop(t + dur + .02); g.relogio = setTimeout(sinal, cada * (novo === 'luta' ? 1000 : 500 + Math.random() * 1000)); };
    g.relogio = setTimeout(sinal, 900); return true;
  }
  return { toca, para() { if (ctx) solta(grupo); grupo = null; tipo = ''; }, volume(v) { if (v === volume) return; volume = v; if (saida) saida.gain.linearRampToValueAtTime(.35 * v, ctx.currentTime + .3); }, dorme(l) { if (ctx && grupo) { if (l) ctx.suspend(); else ctx.resume(); } }, tipo: () => tipo };
}
