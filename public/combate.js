// Combate por turnos: iniciativa, rodadas, condições, defesa, comportamento do inimigo e fim da luta.
// Tudo é decidido aqui e em motor.js; a IA só recebe o resultado pronto (pedidoLuta) e narra.
// Estado em s.cena.cb. Luta salva antes desta versão não tem cb e termina na conversa, como começou.
const JEITOS = {
  agressivo: { n: 'Agressivo', ca: -1, dano: 1 }, defensivo: { n: 'Defensivo', ca: 1, dano: 0 }, covarde: { n: 'Covarde', ca: 0, dano: 0 }, chefe: { n: 'Chefe', ca: 0, dano: 0 },
};
const JEITO_DE = {
  defensivo: ['cavaleiro oco', 'bruxa do junco', 'cobrador de ossos', 'homem do espelho', 'noiva do 7º andar', 'minerador vazio', 'vaqueiro de ferro', 'coronel empalhado', 'gigante de coral', 'corsário de bronze', 'vigia repetido'],
  covarde: ['bandido da fita vermelha', 'camareiro torcido', 'agente da Companhia', 'jagunço sem sombra', 'saqueador da maré', 'entregador sem pedido'],
};
// Inimigo criado pelo jogador: o nome decide, sempre do mesmo jeito.
function jeitoDe(nome, chefe) {
  if (chefe) return 'chefe'; const n = semArtigo(nome); for (const k in JEITO_DE) if (JEITO_DE[k].includes(n)) return k;
  return INIMIGOS[n] ? 'agressivo' : ['agressivo', 'defensivo', 'covarde'][[...n].reduce((x, l) => x + l.charCodeAt(0), 0) % 3];
}
const DEFENDE = ['Você firma os pés, fecha a guarda e deixa que venha.', 'Você para de atacar e passa a ler cada movimento do outro lado.', 'Você recua meio passo e cobre o que importa.'];
const INI_RECUA = ['{O:ini} recua, fecha a guarda e espera o seu próximo passo.', '{O:ini} para de avançar e se protege, medindo a distância.'];
const INI_FOGE = ['{O:ini} olha para você, olha para a saída e escolhe a saída.', 'A coragem {de:ini} acaba antes da luta. Quando você avança, já não há ninguém ali.'];
const DERROTA = ['Suas pernas cedem. O chão chega mais perto do que devia, e tudo fica longe.', 'O último golpe tira o som do mundo. Você cai sem ouvir a própria queda.', 'Você tenta ficar de pé mais uma vez. Desta vez, o corpo não obedece.'];
const FERIDA = 2, GUARDA = 4, LEITURA = 2; // rodadas de sangramento, bônus na Defesa ao defender e bônus no teste seguinte
const nomeSangra = s => ((s.limites || {}).evitar || []).includes('sangue') ? 'Enfraquecido' : 'Sangrando';

