// Rede primeiro, cópia guardada quando não há rede. Só guarda respostas do próprio jogo (cabeçalho X-Taverna):
// a tela de espera da hospedagem nunca substitui a página, e o app abre na hora mesmo com o servidor dormindo.
const CAIXA = 'taverna-v1', BASE = ['/', 'conversa.css', 'textos.js', 'inimigos.js', 'chefes.js', 'classes.js', 'mundos.js', 'estado.js', 'memoria.js', 'campanha.js', 'palco.js', 'golpes.js', 'motor.js', 'combate.js', 'anima.js', 'combate-ui.js', 'combate.css', 'dado3d.js', 'voz.js', 'voz-ui.js', 'manifest.webmanifest', 'icone-192.png', 'inimigos.webp', 'chefe-rei.webp', 'chefe-lich.webp', 'chefe-dragao.webp', 'chefe-golem.webp'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAIXA).then(c => Promise.all(BASE.map(u => fetch(u, { cache: 'no-cache' }).then(r => r.ok && r.headers.get('X-Taverna') ? c.put(u, r) : null).catch(() => null))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CAIXA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const chave = e.request.mode === 'navigate' ? '/' : e.request;
  const rede = fetch(e.request).then(r => { if (!r.ok || !r.headers.get('X-Taverna')) throw r; const c = r.clone(); caches.open(CAIXA).then(x => x.put(chave, c)); return r; });
  const espera = new Promise((_, no) => setTimeout(no, 4000)); // servidor lento: usa a cópia e atualiza por trás
  e.respondWith(Promise.race([rede, espera]).catch(() => caches.match(chave, { ignoreSearch: true }).then(c => c || rede.catch(r => r instanceof Response ? r : Response.error()))));
});
