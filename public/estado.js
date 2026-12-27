// Estado da campanha que o mestre com IA pode mudar, e as regras para aceitar essa mudança.
// O servidor e o navegador usam este mesmo arquivo: o servidor confere a resposta do Gemini, o jogo confere de novo e aplica.
const PERICIAS = { Atletismo: 'For', 'Luta corpo a corpo': 'For', Pontaria: 'Agi', Acrobacia: 'Agi', Furtividade: 'Agi', Furto: 'Agi', 'Investigação': 'Men', Conhecimento: 'Men', Arcanismo: 'Men', 'Percepção': 'Sab', Medicina: 'Sab', 'Sobrevivência': 'Sab', 'Resistência': 'Con', 'Persuasão': 'Pre', 'Intimidação': 'Pre', 'Enganação': 'Pre', 'Atuação': 'Pre' };

// ----- O esquema fixo. Só palavras do JSON Schema que o Gemini aceita; confere() entende as mesmas.
const TXT = { type: 'string' }, INT = (minimum, maximum) => ({ type: 'integer', minimum, maximum }), UM = (...l) => ({ type: 'string', enum: l }), OBJ = p => ({ type: 'object', properties: p, required: Object.keys(p) }), LISTA = (items, maxItems) => ({ type: 'array', items, maxItems });
const DELTA = OBJ({
  hp: INT(-6, 4), ganha: LISTA(TXT, 2), perde: LISTA(TXT, 2),
  missoes: LISTA(OBJ({ nome: TXT, situacao: UM('nova', 'andamento', 'concluida', 'perdida'), nota: TXT }), 2),
  npcs: LISTA(OBJ({ nome: TXT, atitude: INT(-2, 2), nota: TXT }), 3),
  relogios: LISTA(OBJ({ nome: TXT, tipo: UM('ameaca', 'progresso'), avanca: INT(-1, 2), total: INT(4, 8) }), 2),
  tensao: INT(-2, 3),
});
const FINAL = OBJ({ narracao: TXT, escolhas: LISTA(TXT, 3), testes: LISTA(UM(...Object.keys(PERICIAS)), 3), delta: DELTA });
const FORMATO_IA = OBJ({ pericia: UM(...Object.keys(PERICIAS)), usando: TXT, opcao: TXT, efeito: UM('nada', 'pista', 'escapar'), sucesso: FINAL, falha: FINAL });