function iniciaCombate(s) {
  const c = s.cena, jeito = jeitoDe(c.ini, c.chefe), a = rola20(s), ma = bonus(s, 'Agi') + ajuste(s, 'Agi', '').v, b = rola20(s), mb = 1 + Math.floor(s.cap / 3), eu = a + ma >= b + mb;
  c.cb = { rod: 1, pri: eu ? 'heroi' : 'inimigo', ord: { heroi: a + ma, inimigo: b + mb }, jeito, ca: cdDe(s) + JEITOS[jeito].ca, heroi: {}, inimigo: {}, foco: 0, folga: 0, deu: 0, levou: 0 };
  diz(s, `Iniciativa: você ${a + ma}, ${c.ini} ${b + mb}. ${eu ? 'Você começa' : artigo('O', c.ini) + ' começa'}.`, 'ganho');
  if (!eu) vezDoInimigo(s, 0, true);
}
// Vez inteira do inimigo. O golpe em si continua em ataque(), com as regras de chefe.
function vezDoInimigo(s, extra = 0, abre = false) {
  const c = s.cena, cb = c.cb; if (cb.pri === 'inimigo' && !abre) cb.rod++;
  if (cb.inimigo.atordoa) { cb.inimigo.atordoa = 0; diz(s, `${artigo('O', c.ini)} fica sem reação e perde a vez.`, 'ok'); }
  else if (cb.jeito === 'covarde' && c.pv <= c.max * .3 && rnd(2)) { fala(s, 'iniFoge', INI_FOGE); fimLuta(s, 'o inimigo fugiu', 8); xp(s, 8); return local(s); }
  else if (cb.jeito === 'defensivo' && c.pv < c.max && !abre && rnd(4) === 0) { cb.inimigo.defende = 1; fala(s, 'iniRecua', INI_RECUA); diz(s, `${artigo('O', c.ini)} se defende: +2 na CA contra o seu próximo golpe.`, 'ruim'); }
  else ataque(s, extra, false, true);
  if (s.cena === c && c.t === 'luta') fimRodada(s);
}
// Fim da vez do inimigo: a guarda do herói abaixa e as feridas cobram.
function fimRodada(s) {
  const c = s.cena, cb = c.cb, v = 1 + Math.floor(s.cap / 4); cb.heroi.defende = 0;
  if (cb.inimigo.sangra) { cb.inimigo.sangra--; c.pv = Math.max(0, c.pv - v); cb.deu += v; diz(s, `${nomeSangra(s)}: ${c.ini} perde ${v} de vida.`, 'ok'); if (!c.pv) { c.t = 'caido'; return fala(s, 'caiu', T.caiu); } const f = chefeDe(s); if (f) viraFase(s, f); }
  if (cb.heroi.sangra) { cb.heroi.sangra--; if (dano(s, v)) return; }
  if (cb.pri === 'heroi') cb.rod++;
}
// O inimigo perdeu a vez por outro motivo, como o golpe especial quebrado.
function pulaVez(s) { const c = s.cena; if (!c.cb || c.t !== 'luta') return; if (c.cb.pri === 'inimigo') c.cb.rod++; fimRodada(s); }
function fimLuta(s, como, exp = 0) {
  const c = s.cena, cb = c.cb; if (!cb) return; c.cb = null;
  const t = `Combate contra ${c.ini}: ${como}, em ${cb.rod} ${cb.rod > 1 ? 'rodadas' : 'rodada'}. Dano causado ${cb.deu}, sofrido ${cb.levou}.${exp ? ` +${exp} de experiência.` : ''}`;
  s.log.push({ k: 'fimluta', t }); anota(s, t);
}
// ----- Derrota: quem decide como a história continua é o jogador.
const opcoesDerrota = s => [
  { id: 'resgate', l: 'Ser resgatado', i: 'ajudar', d: `${artigo('O', mundoDe(s).npcs[s.miss.npc][0])} tira você dali. Custa um terço do dinheiro, e você acorda com metade da vida.` },
  { id: 'captura', l: 'Acordar capturado', i: 'esconder', d: 'Você perde metade do dinheiro e acorda com um terço da vida e a tensão alta. Em troca, ouve algo que não devia: +1 pista.' },
  { id: 'recomeca', l: 'Recomeçar o capítulo', i: 'descansar', d: 'Vida cheia e mesma missão, mas as pistas deste capítulo voltam a zero.' },
];
function saiDaDerrota(s, id) {
  const w = mundoDe(s), h = s.h, r = s.relogios.find(r => r.cap), n = s.miss.npc; fimLuta(s, 'derrota'); s.lug = rnd(w.lugares.length); local(s);
  if (id === 'resgate') { h.pv = Math.ceil(h.max / 2); s.rel[n] = (s.rel[n] || 0) + 1; diz(s, `Mãos conhecidas puxam você pelos ombros. Quando a dor deixa, você reconhece o rosto: é ${w.npcs[n][0]}. "Você me deve uma."`); if (h.ouro > 2) ouro(s, -Math.floor(h.ouro / 3)); if (r && r.v < r.t - 1) avancaRelogio(s, r, 1); }
  else if (id === 'captura') { h.pv = Math.ceil(h.max / 3); mudaTensao(s, 3); diz(s, 'Você acorda com os pulsos amarrados. Do outro lado da parede, conversam como se você não estivesse ali. Quando as vozes se afastam, o nó já está frouxo.'); if (h.ouro > 1) ouro(s, -Math.floor(h.ouro / 2)); pista(s); }
  else { h.pv = h.max; s.pist = 0; s.tensao = 2; if (r) r.v = 0; diz(s, `A história volta à primeira linha do capítulo. A missão é a mesma: ${s.miss.obj[0].toLowerCase() + s.miss.obj.slice(1)}. Desta vez, você sabe o que espera.`); diz(s, 'Pistas do capítulo: 0 de 3', 'ruim'); }
  anota(s, { resgate: `Caiu em combate e foi resgatado por ${w.npcs[n][0]}`, captura: 'Caiu em combate, foi capturado e escapou', recomeca: 'Caiu em combate e recomeçou o capítulo' }[id]);
}

