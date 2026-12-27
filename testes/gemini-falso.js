// Gemini de mentira para os testes de tela. Palavras na ação escolhem o comportamento:
// FALHA erro da API; LENTO demora; TORTO1 erra o esquema só na primeira vez; TORTO2 erra sempre; CORTADO manda JSON pela metade; SEMESQUEMA recusa o esquema grande.
let n = 0; const http = require('http'), fs = require('fs');
const D0 = { hp: 0, ganha: [], perde: [], missoes: [], npcs: [], relogios: [], tensao: 0 }, fin = (narracao, d) => ({ narracao, escolhas: narracao ? [`Sigo a trilha ${n}`, 'Espero e observo a porta', 'Chamo quem estiver ouvindo'] : [], testes: narracao ? ['Investigação', 'Percepção', 'Persuasão'] : [], delta: { ...D0, ...d } });
http.createServer((q, r) => { let b = ''; q.on('data', d => { b += d; }).on('end', () => {
  if (/^\/cognitiveservices\/v1/.test(q.url)) { fs.appendFileSync(process.env.DIARIO, JSON.stringify({ azure: b, chave: q.headers['ocp-apim-subscription-key'] }) + '\n'); r.writeHead(200); return r.end('MP3'); }
  if (/interactions/.test(q.url)) {
    const m = JSON.parse(b), txt = m.input[0].content[0].text; fs.appendFileSync(process.env.DIARIO, JSON.stringify({ voz: m.model }) + '\n');
    if (/lite/.test(m.model) || /TUDO ESGOTADO/.test(txt)) { r.writeHead(429); return r.end('{"error":{"message":"Rate limit exceeded. Please retry in 6h10m52s"}}'); }
    return r.end(JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'audio', data: Buffer.from('RIFFaudio').toString('base64') }] }] }));
  }
  const p = JSON.parse(b), t = p.contents[0].parts[0].text, j = t ? JSON.parse(t) : {}, manda = (o, ms = 60) => setTimeout(() => r.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: typeof o === 'string' ? o : JSON.stringify(o) }] } }] })), ms);
  if (process.env.DIARIO) fs.appendFileSync(process.env.DIARIO, JSON.stringify(j) + '\n');
  if (j.descricao) return manda({ g: 'f' });
  if (j.fatos) { if (/FALHA/.test(j.acao)) { r.writeHead(400); return r.end('x'); } return manda({ texto: /NUMERO/.test(j.acao) ? 'Você tira 9 de vida dele.' : 'O golpe sai como você pensou, e o chão responde.' }, /LENTO/.test(j.acao) ? 9000 : 60); }
  if (j.trecho) return manda({ texto: j.tipo === 'sessao' ? 'Querido diário, hoje a corda aguentou.' : 'Resumo da IA: a corda aguentou.' });
  if (/FALHA/.test(j.acao) || /SEMESQUEMA/.test(j.acao) && p.generationConfig.responseJsonSchema) { r.writeHead(400); return r.end('x'); }
  n++; const guia = j.modo === 'guiar', x = { pericia: j.modo === 'falar' ? 'Persuasão' : 'Atletismo', usando: guia ? '' : 'corda', opcao: '', efeito: 'nada',
    sucesso: fin(guia ? `Rumo novo ${n}.` : `Deu certo ${n}.`, { ganha: ['a chave de osso'], missoes: [{ nome: 'Achar o gato da vizinha', situacao: 'nova', nota: 'Sumiu perto do poço' }], npcs: [{ nome: 'Tereza', atitude: 1, nota: 'Vende chás' }], relogios: [{ nome: 'A maré sobe', tipo: 'ameaca', avanca: 1, total: 6 }], tensao: 1 }),
    falha: guia ? fin('') : fin(`Deu errado ${n}.`, { hp: -2, npcs: [{ nome: 'Tereza', atitude: -1, nota: 'Vende chás' }], relogios: [{ nome: 'A maré sobe', tipo: 'ameaca', avanca: 1, total: 6 }], tensao: 1 }) };
  if (/TORTO2/.test(j.acao) || /TORTO1/.test(j.acao) && !j.correcao) { x.sucesso.delta.hp = 'muito'; x.falha.delta.hp = 'muito'; }
  if (/CORTADO/.test(j.acao)) { const s = JSON.stringify(x); return manda(s.slice(0, s.length - 90)); }
  manda(x, /LENTO/.test(j.acao) ? 4000 : 60);
}); }).listen(process.env.PORT || 4001);
