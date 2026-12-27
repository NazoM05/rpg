// Gemini de mentira para os testes de tela. A ação do jogador escolhe o comportamento: "FALHA" devolve erro, "LENTO" demora.
let n = 0; const http = require('http');
http.createServer((q, r) => { let b = ''; q.on('data', d => { b += d; }).on('end', () => {
  const p = JSON.parse(b), t = p.contents[0].parts[0].text, j = t ? JSON.parse(t) : {}, manda = (o, ms = 60) => setTimeout(() => r.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: typeof o === 'string' ? o : JSON.stringify(o) }] } }] })), ms);
  if (process.env.DIARIO) require('fs').appendFileSync(process.env.DIARIO, JSON.stringify(j) + '\n');
  if (j.descricao) return manda({ g: 'f' });
  if (/FALHA/.test(j.acao)) { r.writeHead(400); return r.end('x'); }
  n++; const ms = /LENTO/.test(j.acao) ? 4000 : 60;
  if (j.modo === 'guiar') return manda({ pericia: 'Percepção', usando: '', opcao: '', narracao: `Rumo novo ${n}.`, sucesso: '', falha: '', efeito: 'nada', falhaMachuca: false }, ms);
  manda({ pericia: j.modo === 'falar' ? 'Persuasão' : 'Atletismo', usando: 'corda', opcao: '', narracao: '', sucesso: `Deu certo ${n}.`, falha: `Deu errado ${n}.`, efeito: 'nada', falhaMachuca: false }, ms);
}); }).listen(process.env.PORT || 4001);
