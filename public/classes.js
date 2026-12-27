// Classes, atributos derivados e o que cada classe faz de melhor e de pior. Todas somam 8 pontos: nenhuma é só melhor.
const ATR = { For: 'Força', Con: 'Constituição', Agi: 'Destreza', Men: 'Inteligência', Sab: 'Sabedoria', Pre: 'Carisma' };
const ATR_TETO = 10, ITENS_TETO = 5; // atributo ganho por nível e soma dos itens em um atributo
// forte: atributos que sobem sozinhos com o nível. mais/menos: o que o jogador vê antes de escolher e o que o mestre recebe.
// esp: ação própria em luta. Todas têm um preço: vida, tensão, item exigido ou dano menor.
const CLASSES = {
  guerreiro: { n: 'Guerreiro', d: 'Aguenta e avança', at: { For: 3, Con: 3, Agi: 1, Men: 0, Sab: 1, Pre: 0 }, forte: ['For', 'Con'], item: ['a couraça de placas', 'Con'],
    mais: 'Armadura pesada sem penalidade. +2 em Luta corpo a corpo e Resistência.', menos: 'Enigmas, mentiras e conversa difícil: Inteligência e Carisma zerados.', esp: { l: 'Segurar a linha', a: 'Con', per: 'Resistência', dano: -1, guarda: 4 } },
  ladino: { n: 'Ladino', d: 'Entra e sai sem ser visto', at: { For: 0, Con: 1, Agi: 4, Men: 1, Sab: 1, Pre: 1 }, forte: ['Agi'], item: ['a gazua de arame', 'Agi'],
    mais: '+2 em Furtividade, Furto, fuga e armadilhas.', menos: 'Pouca vida e pouca carga. Cercado, cai rápido.', esp: { l: 'Golpe pelas costas', a: 'Agi', per: 'Furtividade', dano: 2, exposto: 2 } },
  mago: { n: 'Mago', d: 'Dobra as regras do mundo', at: { For: 0, Con: 0, Agi: 1, Men: 4, Sab: 2, Pre: 1 }, forte: ['Men'], item: ['o grimório remendado', 'Men'],
    mais: '+2 em Arcanismo. Item arcano dá +1 em Inteligência.', menos: 'A menor vida do jogo e pouca carga. Armadura pesada tira 2 de Destreza e de Inteligência.', esp: { l: 'Lançar magia', a: 'Men', per: 'Arcanismo', dano: 3, exposto: 2 } },
  clerigo: { n: 'Clérigo', d: 'Cura, conforta e convence', at: { For: 0, Con: 2, Agi: 0, Men: 0, Sab: 3, Pre: 3 }, forte: ['Sab', 'Pre'], item: ['o símbolo de luz', 'Sab'],
    mais: '+2 em Medicina. Suas curas rendem +6. Item sagrado dá +1 em Sabedoria.', menos: 'Lento: Destreza zerada, fácil de acertar e ruim de fuga.', esp: { l: 'Chamar a luz', a: 'Sab', per: '', dano: -1, cura: 3 } },
  sobrevivente: { n: 'Sobrevivente', d: 'Conhece o mato e a noite', at: { For: 1, Con: 3, Agi: 1, Men: 0, Sab: 3, Pre: 0 }, forte: ['Con', 'Sab'], item: ['a manta de viagem', 'Con'],
    mais: '+2 em Sobrevivência e Resistência. Menos emboscadas ao viajar e dormir, e descanso melhor.', menos: 'Perdido entre livros e gente fina: Inteligência e Carisma zerados.', esp: { l: 'Usar o terreno', a: 'Sab', per: 'Sobrevivência', dano: 0, guarda: 2 } },
  pistoleiro: { n: 'Pistoleiro', d: 'Fala mansa, gatilho rápido', at: { For: 0, Con: 1, Agi: 3, Men: 0, Sab: 1, Pre: 3 }, forte: ['Agi', 'Pre'], item: ['a garrucha de dois canos', 'Agi'],
    mais: '+2 em Pontaria com arma de fogo na bolsa.', menos: 'Sem arma de fogo, perde o tiro e o bônus. Cada disparo aumenta a tensão.', esp: { l: 'Atirar', a: 'Agi', per: 'Pontaria', dano: 3, tensao: 1, exige: 'fogo' } },
  ocultista: { n: 'Ocultista', d: 'Sabe o que não devia', at: { For: 0, Con: 1, Agi: 0, Men: 3, Sab: 3, Pre: 1 }, forte: ['Men', 'Sab'], item: ['a faca de giz', 'Sab'],
    mais: '+2 em Conhecimento. O ritual causa o maior dano do jogo.', menos: 'O ritual custa 3 de vida e aumenta a tensão, mesmo se falhar. Destreza zerada.', esp: { l: 'Fazer um ritual', a: 'Men', per: 'Arcanismo', dano: 7, vida: 3, tensao: 1 } },
  // Classes das campanhas começadas antes desta versão: continuam valendo, mas não aparecem na criação.
  combatente: { antiga: 1, n: 'Combatente', d: 'Resolve de frente', at: {}, forte: ['For'], mais: 'Força.', menos: 'Inteligência baixa.' }, sombra: { antiga: 1, n: 'Sombra', d: 'Rápido e silencioso', at: {}, forte: ['Agi'], mais: 'Destreza.', menos: 'Força baixa.' },
  erudito: { antiga: 1, n: 'Erudito', d: 'Vê o que ninguém vê', at: {}, forte: ['Men'], mais: 'Inteligência.', menos: 'Força baixa.' }, lider: { antiga: 1, n: 'Líder', d: 'Convence e inspira', at: {}, forte: ['Pre'], mais: 'Carisma.', menos: 'Destreza baixa.' },
};
// Equipamento comum a todos os mundos: aparece na loja e entre os prêmios.
const EQUIPS = Object.values(CLASSES).filter(c => c.item).map(c => c.item);

