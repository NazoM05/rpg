// Serviços de voz, sem nada de tela. Os componentes estão em voz-ui.js.
//   useTextToSpeech({ motores }) -> toca, pausa, para, fila, velocidade...
//   useSpeechToText({ transcreve }) -> grava, termina, cancela, tentaDeNovo
// Para plugar outra API de voz, basta criar um motor com { nome, disponivel(), fala(texto, opções), para() }.

const ESTILOS_VOZ = {
  epico: { n: 'Narrador épico', d: 'Grave e firme', tom: .94, ritmo: 1 },
  misterioso: { n: 'Misterioso', d: 'Baixo e tenso', tom: .9, ritmo: .93 },
  calmo: { n: 'Calmo', d: 'Suave e sem pressa', tom: 1, ritmo: .96 },
};
const VELOCIDADES = [1, 1.25, 1.5];

// Estado mínimo observável, no papel que um hook teria em React.
function criaEstado(inicial) {
  let e = inicial; const ouvintes = [];
  return { le: () => e, muda: p => { e = Object.assign({}, e, p); ouvintes.forEach(f => f(e)); }, assina: f => { ouvintes.push(f); f(e); } };
}

// Frases curtas: o Chrome corta falas longas, e pausar vira "voltar ao começo da frase", que funciona em todo aparelho.
function partesDaFala(texto) {
  const partes = [];
  for (const frase of String(texto).replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]*["”']*\s*/g) || []) {
    let r = frase;
    while (r.length > 180) { const i = r.lastIndexOf(' ', 180), c = i > 0 ? i + 1 : 180; partes.push(r.slice(0, c)); r = r.slice(c); }
    // Frases curtas vão juntas: falar uma por vez abre um buraco entre elas e soa como robô.
    const u = partes.length - 1; if (u >= 0 && partes[u].length + r.length <= 180) partes[u] += r; else if (r.trim()) partes.push(r);
  }
  return partes;
}

// ----- Motor grátis: a voz do próprio aparelho.
function motorNavegador() {
  const s = window.speechSynthesis; let vez = 0, relogio = null, espera = 0;
  // Vozes neurais e aprimoradas primeiro. As sintéticas do iPhone (Eloquence) por último: só quando não há outra.
  const nota = v => (/BR/i.test(v.lang) ? 10 : 0) + (/natural|neural|premium|enhanced|aprimorad|siri/i.test(v.name + v.voiceURI) ? 4 : 0) + (/google|online/i.test(v.name) ? 2 : 0) - (sintetica(v) ? 8 : 0);
  const sintetica = v => /eloquence/i.test(v.voiceURI) || /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|vov[oó]|vov[oô])\b/i.test(v.name);
  const vozes = () => s ? s.getVoices().filter(v => /^pt/i.test(v.lang)).sort((a, b) => nota(b) - nota(a)) : [];
  const para = () => { vez++; clearInterval(relogio); clearTimeout(espera); if (s) s.cancel(); };
  return {
    nome: 'navegador', vozes, para, disponivel: () => !!s,
    fala(texto, { estilo, vel, voz, inicio, aoTocar, aoProgresso, aoFim, aoErro }) {
      para(); const minha = vez, e = ESTILOS_VOZ[estilo], partes = partesDaFala(texto), total = partes.join('').length || 1;
      let i = 0, feito = 0; while (i < partes.length - 1 && (feito + partes[i].length) / total <= inicio) feito += partes[i++].length;
      const proxima = () => {
        if (minha !== vez) return; clearInterval(relogio);
        if (i >= partes.length) return aoFim();
        const p = partes[i], u = new SpeechSynthesisUtterance(p), v = vozes(); u.lang = 'pt-BR'; u.voice = v.find(x => x.voiceURI === voz) || v[0] || null; u.pitch = u.voice && sintetica(u.voice) ? 1 : e.tom; u.rate = e.ritmo * vel;
        let comecou = 0, marca = 0;
        u.onstart = () => { if (minha !== vez) return; clearTimeout(espera); comecou = Date.now(); aoTocar(); clearInterval(relogio); relogio = setInterval(() => { if (!marca) aoProgresso((feito + Math.min(p.length, (Date.now() - comecou) / 1000 * 14 * u.rate)) / total); }, 200); };
        u.onboundary = x => { if (minha === vez) { marca = 1; aoProgresso((feito + x.charIndex) / total); } };
        u.onend = () => { if (minha !== vez) return; feito += p.length; i++; aoProgresso(feito / total); proxima(); };
        u.onerror = x => { if (minha !== vez) return; clearInterval(relogio); clearTimeout(espera); vez++; aoErro(x.error === 'not-allowed' ? 'bloqueado' : 'falhou'); };
        // Sem voz instalada ou com som bloqueado, alguns navegadores não avisam nada: desiste em 4 s.
        clearTimeout(espera); espera = setTimeout(() => { if (minha === vez) { para(); aoErro(v.length ? 'bloqueado' : 'falhou'); } }, 4000);
        window.falaAtual = u; s.speak(u); // a referência global evita que o Safari descarte a fala no meio
      };
      setTimeout(proxima, 0);
    },
  };
}

