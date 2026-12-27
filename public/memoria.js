// Memória da campanha: cartões com gatilho, camadas de memória, busca e diário de sessão. Sem tela e sem rede.
const LOG_MAX = 1000, MEM_CADA = 5, TIPOS_CARTAO = { npc: 'Pessoa', lugar: 'Lugar', outro: 'Outro' };
const limpaTxt = (x, n) => String(x || '').replace(/[ \t]+/g, ' ').trim().slice(0, n);

// ----- Cartões: { n: nome, tipo, g: gatilhos, t: texto, auto }. Um gatilho dito na cena leva o cartão ao mestre.
function gatilhosDe(nome, tipo) { const n = semArtigo(nome), p = tipo === 'npc' ? n.split(/\s+/).filter(x => x.length > 3 && /^[A-ZÀ-Ý]/.test(x)) : []; return [...new Set([n, ...p])]; }
function cartao(s, tipo, nome, texto) {
  if (s.cartoes.some(c => mesmo(c.n, nome))) return;
  s.cartoes.push({ n: nome, tipo, g: gatilhosDe(nome, tipo), t: limpaTxt(texto, 600), auto: 1 });
  if (s.cartoes.length > 80) { const i = s.cartoes.findIndex(c => c.auto); s.cartoes.splice(i < 0 ? 0 : i, 1); }
}
const cartaoNpc = (s, k) => { const n = mundoDe(s).npcs[k]; cartao(s, 'npc', n[0], n[1]); }, cartaoLugar = (s, k) => { const l = mundoDe(s).lugares[k]; cartao(s, 'lugar', l[0], l[1]); };
// Procura o termo como palavra inteira, sem ligar para acento nem maiúscula.
function contem(texto, termo) { const t = ` ${semAcento(texto)} `, g = semAcento(termo).trim(); if (g.length < 2) return false; for (let i = t.indexOf(g); i > 0; i = t.indexOf(g, i + 1)) if (!/[a-z0-9]/.test(t[i - 1]) && !/[a-z0-9]/.test(t[i + g.length] || ' ')) return true; return false; }
const achaCartoes = (s, texto) => s.cartoes.filter(c => c.g.some(g => contem(texto, g)) || contem(texto, '@' + semArtigo(c.n)));
// Ordem de importância: citados na ação, lugar e pessoa da cena, citados há pouco na conversa.
function cartoesDoTurno(s, acao) {
  const w = mundoDe(s), aqui = [w.lugares[s.lug][0], ...(s.cena.t === 'npc' ? [w.npcs[s.cena.npc][0]] : [])], cena = s.cartoes.filter(c => aqui.some(n => mesmo(n, c.n)));
  return [...new Set([...achaCartoes(s, acao), ...cena, ...achaCartoes(s, s.log.slice(-6).map(l => l.t).join('\n'))])].slice(0, 6);
}
// O que completar depois de "@": devolve o trecho digitado, ou null se o cursor não está em uma menção.
function mencaoEm(texto, cursor) { const m = /(?:^|\s)@([^\s@][^@\n]{0,30}|)$/.exec(texto.slice(0, cursor)); return m ? m[1] : null; }
const sugereMencao = (s, parte) => { const p = semAcento(parte); return s.cartoes.filter(c => semAcento(semArtigo(c.n)).split(/\s+/).some((_, i, l) => l.slice(i).join(' ').startsWith(p))).slice(-60).reverse().slice(0, 5); };

