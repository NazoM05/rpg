// node testes/motor.js: joga milhares de rodadas ao acaso e confere textos, regras e leitura do retrato.
const fs = require('fs'), assert = require('assert');
const M = new Function(['textos', 'inimigos', 'mundos', 'estado', 'memoria', 'campanha', 'motor'].map(f => fs.readFileSync(`${__dirname}/../public/${f}.js`, 'utf8')).join('\n') + ';return {MUNDOS,CLASSES,ORIGENS,novoJogo,jogar,livre,opcoes,criarMundo,lerRetrato,desenhar,artigo,intencao,CORES,preparaIA,aplicaIA,rolar,PERICIAS,INIMIGOS,spriteInimigo,fichaInimigo,periciaDe,semArtigo,LIMITES,FORMATO,migra,fotografa,desfaz,escolhas,pulaCena,rolaFicha,anteriormente,diarioMarkdown,recapWhatsApp,exportaCampanha,importaCampanha,mundoDe,testeDe,ATR,bonus,beneficios,previaForja,forja,FORMATO_IA,validaResposta,salvaNarracao,aplicaDelta,estadoPara,conhecidos,edita,PRONTOS,cartoesDoTurno,achaCartoes,mencaoEm,sugereMencao,pedeResumo,guardaResumo,fechaSessao,buscaCampanha,cartao}')();
const meu = M.criarMundo({ base: 'sertao', nome: 'Meu', lugares: 'praia, o farol', inimigos: 'sereia', vilao: 'Capitão Negro' });
const mundos = [...Object.keys(M.MUNDOS).map(id => ({ id })), meu], cenas = {};
let maxCap = 0, caps = 0, n = 0, mortes = 0, ganhos = 0;
for (let k = 0; k < 100; k++) {
  const s = M.novoJogo({ mundo: mundos[k % mundos.length], nome: 'Ana', classe: Object.keys(M.CLASSES)[k % 4], origem: Object.keys(M.ORIGENS)[k % 4], desc: '', semente: k });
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
const D0 = { hp: 0, ganha: [], perde: [], missoes: [], npcs: [], relogios: [], tensao: 0 }, fin = (narracao, d = {}) => ({ narracao, escolhas: ['Olho em volta', 'Corro para a porta', 'Falo com ela'], testes: ['Percepção', 'Acrobacia', 'Persuasão'], delta: { ...D0, ...d } }), ia = (x = {}) => ({ pericia: 'Atletismo', usando: 'corda', opcao: '', efeito: 'nada', sucesso: fin('BOM'), falha: fin('MAU', { hp: -2 }), ...x });
// Respostas da IA: o final mostrado segue sempre o dado, e resposta incompleta cai no motor próprio.
let bons = 0, maus = 0;
for (let k = 0; k < 4000; k++) {
  const s = M.novoJogo({ mundo: { id: 'nevoa' }, nome: 'Bia', classe: 'sombra', origem: 'rua', desc: '', semente: k });
  for (let i = 0; i < 6; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); }
  const op = M.opcoes(s).find(o => o.id === 'descansar'), opcao = k % 3 || !op ? 'explorar' : 'descansar', pist = s.pist, luta = s.cena.t === 'luta';
  s.log.length = 0;
  assert(M.aplicaIA(s, 'olho em volta', ia({ pericia: ['Atletismo', 'Furto', 'Medicina', 'Atuação'][k % 4], opcao, efeito: ['nada', 'pista', 'escapar'][k % 3], sucesso: fin(opcao === 'descansar' ? 'NEUTRO {o:ini} <b>' : 'BOM') })));
  if (opcao === 'descansar') { assert(/^Sem teste/.test(s.log[1].t) && /^NEUTRO/.test(s.log[2].t)); continue; }
  const d = s.log[1].d; assert(d && d.usando === 'corda' && d.tot === d.n + d.base + d.itens && d.titulo, JSON.stringify(s.log[1]));
  assert.equal(s.log[2].t, d.ok ? 'BOM' : 'MAU'); d.ok ? bons++ : maus++;
  if (!d.ok) { if (!s.log.some(l => /^Relógio completo/.test(l.t))) assert.equal(s.pist, pist); if (luta) assert(s.log[3].d.quem, 'inimigo não atacou'); }
  assert(M.opcoes(s).length && s.h.pv > 0 && s.h.pv <= s.h.max && s.pist <= 3);
  for (const ruim of [null, {}, 'x', { pericia: 'Furto' }, { sucesso: {}, falha: 3 }]) assert.equal(M.aplicaIA(s, 'x', ruim), false);
}
assert(bons > 300 && maus > 300, `${bons} ${maus}`); console.log({ bons, maus });
// Sem IA, toda ação digitada mostra um teste ou diz que não havia risco, e a perícia bate com o servidor.
for (const [t, p] of [['rolar d20 de investigação', 'Investigação'], ['ataco com a espada longa', 'Luta corpo a corpo'], ['escalo o muro', 'Atletismo'], ['minto sobre o meu nome', 'Enganação'], ['canto uma música', 'Atuação'], ['atiro uma flecha', 'Pontaria']]) assert.equal(M.periciaDe(t), p, t);
for (let k = 0; k < 3000; k++) {
  const s = M.novoJogo({ mundo: mundos[k % mundos.length], nome: 'Bia', classe: 'erudito', origem: 'palco', desc: '', semente: k }); for (let i = 0; i < k % 9; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); }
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
const joga = (s, v) => { for (let i = 0; i < v; i++) { const o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); } return s; }, novo = (k = 0, x = {}) => M.novoJogo({ mundo: mundos[k % mundos.length], nome: 'Bia', classe: 'sombra', origem: 'rua', desc: '', semente: k + 1, ...x });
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
  assert(M.aplicaIA(s, 'clima mais leve', ia({ sucesso: fin('A luz volta.') }), 'guiar')); assert.equal(M.aplicaIA(s, 'x', { falha: 'b' }, 'guiar'), false); assert.equal(M.preparaIA(s, 'oi', 'falar').pedido.modo, 'falar'); }