// ----- Motor de voz realista: o servidor fala com ElevenLabs ou OpenAI em /api/voz.
function motorServidor({ rota = 'api/voz', disponivel }) {
  // volta: sem cota, só pergunta de novo depois de alguns minutos
  let vez = 0, volta = 0; const som = new Audio(), guarda = new Map();
  const para = () => { vez++; som.pause(); };
  return {
    nome: 'servidor', disponivel: () => disponivel() && Date.now() > volta, para, som,
    async fala(texto, { estilo, vel, inicio, aoTocar, aoProgresso, aoFim, aoErro }) {
      para(); const minha = vez, chave = estilo + '|' + texto;
      try {
        let url = guarda.get(chave);
        if (!url) {
          const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto, estilo }) });
          if (r.status === 429) volta = Date.now() + 3e5;
          if (!r.ok) throw Error('voz ' + r.status);
          url = URL.createObjectURL(await r.blob()); guarda.set(chave, url);
          if (guarda.size > 20) { const [k, u] = guarda.entries().next().value; URL.revokeObjectURL(u); guarda.delete(k); }
        }
        if (minha !== vez) return;
        som.src = url; som.onloadedmetadata = () => { som.playbackRate = vel; if (inicio && isFinite(som.duration)) som.currentTime = inicio * som.duration; };
        som.ontimeupdate = () => { if (minha === vez && som.duration) aoProgresso(som.currentTime / som.duration); };
        som.onended = () => { if (minha === vez) aoFim(); };
        await som.play(); if (minha === vez) aoTocar();
      } catch (e) { if (minha === vez) aoErro(e.name === 'NotAllowedError' ? 'bloqueado' : 'falhou'); }
    },
  };
}

// Tenta os motores na ordem recebida; se um falha, passa para o próximo.
function useTextToSpeech({ motores, prefs, aoErro, aoTrocar = () => {} }) {
  const est = criaEstado({ id: null, fase: 'parado', progresso: 0 }); let texto = '', fila = [], atual = null;
  const para = () => { fila = []; if (atual) atual.para(); est.muda({ id: null, fase: 'parado', progresso: 0 }); };
  function comeca(inicio) {
    const p = prefs(), id = est.le().id, usaveis = motores.filter(m => m.disponivel() && (p.motorVoz === 'auto' || m.nome === p.motorVoz));
    const tenta = k => {
      const m = usaveis[k]; if (!m) { para(); return aoErro('falhou'); }
      if (atual) atual.para(); atual = m; est.muda({ fase: 'gerando', progresso: inicio }); if (m.nome === 'navegador' && p.motorVoz === 'auto') aoTrocar();
      m.fala(texto, { estilo: p.estilo, vel: p.vel, voz: p.voz, inicio,
        aoTocar: () => est.muda({ fase: 'tocando' }), aoProgresso: v => est.muda({ progresso: Math.max(0, Math.min(1, v)) }),
        aoFim: () => { est.muda({ id: null, fase: 'parado', progresso: 0 }); const f = fila.shift(); if (f) toca(f.id, f.texto, true); },
        aoErro: q => { if (q === 'bloqueado') { est.muda({ fase: 'pausado' }); fila = []; aoErro('bloqueado'); } else if (est.le().id === id) tenta(k + 1); } });
    };
    tenta(0);
  }
  function toca(id, t, daFila) { if (!daFila) fila = []; if (!t.trim()) return; if (atual) atual.para(); texto = t; est.muda({ id, progresso: 0 }); comeca(0); }
  return {
    assina: est.assina, estado: est.le, toca, para,
    enfileira(itens) { const v = itens.filter(x => x.texto.trim()); if (!v.length) return; toca(v[0].id, v[0].texto); fila = v.slice(1); },
    pausa() { if (atual) atual.para(); est.muda({ fase: 'pausado' }); },
    retoma() { comeca(est.le().progresso); },
    ajusta() { const e = est.le(); if (e.fase === 'tocando' || e.fase === 'gerando') comeca(e.progresso); }, // aplica nova velocidade ou estilo na hora
  };
}

