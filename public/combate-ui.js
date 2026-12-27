// Tela de combate: abre por cima da conversa enquanto existe s.cena.cb. Só mostra o que o motor já decidiu.
// acoes: { joga(id), escreve(texto), desfaz(), pula(), ficha(), retrato(el), golpe(g), parado() } vêm de index.html.
function PainelLuta(raiz, acoes) {
  const LADOS = [20, 12, 10, 8, 6, 4], CONTORNO = { 20: 'M12 2L21 7V17L12 22L3 17V7Z', 12: 'M12 2L18 4L22 9.5V14.5L18 20L12 22L6 20L2 14.5V9.5L6 4Z', 10: 'M12 2L22 11L12 22L2 11Z', 8: 'M12 2L21 12L12 22L3 12Z', 6: 'M4 4H20V20H4Z', 4: 'M12 3L22 21H2Z' };
  const e = (t, c, ...f) => cria(t, { className: c }, ...f), bt = (c, f, ...x) => { const b = e('button', c, ...x); b.type = 'button'; b.onclick = f; return b; };
  const fundo = e('div', 'cb-fundo'), rod = e('b', ''), vez = e('span', ''), ordem = e('div', 'cb-ordem'), rosto = bt('cb-rosto', acoes.ficha); rosto.setAttribute('aria-label', 'Abrir a ficha');
  const dados = e('div', 'cb-dados', ...LADOS.map(l => { const d = e('i', ''); d.dataset.l = l; d.innerHTML = `<svg viewBox="0 0 24 24"><path d="${CONTORNO[l]}"/><text x="12" y="${l === 4 ? 18.5 : 15.6}" text-anchor="middle">${l}</text></svg>`; return d; })); dados.setAttribute('aria-hidden', 'true');
  const face = e('div', 'cb-face'), conta = e('span', 'cb-conta'), sentenca = e('b', 'cb-sent'), dado = e('div', 'cb-dado', face, sentenca, conta), alvo = e('div', 'cb-alvo'), base = e('div', 'cb-base'), nomeAlvo = e('strong', ''), palco = e('div', 'cb-cena', dados, dado, e('div', 'cb-mini', alvo, base, nomeAlvo));
  const vida = c => { const i = cria('i'), t = e('span', 'cb-pv'), n = e('b', ''), s = e('small', ''), chips = e('span', 'cb-chips'), x = e('div', 'cb-vida ' + c, e('div', '', n, t), e('div', 'barra', i), e('div', '', s, chips)); return { x, i, t, n, s, chips }; }, dele = vida('dele'), minha = vida('minha');
  const narra = e('p', 'cb-narra'), log = cria('ol', { className: 'cb-log', tabIndex: 0 }), botoes = e('div', 'cb-acoes'), campo = cria('input', { maxLength: 300, autocomplete: 'off', placeholder: 'Descreva outra ação...', enterKeyHint: 'send' }), envia = e('button', 'forte'), forma = cria('form', { className: 'cb-outra' }, campo, envia), volta = bt('', acoes.desfaz), pula = bt('', acoes.pula, 'Pular cena'), extra = e('details', 'cb-extra', cria('summary', { textContent: 'Outra ação…' }), forma, e('div', 'linha', volta, pula));
  log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Registro da luta'); botoes.setAttribute('role', 'group'); botoes.setAttribute('aria-label', 'Ações de combate'); narra.setAttribute('aria-live', 'polite'); campo.setAttribute('aria-label', 'Outra ação'); envia.innerHTML = ic('dado'); envia.setAttribute('aria-label', 'Rolar esta ação'); volta.innerHTML = ic('desfazer'); volta.append('Desfazer');
  forma.onsubmit = x => { x.preventDefault(); const t = campo.value.replace(/\s+/g, ' ').trim(); if (!t || preso) return; campo.value = ''; acoes.escreve(t); };
  raiz.append(fundo, e('div', 'cb-topo', rosto, e('div', 'cb-turno', rod, vez), ordem), dele.x, palco, minha.x, narra, log, e('div', 'cb-pe', botoes, extra));
  let preso = false, chave = '', pv = null, corre = null; palco.onclick = () => { if (corre) corre(); };
  // mexe: toca uma animação do inimigo e devolve a espera dela. A respiração fica no desenho; o resto, na caixa.
  let quem = '', parada = null; const mexe = tipo => { if (acoes.parado()) return null; const a = anima1(alvo, quem, tipo); return a && a.finished.catch(() => {}); };
  const usa = l => [...dados.children].forEach(d => d.classList.toggle('usa', +d.dataset.l === l));
  const pinta1 = (v, a, m) => { v.i.style.width = Math.max(0, a) / m * 100 + '%'; v.t.textContent = `${Math.max(0, a)}/${m}`; };
  const chips = (v, l) => { v.chips.textContent = ''; for (const [t, bom] of l) v.chips.append(e('i', bom ? 'bom' : 'mau', t)); };
  function anota1(l) {
    const li = cria('li', { className: l.bom ? 'bom' : 'mau' }); if (l.rod) li.append(e('b', '', `Rodada ${l.rod}`), ' ');
    li.append(l.t + '.'); log.append(li); log.scrollTop = log.scrollHeight;
  }
  function mostraDado(d) { // resultado parado: o mesmo d20 dos cartões da conversa
    const bom = d.quem ? !d.ok : d.ok; dado.className = 'cb-dado tem ' + (bom ? 'bom' : 'mau') + (d.n === 20 || d.n === 1 ? ' crit' : ''); face.innerHTML = acoes.d20(d.n, !bom);
    sentenca.textContent = d.quem ? (d.n === 20 ? 'Crítico em você' : d.ok ? 'Acertou você' : 'Errou você') : d.n === 20 ? 'Crítico!' : d.n === 1 ? 'Falha crítica' : d.titulo === 'Fuga' ? d.ok ? 'Escapou' : 'Não escapou' : d.ok ? 'Acertou' : 'Errou';
    conta.textContent = `${d.van ? `${d.n} e ${d.n2}: ` : ''}${d.n} ${sinal(d.tot - d.n)} = ${d.tot} contra ${d.quem ? 'Defesa' : d.titulo === 'Fuga' ? 'DT' : 'CA'} ${d.dt}`;
  }
  const RESUMO = { For: 'Atacar', Agi: 'Golpe rápido', Men: 'Achar fraqueza', Pre: 'Intimidar', defender: 'Defender', fugir: 'Fugir' };
  function acao(s, o) {
    const c = s.cena, fim = c.t !== 'luta', t = testeDe(s, o), arma = o.a && o.id !== 'fugir' ? armaDoBotao(s, o.id) : '', b = bt('', () => acoes.joga(o.id)), f = c.prep ? fichaChefe(c.ini).c : [];
    b.dataset.id = o.id; b.disabled = preso || !!o.falta; b.innerHTML = o.id === 'defender' ? ic('escudo') : t ? icT(t) : ic(o.i);
    const va = t ? vantagemDe(s, t.a, t.per) : 0, n = t ? sinal(bonus(s, t.a) + ajuste(s, t.a, t.per).v) + (va ? va > 0 ? ' ▲' : ' ▼' : '') : '', sub = fim ? o.d || '' : o.id === 'cura' ? '×' + s.h.cura : o.id === 'defender' ? `Defesa +${GUARDA}` : [n, arma].filter(Boolean).join(' ');
    b.append(e('span', '', fim ? o.l : o.id === 'esp' ? o.l : o.id === 'cura' ? 'Curar' : RESUMO[o.id] || o.l), e('small', '', sub));
    if (!fim) b.setAttribute('aria-label', o.l + (t ? `, teste de ${ATR[t.a]} ${n.slice(0, 3).trim()}${va ? ', com ' + VANTAGEM[va] : ''}` : '') + (arma ? `, com ${arma}` : '')); if (o.a && o.id !== 'fugir' && f.includes(o.a)) { b.classList.add('quebra'); b.setAttribute('aria-label', b.getAttribute('aria-label') + ', quebra o golpe especial'); } if (fim && o.id !== 'poupar') b.classList.add('forte-b');
    return b;
  }
  // Retrato fiel do estado. Durante a animação só os números sobem e descem; no fim, tudo volta a sair daqui.
  function pinta(s, ocupado) {
    const c = s && s.cena, cb = c && c.cb; if (!cb) return fecha(); preso = ocupado; const w = mundoDe(s), h = s.h, k = [s.id, c.ini, cb.ord.heroi, cb.ord.inimigo, s.lug].join(), novo = k !== chave;
    if (novo) { chave = k; fundo.innerHTML = arteLugar(s).replace(/ceuc/g, 'ceuk'); alvo.innerHTML = spriteInimigo(c.ini); alvo.firstChild.setAttribute('preserveAspectRatio', 'xMidYMax meet'); quem = c.ini; alvo.getAnimations && alvo.getAnimations().forEach(a => a.cancel()); parada = acoes.parado() ? null : anima1(alvo.firstChild, quem, 'p'); acoes.retrato(rosto); nomeAlvo.textContent = semArtigo(c.ini); dado.className = 'cb-dado'; usa(20); extra.open = false; log.textContent = ''; narra.textContent = ''; }
    if (raiz.hidden) { raiz.hidden = false; raiz.classList.remove('sai'); document.body.classList.add('em-luta'); acoes.trava(true); }
    raiz.dataset.t = c.t; raiz.classList.toggle('chefe', !!c.chefe); raiz.classList.toggle('prep', !!c.prep && c.t === 'luta'); alvo.classList.toggle('fora', c.t === 'caido'); if (parada) { if (c.t === 'caido') parada.cancel(); else parada.playbackRate = c.fase ? 1.5 : 1; } if (c.t !== 'caido' && alvo.getAnimations) alvo.getAnimations().filter(a => a.id === 'inimigo-tomba').forEach(a => a.cancel());
    rod.textContent = c.t === 'caido' ? 'Vitória' : c.t === 'derrota' ? 'Derrota' : `Rodada ${cb.rod}`; vez.textContent = c.t !== 'luta' ? 'Escolha o que acontece' : ocupado ? 'Resolvendo...' : 'Seu turno';
    const eu = e('span', 'eu' + (c.t === 'luta' && !ocupado ? ' vez' : ''), e('i', 'cb-ret'), e('b', '', cb.ord.heroi)), el = e('span', 'el', e('i', 'cb-ret'), e('b', '', cb.ord.inimigo)); acoes.retrato(eu.firstChild); el.firstChild.innerHTML = spriteInimigo(c.ini); ordem.textContent = ''; ordem.append(...(cb.pri === 'heroi' ? [eu, el] : [el, eu])); ordem.setAttribute('role', 'img'); ordem.setAttribute('aria-label', `Iniciativa: ${h.nome} ${cb.ord.heroi}, ${c.ini} ${cb.ord.inimigo}`);
    dele.n.textContent = artigo('O', c.ini); dele.s.textContent = `CA ${cb.ca + (cb.inimigo.defende ? 2 : 0)} · ${JEITOS[cb.jeito].n}`; pinta1(dele, c.pv, c.max); chips(dele, [...(c.prep ? [['Prepara golpe especial', 0]] : []), ...(cb.inimigo.defende ? [['Defendendo', 0]] : []), ...(cb.inimigo.sangra ? [[`${nomeSangra(s)} ${cb.inimigo.sangra}`, 1]] : [])]);
    minha.n.textContent = h.nome; minha.s.textContent = `Defesa ${defesa(s)}`; pinta1(minha, h.pv, h.max); chips(minha, [...(c.zonzo ? [['Sem equilíbrio', 0]] : []), ...(cb.foco ? [['Lendo o golpe', 1]] : []), ...(cb.heroi.sangra ? [[`${nomeSangra(s)} ${cb.heroi.sangra}`, 0]] : [])]);
    if (!ocupado) {
      pv = [h.pv, c.pv]; const ls = s.log.slice(inicioLuta(s) + 1); log.textContent = ''; linhasRegistro(ls).slice(-60).forEach(anota1); const ult = ls.map(l => l.k).lastIndexOf('eu'), n = ls.slice(ult + 1).filter(l => l.k === 'n'); narra.textContent = n.map(l => l.t).join(' '); const d = ls.filter(l => l.d).pop(); if (d && !dado.classList.contains('tem')) mostraDado(d.d);
    }
    const foco = raiz.contains(document.activeElement) && document.activeElement.dataset.id, o = opcoes(s), acha = i => o.find(x => x.id === i), falta = (i, l, k) => acha(i) || { id: i, l, i: k, falta: 1 };
    const l = c.t === 'luta' ? [...['For', 'Agi', 'Men', 'Pre', 'esp', 'defender'].map(acha).filter(Boolean), falta('cura', `Usar ${w.cura}`, 'curar'), falta('fugir', 'Fugir', 'fugir')] : o;
    botoes.textContent = ''; botoes.append(...l.map(x => acao(s, x))); extra.hidden = c.t !== 'luta' && !s.ant; forma.hidden = c.t !== 'luta'; extra.firstChild.textContent = c.t === 'luta' ? 'Outra ação…' : 'Mais'; campo.disabled = envia.disabled = pula.disabled = ocupado; volta.disabled = ocupado || !s.ant; if (foco) { const b = botoes.querySelector(`[data-id="${foco}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  function fecha() {
    if (raiz.hidden) return; chave = ''; pv = null; document.body.classList.remove('em-luta'); acoes.trava(false); if (acoes.parado()) { raiz.hidden = true; return; }
    raiz.classList.add('sai'); setTimeout(() => { if (raiz.classList.contains('sai')) { raiz.hidden = true; raiz.classList.remove('sai'); } }, 320);
  }
  // Toca as linhas novas: dado, sentença, golpe e barras. vivo() diz se o turno ainda vale; um toque na cena adianta tudo.
  async function anima(s, linhas, vivo) {
    let pressa = acoes.parado(), dd = null; const corrida = new Promise(ok => { corre = () => { pressa = true; ok(); }; }), pausa = ms => pressa ? null : Promise.race([new Promise(ok => setTimeout(ok, ms)), corrida]);
    const m = [s.h.max, (s.cena.cb && s.cena.max) || +dele.t.textContent.split('/')[1] || 1], muda = l => { let x; if (/^Você perde (\d+) de vida/.test(l.t)) return [0, -RegExp.$1]; if (x = /^(?:Você recupera|O embalo devolve) (\d+) de vida|^O ritual cobra (\d+)/.exec(l.t)) return [0, x[1] ? +x[1] : -x[2]]; if (x = / (perde|recupera) (\d+) de vida\.$/.exec(l.t)) return [1, x[1] === 'perde' ? -x[2] : +x[2]]; return null; };
    if (!pv) { const t = linhas.map(muda).filter(Boolean); pv = [0, 1].map(k => Math.min(m[k], [s.h.pv, s.cena.pv || 0][k] - t.filter(x => x[0] === k).reduce((a, x) => a + x[1], 0))); }
    pinta1(minha, pv[0], m[0]); pinta1(dele, pv[1], m[1]); narra.textContent = '';
    for (const l of linhas) {
      if (!vivo() || l.k === 'fimluta') break;
      if (l.d) {
        dd = l.d; vez.textContent = dd.quem ? `Vez ${artigo('de', dd.quem)}` : 'Seu turno'; ordem.querySelectorAll('span').forEach(x => x.classList.toggle('vez', x.classList.contains(dd.quem ? 'el' : 'eu'))); usa(20);
        if (!pressa) { const cv = cria('canvas', { width: 260, height: 260 }); dado.className = 'cb-dado tem rola'; sentenca.textContent = dd.titulo; conta.textContent = dd.quem ? `ataca contra Defesa ${dd.dt}` : `d20 ${sinal(dd.tot - dd.n)} contra ${dd.titulo === 'Fuga' ? 'DT' : 'CA'} ${dd.dt}`; face.textContent = ''; face.append(cv); await Promise.race([rolaD20(cv, dd.n, { ms: dd.quem ? 850 : 1100, cor: (dd.quem ? !dd.ok : dd.ok) ? 'ouro' : 'ferro' }), corrida]); }
        if (!vivo()) break; mostraDado(dd); linhasRegistro([l]).forEach(anota1);
        const gesto = pressa ? null : dd.quem ? mexe(semAcento(dd.titulo) === semAcento(fichaChefe(dd.quem).f) ? 'e' : 'a') : !dd.ok && dd.titulo !== 'Fuga' ? mexe('esquiva') : null;
        await (gesto ? Promise.race([gesto, corrida]) : pausa(520)); continue;
      }
      if (l.k === 'n') { narra.textContent = l.t; continue; }
      const x = muda(l); if (l.k !== 'eu' && l.k !== 'cap') if (!x || /:/.test(l.t)) linhasRegistro([l]).forEach(anota1);
      if (x) { const [q, v] = x; pv[q] = Math.max(0, Math.min(m[q], pv[q] + v)); if (v < 0 && !/cobra|:/.test(l.t)) { usa(q ? 6 : 4); if (!pressa) await acoes.golpe({ em: q ? 'ele' : 'eu', n: -v, d: dd }); if (!vivo()) break; const u = log.lastElementChild; if (u && !/dano|vida/.test(u.textContent)) u.append(` Dano ${-v}.`); } pinta1(q ? dele : minha, pv[q], m[q]); if (v < 0 && q && !pressa) { const m1 = mexe(pv[1] ? 'leva' : 'tomba'); if (m1) await Promise.race([m1, corrida]); } await pausa(260); }
      else if (l.k === 'ruim' || l.k === 'ok') { const g = pressa ? null : /^Golpe especial a caminho/.test(l.t) ? mexe('prepara') : /^Segunda fase/.test(l.t) ? mexe('fase') : null; await (g ? Promise.race([g, corrida]) : pausa(420)); }
    }
    corre = null;
  }
  return { pinta, anima, espera: () => { narra.textContent = 'O mestre está narrando...'; } };
}