// Limites: com o tema vetado, o texto pronto não toca nele.
for (const k in M.LIMITES) { const s = novo(k.length, { limites: { evitar: [k], livre: '', tom: 'normal' } }); for (let i = 0; i < 1500; i++) { const c = s.cena.t, o = M.opcoes(s); M.jogar(s, o[Math.floor(Math.random() * o.length)].id); if (s.cena.t === 'luta' && c !== 'luta' && !s.cena.chefe) assert(!M.LIMITES[k][1].test(s.cena.ini.normalize('NFD').replace(/[\u0300-\u036f]/g, '')), k + ': ' + s.cena.ini); } }
// Campanha salva na primeira versão (sem diário, sem achados, com testes só em texto) continua jogável.
{ const v1 = JSON.parse(fs.readFileSync(__dirname + '/campanha-v1.json', 'utf8')), s = M.migra(JSON.parse(JSON.stringify(v1))); assert.equal(s.v, M.FORMATO); assert(s.diario.length && s.log.length === v1.log.length && s.h.nome === v1.h.nome && s.pist === v1.pist); assert.deepEqual(M.migra(JSON.parse(JSON.stringify(s))), s); joga(s, 300); }
// Arquivo malicioso ou quebrado nunca vira campanha com conteúdo estranho.
for (const t of ['', 'x', '[]', 'null', '{"app":"outro"}', '{"app":"taverna-sem-fim","campanha":{}}', '{"app":"taverna-sem-fim","formato":99,"campanha":{"h":{}}}']) assert(M.importaCampanha(t).erro, t);
{ const c = JSON.parse(M.exportaCampanha(novo(4))), x = c.campanha; Object.assign(x.mundo, { cores: ['"/><script>', 'x'], cura: '<b>' }); x.h.foto = 'data:image/svg+xml;base64,AAAA'; x.h.itens = [{ n: 'a', a: '__proto__' }, { n: 'ok', a: 'For' }]; x.h.pv = 1e99; x.cena = { t: 'enigma', i: 999 }; x.log.push({ k: '"><img>', t: 'x' }, { k: 'n', t: 5 }); x.limites = { evitar: ['constructor'], tom: 'x' }; x.h.tracos = { pele: '"/>' };
  const { s } = M.importaCampanha(JSON.stringify(c)); assert(!s.mundo.cores && !s.mundo.cura && s.h.foto === null && s.h.itens.length === 1 && s.h.pv <= s.h.max && s.cena.t === 'local' && s.log.every(l => l.k !== '"><img>') && !s.limites.evitar.length && s.limites.tom === 'normal'); joga(s, 50); }
