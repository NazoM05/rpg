// Tudo o que cerca a campanha e não é regra de jogo: formato salvo, desfazer, resumos, exportação e limites.
const FORMATO = 6;

// ----- Migração: aceita campanhas de qualquer versão anterior e completa o que falta, sem apagar nada.
function migra(s) {
  s.h.trof = s.h.trof || []; s.rec = s.rec || {}; s.poup = s.poup || []; s.rel = s.rel || {};
  s.guia = s.guia || []; s.fila = s.fila || []; s.limites = s.limites || { evitar: [], livre: '', tom: 'normal' };
  if (!s.diario) {
    let c = 1; s.diario = [];
    for (const l of s.log) {
      const m = /^Capítulo (\d+)$/.exec(l.t || ''); if (m) c = +m[1];
      if (/^Objetivo: /.test(l.t || '')) s.diario.push({ c, t: 'Nova missão: ' + l.t.slice(10).replace(/ Reúna 3 pistas\.$/, '') });
      else if (/^Pista \d de 3$/.test(l.t || '')) s.diario.push({ c, t: l.t.replace('Pista', 'Encontrou a pista') + '.' });
      else if (/^Você guarda /.test(l.t || '')) s.diario.push({ c, t: l.t.replace('Você guarda', 'Guardou') });
    }
    if (!s.diario.length) s.diario.push({ c: s.cap, t: 'Nova missão: ' + s.miss.obj + '.' });
  }
  s.h.bolsa = s.h.bolsa || []; s.missoes = s.missoes || []; s.npcs = s.npcs || []; s.notas = s.notas || {}; s.esc = s.esc || null;
  if (!s.relogios) { s.relogios = []; relogioDoCapitulo(s); }
  if (!s.cartoes) { s.cartoes = []; cartaoLugar(s, s.lug); Object.keys(s.rel).forEach(k => cartaoNpc(s, k)); s.npcs.forEach(n => cartao(s, 'npc', n.n, n.nota)); }
  if (!s.sessoes) s.sessoes = []; if (s.turnos == null) { s.turnos = 0; s.fatos = s.diario.length; s.sess = null; }
  if (!s.mem) { s.mem = memoriaNova(); s.mem.longa = juntaMemoria('', s.diario.map(x => ponto(x.t))); s.mem.f = s.fatos; }
  // Quatro atributos viraram seis: ninguém perde vida, número nem fica com excesso de carga por causa da troca.
  const at = s.h.at, semSeis = at.Con == null; if (semSeis) { at.Con = at.For; at.Sab = at.Men; if (s.guardado && PERICIAS[s.guardado.per]) s.guardado.a = PERICIAS[s.guardado.per]; }
  // Formato 6: carga por peso do item. Quem não estava com excesso continua sem; quem estava fica com o mesmo tanto, nunca mais.
  if ((s.v || 1) < 6) { const h = s.h, antes = semSeis ? 0 : excessoAntigo(h); h.moch = 0; h.folga = 0; h.folga = Math.max(0, cargaDe(h) - cargaMax(h) - antes); s.ant = null; }
  s.v = Math.max(FORMATO, s.v || 1);
  return s;
}

// ----- Desfazer: guarda o estado de antes do turno. O registro não é copiado, só o tamanho que ele tinha.
function fotografa(s, acao) {
  const { log, ant, ...resto } = s;
  s.ant = { e: JSON.stringify(resto), n: log.length, corte: [], acao, dados: [] };
}
// Volta ao começo do último turno. Os dados já rolados ficam na fila: desfazer não serve para trocar um resultado ruim.
function desfaz(s) {
  const a = s.ant; if (!a) return null;
  const log = a.corte.concat(s.log).slice(0, a.n), antes = JSON.parse(a.e);
  for (const k of Object.keys(s)) delete s[k];
  Object.assign(s, antes, { log, ant: null, fila: a.dados.concat((antes.fila || []).slice(a.dados.length)) });
  return a;
}