// ----- Memória em camadas: ess (o jogador escreve), longa (resumo refeito a cada 5 turnos), trecho (o que falta resumir).
const memoriaNova = () => ({ ess: '', longa: '', trecho: '', ult: 0, f: 0 });
const emTexto = l => l.filter(x => x.k === 'n' || x.k === 'eu').map(x => (x.k === 'eu' ? 'Jogador: ' : '') + x.t).join('\n');
const fatosDesde = (s, f) => { const n = Math.min(s.diario.length, s.fatos - f); return n > 0 ? s.diario.slice(-n).map(x => ponto(x.t)) : []; };
// Fim de todo turno: conta, guarda o trecho e corta o registro. so: rolagem avulsa, que não vale como turno.
function fechaTurno(s, desde, so) {
  avisaCarga(s);
  const l = s.log.slice(desde); s.sess = s.sess || { em: Date.now(), t: 0, l: 0, f: s.fatos };
  if (!so) { s.turnos++; s.sess.t++; } s.sess.l += l.length; s.mem.trecho = `${s.mem.trecho}\n${emTexto(l)}`.trim().slice(-6000); apara(s);
}
const pedeResumo = s => s.turnos - s.mem.ult >= MEM_CADA && s.mem.trecho ? { tipo: 'memoria', anterior: s.mem.longa, trecho: s.mem.trecho } : null;
// Guarda o resumo que chegou. Se o jogador desfez o turno ou editou a memória enquanto isso, o resumo antigo é jogado fora.
function guardaResumo(s, ped, texto) {
  const m = s.mem; if (m.longa !== ped.anterior || !m.trecho.startsWith(ped.trecho)) return false;
  const novo = limpaTxt(texto, 2000) || juntaMemoria(m.longa, fatosDesde(s, m.f)); edita(s, x => { x.mem.longa = novo; });
  m.trecho = m.trecho.slice(ped.trecho.length).trim(); m.ult = s.turnos; m.f = s.fatos; return true;
}
// Sem IA, a memória longa é a lista dos fatos do diário; quando enche, saem os mais antigos.
function juntaMemoria(longa, fatos) { let t = [longa, ...fatos].filter(Boolean).join(' '); while (t.length > 1500) { const i = t.indexOf('. '); t = i < 0 ? t.slice(-1500) : t.slice(i + 2); } return t; }

// ----- Diário de sessão: ao sair (ou ao voltar depois de meia hora), os turnos jogados viram uma entrada.
function fechaSessao(s) {
  const e = s.sess; s.sess = null; if (!e || e.t < 3) return null;
  const w = mundoDe(s), n = s.sessoes.length ? s.sessoes[s.sessoes.length - 1].n + 1 : 1, fatos = fatosDesde(s, e.f), trecho = emTexto(s.log.slice(-e.l)).slice(-7000);
  s.sessoes.push({ n, em: e.em, t: e.t, c: s.cap, txt: `${fatos.length ? fatos.join(' ') : 'Uma sessão de passos curtos, sem grandes mudanças.'} No fim, ${s.h.nome} estava ${artigo('em', w.lugares[s.lug][0])}, com ${s.h.pv} de vida e ${s.pist} de 3 pistas.` }); if (s.sessoes.length > 60) s.sessoes.shift();
  return { n, pedido: { tipo: 'sessao', anterior: `Herói: ${s.h.nome}. Missão: ${s.miss.obj}. Fatos certos: ${fatos.join(' ')}`.slice(0, 2500), trecho } };
}
const dataBR = em => { const d = new Date(em), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`; };

// ----- Busca em tudo o que a campanha guarda. Todas as palavras precisam aparecer no mesmo item.
function buscaCampanha(s, q) {
  const ps = semAcento(q).split(/\s+/).filter(p => p.length > 1); if (!ps.length) return [];
  const itens = [...s.cartoes.map(c => ['Cartão', `${c.n}: ${c.t}`]), ['Essencial', s.mem.ess], ['Memória longa', s.mem.longa], ...s.missoes.map(m => ['Missão', `${m.n}: ${m.nota}`]), ...conhecidos(s).filter(c => c.nota).map(c => ['Conhecido', `${c.n}: ${c.nota}`]), ...[...s.sessoes].reverse().map(e => [`Sessão ${e.n}`, e.txt]), ...[...s.diario].reverse().map(d => [`Diário, cap. ${d.c}`, d.t]), ...[...s.log].reverse().filter(l => l.k === 'n' || l.k === 'eu').map(l => [l.k === 'eu' ? 'Você' : 'Mestre', l.t])];
  return itens.filter(([, t]) => { const x = semAcento(t); return ps.every(p => x.includes(p)); }).slice(0, 40).map(([onde, t]) => { const i = semAcento(t).indexOf(ps[0]), a = Math.max(0, i - 60); return { onde, t: (a ? '…' : '') + t.slice(a, a + 220) + (t.length > a + 220 ? '…' : '') }; });
}