// ----- Frente 2: estado estruturado -----
const copia = x => JSON.parse(JSON.stringify(x)), forca = (s, n) => { s.fila = [n, 1, 1, 1]; return s; }, erro = (muda, modo = 'agir', ids = []) => { const r = copia(ia()); muda(r); return M.validaResposta(r, modo, ids).erro; };
assert(M.validaResposta(ia(), 'agir', []).r);
for (const [q, f] of [['hp fora', r => { r.falha.delta.hp = -7; }], ['hp texto', r => { r.sucesso.delta.hp = '3'; }], ['hp quebrado', r => { r.sucesso.delta.hp = 1.5; }], ['sem delta', r => { delete r.falha.delta; }], ['sem tensão', r => { delete r.sucesso.delta.tensao; }], ['duas escolhas', r => { r.sucesso.escolhas.pop(); }], ['escolhas iguais', r => { r.falha.escolhas = ['a', 'a', 'b']; }], ['quatro escolhas', r => { r.sucesso.escolhas.push('x'); }], ['perícia', r => { r.pericia = 'Voar'; }], ['narração vazia', r => { r.falha.narracao = ' '; }], ['lista de números', r => { r.sucesso.delta.ganha = [1]; }], ['missão sem nome', r => { r.sucesso.delta.missoes = [{ situacao: 'nova', nota: '' }]; }], ['situação', r => { r.sucesso.delta.missoes = [{ nome: 'a', situacao: 'x', nota: '' }]; }], ['relógio', r => { r.sucesso.delta.relogios = [{ nome: 'a', tipo: 'ameaca', avanca: 9, total: 6 }]; }], ['delta nulo', r => { r.sucesso.delta = null; }]]) assert(erro(f), 'aceitou ' + q);
for (const x of [null, 1, 'a', [], { __proto__: ia() }]) assert(M.validaResposta(x, 'agir', []).erro);
assert.equal(erro(r => { r.falha = fin(''); r.falha.escolhas = []; }, 'guiar'), undefined); assert.equal(erro(r => { r.falha = fin(''); r.opcao = 'descansar'; }, 'agir', ['descansar']), undefined); assert(erro(r => { r.falha = fin(''); r.opcao = 'descansar'; }, 'agir', []));
// Sucesso aplica tudo; falha nunca premia; sem teste ninguém ganha item, vida ou missão concluída.
const cheio = { hp: 4, ganha: ['a chave de osso'], perde: [], missoes: [{ nome: 'Achar o gato', situacao: 'nova', nota: 'Pedido da vizinha' }], npcs: [{ nome: 'Tereza', atitude: 2, nota: 'Vende chás' }], relogios: [{ nome: 'A maré sobe', tipo: 'ameaca', avanca: 1, total: 6 }, { nome: 'Ganhar a vila', tipo: 'progresso', avanca: 2, total: 4 }], tensao: 2 };
{ const s = forca(novo(0), 20); s.h.pv = 10; assert(M.aplicaIA(s, 'puxo', ia({ sucesso: fin('BOM', cheio) }))); assert(s.h.pv === 14 && s.h.bolsa[0] === 'a chave de osso' && s.missoes[0].sit === 'aberta' && s.npcs[0].at === 2 && s.relogios.length === 3 && s.relogios.find(r => r.n === 'A maré sobe').v === 0 && s.relogios.find(r => r.tipo === 'progresso').v === 2 && s.tensao === 4, JSON.stringify([s.h.pv, s.relogios, s.tensao]));
  assert.deepEqual(M.escolhas(s).map(o => o.l), ['Olho em volta', 'Corro para a porta', 'Falo com ela']); const e = M.estadoPara(s); assert(e.inventario.includes('a chave de osso') && e.missoes.length === 2 && e.npcs.some(n => n.nome === 'Tereza') && e.relogios.length === 3 && e.vida === '14/20'); assert.deepEqual(M.preparaIA(s, 'olho').pedido.estado, e);
  s.fila = [20]; M.aplicaIA(s, 'uso a chave', ia({ sucesso: fin('BOM', { perde: ['chave de osso', 'o que não tenho'], missoes: [{ nome: 'achar o gato', situacao: 'concluida', nota: '' }] }) })); assert(!s.h.bolsa.length && s.missoes[0].sit === 'concluida'); const x = s.h.xp; s.fila = [20]; M.aplicaIA(s, 'de novo', ia({ sucesso: fin('BOM', { missoes: [{ nome: 'achar o gato', situacao: 'concluida', nota: '' }] }) })); assert.equal(s.h.xp, x + 4, 'missão premiada duas vezes');
  const r = M.importaCampanha(M.exportaCampanha(s)); assert.deepEqual([r.s.missoes, r.s.npcs, r.s.relogios, r.s.tensao, r.s.h.bolsa], [s.missoes, s.npcs, s.relogios, s.tensao, s.h.bolsa]); M.jogar(s, 'viajar'); assert(!M.escolhas(s)[0].escrita); }
{ const s = forca(novo(0), 1); s.h.pv = 10; M.aplicaIA(s, 'puxo', ia({ falha: fin('MAU', cheio) })); assert(s.h.pv === 10 && !s.h.bolsa.length && !s.missoes.length && s.npcs[0].at === 0 && !s.relogios.some(r => r.tipo === 'progresso' && r.v) && s.relogios.find(r => r.n === 'A maré sobe').v === 1); }
{ const s = novo(0); s.h.pv = 10; M.aplicaIA(s, 'mais ação', ia({ sucesso: fin('OK', cheio) }), 'guiar'); assert(s.h.pv === 10 && !s.h.bolsa.length && s.npcs[0].at === 0 && !s.relogios.some(r => r.tipo === 'progresso' && r.v)); }
{ const s = novo(0); s.pist = 3; const cl = M.opcoes(s).find(o => o.id === 'climax').l; s.esc = { t: 'local', l: [cl.toUpperCase(), 'Espero', 'Corro'] }; assert.deepEqual(M.escolhas(s).map(o => o.l), [cl, 'Espero', 'Corro'], 'escolha repetida'); }
// Resposta inválida: a narração aparece, o dado rola e a ficha não muda por ela.
{ const ruim = ia({ sucesso: fin('BOM', cheio), falha: fin('MAU', { hp: -99 }) }); for (const n of [20, 1]) { const s = forca(novo(0), n); s.h.pv = 10; assert(M.aplicaIA(s, 'puxo', ruim)); assert(s.log.some(l => l.t === (n === 20 ? 'BOM' : 'MAU')) && s.h.pv === 10 && !s.h.bolsa.length && !s.npcs.length && !s.missoes.length && s.relogios.length === 1 && !s.esc); }
  assert.deepEqual(M.salvaNarracao('{"sucesso":{"narracao":"Oi \\"a\\"","escolhas":[],"falha":{"narracao":"Ai').sucesso.narracao, 'Oi "a"'); assert.equal(M.salvaNarracao('nada'), null); const s = forca(novo(0), 1); assert(M.aplicaIA(s, 'puxo', M.salvaNarracao({ sucesso: 'só um final' })) && !s.log.some(l => l.t === 'só um final'), 'falha não pode mostrar o texto de sucesso'); }