// Mudança feita pelo jogador fora do turno (limites, retrato, anotações): vale também para o ponto de volta, senão desfazer a apagaria.
function edita(s, f) { f(s); if (s.ant) { const e = JSON.parse(s.ant.e); f(e); s.ant.e = JSON.stringify(e); } }

// ----- As três ações em destaque depois de cada narração; as outras ficam em "Mais ações".
const COMPLETA = { perigo: ['Procuro outra saída'], dilema: ['Faço mais perguntas antes de decidir'], caido: ['Ameaço para conseguir respostas'], loja: ['Escuto a conversa em volta', 'Examino as peças de perto'], npc: ['Observo com atenção'], ferreiro: ['Observo o trabalho na bigorna', 'Puxo assunto sobre as peças expostas'] };
// Teste que a opção vai pedir, ou null. É o mesmo que o motor rola: o aviso da tela nunca promete outro.
function testeDe(s, o) { if (o.a) return { a: o.a, per: o.per || '' }; if (!o.escrita) return null; return periciaDoTurno(s, o.l, 'agir', o.per); }
function escolhas(s) {
  // Sugestões do mestre com IA: tocar em uma é o mesmo que escrevê-la. A ida ao chefe, quando liberada, fica sempre à mão.
  if (s.esc && s.esc.t === s.cena.t) { const cl = opcoes(s).find(x => x.id === 'climax'), l = s.esc.l.map((t, k) => opcoes(s).find(o => semAcento(o.l) === semAcento(t)) || { id: 'ia' + k, l: t, i: intencao(t), escrita: 1, per: (s.esc.p || [])[k] || periciaDe(t) }); if (!cl) return l; const r = [cl, ...l.filter(x => x.id !== cl.id)]; return r.slice(0, 3); }
  const o = opcoes(s), c = s.cena, h = s.h, acha = id => o.find(x => x.id === id), ordem = [];
  if (c.t === 'local') {
    ordem.push('climax'); if (h.pv < h.max * .5) ordem.push(h.cura ? 'cura' : 'descansar', 'descansar');
    ordem.push('explorar', 'falar', (s.h.trof || []).length > 2 ? 'loja' : 'viajar', 'viajar');
  } else if (c.t === 'luta') {
    if (h.pv < h.max * .4) ordem.push('cura', 'fugir');
    const contra = c.prep ? fichaChefe(c.ini).c : [], f = x => bonus(s, x.a) + ajuste(s, x.a, x.per || '').v + (contra.includes(x.a) ? 50 : 0); ordem.push(...o.filter(x => x.a && x.id !== 'fugir').sort((a, b) => f(b) - f(a)).map(x => x.id));
  }
  // Cena com menos de três saídas ganha sugestões que valem como texto escrito pelo jogador.
  return [...new Set([...ordem.map(acha).filter(Boolean), ...o]), ...(COMPLETA[c.t] || []).map((l, k) => ({ id: 'x' + k, l, i: intencao(l), escrita: 1, per: periciaDe(l) }))].slice(0, 3);
}

// ----- Pular cena: sai na hora, sem teste, sem perda e sem pergunta.
const PULOS = ['A cena fica para trás. A história continua a partir daqui.', 'Corte. Você segue em frente, e o que estava acontecendo não acontece mais.', 'A página vira. Nada do que ficou nela alcança você.'];
function pulaCena(s) {
  s.esc = null; const desde = s.log.length; s.log.push({ k: 'eu', t: 'Pular cena', m: 'guiar' }); if (s.cena.cb && s.h.pv < 1) s.h.pv = 1; fimLuta(s, 'a cena foi pulada'); s.cena = { t: 'local' };
  fala(s, 'pulos', PULOS); guarda5(s, 'O jogador pulou a cena anterior. Não volte a ela nem ao assunto dela.'); fechaTurno(s, desde);
}
const guarda5 = (s, t) => { s.guia.push(t.slice(0, 300)); if (s.guia.length > 5) s.guia.shift(); };

