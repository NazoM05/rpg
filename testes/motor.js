// node testes/motor.js: joga milhares de rodadas ao acaso e confere textos, regras e leitura do retrato.
const fs = require('fs'), assert = require('assert');
const M = new Function(['textos', 'inimigos', 'campanha', 'motor'].map(f => fs.readFileSync(`${__dirname}/../public/${f}.js`, 'utf8')).join('\n') + ';return {MUNDOS,CLASSES,ORIGENS,novoJogo,jogar,livre,opcoes,criarMundo,lerRetrato,desenhar,artigo,intencao,CORES,preparaIA,aplicaIA,rolar,PERICIAS,INIMIGOS,spriteInimigo,fichaInimigo,periciaDe,semArtigo,LIMITES,FORMATO,migra,fotografa,desfaz,escolhas,pulaCena,rolaFicha,anteriormente,diarioMarkdown,recapWhatsApp,exportaCampanha,importaCampanha,mundoDe,edita}')();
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
const srv = fs.readFileSync(__dirname + '/../servidor.js', 'utf8'); for (const p in M.PERICIAS) assert(srv.includes(`'${p}'`), p);
for (let k = 0; k < 3000; k++) {
  const s = M.novoJogo({ mundo: mundos[k % 5], nome: 'Bia', classe: 'erudito', origem: 'palco', desc: '', semente: k }); for (let i = 0; i < k % 9; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); }
  s.log.length = 0; M.livre(s, ['ataco com a espada longa', 'olho em volta', 'escalo o muro', 'canto alto', 'xyz', 'durmo', 'rolar d20 de investigação'][k % 7]); assert(s.log.some(l => l.d || /^Sem teste/.test(l.t)), JSON.stringify(s.log));
}
// Todo inimigo tem golpes, drops válidos e desenho próprio.
for (const w of Object.values(M.MUNDOS)) for (const [n] of [...w.inimigos, w.vil]) { assert(Object.keys(M.INIMIGOS).includes(M.semArtigo(n)), n); const f = M.fichaInimigo(n); assert(f.g.length === 2 && f.d.length === 4 && f.d.some(x => x[1] === 'r') && f.d.every(x => ['For', 'Agi', 'Men', 'Pre', 'cura'].includes(x[2]) || x[2] > 0)); assert(!/undefined|NaN/.test(M.spriteInimigo(n))); }
// Voz: dados falados viram notação, e o WAV sai com cabeçalho e tamanho certos.
const V = new Function('window', fs.readFileSync(__dirname + '/../public/voz.js', 'utf8') + ';return {normalizaRPG,partesDaFala,fazWav}')({});
for (const [a, b] of [['rolar de vinte de investigação', 'rolar d20 de investigação'], ['Rolar d 20 de investigação.', 'Rolar d20 de investigação.'], ['rolo dois dê seis de dano', 'rolo 2d6 de dano'], ['jogo um dado de 12', 'jogo um dado d12'], ['quero rolar um D20', 'quero rolar um d20'], ['ataco com a espada longa', 'ataco com a espada longa'], ['fujo de oito lobos', 'fujo de oito lobos'], ['mais de 20 inimigos', 'mais de 20 inimigos'], ['3 d 8 de cura', '3d8 de cura'], ['peço ajuda de seis guardas', 'peço ajuda de seis guardas']]) assert.equal(V.normalizaRPG(a), b);
const longo = 'Uma frase curta. ' + 'palavra '.repeat(80) + '. "Fim?"', ps = V.partesDaFala(longo); assert(ps.every(x => x.length <= 180)); assert.equal(ps.join(''), longo.trim());
const w = V.fazWav([new Float32Array(48000).fill(.5)], 48000); assert.equal(w.size, 44 + 32000);
// ----- Frente 1 -----
const joga = (s, v) => { for (let i = 0; i < v; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); } return s; }, novo = (k = 0, x = {}) => M.novoJogo({ mundo: mundos[k % 5], nome: 'Bia', classe: 'sombra', origem: 'rua', desc: '', semente: k + 1, ...x });
for (let k = 0; k < 1500; k++) {
  const s = joga(novo(k), k % 40), limpo = x => { const { ant, fila, ...r } = x; return JSON.parse(JSON.stringify(r)); };
  // Sempre três escolhas distintas; as que não são opções da cena valem como texto escrito.
  const o = M.opcoes(s), e = M.escolhas(s); assert.equal(e.length, 3, s.cena.t); if (e[2].escrita) { const c = JSON.parse(JSON.stringify(s)); M.livre(c, e[2].l); assert(c.log.some(l => l.d)); } assert.equal(new Set(e.map(x => x.id)).size, e.length); assert(e.every(x => x.escrita || o.some(y => y.id === x.id)));
  // Desfazer volta exatamente ao que era, e a mesma ação repete os mesmos dados.
  s.id = 'c1'; const antes = limpo(s); M.fotografa(s, {}); M.livre(s, ['ataco', 'escalo', 'falo com ela', 'mais combate'][k % 4], ['agir', 'agir', 'falar', 'guiar'][k % 4]); const d1 = s.log.filter(l => l.d).slice(-1).map(l => l.d.n), dados = s.ant.dados.slice();
  const a = M.desfaz(s); assert.deepEqual(limpo(s), antes); assert.deepEqual(a.dados, dados); assert.equal(M.desfaz(s), null);
  // Teste guardado da ficha vale uma vez e usa o mesmo número.
  assert(M.rolaFicha(s, 'Agi', 'Furtividade')); assert.equal(M.rolaFicha(s, 'Agi', 'Furtividade'), false); const n = s.guardado.n; s.log.length = 0; M.livre(s, 'passo pelo guarda'); const d = s.log.find(l => l.d && !l.d.quem).d; assert(d.n === n && d.titulo === 'Furtividade' && d.guardado && !s.guardado);
  M.pulaCena(s); assert.equal(s.cena.t, 'local');
  for (const t of [...M.anteriormente(s), M.diarioMarkdown(s), M.recapWhatsApp(s)]) assert(t && !/undefined|null|NaN|\{\w+:/.test(t), t); assert(M.recapWhatsApp(s).length <= 1500);
  // Exportar e importar devolve a mesma campanha.
  const r = M.importaCampanha(M.exportaCampanha(s)); assert(r.s, r.erro); assert.deepEqual([r.s.h.pv, r.s.h.itens, r.s.miss, r.s.diario, r.s.log.length, r.s.mundo], [s.h.pv, s.h.itens, s.miss, s.diario, s.log.length, s.mundo].map(x => JSON.parse(JSON.stringify(x)))); joga(r.s, 5);
}
{ const s = novo(0); M.fotografa(s, {}); M.livre(s, 'escalo'); M.edita(s, x => { x.limites = { evitar: ['insetos'], livre: '', tom: 'leve' }; }); M.desfaz(s); assert.equal(s.limites.evitar[0], 'insetos', 'desfazer apagou os limites'); }
// Os modos aparecem no registro; falar usa Presença; guiar não rola dado.
{ const s = novo(1); s.log.length = 0; M.livre(s, 'Quem está aí?', 'falar'); assert.equal(s.log[0].m, 'falar'); assert.equal(M.PERICIAS[s.log.find(l => l.d).d.titulo], 'Pre'); s.cena = { t: 'local' }; s.log.length = 0; M.livre(s, 'quero mais mistério', 'guiar'); assert(!s.log.some(l => l.d) && s.guia.includes('quero mais mistério'));
  assert(M.aplicaIA(s, 'clima mais leve', { narracao: 'A luz volta.' }, 'guiar')); assert.equal(M.aplicaIA(s, 'x', { sucesso: 'a', falha: 'b' }, 'guiar'), false); assert.equal(M.preparaIA(s, 'oi', 'falar').pedido.modo, 'falar'); }
// Limites: com o tema vetado, o texto pronto não toca nele.
for (const k in M.LIMITES) { const s = novo(k.length, { limites: { evitar: [k], livre: '', tom: 'normal' } }); for (let i = 0; i < 1500; i++) { const c = s.cena.t, o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); if (s.cena.t === 'luta' && c !== 'luta' && !s.cena.chefe) assert(!M.LIMITES[k][1].test(s.cena.ini.normalize('NFD').replace(/[\u0300-\u036f]/g, '')), k + ': ' + s.cena.ini); } }
// Campanha salva na primeira versão (sem diário, sem achados, com testes só em texto) continua jogável.
{ const v1 = JSON.parse(fs.readFileSync(__dirname + '/campanha-v1.json', 'utf8')), s = M.migra(JSON.parse(JSON.stringify(v1))); assert.equal(s.v, M.FORMATO); assert(s.diario.length && s.log.length === v1.log.length && s.h.nome === v1.h.nome && s.pist === v1.pist); assert.deepEqual(M.migra(JSON.parse(JSON.stringify(s))), s); joga(s, 300); }
// Arquivo malicioso ou quebrado nunca vira campanha com conteúdo estranho.
for (const t of ['', 'x', '[]', 'null', '{"app":"outro"}', '{"app":"taverna-sem-fim","campanha":{}}', '{"app":"taverna-sem-fim","formato":99,"campanha":{"h":{}}}']) assert(M.importaCampanha(t).erro, t);
{ const c = JSON.parse(M.exportaCampanha(novo(4))), x = c.campanha; Object.assign(x.mundo, { cores: ['"/><script>', 'x'], cura: '<b>' }); x.h.foto = 'data:image/svg+xml;base64,AAAA'; x.h.itens = [{ n: 'a', a: '__proto__' }, { n: 'ok', a: 'For' }]; x.h.pv = 1e99; x.cena = { t: 'enigma', i: 999 }; x.log.push({ k: '"><img>', t: 'x' }, { k: 'n', t: 5 }); x.limites = { evitar: ['constructor'], tom: 'x' }; x.h.tracos = { pele: '"/>' };
  const { s } = M.importaCampanha(JSON.stringify(c)); assert(!s.mundo.cores && !s.mundo.cura && s.h.foto === null && s.h.itens.length === 1 && s.h.pv <= s.h.max && s.cena.t === 'local' && s.log.every(l => l.k !== '"><img>') && !s.limites.evitar.length && s.limites.tom === 'normal'); joga(s, 50); }
console.log({ n, mortes, ganhos, cenas, maxCap, mediaCap: caps / 100 });
const ds = ['cara moreno, barba por fazer, cabelo preto, moletom cinza', 'homem negro forte, dreads, cavanhaque, jaqueta preta', 'samurai com máscara, armadura vermelha, katana', 'rapaz branco de cabelo raspado, boné azul, camiseta branca', 'homem gordo de bigode, terno preto', 'lobisomem de cabelo castanho longo, machado', 'elfa de cabelo prateado, arco, capa verde', 'mago velho de barba longa branca, chapéu azul, cajado', 'Orc careca com presas, armadura prata, sério', 'Mulher negra de cabelos ruivos longos, olhos verdes, cicatriz', 'mulher magra de coque, óculos', 'homem, capuz preto, espada'];
fs.writeFileSync('/tmp/retratos.html', '<body style="margin:0;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">' + ds.map((d, i) => M.desenhar(M.lerRetrato(d, i + 1))).join(''));
