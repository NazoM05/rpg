// Componentes de voz: NarrationPlayer, AutoNarrateToggle, VoiceRecorderButton, VoiceSettingsModal e Aviso.
// Só cuidam da tela; quem fala e ouve são os serviços de voz.js. Usam cria() e ic() de index.html.
const PREFS_VOZ = { auto: false, estilo: 'epico', vel: 1, voz: '', motorVoz: 'auto', motorFala: 'auto', enviarSozinho: false };
function guardaPrefs() {
  let p = Object.assign({}, PREFS_VOZ); try { Object.assign(p, JSON.parse(localStorage.getItem('voz:prefs'))); } catch { /* sem armazenamento: valem só nesta visita */ }
  if (!Object.keys(ESTILOS_VOZ).includes(p.estilo)) p.estilo = 'epico'; if (!VELOCIDADES.includes(p.vel)) p.vel = 1;
  return { le: () => p, muda(x) { p = Object.assign({}, p, x); try { localStorage.setItem('voz:prefs', JSON.stringify(p)); } catch { /* idem */ } } };
}
const tempo = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

function Aviso(el) {
  let some = 0; const fecha = () => { clearTimeout(some); el.hidden = true; };
  return { fecha, mostra(titulo, texto, acao) {
    clearTimeout(some); el.textContent = ''; el.append(cria('div', {}, cria('b', { textContent: titulo }), texto), cria('div', { className: 'linha' }, ...(acao ? [cria('button', { type: 'button', className: 'forte', textContent: acao[0], onclick: () => { fecha(); acao[1](); } })] : []), cria('button', { type: 'button', textContent: 'Fechar', onclick: fecha })));
    el.hidden = false; if (!acao) some = setTimeout(fecha, 12000);
  } };
}

// Uma linha no topo do cartão do Mestre: tocar/pausar, progresso e velocidade.
let nPlayer = 0;
function NarrationPlayer({ tts, prefs, texto, aoMudarVel }) {
  const id = 'n' + ++nPlayer, barra = cria('i'), estado = cria('span', { className: 'np-t' });
  const vel = cria('button', { type: 'button', className: 'np-v', onclick: () => { prefs.muda({ vel: VELOCIDADES[(VELOCIDADES.indexOf(prefs.le().vel) + 1) % VELOCIDADES.length] }); aoMudarVel(); } });
  const b = cria('button', { type: 'button', className: 'np-b', onclick: () => { const e = tts.estado(); if (e.id !== id) tts.toca(id, texto()); else if (e.fase === 'pausado') tts.retoma(); else tts.pausa(); } });
  const el = cria('div', { className: 'np' }, b, cria('div', { className: 'np-p' }, barra), estado, vel); el.id = id;
  el.pinta = e => {
    const meu = e.id === id, f = meu ? e.fase : 'parado', ativo = f === 'tocando' || f === 'gerando';
    if (el.dataset.f !== f) { el.dataset.f = f; b.innerHTML = ic(ativo ? 'pausa' : 'som'); b.setAttribute('aria-label', ativo ? 'Pausar narração' : f === 'pausado' ? 'Continuar narração' : 'Ouvir narração'); estado.textContent = f === 'gerando' ? 'Gerando narração...' : ''; }
    barra.style.width = (meu ? e.progresso * 100 : 0) + '%';
    const v = String(prefs.le().vel).replace('.', ',') + 'x'; if (vel.textContent !== v) { vel.textContent = v; vel.setAttribute('aria-label', 'Velocidade ' + v); }
  };
  el.item = () => ({ id, texto: texto() }); el.pinta(tts.estado());
  return el;
}

function AutoNarrateToggle(b, { prefs, tts }) {
  const pinta = () => { const l = prefs.le().auto; b.setAttribute('aria-pressed', l); b.innerHTML = ic(l ? 'som' : 'mudo'); b.append(cria('span', { textContent: 'Auto-Narrar' })); b.setAttribute('aria-label', 'Auto-Narrar'); b.title = 'Auto-Narrar: ' + (l ? 'ligado' : 'desligado'); };
  b.onclick = () => { prefs.muda({ auto: !prefs.le().auto }); if (!prefs.le().auto) tts.para(); pinta(); }; pinta(); return pinta;
}