// ----- Fala do jogador -----
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, oito: 8, dez: 10, doze: 12, vinte: 20, cem: 100 };
const FACES = '(100|20|12|10|8|6|4|quatro|seis|oito|dez|doze|vinte|cem)';
// "rolar de vinte" -> "rolar d20"; "dois dê seis" -> "2d6". Só mexe em "de" quando a frase fala de rolar ou de dado.
function normalizaRPG(t) {
  const n = x => NUM[x.toLowerCase()] || x, fim = '(?![\\wÀ-ÿ])';
  return String(t || '').replace(/\s+/g, ' ').trim()
    .replace(new RegExp(`((?:^|[^\\wÀ-ÿ])(?:rol\\w*|jog\\w*|lan[cç]\\w*|dados?)(?: (?:o|os|um|uma))?(?: dados?)?) (?:(\\d+|dois|duas|tr[eê]s|quatro|cinco|seis) )?(?:d|dê|dé|de) ?${FACES}${fim}`, 'gi'), (_, a, q, f) => `${a} ${q ? n(q) : ''}d${n(f)}`)
    .replace(new RegExp(`(^|[^\\wÀ-ÿ])(\\d+|dois|duas|tr[eê]s|quatro|cinco|seis) (?:d|dê|dé) ?${FACES}${fim}`, 'gi'), (_, a, q, f) => `${a}${n(q)}d${n(f)}`)
    .replace(new RegExp(`(^|[^\\wÀ-ÿ])(?:d|dê|dé) ?${FACES}${fim}`, 'gi'), (_, a, f) => `${a}d${n(f)}`);
}

// PCM do microfone -> WAV mono de 16 kHz, aceito por Gemini, Whisper e Groq em qualquer navegador.
function fazWav(blocos, taxa) {
  const total = blocos.reduce((a, b) => a + b.length, 0), junto = new Float32Array(total); let p = 0; for (const b of blocos) { junto.set(b, p); p += b.length; }
  const passo = Math.max(1, taxa / 16000), hz = Math.round(taxa / passo), n = Math.floor(total / passo), v = new DataView(new ArrayBuffer(44 + n * 2));
  const txt = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); txt(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const a = Math.floor(i * passo), b = Math.max(a + 1, Math.floor((i + 1) * passo)); let s = 0; for (let k = a; k < b; k++) s += junto[k]; v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (b - a))) * 32767, true); }
  return new Blob([v.buffer], { type: 'audio/wav' });
}