// Devolve o primeiro problema encontrado, ou '' se x segue o esquema f.
function confere(x, f, onde) {
  if (f.type === 'string') return typeof x !== 'string' ? `${onde} não é texto` : f.enum && !f.enum.includes(x) ? `${onde} tem valor desconhecido` : '';
  if (f.type === 'integer') return !Number.isInteger(x) || x < f.minimum || x > f.maximum ? `${onde} não é inteiro de ${f.minimum} a ${f.maximum}` : '';
  if (f.type === 'array') {
    if (!Array.isArray(x) || x.length > f.maxItems) return `${onde} não é lista de até ${f.maxItems}`;
    for (let i = 0; i < x.length; i++) { const e = confere(x[i], f.items, `${onde}[${i}]`); if (e) return e; }
    return '';
  }
  if (!x || typeof x !== 'object' || Array.isArray(x)) return `${onde} não é objeto`;
  for (const k of f.required) { if (!Object.prototype.hasOwnProperty.call(x, k)) return `falta ${onde}.${k}`; const e = confere(x[k], f.properties[k], `${onde}.${k}`); if (e) return e; }
  return '';
}
const curto = (x, n) => String(x).replace(/\s+/g, ' ').trim().slice(0, n);
// so1: a resposta só precisa do final "sucesso" (pedido ao mestre ou opção sem teste). Devolve { erro } ou { r } já limpo.
function validaResposta(x, modo, ids) {
  const erro = confere(x, FORMATO_IA, 'resposta'); if (erro) return { erro };
  const so1 = modo === 'guiar' || (modo === 'agir' && ids.includes(x.opcao)), r = { pericia: x.pericia, usando: curto(x.usando, 40), opcao: so1 && modo === 'agir' ? x.opcao : '', efeito: x.efeito };
  for (const k of ['sucesso', 'falha']) {
    const f = x[k], d = f.delta, nomes = l => l.map(i => curto(i, 60)).filter(Boolean), itens = l => l.map(i => ({ ...i, nome: curto(i.nome, 60), nota: curto(i.nota || '', 160) })).filter(i => i.nome);
    r[k] = { narracao: f.narracao.trim().slice(0, 1500), escolhas: nomes(f.escolhas.map(e => curto(e, 90))), testes: f.testes.length === 3 ? [...f.testes] : [], delta: { ...d, ganha: nomes(d.ganha), perde: nomes(d.perde), missoes: itens(d.missoes), npcs: itens(d.npcs), relogios: itens(d.relogios) } };
    if (k === 'falha' && so1) continue;
    if (!r[k].narracao) return { erro: `resposta.${k}.narracao está vazia` };
    if (new Set(r[k].escolhas).size !== 3) return { erro: `resposta.${k}.escolhas precisa de 3 textos diferentes` };
  }
  return { r };
}
// O que dá para mostrar de uma resposta recusada: só os textos, sem nenhuma mudança de estado.
function salvaNarracao(x) {
  let o = x; if (typeof x === 'string') try { o = JSON.parse(x); } catch { const m = [...matchTudo(/"narracao"\s*:\s*("(?:[^"\\]|\\.)*")/g, x)].map(t => { try { return JSON.parse(t); } catch { return ''; } }); o = { sucesso: { narracao: m[0] }, falha: { narracao: m[1] } }; }
  const t = f => { const n = f && typeof f === 'object' ? f.narracao : f; return typeof n === 'string' ? n.trim().slice(0, 1500) : ''; }; o = o && typeof o === 'object' ? o : {};
  const sucesso = t(o.sucesso) || t(o.narracao), falha = t(o.falha); if (!sucesso && !falha) return null;
  return { invalido: true, pericia: Object.keys(PERICIAS).includes(o.pericia) ? o.pericia : '', usando: typeof o.usando === 'string' ? curto(o.usando, 40) : '', sucesso: { narracao: sucesso }, falha: { narracao: falha } };
}
function matchTudo(r, t) { const l = []; let m; while ((m = r.exec(t))) l.push(m[1]); return l; }

// ----- O estado, como o mestre recebe a cada turno: igual ao que a ficha mostra.
function estadoPara(s) {
  const w = mundoDe(s), h = s.h;
  return { vida: `${h.pv}/${h.max}`, carga: `${cargaDe(h)}/${cargaMax(h)} (${faixaDe(h).n.toLowerCase()})${h.fad ? `, fadiga ${h.fad}` : ''}`, tensao: s.tensao, inventario: [`${w.cura} x${h.cura}`, ...h.itens.map(i => i.n), ...h.bolsa, ...h.trof.map(i => i.n)].slice(-40), dinheiro: `${h.ouro} ${w.moeda}`,
    missoes: [{ nome: s.miss.obj, situacao: 'principal', nota: `${s.pist} de 3 pistas` }, ...s.missoes.filter(m => m.sit === 'aberta').map(m => ({ nome: m.n, situacao: 'andamento', nota: m.nota }))],
    npcs: conhecidos(s).slice(-15).map(n => ({ nome: n.n, atitude: n.at, nota: n.nota })), relogios: s.relogios.map(r => ({ nome: r.n, tipo: r.tipo, atual: r.v, total: r.t })) };
}
const conhecidos = s => [...Object.keys(s.rel).map(k => ({ n: mundoDe(s).npcs[k][0], at: s.rel[k], nota: (s.notas || {})[k] || '' })), ...s.npcs];
const mesmo = (a, b) => semAcento(semArtigo(a)) === semAcento(semArtigo(b)), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mudaTensao = (s, n) => { s.tensao = lim(s.tensao + n, 0, 10); };

function avancaRelogio(s, r, n) {
  const v = lim(r.v + n, 0, r.t); if (v === r.v) return; r.v = v;
  diz(s, `Relógio "${r.n}": ${r.v} de ${r.t}`, r.tipo === 'ameaca' ? (n > 0 ? 'ruim' : 'ok') : 'ganho');
}
const RELOGIO_CHEIO = ['O tempo que você tinha acabou. Alguém chega antes da sua próxima ideia.', 'O plano do outro lado fica pronto, e a primeira parte dele é você.', 'A espera termina do pior jeito: o perigo sabe onde você está.'];
// Relógio completo: ameaça vira emboscada, progresso vira pista e experiência. Espera a cena em andamento acabar.
function fechaRelogios(s) {
  if (s.cena.t !== 'local') return;
  const r = s.relogios.find(r => r.v >= r.t); if (!r) return;
  if (r.cap) r.v = 0; else s.relogios.splice(s.relogios.indexOf(r), 1);
  anota(s, `Relógio completo: ${r.n}`);
  if (r.tipo === 'progresso') { diz(s, `Relógio completo: ${r.n}`, 'ganho'); xp(s, 10); return pista(s); }
  const w = mundoDe(s); fala(s, 'relogio', RELOGIO_CHEIO); mudaTensao(s, 1); luta(s, w.inimigos[sorteia(s, 'ini', w.inimigos)][0]);
}
const relogioDoCapitulo = s => { s.relogios = s.relogios.filter(r => !r.cap); s.relogios.unshift({ n: `Plano ${artigo('de', s.miss.alvo)}`, tipo: 'ameaca', v: 0, t: 6, cap: 1 }); s.tensao = s.miss.chefao ? 4 : 2; };
// Turno resolvido só pelo motor: a tensão e o relógio do capítulo seguem o resultado dos dados.
function andamento(s, desde, cap) {
  resolveCriticos(s);
  if (s.cap === cap) {
    const meus = s.log.slice(desde).filter(l => l.d && !l.d.quem), falhas = meus.filter(l => !l.d.ok).length;
    if (falhas) { mudaTensao(s, 1); avancaRelogio(s, s.relogios.find(r => r.cap), 1); } else if (meus.length) mudaTensao(s, -1);
  }
  fechaRelogios(s);
}

// Aplica uma mudança já validada. tipo: 'sucesso', 'falha' ou 'neutro' (sem teste). O código decide o que cada resultado pode dar:
// falha nunca premia, e sem teste ninguém ganha nem perde nada. Em luta e perigo, a vida é só do motor.
function aplicaDelta(s, d, tipo, semVida) {
  const h = s.h, falha = tipo === 'falha', neutro = tipo === 'neutro', w = mundoDe(s), cap = s.cap;
  if (!neutro && s.cena.t !== 'ferreiro') { // na forja, só o motor mexe nos itens
    if (tipo === 'sucesso') for (const n of d.ganha) if (h.bolsa.length < 30 && ![...h.bolsa, ...h.itens.map(i => i.n), ...h.trof.map(i => i.n)].some(x => mesmo(x, n))) { h.bolsa.push(n); diz(s, `Inventário: + ${n}`, 'ganho'); }
    for (const n of d.perde) {
      let i, nome = '';
      if ((i = h.bolsa.findIndex(x => mesmo(x, n))) >= 0) nome = h.bolsa.splice(i, 1)[0];
      else if ((i = h.trof.findIndex(x => mesmo(x.n, n))) >= 0) { nome = h.trof[i].n; if (--h.trof[i].q < 1) h.trof.splice(i, 1); }
      else if ((i = h.itens.findIndex(x => mesmo(x.n, n))) >= 0) nome = h.itens.splice(i, 1)[0].n;
      else if (mesmo(w.cura, n) && h.cura) { h.cura--; nome = w.cura; }
      if (nome) diz(s, `Inventário: − ${nome}`, 'ruim'); // o que o herói não tem é ignorado
    }
  }
  for (const m of d.missoes) {
    const q = s.missoes.find(x => mesmo(x.n, m.nome));
    if (!q) { if (m.situacao === 'nova' && !falha && !mesmo(m.nome, s.miss.obj) && s.missoes.filter(x => x.sit === 'aberta').length < 6) { s.missoes.push({ n: m.nome, sit: 'aberta', nota: m.nota }); if (s.missoes.length > 30) s.missoes.splice(s.missoes.findIndex(x => x.sit !== 'aberta'), 1); diz(s, `Missão paralela: ${m.nome}`, 'ganho'); anota(s, `Missão paralela: ${m.nome}`); } continue; }
    if (q.sit !== 'aberta') continue;
    if (m.nota && !neutro) q.nota = m.nota;
    if (m.situacao === 'concluida' && tipo === 'sucesso') { q.sit = 'concluida'; diz(s, `Missão concluída: ${q.n}`, 'ganho'); anota(s, `Concluiu: ${q.n}`); xp(s, 15); ouro(s, 10); }
    if (m.situacao === 'perdida' && falha) { q.sit = 'perdida'; diz(s, `Missão perdida: ${q.n}`, 'ruim'); anota(s, `Perdeu a missão: ${q.n}`); }
  }
  for (const n of d.npcs) {
    if (mesmo(n.nome, h.nome) || seres(w).some(i => mesmo(i[0], n.nome))) continue;
    const at = neutro ? 0 : falha ? Math.min(0, n.atitude) : n.atitude, k = w.npcs.findIndex(x => mesmo(x[0], n.nome));
    if (k >= 0) { s.rel[k] = lim((s.rel[k] || 0) + at, -20, 20); if (n.nota) s.notas[k] = n.nota; continue; }
    const q = s.npcs.find(x => mesmo(x.n, n.nome)); if (q) { q.at = lim(q.at + at, -20, 20); if (n.nota) q.nota = n.nota; } else { s.npcs.push({ n: n.nome, at, nota: n.nota }); cartao(s, 'npc', n.nome, n.nota); if (s.npcs.length > 40) s.npcs.shift(); }
  }
  for (const r of d.relogios) {
    let q = s.relogios.find(x => mesmo(x.n, r.nome)); if (!q) { if (r.avanca < 0 || s.relogios.length >= 6) continue; q = { n: r.nome, tipo: r.tipo, v: 0, t: r.total }; s.relogios.push(q); diz(s, `Novo relógio: ${q.n}, 0 de ${q.t}`, q.tipo === 'ameaca' ? 'ruim' : 'ganho'); }
    const bom = (q.tipo === 'progresso') === (r.avanca > 0); if (r.avanca && (neutro ? !bom : bom !== falha)) avancaRelogio(s, q, r.avanca);
  }
  mudaTensao(s, falha ? Math.max(0, d.tensao) : d.tensao);
  if (!neutro && !semVida) {
    if (falha && d.hp < 0) dano(s, -d.hp);
    else if (!falha && d.hp > 0 && h.pv < h.max) { const v = Math.min(d.hp, h.max - h.pv); h.pv += v; diz(s, `Você recupera ${v} de vida.`, 'ok'); }
  }
  if (s.cap === cap) fechaRelogios(s);
}
if (typeof module !== 'undefined') module.exports = { PERICIAS, FORMATO_IA, validaResposta, salvaNarracao };