// ----- Tipo de item pelo nome: vale também para o que já estava nas campanhas salvas.
const TIPOS_ITEM = [['pesada', /couraca|armadura|manopla|\belmo|cota de malha|ombreira|placa cromada|escudo/], ['fogo', /garrucha|pistola|revolver|espingarda|carabina/], ['arcano', /grimorio|livro|folheto|cajado|nucleo de memoria|decodificador|varinha|runa/], ['sagrado', /simbolo de luz|terco|patua|rosario|reliquia|selo real|sino/]];
const tipoItem = n => (TIPOS_ITEM.find(([, r]) => r.test(semAcento(n))) || [''])[0], temTipo = (h, t) => h.itens.some(i => tipoItem(i.n) === t);
// ----- Carga, em pontos: 0 leve ou miudeza, 1 comum, 2 pesado ou de duas mãos, 3 armadura média, 4 armadura pesada.
// Sai do nome, e por isso vale para o que já estava nas campanhas salvas. Um item pode trazer a sua em c.
const CARGA_MAX_ITEM = 4, CARGA_NOME = [
  [0, /^(anel|alianca|apelido|agulha|alfinete|bilhete|botao|cantiga|cardapio|carta|cartao|chave|clausula|contrato|convite|cracha|dente|distintivo|endereco|escama|escritura|elo|fagulha|ficha|fita|folheto|fosforo|gazua|grito|laudo|lente|lista|mapa|moeda|ordem|patua|perola|pingente|pixel|rubi|selo|simbolo|sombra|sorriso|terco|ultima ligacao|voz)\b/],
  [4, /couraca|armadura (de placas|completa|pesada)/], [3, /armadura|gibao|cota de malha|casaco de correntes/],
  [2, /machado|pe de cabra|ancora|viola|arpao|escudo|espada (longa|do trono)|montante|alabarda|lanca\b|martelo|\bpa de|braco mecanico|assento|\bporta\b|manopla|\belmo|ombreira|placa cromada|gancho|coracao de caldeira|sino|carabina|espingarda/],
];
const cargaNome = (n, comum) => { const t = semAcento(semArtigo(n)), r = CARGA_NOME.find(([, r]) => r.test(t)); return r ? r[0] : comum; };
const cargaItem = i => Number.isInteger(i.c) ? i.c : cargaNome(i.n, 1);