const LIMITE_S = 60, SILENCIO_MS = 1800;
// fase: parado | pedindo | gravando | transcrevendo. Erros: negado, sem-microfone, sem-suporte, vazio, falhou.
function useSpeechToText({ servidorPronto, prefs, aoTexto, aoErro, rota = 'api/transcribe' }) {
  const est = criaEstado({ fase: 'parado', segundos: 0, nivel: 0 }), Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let vez = 0, solta = () => {}, blocos = [], taxa = 0, audio = null, rec = null, terminar = false;
  const zera = () => { solta(); solta = () => {}; est.muda({ fase: 'parado', segundos: 0, nivel: 0 }); };
  const entrega = t => { const x = normalizaRPG(t); if (x) aoTexto(x); else aoErro('vazio'); };
  const cronometro = () => { const t0 = Date.now(); return setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); if (s !== est.le().segundos) est.muda({ segundos: s }); if (s >= LIMITE_S) termina(); }, 200); };

  async function envia() {
    const minha = vez; est.muda({ fase: 'transcrevendo', nivel: 0 }); const c = new AbortController(), prazo = setTimeout(() => c.abort(), 30000);
    try {
      const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: audio, signal: c.signal });
      if (!r.ok) throw Error('transcrição ' + r.status);
      const { texto } = await r.json(); if (minha !== vez) return; audio = null; zera(); entrega(texto);
    } catch { if (minha === vez) { zera(); aoErro('falhou'); } } finally { clearTimeout(prazo); }
  }
  // shortcut: ScriptProcessor é antigo, mas é o único que grava do iOS 13 em diante; troque por AudioWorklet quando largar o iOS 14
  async function gravaServidor(minha) {
    const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (minha !== vez) return fluxo.getTracks().forEach(t => t.stop());
    const C = window.AudioContext || window.webkitAudioContext, ctx = new C(), fonte = ctx.createMediaStreamSource(fluxo), no = ctx.createScriptProcessor(4096, 1, 1); if (ctx.state === 'suspended') ctx.resume();
    blocos = []; taxa = ctx.sampleRate; let falou = 0, ultima = Date.now();
    no.onaudioprocess = e => {
      if (minha !== vez || est.le().fase !== 'gravando') return; const d = e.inputBuffer.getChannelData(0); blocos.push(new Float32Array(d));
      let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const nivel = Math.sqrt(s / d.length); est.muda({ nivel: Math.min(1, nivel * 7) });
      if (nivel > .02) { falou = 1; ultima = Date.now(); } else if (prefs().enviarSozinho && falou && Date.now() - ultima > SILENCIO_MS) termina();
    };
    fonte.connect(no); no.connect(ctx.destination); const rel = cronometro(); est.muda({ fase: 'gravando' });
    solta = () => { clearInterval(rel); no.onaudioprocess = null; fonte.disconnect(); no.disconnect(); fluxo.getTracks().forEach(t => t.stop()); ctx.close(); };
    if (terminar) termina();
  }
  function gravaNavegador(minha) {
    let texto = '', rel = null, falha = null; rec = new Rec(); rec.lang = 'pt-BR'; rec.continuous = !prefs().enviarSozinho; rec.interimResults = false;
    rec.onstart = () => { if (minha !== vez) return; rel = cronometro(); est.muda({ fase: 'gravando', nivel: .5 }); if (terminar) termina(); };
    rec.onresult = e => { texto = [...e.results].filter(r => r.isFinal).map(r => r[0].transcript).join(' '); };
    rec.onerror = e => { falha = { 'not-allowed': 'negado', 'service-not-allowed': 'negado', 'audio-capture': 'sem-microfone', 'no-speech': 'vazio' }[e.error] || 'falhou'; };
    rec.onend = () => { clearInterval(rel); if (minha !== vez) return; rec = null; zera(); if (texto || !falha) entrega(texto); else aoErro(falha); };
    solta = () => clearInterval(rel); rec.start();
  }
  async function grava() {
    if (est.le().fase !== 'parado') return; const minha = ++vez; terminar = false; audio = null; est.muda({ fase: 'pedindo', segundos: 0 });
    const temMic = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), srv = servidorPronto() && temMic && prefs().motorFala !== 'navegador';
    try { if (srv) await gravaServidor(minha); else if (Rec) gravaNavegador(minha); else { zera(); aoErro('sem-suporte'); } }
    catch (e) { if (minha !== vez) return; vez++; zera(); aoErro(/NotAllowed|Security|Permission/.test(e.name) ? 'negado' : /NotFound|NotReadable|Overconstrained/.test(e.name) ? 'sem-microfone' : 'falhou'); }
  }
  function termina() {
    const f = est.le().fase; if (f === 'pedindo') { terminar = true; return; } if (f !== 'gravando') return;
    if (rec) { est.muda({ fase: 'transcrevendo', nivel: 0 }); return rec.stop(); }
    const curto = blocos.reduce((a, b) => a + b.length, 0) < taxa * .4; solta(); solta = () => {};
    if (curto) { zera(); return aoErro('vazio'); } audio = fazWav(blocos, taxa); blocos = []; envia();
  }
  return { assina: est.assina, estado: est.le, grava, termina, cancela() { vez++; if (rec) { rec.abort(); rec = null; } audio = null; zera(); }, temAudio: () => !!audio, tentaDeNovo() { if (audio) { vez++; envia(); } } };
}