// Toque curto liga e desliga; segurar grava enquanto o dedo estiver no botão.
function VoiceRecorderButton({ botao, faixa, form, stt, antes }) {
  const onda = cria('div', { className: 'onda' }, ...Array.from({ length: 22 }, () => cria('i'))), relogio = cria('b'), txt = cria('span'), niveis = Array(22).fill(0);
  faixa.append(cria('span', { className: 'ponto' }), relogio, onda, txt, cria('button', { type: 'button', textContent: 'Cancelar', onclick: () => stt.cancela() }));
  let t0 = 0, iniciou = false, fase = '';
  const comeca = () => { antes(); stt.grava(); };
  botao.addEventListener('pointerdown', e => { if (e.button) return; t0 = Date.now(); iniciou = stt.estado().fase === 'parado'; if (iniciou) comeca(); });
  botao.addEventListener('pointerup', () => { if (t0 && (!iniciou || Date.now() - t0 > 600)) stt.termina(); t0 = 0; });
  botao.addEventListener('pointercancel', () => { t0 = 0; });
  botao.addEventListener('contextmenu', e => e.preventDefault());
  botao.addEventListener('click', e => { if (e.detail === 0) { if (stt.estado().fase === 'parado') comeca(); else stt.termina(); } }); // teclado e leitor de tela
  stt.assina(e => {
    if (e.fase !== fase) {
      fase = e.fase; form.dataset.voz = fase; faixa.hidden = fase === 'parado'; niveis.fill(0);
      botao.innerHTML = ic(fase === 'gravando' ? 'parar' : 'mic'); botao.disabled = fase === 'transcrevendo';
      botao.setAttribute('aria-label', fase === 'gravando' ? 'Terminar gravação' : 'Falar a sua ação');
      txt.textContent = fase === 'transcrevendo' ? 'Transcrevendo...' : fase === 'pedindo' ? 'Aguardando o microfone...' : '';
    }
    relogio.textContent = fase === 'gravando' ? tempo(e.segundos) : '';
    if (fase === 'gravando') { niveis.push(e.nivel); niveis.shift(); [...onda.children].forEach((x, i) => { x.style.transform = `scaleY(${.12 + niveis[i] * .88})`; }); }
  });
}

function VoiceSettingsModal({ el, prefs, tts, vozes, servidor, aoMudar }) {
  const corpo = cria('div'); el.append(cria('h2', { textContent: 'Voz e narração' }), corpo);
  const liga = (id, rotulo, dica, chave) => cria('label', { className: 'liga' }, cria('span', {}, rotulo, cria('small', { textContent: dica })), cria('input', { type: 'checkbox', id, checked: prefs.le()[chave], onchange: e => muda({ [chave]: e.target.checked }) }));
  const lista = (id, rotulo, chave, ops) => { const s = cria('select', { id, onchange: () => muda({ [chave]: s.value }) }, ...ops.map(([v, t]) => cria('option', { value: v, textContent: t }))); s.value = prefs.le()[chave]; if (s.selectedIndex < 0) s.selectedIndex = 0; return cria('label', {}, rotulo, s); };
  const muda = x => { prefs.muda(x); aoMudar(); tts.ajusta(); };
  const pinta = () => {
    const srv = servidor(), p = prefs.le(), v = vozes(); corpo.textContent = '';
    corpo.append(
      cria('fieldset', {}, cria('legend', { textContent: 'Estilo da voz' }), cria('div', { className: 'esc' }, ...Object.entries(ESTILOS_VOZ).map(([k, e]) => cria('label', {}, cria('input', { type: 'radio', name: 'estilo', id: 'estilo-' + k, checked: p.estilo === k, onchange: () => muda({ estilo: k }) }), ' ' + e.n, cria('small', { textContent: e.d }))))),
      cria('button', { type: 'button', textContent: 'Ouvir exemplo', style: 'width:100%', onclick: () => tts.toca('exemplo', 'A porta da taverna range. Lá dentro, todos param de falar e olham para você.') }),
      liga('cfg-auto', 'Auto-Narrar', 'Lê cada nova resposta do Mestre', 'auto'), liga('cfg-envia', 'Enviar automaticamente ao parar de falar', 'Sem isso, você confere o texto antes', 'enviarSozinho'),
      lista('cfg-vel', 'Velocidade', 'vel', VELOCIDADES.map(x => [x, String(x).replace('.', ',') + 'x'])),
      lista('cfg-motor', 'Voz do Mestre', 'motorVoz', [['auto', srv.voz ? 'Realista' : 'Do aparelho (a realista não está ligada)'], ['servidor', 'Só a realista (sem voz quando a cota acabar)'], ['navegador', 'Só a do aparelho']]),
      ...(v.length ? [lista('cfg-voz', 'Voz do aparelho', 'voz', [['', 'Automática'], ...v.map(x => [x.voiceURI, x.name])])] : []),
      lista('cfg-fala', 'Microfone', 'motorFala', [['auto', srv.transcricao ? 'Transcrição do jogo' : 'Do navegador'], ['navegador', 'Só a do navegador']]),
      cria('p', { className: 'dica', textContent: 'A voz realista tem uma cota grátis por dia. Quando acaba, entra a do aparelho, que no iPhone costuma soar robótica. A voz realista envia o texto do Mestre, e a transcrição envia a sua gravação, para um serviço de IA (Google ou Microsoft). O jogo não guarda os áudios.' }),
      cria('button', { type: 'button', className: 'forte', textContent: 'Fechar', style: 'width:100%', onclick: () => { tts.para(); fecha(el); } }));
  };
  el.querySelector('h2').id = 'vt';
  corpo.addEventListener('change', e => { if (e.target.id === 'cfg-vel') muda({ vel: Number(e.target.value) }); });
  return { abre() { pinta(); mostra(el); } };
}
