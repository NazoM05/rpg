// node teste.js: joga milhares de rodadas ao acaso e confere textos, regras e leitura do retrato.
const fs = require('fs'), assert = require('assert');
const M = new Function(['textos', 'inimigos', 'motor'].map(f => fs.readFileSync(`${__dirname}/public/${f}.js`, 'utf8')).join('\n') + ';return {MUNDOS,CLASSES,ORIGENS,novoJogo,jogar,livre,opcoes,criarMundo,lerRetrato,desenhar,artigo,intencao,CORES,preparaIA,aplicaIA,rolar,PERICIAS,INIMIGOS,spriteInimigo,fichaInimigo,periciaDe,semArtigo}')();
const meu = M.criarMundo({ base: 'sertao', nome: 'Meu', lugares: 'praia, o farol', inimigos: 'sereia', vilao: 'Capitão Negro' });
const mundos = [...Object.keys(M.MUNDOS).map(id => ({ id })), meu], cenas = {};
let maxCap = 0, caps = 0, n = 0, mortes = 0, ganhos = 0;
for (let k = 0; k < 100; k++) {
  const s = M.novoJogo({ mundo: mundos[k % 5], nome: 'Ana', classe: Object.keys(M.CLASSES)[k % 4], origem: Object.keys(M.ORIGENS)[k % 4], desc: '', semente: k });
  for (let i = 0; i < 600; i++, n++) {
    const o = M.opcoes(s); assert(o.length, 'sem opções em ' + s.cena.t); cenas[s.cena.t] = (cenas[s.cena.t] || 0) + 1;
      s.log.length = 0;
    if (i % 25 === 0) M.livre(s, ['quero atacar', 'xyz', 'fujo correndo', 'converso com alguém', 'durmo'][i / 25 % 5]);
    else M.jogar(s, (o.find(x => x.id === 'climax') || o[Math.floor(Math.random() * o.length)]).id);
    assert(s.log.length >= 2, 'ação sem resposta: ' + JSON.stringify(s.log));
    for (const l of s.log) assert(l.t && !/undefined|null|NaN|[{}]|alguém está/.test(l.t), l.t);
    assert(s.h.pv > 0 && s.h.pv <= s.h.max && s.h.ouro >= 0 && s.h.cura >= 0 && s.pist <= 3);
    if (s.log.some(l => /curativos|ainda respira|Alguém cobrou/.test(l.t))) mortes++; ganhos += s.log.filter(l => l.k === 'drop').length; JSON.parse(JSON.stringify(s));
  }
  maxCap = Math.max(maxCap, s.cap); caps += s.cap;
}
assert.equal(M.artigo('de', 'a loba'), 'da loba'); assert.equal(M.artigo('a', 'a feira'), 'à feira'); assert.equal(M.artigo('por', 'o lobo'), 'pelo lobo');
assert.equal(M.intencao('jogo o chapéu para ver se a mata responde') === 'atacar', false); assert.equal(M.intencao('mato o lobo'), 'atacar');
const r = M.lerRetrato('Mulher negra de cabelos ruivos longos, olhos verdes, cicatriz no rosto, sem capuz, capa azul');
assert(r.g === 'f' && r.cab === M.CORES.ruivo && r.estilo === 'longo' && r.olho === M.CORES.verde && r.cicatriz && !r.capuz && r.roupa === M.CORES.azul, JSON.stringify(r));
const b = M.lerRetrato('homem velho com barba longa branca e chapéu, sem óculos'); assert(b.barba === 'longa' && b.corBarba === M.CORES.branco && b.chapeu && !b.oculos && b.velho);
for (const l of [4, 6, 8, 10, 12, 20, 100]) {
  const v = new Set(); for (let i = 0; i < 20000; i++) { const d = M.rolar(l).total; assert(d >= 1 && d <= l); v.add(d); }
  assert.equal(v.size, l);
}
const rr = M.rolar(6, 3, -2); assert.equal(rr.total, rr.dados.reduce((a, b) => a + b) - 2); assert.equal(rr.nome, '3d6 − 2');
assert.equal(M.rolar(20, 'abc', '').dados.length, 1); assert.equal(M.rolar(20, 999).dados.length, 20);
// Respostas da IA: o final mostrado segue sempre o dado, e resposta incompleta cai no motor próprio.
let bons = 0, maus = 0;
for (let k = 0; k < 4000; k++) {
  const s = M.novoJogo({ mundo: { id: 'nevoa' }, nome: 'Bia', classe: 'sombra', origem: 'rua', desc: '', semente: k });
  for (let i = 0; i < 6; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); }
  const op = M.opcoes(s).find(o => o.id === 'descansar'), opcao = k % 3 || !op ? 'explorar' : 'descansar', pist = s.pist, luta = s.cena.t === 'luta';
  s.log.length = 0;
  assert(M.aplicaIA(s, 'olho em volta', { narracao: 'NEUTRO {o:ini} <b>', sucesso: 'BOM', falha: 'MAU', pericia: ['Atletismo', 'x', '__proto__', 'Atuação'][k % 4], usando: 'corda', opcao, efeito: ['nada', 'pista', 'achado', 'amizade', 'escapar', 'x'][k % 6], falhaMachuca: k % 2 === 0 }));
  if (opcao === 'descansar') { assert(/^Sem teste/.test(s.log[1].t) && /^NEUTRO/.test(s.log[2].t)); continue; }
  const d = s.log[1].d; assert(d && d.usando === 'corda' && d.tot === d.n + d.base + d.itens && d.titulo, JSON.stringify(s.log[1]));
  assert.equal(s.log[2].t, d.ok ? 'BOM' : 'MAU'); d.ok ? bons++ : maus++;
  if (!d.ok) { assert.equal(s.pist, pist); if (luta) assert(s.log[3].d.quem, 'inimigo não atacou'); }
  assert(M.opcoes(s).length && s.h.pv > 0 && s.h.pv <= s.h.max && s.pist <= 3);
  for (const ruim of [null, {}, { pericia: 'Furto', opcao: '', narracao: 'a', sucesso: 'b' }, { opcao: '', narracao: '' }]) assert.equal(M.aplicaIA(s, 'x', ruim), false);
}
assert(bons > 300 && maus > 300, `${bons} ${maus}`); console.log({ bons, maus });
// Sem IA, toda ação digitada mostra um teste ou diz que não havia risco, e a perícia bate com o servidor.
for (const [t, p] of [['rolar d20 de investigação', 'Investigação'], ['ataco com a espada longa', 'Luta corpo a corpo'], ['escalo o muro', 'Atletismo'], ['minto sobre o meu nome', 'Enganação'], ['canto uma música', 'Atuação'], ['atiro uma flecha', 'Pontaria']]) assert.equal(M.periciaDe(t), p, t);
const srv = fs.readFileSync(__dirname + '/servidor.js', 'utf8'); for (const p in M.PERICIAS) assert(srv.includes(`'${p}'`), p);
for (let k = 0; k < 3000; k++) {
  const s = M.novoJogo({ mundo: mundos[k % 5], nome: 'Bia', classe: 'erudito', origem: 'palco', desc: '', semente: k }); for (let i = 0; i < k % 9; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); }
  s.log.length = 0; M.livre(s, ['ataco com a espada longa', 'olho em volta', 'escalo o muro', 'canto alto', 'xyz', 'durmo', 'rolar d20 de investigação'][k % 7]); assert(s.log.some(l => l.d || /^Sem teste/.test(l.t)), JSON.stringify(s.log));
}
// Todo inimigo tem golpes, drops válidos e desenho próprio.
for (const w of Object.values(M.MUNDOS)) for (const [n] of [...w.inimigos, w.vil]) { assert(Object.keys(M.INIMIGOS).includes(M.semArtigo(n)), n); const f = M.fichaInimigo(n); assert(f.g.length === 2 && f.d.length === 4 && f.d.some(x => x[1] === 'r') && f.d.every(x => ['For', 'Agi', 'Men', 'Pre', 'cura'].includes(x[2]) || x[2] > 0)); assert(!/undefined|NaN/.test(M.spriteInimigo(n))); }
// Voz: dados falados viram notação, e o WAV sai com cabeçalho e tamanho certos.
const V = new Function('window', fs.readFileSync(__dirname + '/public/voz.js', 'utf8') + ';return {normalizaRPG,partesDaFala,fazWav}')({});
for (const [a, b] of [['rolar de vinte de investigação', 'rolar d20 de investigação'], ['Rolar d 20 de investigação.', 'Rolar d20 de investigação.'], ['rolo dois dê seis de dano', 'rolo 2d6 de dano'], ['jogo um dado de 12', 'jogo um dado d12'], ['quero rolar um D20', 'quero rolar um d20'], ['ataco com a espada longa', 'ataco com a espada longa'], ['fujo de oito lobos', 'fujo de oito lobos'], ['mais de 20 inimigos', 'mais de 20 inimigos'], ['3 d 8 de cura', '3d8 de cura'], ['peço ajuda de seis guardas', 'peço ajuda de seis guardas']]) assert.equal(V.normalizaRPG(a), b);
const longo = 'Uma frase curta. ' + 'palavra '.repeat(80) + '. "Fim?"', ps = V.partesDaFala(longo); assert(ps.every(x => x.length <= 180)); assert.equal(ps.join(''), longo.trim());
const w = V.fazWav([new Float32Array(48000).fill(.5)], 48000); assert.equal(w.size, 44 + 32000);
console.log({ n, mortes, ganhos, cenas, maxCap, mediaCap: caps / 100 });
const ds = ['cara moreno, barba por fazer, cabelo preto, moletom cinza', 'homem negro forte, dreads, cavanhaque, jaqueta preta', 'samurai com máscara, armadura vermelha, katana', 'rapaz branco de cabelo raspado, boné azul, camiseta branca', 'homem gordo de bigode, terno preto', 'lobisomem de cabelo castanho longo, machado', 'elfa de cabelo prateado, arco, capa verde', 'mago velho de barba longa branca, chapéu azul, cajado', 'Orc careca com presas, armadura prata, sério', 'Mulher negra de cabelos ruivos longos, olhos verdes, cicatriz', 'mulher magra de coque, óculos', 'homem, capuz preto, espada'];
fs.writeFileSync('/tmp/retratos.html', '<body style="margin:0;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">' + ds.map((d, i) => M.desenhar(M.lerRetrato(d, i + 1))).join(''));