// ----- Vida e carga saem dos atributos.
const vidaMax = h => 12 + 4 * h.at.Con + h.at.For + (h.niv - 1) * (2 + Math.ceil(h.at.Con / 2));
// Achados para vender são miudezas empilháveis: só pesa o que é grande de verdade. Remédio não pesa.
const cargaDe = h => h.itens.reduce((a, i) => a + cargaItem(i), 0) + h.bolsa.reduce((a, n) => a + cargaNome(n, 1), 0) + h.trof.reduce((a, x) => a + cargaNome(x.n, 0), 0);
// Mochila aumenta a capacidade, com teto. Força de item não conta: só a do herói.
const MOCHILAS = [{ n: 'sem mochila', mais: 0 }, { n: 'mochila de couro', mais: 2, preco: 25 }, { n: 'mochila de viagem', mais: 4, preco: 60 }, { n: 'mochila de carga', mais: 8, preco: 140 }];
const cargaMax = h => Math.max(6, 10 + 2 * h.at.For) + MOCHILAS[h.moch || 0].mais + (h.folga || 0);
// ----- Faixas de carga. perigo: uma chance em N de encontro ao chegar de viagem.
const FAIXAS = [
  { k: 'leve', ate: .5, n: 'Leve', t: 'Vantagem em Furtividade e fuga.', perigo: 4 }, { k: 'normal', ate: 1, n: 'Normal', t: '', perigo: 4 },
  { k: 'sobre', ate: 1.3, n: 'Sobrecarregado', t: 'Desvantagem em Destreza, −2 na Defesa e viagens mais arriscadas.', perigo: 3 },
  { k: 'esmagado', ate: 1.6, n: 'Esmagado', t: 'Desvantagem em testes físicos e em toda a luta, −2 na Defesa e +1 de fadiga por viagem.', perigo: 2 },
  { k: 'preso', ate: Infinity, n: 'Imóvel', t: 'Você não consegue viajar nem fugir. Largue algo no inventário.', perigo: 2 },
];
const nFaixa = h => { const r = cargaDe(h) / cargaMax(h); return FAIXAS.findIndex(f => r <= f.ate); }, faixaDe = h => FAIXAS[nFaixa(h)];
const FISICOS = ['For', 'Con', 'Agi'], FADIGA_MAX = 6, pesoFadiga = h => Math.min(3, h.fad || 0);
// Vantagem (1): dois d20, vale o maior. Desvantagem (-1): vale o menor. Nunca se soma a outro redutor de carga no mesmo teste.
function vantagemDe(s, a, per) {
  const k = faixaDe(s.h).k; if (k === 'leve') return ['Furtividade', 'Fuga'].includes(per) ? 1 : 0;
  return k === 'sobre' ? a === 'Agi' ? -1 : 0 : k === 'esmagado' || k === 'preso' ? FISICOS.includes(a) || s.cena.t === 'luta' ? -1 : 0 : 0;
}
const VANTAGEM = { 1: 'vantagem', '-1': 'desvantagem' };
// Regra de carga até o formato 5, só para a migração.
const excessoAntigo = h => Math.max(0, h.itens.reduce((a, i) => a + (tipoItem(i.n) === 'pesada' ? 3 : 1), 0) + h.bolsa.length + h.trof.length - (6 + 2 * h.at.For + h.at.Con + (h.folga || 0)));
// Muda atributos ou nível e leva a vida junto. A diferença preserva a vida de quem veio de uma versão antiga.
function cresceHeroi(h, f) { const a = vidaMax(h); f(); const d = vidaMax(h) - a; h.max += d; h.pv = Math.min(h.max, h.pv + d); }
function sobeNivel(h) {
  const f = CLASSES[h.classe].forte; let ganhou = '';
  cresceHeroi(h, () => { h.niv++; const a = f[h.niv % f.length]; if (h.at[a] < ATR_TETO) { h.at[a]++; ganhou = a; } }); if (h.niv % 2 === 0) h.pts++; h.pv = h.max; return ganhou;
}

// ----- O que a classe, a armadura e o peso somam ou tiram de um teste. Devolve { v, t }: t explica no cartão do dado.
const PERICIA_CLASSE = { guerreiro: ['Luta corpo a corpo', 'Resistência'], ladino: ['Furtividade', 'Furto', 'Fuga'], mago: ['Arcanismo'], clerigo: ['Medicina'], sobrevivente: ['Sobrevivência', 'Resistência'], pistoleiro: [], ocultista: ['Conhecimento'] };
function ajuste(s, a, per) {
  const h = s.h, c = h.classe, l = [], n = CLASSES[c].n;
  if ((PERICIA_CLASSE[c] || []).includes(per) || c === 'ladino' && a === 'Agi' && s.cena.t === 'perigo' || c === 'pistoleiro' && per === 'Pontaria' && temTipo(h, 'fogo')) l.push([2, n]);
  if (c === 'mago' && a === 'Men' && temTipo(h, 'arcano')) l.push([1, 'item arcano']); if (c === 'clerigo' && a === 'Sab' && temTipo(h, 'sagrado')) l.push([1, 'item sagrado']);
  if (c !== 'guerreiro' && !CLASSES[c].antiga && temTipo(h, 'pesada') && (a === 'Agi' || a === 'Men' && (c === 'mago' || c === 'ocultista'))) l.push([-2, 'armadura pesada']);
  if (h.fad && FISICOS.includes(a)) l.push([-pesoFadiga(h), 'fadiga']);
  return { v: l.reduce((x, y) => x + y[0], 0), t: l.map(([v, t]) => `${v > 0 ? '+' : '−'}${Math.abs(v)} ${t}`).join(', ') };
}