// ----- Registro da luta. Sai do histórico de dados da campanha: nada é guardado duas vezes.
const DANO_EM = /^(Você|.+?) perde (\d+) de vida\.$/, sinal = n => (n < 0 ? '−' : '+') + Math.abs(n);
function linhasRegistro(linhas) {
  const r = []; let dado = null;
  for (const l of linhas) {
    if (l.d) { const d = l.d; dado = { rod: d.rod || 0, bom: d.quem ? !d.ok : d.ok, t: `${d.quem ? `${artigo('O', d.quem)}: ${d.titulo}` : 'Você: ' + d.titulo + (d.usando ? ` (${d.usando})` : '')}. d20 (${d.n}${d.van ? `, ${VANTAGEM[d.van]} com ${d.n2}` : ''}) ${sinal(d.tot - d.n)} = ${d.tot} contra ${d.quem ? 'Defesa' : d.titulo === 'Fuga' ? 'DT' : 'CA'} ${d.dt}, ${d.n === 20 ? 'crítico' : d.n === 1 ? 'falha crítica' : d.ok ? 'acertou' : 'errou'}`, dono: d.quem ? 'Você' : 'ele' }; r.push(dado); continue; }
    if (!['ok', 'ruim', 'ganho'].includes(l.k)) continue;
    const m = DANO_EM.exec(l.t); if (m && dado && (m[1] === 'Você') === (dado.dono === 'Você') && !/:/.test(m[1])) { dado.t += `, dano ${m[2]}`; dado = null; continue; }
    r.push({ rod: 0, bom: l.k !== 'ruim', t: l.t.replace(/\.$/, '') });
  }
  return r.map(({ rod, bom, t }) => ({ rod, bom, t }));
}
const inicioLuta = s => { for (let i = s.log.length - 1; i >= 0; i--) if (s.log[i].k === 'ini') return i; return 0; };
// O que a IA recebe depois de uma ação escrita: o desfecho pronto, sem nada para decidir.
function pedidoLuta(s, linhas, acao) {
  const w = mundoDe(s), c = s.cena, h = s.h, ini = (linhas.find(l => l.d && l.d.quem) || { d: {} }).d.quem || c.ini || 'o inimigo';
  return { acao, fatos: linhasRegistro(linhas).map(x => x.t).join('\n').slice(0, 1500), mundo: `${w.nome}. ${w.desc}`, lugar: w.lugares[s.lug].join(': '), heroi: `${h.nome}, ${CLASSES[h.classe].n}`, inimigo: ini,
    situacao: { heroi: c.t === 'derrota' ? 'caiu, sem sentidos' : h.pv < h.max * .35 ? 'muito ferido, de pé' : 'de pé', inimigo: c.t === 'caido' ? 'caiu, ainda respira' : c.t === 'luta' ? c.pv < c.max * .35 ? 'muito ferido, de pé' : 'de pé' : 'fora da luta' },
    limites: { evitar: s.limites.evitar.map(k => LIMITES[k][0]), outros: s.limites.livre, tom: TONS[s.limites.tom] } };
}
// Troca a narração pronta do turno pela da IA. Os números, os dados e o resultado ficam como estavam.
function trocaNarracao(s, linhas, texto) {
  const t = typeof texto === 'string' ? texto.trim().slice(0, 700) : '', ns = linhas.filter(l => l.k === 'n' && s.log.includes(l)); if (!t || /\d/.test(t) || !ns.length) return false;
  ns[0].t = t; s.log = s.log.filter(l => !ns.slice(1).includes(l)); return true;
}