// ----- Guiar sem IA: o motor entende os pedidos mais comuns e anota o resto para o mestre.
const GUIADOS = ['Anotado. A história vai puxar para esse lado.', 'O mestre risca um plano e começa outro, do jeito que você pediu.', 'Combinado. Isso pesa nas próximas cenas.', 'O mestre concorda com a cabeça e muda a cor da luz.'];
function guiaSemIA(s, texto) {
  const t = semAcento(texto), w = mundoDe(s);
  const desde = s.log.length; s.log.push({ k: 'eu', t: texto, m: 'guiar' }, { k: 'ganho', t: 'Sem teste: orientação ao mestre' }); guarda5(s, texto);
  fala(s, 'guiados', GUIADOS);
  if (s.cena.t === 'local') {
    if (/combate|\bluta|batalha|\bacao\b|inimigo/.test(t)) luta(s, w.inimigos[sorteia(s, 'ini', w.inimigos)][0]);
    else if (/viaj|outro lugar|mudar de lugar|sair daqui/.test(t)) executa(s, 'viajar');
    else if (/convers|dialogo|alguem|personagem/.test(t)) executa(s, 'falar');
    else fala(s, 'ambiente', w.ambiente);
  }
  fechaTurno(s, desde);
}

// ----- Ficha que rola: o resultado vai para a conversa e vale para a próxima ação escrita.
function rolaFicha(s, a, per) {
  if (s.guardado) return false; const desde = s.log.length;
  const dd = rolaCom(s, vantagemDe(s, a, per)), n = dd.n, base = s.h.at[a], itens = bonus(s, a) - base, aj = ajuste(s, a, per), tot = n + base + itens + aj.v, dt = cdDe(s), titulo = per || ATR[a];
  s.log.push({ k: 'eu', t: `Rolar ${titulo}` });
  registra(s, { titulo, atr: ATR[a], ...dd, base, itens, tot, dt, ok: n === 20 || (n > 1 && tot >= dt), usando: '', ...(aj.t ? { aj: aj.v, ajt: aj.t } : {}) });
  s.guardado = { a, per: per || '', ...dd };
  s.log.push({ k: 'ganho', t: `Resultado guardado. Ele vale para a próxima ação que você escrever ou falar.` }); fechaTurno(s, desde, 1);
  return true;
}

// ----- Limites da sessão zero. No texto pronto, uma fala que toca no tema é deixada de fora do sorteio; à IA, vão como regra.
const LIMITES = {
  sangue: ['Sangue e ferimentos', /sangue|\bosso|dente|cicatriz|ferid|garra|carne|esfola|cortes?\b/], criancas: ['Crianças em perigo', /crianca|menin[oa]|bebe|\bfilho/],
  animais: ['Violência com animais', /\blob[ao]|onca|cavalo|animal|bode|passaro/], insetos: ['Insetos, aranhas e cobras', /enxame|gafanhoto|inseto|aranha|cobra/],
  afogamento: ['Afogamento', /afog|agua sobe|\bralo|banheira|\bpoco/], fechado: ['Lugares apertados', /elevador|trancad|\bduto|caixao|capsula|enterrad/],
  corpo: ['Corpos deformados', /torcid|sem rosto|derret|empalhad|deform|costurand/], fogo: ['Fogo e queimaduras', /\bfogo|queim|brasa|chamas?\b|incendi/],
};
const TONS = { leve: 'Leve: aventura com humor, sem crueldade', normal: 'Equilibrado', sombrio: 'Sombrio: tensão alta e finais amargos' };