// Milhares de respostas ao acaso, válidas e quebradas: a ficha nunca sai dos limites.
for (let k = 0; k < 6000; k++) { const s = joga(novo(k), k % 12), al = l => l[Math.floor(Math.random() * l.length)], nome = () => al([...s.h.bolsa, 'corda', 'mapa', 'Tereza', 'Plano', s.relogios[0].n, M.mundoDe(s).npcs[0][0], s.miss.obj, M.mundoDe(s).cura, '__proto__', 'constructor']), d = () => ({ hp: al([-6, -3, 0, 0, 4]), ganha: [nome()], perde: [nome(), nome()], missoes: [{ nome: nome(), situacao: al(['nova', 'andamento', 'concluida', 'perdida']), nota: 'n' }], npcs: [{ nome: nome(), atitude: al([-2, 0, 2]), nota: '' }], relogios: [{ nome: nome(), tipo: al(['ameaca', 'progresso']), avanca: al([-1, 0, 1, 2]), total: al([4, 6, 8]) }], tensao: al([-2, 0, 3]) }), x = ia({ sucesso: fin('BOM', d()), falha: fin('MAU', d()) });
  for (let i = 0; i < 8; i++) { if (i === 5) x.falha.delta.tensao = 'x'; M.aplicaIA(s, 'faço algo', copia(x), al(['agir', 'falar', 'guiar'])); assert(s.h.pv > 0 && s.h.pv <= s.h.max && s.h.cura >= 0 && s.tensao >= 0 && s.tensao <= 10 && s.relogios.length <= 6 && s.relogios.filter(r => r.cap).length === 1 && s.relogios.every(r => r.v >= 0 && r.v <= r.t) && s.h.bolsa.length <= 30 && M.escolhas(s).length && s.pist <= 3 && s.log.every(l => !/undefined|NaN/.test(l.t))); } }
