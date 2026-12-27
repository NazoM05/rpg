// node teste.js: joga milhares de rodadas ao acaso e confere textos, regras e leitura do retrato.
const fs = require('fs'), assert = require('assert');
const M = new Function(fs.readFileSync(__dirname + '/public/motor.js', 'utf8') + ';return {MUNDOS,CLASSES,ORIGENS,novoJogo,jogar,livre,opcoes,criarMundo,lerRetrato,desenhar,artigo,intencao,CORES,preparaIA,aplicaIA,rolar}')();
const meu = M.criarMundo({ base: 'sertao', nome: 'Meu', lugares: 'praia, o farol', inimigos: 'sereia', vilao: 'Capitão Negro' });
const mundos = [...Object.keys(M.MUNDOS).map(id => ({ id })), meu], cenas = {};
let maxCap = 0, caps = 0, n = 0;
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
    JSON.parse(JSON.stringify(s));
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
  const atributo = ['For', 'nenhum', '__proto__', 'Pre'][k % 4], opcao = k % 3 ? '' : M.opcoes(s)[0].id, luta = s.cena.t === 'luta', pist = s.pist;
  s.log.length = 0;
  assert(M.aplicaIA(s, 'x', { narracao: 'NEUTRO {o:ini} <b>', sucesso: 'BOM', falha: 'MAU', atributo, opcao, efeito: ['nada', 'pista', 'achado', 'amizade', 'escapar', 'x'][k % 6], falhaMachuca: k % 2 === 0 }));
  const testou = (atributo === 'For' || atributo === 'Pre') && (!opcao || luta), l = s.log.map(x => x.t);
  if (testou) {
    const ok = / Sucesso\.$/.test(l[1]); assert(ok || / Falha\.$/.test(l[1]), l[1]);
    assert.equal(l[2], ok ? 'BOM' : 'MAU'); ok ? bons++ : maus++;
    if (!ok) assert.equal(s.pist, pist);
  } else assert(/^NEUTRO/.test(l[1]));
  assert(M.opcoes(s).length && s.h.pv > 0 && s.h.pv <= s.h.max && s.pist <= 3);
  for (const ruim of [null, {}, { atributo: 'For', opcao: '', narracao: 'a', sucesso: 'b' }, { atributo: 'nenhum', opcao: '', narracao: '' }]) assert.equal(M.aplicaIA(s, 'x', ruim), false);
}
assert(bons > 300 && maus > 300, `${bons} ${maus}`); console.log({ bons, maus });
for (const [d, k, v] of [['cara moreno de cabelo preto', 'traje', 'tunica'], ['homem negro, dreads', 'estilo', 'dreads'], ['homem com barba por fazer', 'barba', 'rala'], ['boné azul', 'corChapeu', M.CORES.azul], ['samurai com máscara', 'mascara', true], ['homem gordo', 'corpo', 'gordo']]) assert.equal(M.lerRetrato(d)[k], v, d);
// Traços vindos da IA: valem sobre as palavras, e valor estranho nunca chega ao SVG.
const ia = M.lerRetrato('x', 1, { g: 'f', pele: 'azul', corCabelo: 'verde', cabelo: 'dreads', barba: 'nenhuma', traje: 'terno', arma: 'espada', sinais: ['bone'] });
assert(ia.cab === M.CORES.verde && ia.estilo === 'dreads' && ia.barba === null && ia.bone && !ia.oculos);
for (const mau of ['"/><script>', '__proto__', 'constructor', 7, null, {}]) {
  const svg = M.desenhar(M.lerRetrato('x', 1, { g: mau, pele: mau, corCabelo: mau, cabelo: mau, corOlhos: mau, barba: mau, corBarba: mau, traje: mau, corRoupa: mau, corChapeu: mau, arma: mau, corpo: mau, sinais: mau }));
  assert(!/script|undefined|NaN|function|\[object/.test(svg));
}
// Voz: dados falados viram notação, e o WAV sai com cabeçalho e tamanho certos.
const V = new Function('window', fs.readFileSync(__dirname + '/public/voz.js', 'utf8') + ';return {normalizaRPG,partesDaFala,fazWav}')({});
for (const [a, b] of [['rolar de vinte de investigação', 'rolar d20 de investigação'], ['Rolar d 20 de investigação.', 'Rolar d20 de investigação.'], ['rolo dois dê seis de dano', 'rolo 2d6 de dano'], ['jogo um dado de 12', 'jogo um dado d12'], ['quero rolar um D20', 'quero rolar um d20'], ['ataco com a espada longa', 'ataco com a espada longa'], ['fujo de oito lobos', 'fujo de oito lobos'], ['mais de 20 inimigos', 'mais de 20 inimigos'], ['3 d 8 de cura', '3d8 de cura'], ['peço ajuda de seis guardas', 'peço ajuda de seis guardas']]) assert.equal(V.normalizaRPG(a), b);
const longo = 'Uma frase curta. ' + 'palavra '.repeat(80) + '. "Fim?"', ps = V.partesDaFala(longo); assert(ps.every(x => x.length <= 180)); assert.equal(ps.join(''), longo.trim());
const w = V.fazWav([new Float32Array(48000).fill(.5)], 48000); assert.equal(w.size, 44 + 32000);
console.log({ n, cenas, maxCap, mediaCap: caps / 100 });
const ds = ['cara moreno, barba por fazer, cabelo preto, moletom cinza', 'homem negro forte, dreads, cavanhaque, jaqueta preta', 'samurai com máscara, armadura vermelha, katana', 'rapaz branco de cabelo raspado, boné azul, camiseta branca', 'homem gordo de bigode, terno preto', 'lobisomem de cabelo castanho longo, machado', 'elfa de cabelo prateado, arco, capa verde', 'mago velho de barba longa branca, chapéu azul, cajado', 'Orc careca com presas, armadura prata, sério', 'Mulher negra de cabelos ruivos longos, olhos verdes, cicatriz', 'mulher magra de coque, óculos', 'homem, capuz preto, espada'];
fs.writeFileSync('/tmp/retratos.html', '<body style="margin:0;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">' + ds.map((d, i) => M.desenhar(M.lerRetrato(d, i + 1))).join(''));