// ----- Resumos feitos do diário
const ponto = t => /[.!?"]$/.test(t) ? t : t + '.';
function anteriormente(s) {
  const w = mundoDe(s), c = s.cena, ult = s.diario.filter(x => !/^Nova missão/.test(x.t)).slice(-3).map(x => ponto(x.t));
  return [`Capítulo ${s.cap} de ${w.nome}. ${s.h.nome} tem uma missão: ${s.miss.obj[0].toLowerCase() + s.miss.obj.slice(1)}.`, ...(ult.length ? [ult.join(' ')] : []),
    c.t === 'luta' ? `Agora, ${artigo('em', w.lugares[s.lug][0])}, há uma luta em andamento contra ${c.ini}.` : `Agora, você está ${artigo('em', w.lugares[s.lug][0])}, com ${s.pist} de 3 pistas e ${s.h.pv} de vida.`];
}
function capitulos(s) { const m = new Map(); for (const x of s.diario) { if (!m.has(x.c)) m.set(x.c, []); m.get(x.c).push(ponto(x.t)); } return [...m]; }
function diarioMarkdown(s) {
  const w = mundoDe(s), h = s.h, l = ['# Diário de ' + h.nome, '', `**Mundo:** ${w.nome}  `, `**Classe:** ${CLASSES[h.classe].n}, nível ${h.niv}  `, `**Vida:** ${h.pv}/${h.max}  `, `**Carga:** ${cargaDe(h)}/${cargaMax(h)} (${faixaDe(h).n.toLowerCase()}, ${MOCHILAS[h.moch || 0].n})${h.fad ? `, fadiga ${h.fad}` : ''}  `, `**Atributos:** ${Object.keys(ATR).map(a => `${ATR[a]} ${h.at[a]}`).join(', ')}  `, `**Reputação:** ${reputacao(s)}`, ''];
  for (const [c, xs] of capitulos(s)) l.push(`## Capítulo ${c}`, '', ...xs.map(x => '- ' + x), '');
  if (s.sessoes.length) l.push('## Sessões', '', ...s.sessoes.map(e => `**Sessão ${e.n}**, ${dataBR(e.em)}, ${e.t} turnos. ${e.txt}\n`));
  if (s.mem.ess) l.push('## Essencial', '', s.mem.ess, '');
  if (s.cartoes.length) l.push('## Pessoas e lugares', '', ...s.cartoes.map(c => `- **${c.n}**${c.t ? ': ' + c.t : ''}`), '');
  l.push('## Inventário', '', ...[`${w.cura}: ${h.cura}`, `${w.moeda}: ${h.ouro}`, ...h.itens.map(i => `${i.n} (${beneficios(i)})`), ...h.bolsa, ...h.trof.map(x => `${x.n} x${x.q}`)].map(x => '- ' + x), '', ...(s.missoes.length ? ['## Missões paralelas', '', ...s.missoes.map(m => `- ${m.n} (${m.sit})${m.nota ? ': ' + m.nota : ''}`), ''] : []), '## Últimas cenas', '');
  for (const x of s.log.slice(-80)) if (x.k === 'eu') l.push(`> **${h.nome}:** ${x.t}`, ''); else if (x.k === 'n') l.push(x.t, ''); else if (x.d) l.push(`*${x.t}*`, ''); else if (x.k === 'ini') l.push(`**Encontro:** ${x.t}`, ''); else if (x.k === 'fimluta') l.push(`**${x.t}**`, '');
  return l.join('\n');
}
// Formato do WhatsApp: *negrito* e _itálico_. Curto o bastante para caber em uma mensagem sem "ler mais" gigante.
function recapWhatsApp(s) {
  const w = mundoDe(s), h = s.h, fatos = s.diario.slice(-6).map(x => '• ' + ponto(x.t));
  return [`🎲 *${w.nome}*, capítulo ${s.cap}`, `_${h.nome}, ${CLASSES[h.classe].n.toLowerCase()} de nível ${h.niv}_`, '', '*O que rolou:*', ...fatos, '', `*Missão:* ${s.miss.obj} (${s.pist}/3 pistas)`, `*Vida:* ${h.pv}/${h.max}   *Reputação:* ${reputacao(s)}`, `*Onde parou:* ${artigo('O', w.lugares[s.lug][0])}`].join('\n').slice(0, 1500);
}
const nomeArquivo = (s, fim) => `taverna-${semAcento(s.h.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'campanha'}-${fim}`;
const exportaCampanha = s => { const { ant, ...c } = s; return JSON.stringify({ app: 'taverna-sem-fim', formato: FORMATO, campanha: c }, null, 1); };

// ----- Importação. O arquivo pode vir de qualquer lugar: nada passa sem conferir tipo, tamanho e valor permitido.
const FOTO_OK = /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
function importaCampanha(texto) {
  let j; try { j = JSON.parse(texto); } catch { return { erro: 'O arquivo não é um JSON válido.' }; }
  const c = j && j.app === 'taverna-sem-fim' ? j.campanha : null; if (!c || typeof c !== 'object') return { erro: 'Este arquivo não é uma campanha da Taverna Sem Fim.' };
  if (j.formato > FORMATO) return { erro: 'Esta campanha foi salva por uma versão mais nova do jogo. Atualize a página.' };
  const txt = (x, n = 200) => typeof x === 'string' ? x.slice(0, n) : '', num = (x, a, b, d = a) => Number.isFinite(x) ? Math.max(a, Math.min(b, Math.round(x))) : d, lista = (x, n) => Array.isArray(x) ? x.slice(0, n) : [], tem = (o, k) => typeof k === 'string' && Object.keys(o).includes(k), pares = x => lista(x, 20).filter(p => Array.isArray(p) && txt(p[0])).map(p => [txt(p[0], 60), txt(p[1], 300)]);
  try {
    const m = c.mundo || {}, h = c.h || {}; let mundo;
    if (tem(MUNDOS, m.base)) { mundo = { base: m.base, id: 'meu', nome: txt(m.nome, 40) || 'Meu mundo', desc: txt(m.desc) }; const lu = pares(m.lugares), ini = pares(m.inimigos); if (lu.length > 2) mundo.lugares = lu; if (ini.length > 2) mundo.inimigos = ini; if (Array.isArray(m.vil) && txt(m.vil[0])) mundo.vil = pares([m.vil])[0]; }
    else if (tem(MUNDOS, m.id)) mundo = { id: m.id }; else return { erro: 'O mundo desta campanha não existe nesta versão do jogo.' };
    if (!tem(CLASSES, h.classe) || !tem(ORIGENS, h.origem)) return { erro: 'A ficha do personagem está incompleta.' };
    const s = { v: num(j.formato, 1, FORMATO, 1), mundo, cap: num(c.cap, 1, 9999), pist: num(c.pist, 0, 3), rep: num(c.rep, -999, 999, 0), rel: {}, poup: lista(c.poup, 30).map(x => txt(x, 60)).filter(Boolean), rec: {}, guia: lista(c.guia, 5).map(x => txt(x, 300)).filter(Boolean), fila: [], ant: null }, w = mundoDe(s);
    const max = num(h.max, 1, 9999, 20), at = {}; for (const a in ATR) if (a in (h.at || {}) || !['Con', 'Sab'].includes(a)) at[a] = num((h.at || {})[a], 0, 99, 0); if (at.Con == null || at.Sab == null) { delete at.Con; delete at.Sab; }
    s.h = { nome: txt(h.nome, 30) || 'Sem Nome', classe: h.classe, origem: h.origem, desc: txt(h.desc, 500), semente: num(h.semente, 1, 1e9), foto: typeof h.foto === 'string' && h.foto.length < 6e5 && FOTO_OK.test(h.foto) ? h.foto : null, tracos: null, at, max, pv: num(h.pv, 1, max, max), xp: num(h.xp, 0, 1e6, 0), niv: num(h.niv, 1, 999), pts: num(h.pts, 0, 99, 0), folga: num(h.folga, 0, 999, 0), moch: num(h.moch, 0, MOCHILAS.length - 1, 0), fad: num(h.fad, 0, FADIGA_MAX, 0), ouro: num(h.ouro, 0, 1e7, 0), cura: num(h.cura, 0, 999, 0),
      itens: lista(h.itens, 200).filter(i => i && txt(i.n) && tem(ATR, i.a)).map(i => { const o = { n: txt(i.n, 60), a: i.a }, b = {}; if (Number.isInteger(i.c)) o.c = num(i.c, 0, CARGA_MAX_ITEM); if (i.b && typeof i.b === 'object') { for (const a in ATR) { const v = num(i.b[a], 0, FORJA_MAX, 0); if (v) b[a] = v; } if (Object.keys(b).length) o.b = b; } return o; }), trof: lista(h.trof, 200).filter(i => i && txt(i.n)).map(i => ({ n: txt(i.n, 60), v: num(i.v, 0, 999, 1), q: num(i.q, 1, 999) })) };
    if (h.tracos && typeof h.tracos === 'object') { const t = {}; for (const k of ['g', 'corpo', 'pele', 'cabelo', 'corCabelo', 'corOlhos', 'barba', 'corBarba', 'traje', 'corRoupa', 'corChapeu', 'arma']) t[k] = txt(h.tracos[k], 20); t.sinais = lista(h.tracos.sinais, 20).map(x => txt(x, 20)); s.h.tracos = t; }
    s.h.bolsa = lista(h.bolsa, 30).map(x => txt(x, 60)).filter(Boolean);
    s.missoes = lista(c.missoes, 30).filter(m => m && txt(m.n) && ['aberta', 'concluida', 'perdida'].includes(m.sit)).map(m => ({ n: txt(m.n, 60), sit: m.sit, nota: txt(m.nota, 160) }));
    s.npcs = lista(c.npcs, 40).filter(m => m && txt(m.n)).map(m => ({ n: txt(m.n, 60), at: num(m.at, -20, 20, 0), nota: txt(m.nota, 160) })); s.notas = {};
    for (const k in c.notas || {}) if (w.npcs[k] && txt(c.notas[k])) s.notas[k] = txt(c.notas[k], 160);
    s.lug = num(c.lug, 0, w.lugares.length - 1, 0);
    for (const k in c.rel || {}) if (w.npcs[k]) s.rel[k] = num(c.rel[k], -20, 20, 0);
    const alvos = seres(w).map(x => x[0]), mi = c.miss || {}; if (!alvos.includes(mi.alvo)) return { erro: 'A missão desta campanha está incompleta.' };
    s.miss = { npc: num(mi.npc, 0, w.npcs.length - 1, 0), lug: num(mi.lug, 0, w.lugares.length - 1, 0), tes: txt(mi.tes, 60) || w.tesouros[0][0], alvo: mi.alvo, chefao: !!mi.chefao, obj: txt(mi.obj, 300) || 'Seguir em frente' };
    const rl = lista(c.relogios, 6).filter(r => r && txt(r.n)).map(r => { const t = num(r.t, 2, 12, 6), x = { n: txt(r.n, 80), tipo: r.tipo === 'progresso' ? 'progresso' : 'ameaca', v: num(r.v, 0, t, 0), t }; if (r.cap) x.cap = 1; return x; });
    s.relogios = []; relogioDoCapitulo(s); if (rl.filter(r => r.cap).length === 1) s.relogios = rl; s.tensao = num(c.tensao, 0, 10, s.tensao);
    const ce = c.cena || {}, mx = num(ce.max, 1, 9999, 10); cb = ce.cb && typeof ce.cb === 'object' && !Array.isArray(ce.cb) ? ce.cb : null, fase = cb && ['caido', 'derrota'].includes(ce.t) ? ce.t : 'luta'; s.cena = (ce.t === 'luta' || fase !== 'luta') && alvos.includes(ce.ini) ? { t: fase, ini: ce.ini, max: mx, pv: num(ce.pv, fase === 'caido' ? 0 : 1, mx, mx), chefe: !!ce.chefe } : { t: 'local' };
    if (s.cena.chefe) { s.cena.tv = num(ce.tv, 0, 9999, 0); for (const k of ['prep', 'fase', 'aberta', 'zonzo']) if (ce[k]) s.cena[k] = 1; if (tem(ATR, ce.ult)) s.cena.ult = ce.ult; }
    if (cb && s.cena.ini) {
      const o = cb.ord || {}, lado = x => { const r = {}; for (const k of ['defende', 'sangra', 'atordoa']) if (x && x[k]) r[k] = num(x[k], 0, FERIDA, 0); return r; };
      s.cena.cb = { rod: num(cb.rod, 1, 9999), pri: cb.pri === 'inimigo' ? 'inimigo' : 'heroi', ord: { heroi: num(o.heroi, -9, 99, 0), inimigo: num(o.inimigo, -9, 99, 0) }, jeito: jeitoDe(ce.ini, !!ce.chefe), ca: cdDe(s) + JEITOS[jeitoDe(ce.ini, !!ce.chefe)].ca, heroi: lado(cb.heroi), inimigo: lado(cb.inimigo), foco: cb.foco ? 1 : 0, folga: 0, deu: num(cb.deu, 0, 1e5, 0), levou: num(cb.levou, 0, 1e5, 0) }; if (fase === 'derrota') s.h.pv = 0;
    }
    s.log = lista(c.log, 1e5).slice(-LOG_MAX).filter(l => l && ['n', 'eu', 'ok', 'ruim', 'ganho', 'cap', 'ini', 'drop', 'fimluta'].includes(l.k) && typeof l.t === 'string').map(l => { const x = { k: l.k, t: txt(l.t, 3000) }; if (['falar', 'guiar'].includes(l.m)) x.m = l.m; if (l.k === 'ini') Object.assign(x, { chefe: !!l.chefe, pv: num(l.pv, 0, 9999, 0), ...(l.cb ? { cb: 1 } : {}) }); if (l.d && typeof l.d === 'object') { const d = l.d; x.d = { titulo: txt(d.titulo, 60), atr: txt(d.atr, 20), n: num(d.n, 1, 20), base: num(d.base, -99, 99, 0), itens: num(d.itens, 0, 99, 0), tot: num(d.tot, -99, 999, 0), dt: num(d.dt, 0, 99, 10), ok: !!d.ok, usando: txt(d.usando, 40) }; if (txt(d.ajt)) Object.assign(x.d, { aj: num(d.aj, -20, 20, 0), ajt: txt(d.ajt, 120) }); if (d.rod) x.d.rod = num(d.rod, 0, 9999, 0); if (d.van) Object.assign(x.d, { van: d.van > 0 ? 1 : -1, n2: num(d.n2, 1, 20) }); if (txt(d.quem)) Object.assign(x.d, { quem: txt(d.quem, 60), extra: 1 }); } return x; });
    if (Array.isArray(c.diario)) s.diario = c.diario.slice(-300).filter(x => x && txt(x.t)).map(x => ({ c: num(x.c, 1, 9999), t: txt(x.t, 300) }));
    if (Array.isArray(c.cartoes)) s.cartoes = c.cartoes.slice(-80).filter(x => x && txt(x.n)).map(x => { const o = { n: txt(x.n, 60), tipo: tem(TIPOS_CARTAO, x.tipo) ? x.tipo : 'outro', g: lista(x.g, 8).map(g => txt(g, 60)).filter(Boolean), t: txt(x.t, 600) }; if (x.auto) o.auto = 1; return o; });
    s.sessoes = lista(c.sessoes, 60).filter(x => x && txt(x.txt)).map((x, k) => ({ n: num(x.n, 1, 9999, k + 1), em: num(x.em, 0, 4e12), t: num(x.t, 0, 1e6), c: num(x.c, 1, 9999), txt: txt(x.txt, 2500) }));
    if (c.mem && typeof c.mem === 'object' && Array.isArray(s.diario)) { s.turnos = num(c.turnos, 0, 1e7); s.fatos = num(c.fatos, 0, 1e7); s.sess = null; s.mem = { ess: txt(c.mem.ess, 1200), longa: txt(c.mem.longa, 2000), trecho: txt(c.mem.trecho, 6000), ult: num(c.mem.ult, 0, s.turnos), f: num(c.mem.f, 0, s.fatos) }; }
    const li = c.limites || {}; s.limites = { evitar: lista(li.evitar, 20).filter(k => tem(LIMITES, k)), livre: txt(li.livre, 300), tom: tem(TONS, li.tom) ? li.tom : 'normal' };
    return { s: migra(s) };
  } catch { return { erro: 'O arquivo está danificado e não pôde ser lido.' }; }
}