// ----- Frente 3: cartões, memória, sessões e mundos -----
{ const s = novo(0); M.cartao(s, 'npc', 'a boticária Zuleica', 'Vende remédios'); const nomes = t => M.achaCartoes(s, t).map(c => c.n);
  for (const t of ['falo com Zuleica', 'chamo a boticaria zuleica!', '@boticária Zuleica, venha']) assert(nomes(t).includes('a boticária Zuleica'), t); for (const t of ['zuleicando por aí', 'falo com ela', '']) assert(!nomes(t).includes('a boticária Zuleica'), t);
  assert.equal(M.mencaoEm('falo com @zu', 12), 'zu'); assert.equal(M.mencaoEm('@', 1), ''); assert.equal(M.mencaoEm('a@b', 3), null); assert.equal(M.mencaoEm('oi', 2), null); assert.equal(M.sugereMencao(s, 'zul')[0].n, 'a boticária Zuleica'); assert(M.sugereMencao(s, '').length > 1); assert.equal(M.preparaIA(s, 'vejo a Zuleica').pedido.cartoes[0].nome, 'a boticária Zuleica'); assert(M.cartoesDoTurno(s, 'x').length <= 6); }
for (let k = 0; k < 300; k++) { const s = novo(k); let resumos = 0;
  for (let i = 0; i < 60; i++) { joga(s, 1); const p = M.pedeResumo(s); if (p) { assert(p.trecho.length <= 6000); assert(M.guardaResumo(s, p, k % 2 ? 'Resumo ' + i : '')); resumos++; assert.equal(s.mem.trecho, ''); } } assert.equal(resumos, 12); assert(s.mem.longa.length <= 2000 && !/undefined|\{/.test(s.mem.longa));
  const n = s.sess.t, f = M.fechaSessao(s); assert(n === 60 && f.n === 1 && f.pedido.trecho && s.sessoes[0].txt && !/undefined|\{\w/.test(s.sessoes[0].txt)); assert.equal(M.fechaSessao(s), null); joga(s, 2); assert.equal(M.fechaSessao(s), null, 'sessão curta não entra'); joga(s, 4); assert.equal(M.fechaSessao(s).n, 2);
  assert(M.buscaCampanha(s, s.miss.obj.split(' ').pop()).length); assert.equal(M.buscaCampanha(s, 'qwxyz').length, 0); assert.equal(M.buscaCampanha(s, ' ').length, 0); const r = M.importaCampanha(M.exportaCampanha(s)); assert.deepEqual([r.s.cartoes, r.s.sessoes, r.s.mem, r.s.turnos], [s.cartoes, s.sessoes, s.mem, s.turnos]); assert(M.diarioMarkdown(s).includes('## Sessões')); }
// Resumo atrasado: desfeito ou editado no meio do caminho, é descartado.
{ const s = novo(1); joga(s, 5); const p = M.pedeResumo(s); M.edita(s, x => { x.mem.longa = 'Escrevi eu'; }); assert.equal(M.guardaResumo(s, p, 'velho'), false); assert.equal(s.mem.longa, 'Escrevi eu'); const q = M.pedeResumo(s); joga(s, 1); assert(M.guardaResumo(s, q, 'novo') && s.mem.trecho && s.mem.longa === 'novo'); }
for (const id in M.MUNDOS) { const w = M.MUNDOS[id], p = M.PRONTOS[id]; assert(p && M.CLASSES[p.classe] && M.ORIGENS[p.origem] && M.lerRetrato(p.desc).reconhecido.length > 2, id); assert(w.lugares.length > 5 && w.inimigos.length === 5 && w.npcs.length === 4 && w.npcs.every(n => n[2].length >= 4) && w.ambiente.length > 5 && w.perigos.length > 2 && w.tesouros.length === 6, id); }
// Ferreiro: soma os benefícios, cobra, respeita o limite e sobrevive a desfazer, exportar e importar.
{ const s = novo(0), it = (n, a) => ({ n, a }); s.h.itens = [it('a adaga de lua', 'Agi'), it('o livro sem capa', 'Men'), it('a capa de corvo', 'Agi'), it('o anel torto', 'Agi'), it('a bota gasta', 'Agi')]; s.h.ouro = 500; const agi = M.bonus(s, 'Agi'); assert.equal(M.forja(s, 0, 1), false, 'forja fora do ferreiro'); M.jogar(s, 'ferreiro'); assert.equal(s.cena.t, 'ferreiro');
  assert(M.previaForja(s, 0, 0).erro && M.previaForja(s, 0, 9).erro); M.fotografa(s, {}); const antes = copia(s.h); assert(M.forja(s, 0, 1)); assert.deepEqual(s.h.itens[3], { n: 'a adaga de lua da forja', a: 'Agi', b: { Agi: 1, Men: 1 } }); assert.equal(s.h.ouro, 480); M.desfaz(s); assert.deepEqual(copia(s.h), antes);
  assert(M.forja(s, 0, 2)); assert.equal(M.bonus(s, 'Agi'), agi + 1, 'mesclar libera lugar para outro item'); M.livre(s, 'mesclo a adaga com o anel'); const f = s.h.itens.find(i => i.b); assert.deepEqual(f.b, { Agi: 3 }); assert.equal(M.beneficios(f), '+3 em Agilidade'); const k = s.h.itens.indexOf(f), j = s.h.itens.findIndex(i => i.n === 'a bota gasta'); assert(/passaria/.test(M.previaForja(s, k, j).erro)); const n = s.h.itens.length; M.livre(s, 'mesclo a adaga com a bota'); assert.equal(s.h.itens.length, n);
  s.h.ouro = 5; assert(/Custa/.test(M.previaForja(s, j, s.h.itens.findIndex(i => i.a === 'Men')).erro)); const r = M.importaCampanha(M.exportaCampanha(s)).s; assert.deepEqual(r.h.itens, s.h.itens); assert.equal(M.bonus(r, 'Agi'), M.bonus(s, 'Agi')); const c = JSON.parse(M.exportaCampanha(s)); c.campanha.h.itens = [{ n: 'x', a: 'For', b: { For: 999, constructor: 5 } }]; assert.deepEqual(M.importaCampanha(JSON.stringify(c)).s.h.itens[0].b, { For: 3 });
  M.aplicaIA(forca(s, 20), 'olho', ia({ sucesso: fin('BOM', { ganha: ['espada'], perde: ['a adaga de lua da forja'] }) })); assert(s.h.itens.includes(f) && !s.h.bolsa.length, 'IA mexeu nos itens na forja'); }
// O teste avisado na opção é sempre o teste rolado, com e sem IA.
for (let k = 0; k < 4000; k++) { const s = joga(novo(k), k % 15); if (k % 2 && s.cena.t !== 'viagem') s.esc = { t: s.cena.t, l: ['Vou embora daqui', 'Durmo um pouco', 'Ataco de surpresa'], p: ['Conhecimento', 'Furto', 'Atuação'] }; const l = M.escolhas(s), o = l[k % l.length], t = M.testeDe(s, o); s.log.length = 0;
  if (!o.escrita) M.jogar(s, o.id); else if (k % 4 === 1) assert(M.aplicaIA(s, o.l, ia({ pericia: 'Medicina' }), 'agir', o.per)); else M.livre(s, o.l, 'agir', o.per);
  const d = (s.log.find(x => x.d && !x.d.quem) || {}).d; if (t) assert(d && d.atr === M.ATR[t.a] && (!o.escrita || d.titulo === t.per), JSON.stringify([o, t, d])); else assert(!d, JSON.stringify([o, d])); }
console.log({ n, mortes, ganhos, cenas, maxCap, mediaCap: caps / 100 });
const ds = ['cara moreno, barba por fazer, cabelo preto, moletom cinza', 'homem negro forte, dreads, cavanhaque, jaqueta preta', 'samurai com máscara, armadura vermelha, katana', 'rapaz branco de cabelo raspado, boné azul, camiseta branca', 'homem gordo de bigode, terno preto', 'lobisomem de cabelo castanho longo, machado', 'elfa de cabelo prateado, arco, capa verde', 'mago velho de barba longa branca, chapéu azul, cajado', 'Orc careca com presas, armadura prata, sério', 'Mulher negra de cabelos ruivos longos, olhos verdes, cicatriz', 'mulher magra de coque, óculos', 'homem, capuz preto, espada'];
fs.writeFileSync('/tmp/retratos.html', '<body style="margin:0;display:grid;grid-template-columns:repeat(6,1fr);gap:6px">' + ds.map((d, i) => M.desenhar(M.lerRetrato(d, i + 1))).join(''));
