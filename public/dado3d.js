// D20 em 3D no canvas: rola, desacelera e para com o número sorteado virado para a frente.
const ICOSA = (() => {
  const f = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = a => { const n = Math.sqrt(dot(a, a)); return a.map(x => x / n); };
  const perto = (i, j) => Math.abs(dot(sub(V[i], V[j]), sub(V[i], V[j])) - 4) < .01, F = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (perto(i, j) && perto(j, k) && perto(i, k)) {
    const c = [0, 1, 2].map(x => (V[i][x] + V[j][x] + V[k][x]) / 3), z = un(c), y = un(sub(V[i], c)); F.push({ v: [i, j, k], c, z, y, x: cruz(y, z) });
  }
  return { V, F, dot };
})();
// Número de cada face, com 1 e 20 em lados opostos.
const FACES_D20 = (() => { const n = [], usados = []; let k = 20; ICOSA.F.forEach((f, i) => { if (usados.includes(i)) return; const j = ICOSA.F.findIndex(g => ICOSA.dot(f.z, g.z) < -.99); usados.push(i, j); n[i] = k; n[j] = 21 - k; k--; }); return n; })();
const girar = (e, a) => { const [x, y, z] = e, c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const vezes = (A, B) => A.map(l => [0, 1, 2].map(j => l[0] * B[0][j] + l[1] * B[1][j] + l[2] * B[2][j]));

function desenhaD20(cv, M, cor) {
  const g = cv.getContext('2d'), T = cv.width, r = T * .245, ap = v => M.map(l => ICOSA.dot(l, v)); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, T, T); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ICOSA.F.forEach((f, i) => {
    const n = ap(f.z); if (n[2] <= .02) return; const luz = Math.max(.25, Math.min(1.12, .52 + n[2] * .38 + n[1] * .24 - n[0] * .2)), tinta = c => `rgb(${c.map(x => Math.min(255, Math.round(x * luz))).join(',')})`;
    g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); f.v.forEach((k, j) => { const p = ap(ICOSA.V[k]); g[j ? 'lineTo' : 'moveTo'](T / 2 + p[0] * r, T / 2 - p[1] * r); }); g.closePath(); g.fillStyle = tinta(cor.face); g.fill(); g.strokeStyle = cor.linha; g.lineWidth = T * .012; g.stroke();
    if (n[2] < .2) return; const c = ap(f.c), x = ap(f.x), y = ap(f.y), num = FACES_D20[i];
    g.setTransform(x[0], -x[1], -y[0], y[1], T / 2 + c[0] * r, T / 2 - c[1] * r); g.font = `700 ${T * (num > 9 ? .155 : .175)}px Inter,sans-serif`; g.fillStyle = cor.num; g.fillText(num, 0, T * .012); if (num === 6 || num === 9) g.fillRect(-T * .045, T * .075, T * .09, T * .013);
  });
}
const COR_D20 = { ouro: { face: [226, 180, 92], linha: '#ffe6a8', num: '#251703' }, ferro: { face: [176, 62, 56], linha: '#ffb3a8', num: '#fff' } };
// Devolve uma promessa que termina quando o dado para. Tocar no dado pula a animação.
function rolaD20(cv, n, { ms = 1500, cor = 'ouro' } = {}) {
  const f = ICOSA.F[FACES_D20.indexOf(n)], fim = [f.x, f.y, f.z], a = Math.random() * 6.28, e1 = [Math.cos(a), Math.sin(a), 0], voltas = 9 + Math.random() * 4, t0 = performance.now(), lado = Math.random() < .5 ? -1 : 1;
  return new Promise(ok => {
    let pronto = false; const acaba = () => { if (pronto) return; pronto = true; desenhaD20(cv, fim, COR_D20[cor]); cv.style.transform = ''; ok(); }; cv.onclick = acaba;
    const passo = agora => {
      if (pronto) return; const p = Math.min(1, (agora - t0) / ms); if (p >= 1 || !cv.isConnected) return acaba(); const resta = Math.pow(1 - p, 2.6);
      desenhaD20(cv, vezes(girar(e1, voltas * resta), vezes(girar([0, 0, 1], 3 * resta * lado), fim)), COR_D20.ouro);
      cv.style.transform = `translate(${lado * 70 * Math.pow(1 - p, 2)}px,${-Math.abs(Math.sin(p * p * 9.4)) * 34 * (1 - p)}px)`; requestAnimationFrame(passo);
    };
    passo(t0); setTimeout(acaba, ms + 1500); // garante o fim se a aba ficar em segundo plano
  });
}
