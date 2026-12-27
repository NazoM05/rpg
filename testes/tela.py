"""Testes de tela em celular (390 e 360 px), com um Gemini falso. Uso: python3 testes/tela.py [pasta para as imagens]"""
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(); LOG = tempfile.mktemp()
CHROME = next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)
procs = [subprocess.Popen(['node', 'testes/gemini-falso.js'], cwd=RAIZ, env={**os.environ, 'PORT': '4001', 'DIARIO': LOG}), subprocess.Popen(['node', 'servidor.js'], cwd=RAIZ, env={**os.environ, 'PORT': '3100', 'GEMINI_API_KEY': 'x', 'GEMINI_URL': 'http://localhost:4001'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL), subprocess.Popen(['node', 'servidor.js'], cwd=RAIZ, env={**os.environ, 'PORT': '3102', 'AZURE_SPEECH_KEY': 'k', 'AZURE_SPEECH_ENDPOINT': 'http://localhost:4001'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)]
time.sleep(1.2); URL = 'http://localhost:3100/'; erros = []; feitos = []
def ok(c, nome):
    assert c, nome
    feitos.append(nome); print('ok', nome)
PRONTO = "!document.querySelector('#txt').disabled"
AUDITA = r"""() => { const lum = c => { const a = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }, cor = s => (s.match(/[\d.]+/g) || []).map(Number), ve = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('[hidden]') && +s.opacity > .1; };
  const peq = [...document.querySelectorAll('button,select,summary,.liga,.vetos label,.esc label')].filter(ve).map(e => [e.id || e.className || e.textContent.trim().slice(0, 24), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 43.5 || x[2] < 43.5);
  const fraco = []; for (const e of document.querySelectorAll('p,span,small,b,strong,h2,h3,button,label,li')) { if (!ve(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; if (e.closest('button:disabled')) continue; let f = e, bg = null, grad = false; while (f && !bg) { const s = getComputedStyle(f); if (s.backgroundImage !== 'none') { grad = true; break; } const c = cor(s.backgroundColor); if (c.length === 3 || c[3] > .85) bg = c; f = f.parentElement; } if (grad || !bg) continue; const a = lum(cor(getComputedStyle(e).color)), b = lum(bg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), g = parseFloat(getComputedStyle(e).fontSize) >= 24; if (r < (g ? 3 : 4.5)) fraco.push([e.textContent.trim().slice(0, 24), +r.toFixed(2)]); }
  const semNome = [...document.querySelectorAll('button,input,textarea,select')].filter(ve).filter(e => !(e.getAttribute('aria-label') || e.textContent.trim() || (e.labels && e.labels.length))).map(e => e.outerHTML.slice(0, 80));
  return { peq, fraco, semNome, larg: document.documentElement.scrollWidth - innerWidth }; }"""
def audita(p, onde):
    r = p.evaluate(AUDITA); assert not any([r['peq'], r['fraco'], r['semNome']]) and r['larg'] <= 0, (onde, r); feitos.append('acesso: ' + onde); print('ok acesso', onde)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        def pagina(w=390, h=844, calma=True, antes=None):
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, reduced_motion='reduce' if calma else 'no-preference', accept_downloads=True, permissions=['clipboard-read', 'clipboard-write']); p = c.new_page()
            p.on('pageerror', lambda e: erros.append(str(e))); p.route(re.compile('googleapis|gstatic'), lambda r: r.abort())
            if antes: p.add_init_script(antes)
            p.goto(URL); p.wait_for_timeout(250); return p
        def cria(p, nome='Eldrin', mundo=0):
            p.locator('#mundos button').nth(mundo).click(); p.fill('#nome', nome); p.click('#pvai'); p.click('#pvai'); p.click('#pfim'); p.wait_for_selector('#escolhas button'); p.wait_for_timeout(150)
        # Uma emboscada sorteada abre a tela de combate por cima da conversa: sai dela antes de seguir.
        def livre(p):
            if p.is_visible('#combate'): p.evaluate("document.querySelector('#pula').click()"); p.wait_for_function(PRONTO); p.wait_for_timeout(400)
        def diz(p, t):
            livre(p)
            p.fill('#txt', t); p.click('#env'); p.wait_for_function(PRONTO); p.wait_for_timeout(120)
        dado = lambda p: p.locator('.dado').last.locator('.res span').inner_text()
        p = pagina(); audita(p, 'início'); p.locator('#mundos button').first.click(); p.wait_for_timeout(100); audita(p, 'criação'); p.screenshot(path=f'{IMG}/1-criacao.png', full_page=True); p.click('#pvai'); ok(p.is_visible('#nome'), 'não avança sem nome'); p.fill('#nome', 'Eldrin'); p.click('#pvai'); audita(p, 'aparência'); p.click('#pvai'); audita(p, 'combinados')
        for w, h in ((844, 390), (390, 844)): p.set_viewport_size({'width': w, 'height': h}); ok(p.evaluate("[...document.querySelectorAll('.vetos label')].every(l=>{const i=l.querySelector('input').getBoundingClientRect(),c=l.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(l);const t=r.getBoundingClientRect();return i.width<30&&i.height<30&&t.right<=c.right&&t.bottom<=c.bottom})"), f'limites: caixa e nome dentro do cartão em {w}px'); p.locator('#guias').screenshot(path=f'{IMG}/27-limites-{w}.png')
        p.check('#ln-criancas'); p.fill('#ln-livre', 'aranhas gigantes'); p.select_option('#ln-tom', 'leve'); p.click('#pfim'); p.wait_for_selector('#escolhas button'); p.wait_for_timeout(200)
        # 1. três escolhas, com o texto livre sempre à mão
        ok('Requer teste de: Inteligência' in p.inner_text('#escolhas'), 'aviso do teste'); ok(p.locator('#escolhas button').count() == 3 and p.is_visible('#txt'), 'três escolhas e campo livre'); ok(not p.is_visible('#ops'), 'mais ações recolhidas no celular'); audita(p, 'conversa'); p.screenshot(path=f'{IMG}/2-conversa.png')
        p.click('#mais'); ok(p.is_visible('#ops') and p.locator('#ops button').count() >= 2, 'mais ações abrem'); p.click('#mais')
        # 2. modos
        diz(p, 'escalo o muro'); p.click('#modos >> text=Falar'); diz(p, 'Quem mandou você?'); ok(p.locator('.fala.eu').last.get_attribute('data-m') == 'falar' and 'Persuasão' in p.locator('.dado').last.inner_text(), 'falar')
        n = p.locator('.dado').count(); p.click('#modos >> text=Guiar'); diz(p, 'quero mais mistério'); ok(p.locator('.dado').count() == n and 'Rumo novo' in p.locator('.fala.dm').last.inner_text(), 'guiar não rola dado'); p.screenshot(path=f'{IMG}/3-modos.png'); p.click('#modos >> text=Agir')
        ped = [json.loads(x) for x in open(LOG)]; u = [x for x in ped if 'acao' in x]; ok([x['modo'] for x in u] == ['agir', 'falar', 'guiar'] and u[-1]['limites'] == {'evitar': ['Crianças em perigo'], 'outros': 'aranhas gigantes', 'tom': 'Leve: aventura com humor, sem crueldade'}, 'limites e modo chegam ao mestre')
        # 3. gerar de novo mantém o dado; desfazer volta e devolve o texto
        diz(p, 'puxo a corda'); d, tx, m = dado(p), p.locator('.fala.dm').last.inner_text(), p.locator('#log > *').count(); p.click('text=Gerar de novo'); p.wait_for_function(PRONTO); p.wait_for_timeout(150); ok(dado(p) == d and p.locator('.fala.dm').last.inner_text() != tx and p.locator('#log > *').count() == m, 'gerar de novo: outra narração, mesmo dado')
        p.click('#turno >> text=Desfazer'); p.wait_for_timeout(100); ok(p.locator('#log > *').count() < m and p.input_value('#txt') == 'puxo a corda' and not p.is_visible('#turno'), 'desfazer'); diz(p, 'puxo a corda'); ok(dado(p) == d, 'desfazer não troca o dado')
        # 5. ficha que rola
        p.click('#bf'); p.click('#ab-ficha'); p.wait_for_timeout(100); audita(p, 'ficha'); p.screenshot(path=f'{IMG}/4-ficha.png'); p.click('#fe >> text=Furtividade'); p.wait_for_function(PRONTO); p.wait_for_timeout(100); ok('Furtividade' in p.locator('.dado').last.inner_text() and 'guardado' in p.locator('.fala.dm').last.inner_text(), 'ficha rola e manda para a conversa'); d = dado(p)
        diz(p, 'passo pelo guarda'); ok(dado(p) == d and 'Furtividade' in p.locator('.dado').last.inner_text(), 'teste da ficha vale na próxima ação')
        # 7. pular cena, mesmo com o mestre pensando
        p.fill('#txt', 'espero LENTO'); p.click('#env'); p.wait_for_timeout(200); ok(p.is_visible('#pula') and p.is_enabled('#pula'), 'pular cena visível durante a espera'); p.click('#pula'); p.wait_for_function(PRONTO); p.wait_for_timeout(4300); ok('LENTO' not in p.locator('#log').inner_text() and 'Pular cena' in p.locator('#log').inner_text(), 'pular cena cancela a espera')
        diz(p, 'tento FALHA na IA'); ok(p.locator('.dado').count() > 0, 'sem IA o motor responde')
        # 8. arquivos e recap
        p.click('#bf'); p.click('#ab-memoria'); p.click('#fk >> text=WhatsApp'); p.wait_for_timeout(150); z = p.evaluate('navigator.clipboard.readText()'); ok(z.startswith('🎲 *') and '*Missão:*' in z, 'recap para WhatsApp')
        with p.expect_download() as e: p.click('#fk >> text=Exportar')
        arq = f'{IMG}/campanha.json'; e.value.save_as(arq); ok(e.value.suggested_filename == 'taverna-eldrin-campanha.json', 'exporta JSON')
        with p.expect_download() as e: p.click('#fk >> text=Markdown')
        e.value.save_as(f'{IMG}/diario.md'); ok(open(f'{IMG}/diario.md').read().startswith('# Diário de Eldrin'), 'diário em Markdown'); p.click('#fk >> text=Limites'); p.wait_for_timeout(100); ok(p.is_checked('#lj-criancas'), 'limites editáveis'); audita(p, 'limites'); p.click('#lms'); p.click('#ff')
        # 4. anteriormente
        p.click('header [data-ir=inicio]'); p.click('text=Jogar'); p.wait_for_timeout(150); ok(p.is_visible('#recap') and 'Anteriormente' in p.inner_text('#recap'), 'anteriormente ao retomar'); audita(p, 'anteriormente'); p.screenshot(path=f'{IMG}/5-anteriormente.png'); p.click('#recap >> text=Continuar'); ok(not p.is_visible('#recap'), 'fecha o resumo')
        p.click('header [data-ir=inicio]'); p.set_input_files('#impa', arq); p.wait_for_timeout(250); ok(p.locator('.camp').count() == 2, 'importa a campanha'); p.set_input_files('#impa', f'{IMG}/diario.md'); p.wait_for_timeout(150); ok('JSON válido' in p.inner_text('#aviso') and p.locator('.camp').count() == 2, 'recusa arquivo errado')
        # 9. instala, abre sem rede e respeita o teclado
        man = p.evaluate("fetch('manifest.webmanifest').then(r=>r.json())"); ok(man['display'] == 'standalone' and p.evaluate("Promise.all(['icone-192.png','icone-512.png','icone-mascara.png','capa.webp'].map(u=>fetch(u).then(r=>r.ok))).then(x=>x.every(Boolean))"), 'manifesto, ícones e WebP')
        p.evaluate('navigator.serviceWorker.ready.then(()=>1)'); p.reload(); p.wait_for_timeout(500); p.context.set_offline(True); p.reload(); p.wait_for_timeout(400); ok(p.is_visible('#mundos') and p.locator('.camp').count() == 2, 'abre sem rede'); p.locator('text=Jogar').first.click(); p.locator('#escolhas button').first.click(); p.wait_for_function(PRONTO); ok(True, 'joga sem rede'); p.context.set_offline(False)
        p.keyboard.press('Tab'); ok(p.evaluate("getComputedStyle(document.activeElement).outlineStyle") != 'none', 'foco visível')
        # campanha gravada pela primeira versão do site
        v1 = open(os.path.join(RAIZ, 'testes/campanha-v1.json')).read(); q = pagina(antes=f"if(!localStorage['taverna:cantiga'])localStorage.setItem('taverna:cantiga',{json.dumps(v1)});localStorage.setItem('taverna:quebrada','{{x')"); ok(q.locator('.camp').count() == 1 and 'Aira' in q.inner_text('.camp'), 'campanha antiga aparece'); q.click('text=Jogar'); q.wait_for_timeout(150); ok(q.is_visible('#recap'), 'campanha antiga ganha resumo'); antes = q.locator('#log > *').count(); q.locator('#escolhas button').first.click(); q.wait_for_function(PRONTO); ok(q.locator('#log > *').count() > antes and q.evaluate("localStorage['taverna:quebrada']") == '{x', 'campanha antiga continua; salva ilegível fica intacta')
        # Frente 2: a ficha recebe o que a IA mudou, o mestre recebe a ficha, e resposta torta não quebra nada
        e = pagina(); cria(e, 'Rui'); est = lambda: e.evaluate("JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('taverna:'))])"); pedidos = lambda: [j for j in map(json.loads, open(LOG)) if 'acao' in j]
        for _ in range(12):
            diz(e, 'puxo a corda')
            if est()['h']['bolsa'] and est()['cena']['t'] == 'local': break
        z = est(); ok(z['h']['bolsa'] == ['a chave de osso'] and z['missoes'][0]['n'] == 'Achar o gato da vizinha' and z['npcs'][0]['n'] == 'Tereza' and any(r['n'] == 'A maré sobe' for r in z['relogios']), 'mudança da IA entra na campanha')
        e.click('#bf'); e.wait_for_timeout(150); tx = e.inner_text('#painel'); e.click('#ab-missoes'); tx += e.inner_text('#painel'); ok(all(x in tx for x in ('chave de osso', 'Achar o gato da vizinha', 'Tereza', 'A maré sobe', f"{z['tensao']}/10")), 'ficha mostra inventário, missões, conhecidos, relógios e tensão'); audita(e, 'ficha com estado'); e.locator('#ten').scroll_into_view_if_needed(); e.screenshot(path=f'{IMG}/8-estado.png'); e.click('#ff')
        diz(e, 'olho o poço'); u = pedidos()[-1]['estado']; ok('a chave de osso' in u['inventario'] and u['vida'] == f"{z['h']['pv']}/{z['h']['max']}" and u['tensao'] == z['tensao'] and [m['nome'] for m in u['missoes']][1:] == ['Achar o gato da vizinha'], 'mestre recebe o estado da ficha')
        for _ in range(8):
            if est()['esc']: break
            diz(e, 'olho em volta')
        t3 = e.locator('#escolhas button').first.inner_text().split('\n')[0]; n = len(pedidos()); e.screenshot(path=f'{IMG}/9-escolhas-ia.png'); e.locator('#escolhas button').first.click(); e.wait_for_function(PRONTO); ok('Investigação' in e.locator('.dado').last.inner_text() and pedidos()[-1]['periciaRolada'] == 'Investigação', 'teste avisado é o teste rolado'); ok(t3.startswith('Sigo a trilha') and pedidos()[-1]['acao'] == t3 and len(pedidos()) == n + 1, 'escolha da IA vira ação')
        def torto(acao, vezes, aplica):
            for _ in range(20):
                if est()['cena']['t'] == 'local': break
                livre(e); e.click('#pula'); e.wait_for_timeout(80)
            a, n = est(), len(pedidos()); diz(e, acao); d, nv = est(), pedidos()[n:]
            if [l for l in d['log'] if l.get('d') and not l['d'].get('quem')][-1]['d']['n'] in (1, 20): return torto(acao, vezes, aplica) # crítico natural mexe na ficha por conta própria
            ch = lambda s: (s['h']['bolsa'], s['missoes'], s['npcs'], [r for r in s['relogios'] if not r.get('cap')])
            assert len(nv) == vezes, (acao, len(nv)); assert ('Deu ' in e.locator('.fala.dm').last.inner_text() or 'Deu ' in e.locator('.fala.dm').nth(-2).inner_text()), acao; assert (ch(a) != ch(d)) == aplica, (acao, ch(a), ch(d)); return nv
        nv = torto('salto TORTO1', 2, True); ok('hp' in nv[1]['correcao'], 'resposta torta: pede de novo com o motivo e aplica a segunda')
        torto('salto TORTO2', 2, False); ok(True, 'duas respostas tortas: só a narração'); torto('salto CORTADO', 2, False); ok(True, 'JSON cortado: só a narração'); torto('salto SEMESQUEMA', 2, True); ok(True, 'API recusa o esquema: manda como texto')
        # Ferreiro
        e.evaluate("(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.h.itens=[{n:'a adaga de lua',a:'Agi'},{n:'o livro sem capa',a:'Men'},{n:'a capa de corvo',a:'Agi'}];s.h.ouro=100;s.cena={t:'local'};s.esc=null;s.ant=null;localStorage[k]=JSON.stringify(s)})()"); e.reload(); e.wait_for_timeout(300); e.click('text=Jogar'); e.click('#mais'); e.click('#ops >> text=Ir ao ferreiro'); e.wait_for_function(PRONTO); e.click('text=Mesclar dois itens'); audita(e, 'ferreiro'); ok(e.is_disabled('#dfs'), 'ferreiro pede dois itens')
        e.click('#dfl button >> nth=0'); e.click('#dfl button >> nth=1'); ok('+1 em Destreza, +1 em Inteligência' in e.inner_text('#dfp') and 'Custa 20' in e.inner_text('#dfp'), 'ferreiro mostra o resultado antes'); e.screenshot(path=f'{IMG}/14-ferreiro.png'); e.click('#dfs'); e.wait_for_function(PRONTO); z = est(); ok(len(z['h']['itens']) == 2 and z['h']['itens'][1]['b'] == {'Agi': 1, 'Men': 1} and z['h']['ouro'] == 80, 'itens mesclados')
        e.click('#turno >> text=Desfazer'); e.wait_for_timeout(100); ok(len(est()['h']['itens']) == 3, 'desfazer devolve os itens')
        # Classes e carga
        c = pagina(); c.locator('#mundos button').first.click(); ok(c.locator('.classe').count() == 7 and c.locator('.classe .fraco').count() == 7, 'sete classes com a fraqueza à vista'); c.click('#classe-mago'); c.fill('#nome', 'Zé'); c.click('#pvai'); c.click('#pvai'); c.click('#pfim'); c.wait_for_selector('#escolhas button'); c.click('#bf'); tx = c.inner_text('#l-ficha'); ok('Mago' in tx and '12/12' in tx and '1/10' in tx and 'Carga 1 de 10' in tx and 'sem mochila' in tx and 'carga 1' in tx and 'grimório' in tx, 'vida, carga e item vêm da classe'); audita(c, 'ficha da classe'); c.locator('#carga').scroll_into_view_if_needed(); c.screenshot(path=f'{IMG}/29-carga.png')
        b1 = c.locator('button.it').first; b1.click(); ok('Largar?' in b1.inner_text(), 'largar pede confirmação'); b1.click(); c.wait_for_timeout(100); ok('Carga 0 de 10' in c.inner_text('#l-ficha'), 'largar alivia a carga')
        # Críticos naturais
        def sorte(n): c.evaluate("n=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.cena={t:'local'};s.esc=null;s.ant=null;s.guardado=null;s.fila=[n,10,10];s.h.pv=s.h.max;localStorage[k]=JSON.stringify(s)}", n); c.reload(); c.wait_for_timeout(300); c.click('text=Jogar'); c.click('#escolhas >> text=Explorar o lugar'); c.wait_for_function(PRONTO); c.wait_for_timeout(150)
        for n, t in ((20, 'Vinte natural'), (1, 'Um natural')): sorte(n); ok(t in c.text_content('#log') and c.locator('.dado.critico').count() >= 1, f'{n} natural'); c.screenshot(path=f'{IMG}/16-natural-{n}.png')
        # Voz realista: modelo sem cota é pulado, a Azure assume quando tem chave, e o aviso aparece quando tudo acaba
        import urllib.request, urllib.error
        def voz(porta, texto):
            try: r = urllib.request.urlopen(urllib.request.Request(f'http://localhost:{porta}/api/voz', json.dumps({'texto': texto, 'estilo': 'calmo'}).encode(), {'Content-Type': 'application/json'})); return r.status, r.headers['Content-Type'], r.read()
            except urllib.error.HTTPError as x: return x.code, '', b''
        dv = lambda k: [json.loads(x)[k] for x in open(LOG) if k in json.loads(x)]
        ok(voz(3100, 'Oi.')[0] == 200 and dv('voz') == ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'], 'voz: sem cota, tenta o modelo seguinte'); voz(3100, 'Oi de novo.'); ok(dv('voz')[2:] == ['gemini-3.8-flash-tts'], 'voz: não insiste no modelo esgotado')
        a = voz(3102, 'Ela disse "corra" & fugiu <já>.'); z = json.loads([x for x in open(LOG) if 'azure' in x][-1]); ok(a[:2] == (200, 'audio/mpeg') and z['chave'] == 'k' and '<já>' not in z['azure'] and 'pt-BR-FranciscaNeural' in z['azure'], 'voz: Azure com texto escapado')
        ok(voz(3100, 'TUDO ESGOTADO')[0] == 429, 'voz: tudo esgotado responde 429')
        # Frente 3
        todos = lambda: [json.loads(x) for x in open(LOG)]
        m = pagina(); m.click('#ja'); m.wait_for_selector('#escolhas button'); m.wait_for_timeout(150); ok(m.locator('#hn').inner_text() != '', 'um toque: personagem pronto já em jogo'); audita(m, 'palco'); m.screenshot(path=f'{IMG}/10-cena.png')
        ok(m.is_visible('#palco.cena svg'), 'modo Cena'); m.click('#vis >> text=Tático'); ok(m.is_visible('#palco.tatico .mapa-p svg') and m.is_visible('#palco .tk img'), 'modo Tático a um toque'); audita(m, 'tático'); m.screenshot(path=f'{IMG}/11-tatico.png'); m.click('#vis >> text=Tático'); ok(not m.is_visible('#palco'), 'palco recolhe'); m.click('#vis >> text=Cena')
        ok(m.get_attribute('#som', 'aria-pressed') == 'false', 'som começa desligado'); m.click('#som'); ok(m.get_attribute('#som', 'aria-pressed') == 'true', 'som liga'); m.click('#som'); ok(m.get_attribute('#som', 'aria-pressed') == 'false', 'som desliga')
        sm = lambda: m.evaluate("JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('taverna:'))])")
        m.click('#fxa'); ok(m.is_visible('#l-missoes #frl .rel'), 'tensão abre missões e relógios'); audita(m, 'missões'); m.click('#ab-memoria'); audita(m, 'memória')
        m.fill('#mess', 'Devo um favor ao faroleiro cego.'); m.click('#cnovo'); m.wait_for_timeout(80); audita(m, 'cartão'); m.fill('#cn', 'Dona Zuleica'); m.fill('#cg', 'Zuleica, boticária'); m.fill('#ctx', 'Vende remédios e guarda segredos.'); m.click('#csalva'); ok('Dona Zuleica' in m.inner_text('#lc'), 'cria cartão'); m.screenshot(path=f'{IMG}/12-memoria.png'); m.click('#ff')
        m.fill('#txt', ''); m.locator('#txt').press_sequentially('pergunto a @zul'); ok(m.locator('#menc button').first.inner_text() == '@Dona Zuleica', 'menção sugere'); m.screenshot(path=f'{IMG}/13-mencao.png'); audita(m, 'menção'); m.locator('#menc button').first.click(); ok(m.input_value('#txt') == 'pergunto a @Dona Zuleica ', 'menção completa'); m.click('#env'); m.wait_for_function(PRONTO)
        u = [j for j in todos() if 'acao' in j][-1]; ok(u['cartoes'][0]['nome'] == 'Dona Zuleica' and u['memoria']['essencial'] == 'Devo um favor ao faroleiro cego.', 'cartão e essencial chegam ao mestre')
        m.click('#turno >> text=Desfazer'); m.wait_for_timeout(80); z = sm(); ok(z['mem']['ess'] and any(c['n'] == 'Dona Zuleica' for c in z['cartoes']), 'desfazer não apaga cartão nem memória')
        diz(m, 'falo com a boticária'); ok([j for j in todos() if 'acao' in j][-1]['cartoes'][0]['nome'] == 'Dona Zuleica', 'gatilho escrito traz o cartão'); diz(m, 'olho longe'); 
        for k in range(5): diz(m, f'sigo o caminho {k}')
        m.wait_for_timeout(300); ok(sm()['mem']['longa'] == 'Resumo da IA: a corda aguentou.', 'memória longa resumida a cada 5 turnos')
        m.click('#fxa'); m.click('#ab-memoria'); m.fill('#bus', 'boticaria'); m.wait_for_timeout(80); ok(m.locator('.ach').count() >= 1, 'busca ignora acento'); m.fill('#bus', 'xyzxyz'); ok('Nada encontrado' in m.inner_text('#busr'), 'busca vazia avisa'); m.click('#ff')
        m.click('header [data-ir=inicio]'); m.wait_for_timeout(400); ok(sm()['sessoes'][-1]['txt'] == 'Querido diário, hoje a corda aguentou.', 'diário de sessão automático'); m.click('text=Jogar'); m.click('#fxa'); m.click('#ab-memoria'); ok('Sessão 1' in m.inner_text('#lses'), 'sessão aparece no diário')
        # animação ligada, tela estreita e tela grande
        g = pagina(360, 640, calma=False); cria(g, 'Ana', 3); audita(g, '360 px'); g.locator('#escolhas button').first.click(); g.wait_for_timeout(500); ok(g.locator('.rolando canvas').count() == 1, 'd20 em 3D rolando'); g.wait_for_function(PRONTO, timeout=20000); g.wait_for_timeout(600); g.screenshot(path=f'{IMG}/6-360.png')
        # Cutscenes: aparece antes do cartão, dá para pular, e não existe com movimento reduzido
        def poe_luta(q, chefe):
            q.evaluate("c=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.cena={t:'local'};s.esc=null;s.ant=null;s.pist=c?3:0;localStorage[k]=JSON.stringify(s)}", chefe); q.reload(); q.wait_for_timeout(300); q.click('text=Jogar'); q.wait_for_timeout(150)
        for (w, h) in ((390, 844), (360, 640), (1440, 900)):
            x = pagina(w, h, calma=False); cria(x, 'Lia', 4 if w == 390 else 0); poe_luta(x, True); x.locator('#escolhas button').first.click(); x.wait_for_selector('.corte.chefe'); ok(x.locator('.enc').last.is_hidden() if x.locator('.enc').count() else True, f'cutscene do chefe em {w}px'); x.wait_for_timeout(1700); x.screenshot(path=f'{IMG}/15-corte-{w}.png'); r = x.evaluate("(()=>{const a=document.querySelector('.corte .nome').getBoundingClientRect(),b=document.querySelector('.corte .vulto').getBoundingClientRect();return [a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight,b.top>=0,document.documentElement.scrollWidth<=innerWidth]})()"); assert all(r), r
            x.click('.corte'); x.wait_for_timeout(350); ok(x.locator('.corte').count() == 0, 'toque pula a cutscene'); x.wait_for_function(PRONTO, timeout=15000); ok(x.is_visible('#combate') and x.is_visible('.cb-alvo svg') and not x.locator('.cluta').last.get_attribute('open'), 'depois abre a tela de combate')
        # Em todo lugar o desenho mostra só o seu quadro da folha
        pa = pagina(390, 844, calma=False); cria(pa, 'Lia', 3); poe_luta(pa, True); pa.locator('#escolhas button').first.click(); pa.wait_for_selector('.corte.chefe'); pa.wait_for_timeout(1500); ok(pa.evaluate("[...document.querySelectorAll('svg')].filter(e=>e.querySelector('image')).every(e=>getComputedStyle(e).overflow==='hidden')") and pa.locator('.corte .vulto image[href="inimigos.webp"]').count() == 1, 'pixel art sem vazar do quadro'); pa.screenshot(path=f'{IMG}/22-pixel.png')
        # Chefes em imagem: o arquivo carrega, a regra aparece e o preparo põe na frente os atributos que o quebram
        for nome, m, arq in (('o Rei Esqueleto', 0, 'rei'), ('o Lich do Cajado Azul', 0, 'lich'), ('o Dragão Rubro', 4, 'dragao'), ('o Golem de Brasa', 4, 'golem')):
            z = pagina(390, 844); cria(z, 'Lia', m); z.evaluate("n=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.cena={t:'local'};s.esc=null;s.ant=null;s.pist=3;s.miss.alvo=n;s.h.pv=s.h.max=60;s.fila=[10,2,2,2,2,2,2,2];localStorage[k]=JSON.stringify(s)}", nome)
            z.reload(); z.wait_for_timeout(300); z.click('text=Jogar'); z.wait_for_timeout(150); z.locator('#escolhas button').first.click(); z.wait_for_function(PRONTO); z.wait_for_timeout(200); ok(z.locator('.cb-alvo image').get_attribute('href') == f'chefe-{arq}.webp' and z.evaluate("a=>new Promise(r=>{const i=new Image;i.onload=()=>r(i.width>99);i.onerror=()=>r(false);i.src=a})", f'chefe-{arq}.webp') and 'Regra do chefe' in z.inner_text('.cb-log'), 'chefe em imagem: ' + arq); z.screenshot(path=f'{IMG}/20-{arq}.png')
            for _ in range(2):
                if not z.locator('.prep').count(): z.click('#combate [data-id=Men]'); z.wait_for_function(PRONTO); z.wait_for_timeout(100)
            ok('Golpe especial a caminho' in z.inner_text('.cb-log') and z.locator('.cb-acoes .quebra').count() >= 2, 'preparo avisado: ' + arq); audita(z, 'chefe ' + arq); z.screenshot(path=f'{IMG}/21-{arq}.png')
        # ---------- Combate por turnos ----------
        def lutar(w=390, h=844, calma=True, fila=(20, 1), pv=None, ini='a loba de cinza', eu=30, **k):
            c = pagina(w, h, calma=calma, **k); cria(c, 'Lia', 0); c.evaluate("([i,f,eu])=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.cena={t:'local'};s.esc=null;s.ant=null;s.pist=3;s.miss.alvo=i;s.miss.chefao=false;s.h.pv=s.h.max=eu;s.h.itens=[{n:'a espada velha',a:'For'}];s.fila=f;localStorage[k]=JSON.stringify(s)}", [ini, list(fila), eu]); c.reload(); c.wait_for_timeout(300); c.click('text=Jogar'); c.wait_for_timeout(150); c.locator('#escolhas button').first.click()
            if not calma: c.wait_for_selector('.corte'); c.wait_for_timeout(250); c.click('.corte')
            c.wait_for_selector('#combate:not([hidden])'); c.wait_for_function(PRONTO, timeout=20000); c.wait_for_timeout(120); return c
        salvo = lambda c: c.evaluate("(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:'));return JSON.parse(localStorage[k])})()")
        def vez(c, i): c.click(f'#combate [data-id={i}]'); c.wait_for_function(PRONTO, timeout=20000); c.wait_for_timeout(120)
        def mexe(c, js): c.evaluate("js=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);new Function('s',js)(s);localStorage[k]=JSON.stringify(s)}", js); c.reload(); c.wait_for_timeout(300); c.click('text=Jogar'); c.wait_for_timeout(200)
        a = lutar(fila=(20, 1, 15, 2, 14, 2)); ok('Rodada 1' in a.inner_text('.cb-turno') and a.locator('.cb-acoes button').count() == 8 and 'espada velha' in a.inner_text('[data-id=For]') and a.is_disabled('[data-id=cura]'), 'combate: rodada, oito ações, arma no botão e cura só quando serve'); audita(a, 'combate')
        vez(a, 'Agi'); t = a.inner_text('.cb-log'); ok(re.search(r'Rodada 1 Você: Golpe rápido.*d20 \(15\) .\d+ = \d+ contra CA \d+, acertou, dano \d+', t) and re.search(r'contra Defesa \d+, errou', t) and 'Rodada 2' in a.inner_text('.cb-turno') and 'Acertou' in a.inner_text('.cb-dado') + t.replace('acertou', 'Acertou'), 'combate: registro com dado, CA e dano')
        r0 = salvo(a)['cena']['pv']; a.click('.cb-extra summary'); a.click('.cb-extra >> text=Desfazer'); a.wait_for_timeout(150); ok('Rodada 1' in a.inner_text('.cb-turno') and salvo(a)['cena']['pv'] > r0 and a.is_visible('#combate'), 'combate: desfazer um turno'); vez(a, 'Agi'); ok('(15)' in a.inner_text('.cb-log') and salvo(a)['cena']['cb']['rod'] == 2, 'combate: desfazer não troca o dado')
        # Texto livre: o código resolve, a IA só narra; número inventado e erro caem no texto do jogo
        def escreve(c, t):
            if not c.locator('.cb-extra').get_attribute('open') is not None: c.click('.cb-extra summary')
            c.fill('.cb-outra input', t); c.press('.cb-outra input', 'Enter'); c.wait_for_function(PRONTO, timeout=20000); c.wait_for_timeout(150)
        mexe(a, "s.cena.pv=s.cena.max=400;s.h.pv=s.h.max=400;s.fila=[12,2,12,2,12,2]"); escreve(a, 'puxo o tapete debaixo dela'); u = [json.loads(x) for x in open(LOG)][-1]; ok('fatos' in u and 'd20' in u['fatos'] and u['situacao']['heroi'] == 'de pé' and 'o chão responde' in a.inner_text('.cb-narra') and any('o chão responde' in l['t'] for l in salvo(a)['log']), 'combate: a IA recebe o desfecho e narra')
        escreve(a, 'grito NUMERO'); ok('9 de vida' not in a.inner_text('.cb-narra') and len(a.inner_text('.cb-narra')) > 15, 'combate: narração com número é recusada'); escreve(a, 'chuto FALHA'); ok(len(a.inner_text('.cb-narra')) > 15, 'combate: sem IA o jogo narra')
        a.click('.cb-rosto'); a.wait_for_timeout(100); ok(a.locator('#painel').is_visible() and a.evaluate("document.elementFromPoint(200,300).closest('#painel')!==null"), 'combate: ficha abre por cima'); a.click('#ff'); a.wait_for_timeout(80); ok(a.evaluate("document.elementFromPoint(200,300).closest('#combate')!==null"), 'combate: ficha fecha'); a.screenshot(path=f'{IMG}/23-combate.png')
        # Vitória devolve à conversa com o resumo; a luta fica dobrada
        mexe(a, "s.cena.pv=1;s.fila=[15];s.cena.cb.jeito='agressivo'"); ok(a.is_visible('#combate'), 'combate: volta depois de recarregar'); vez(a, 'Agi'); ok('Vitória' in a.inner_text('.cb-turno') and a.locator('.cb-acoes button').count() == 2, 'combate: vitória pede a escolha'); audita(a, 'vitória'); a.screenshot(path=f'{IMG}/24-vitoria.png'); a.click('#combate [data-id=fim]'); a.wait_for_function(PRONTO); a.wait_for_timeout(450)
        ok(not a.is_visible('#combate') and re.search(r'Combate contra a loba de cinza: vitória, em \d+ rodadas?\. Dano causado \d+, sofrido \d+\. \+\d+ de experiência', a.inner_text('.cluta summary')) and not a.locator('.cluta .dado').first.is_visible() and a.is_visible('#txt') and not a.evaluate("document.querySelector('#meio').inert"), 'combate: resumo e volta à conversa'); a.click('.cluta summary'); ok(a.locator('.cluta .dado').first.is_visible(), 'combate: luta inteira guardada na conversa'); audita(a, 'conversa depois da luta')
        # Derrota não encerra a campanha
        f = lutar(360, 640, fila=(20, 1, 2, 19), eu=1); vez(f, 'Agi'); ok('Derrota' in f.inner_text('.cb-turno') and f.locator('.cb-acoes button').count() == 3 and f.evaluate("document.querySelector('#combate').scrollHeight<=innerHeight"), 'derrota: três saídas ' + str(f.evaluate("document.querySelector('#combate').scrollHeight")) + f.inner_text('.cb-turno')); audita(f, 'derrota'); f.screenshot(path=f'{IMG}/25-derrota.png'); f.click('#combate [data-id=captura]'); f.wait_for_function(PRONTO); f.wait_for_timeout(450); ok(not f.is_visible('#combate') and salvo(f)['h']['pv'] > 0 and 'derrota' in f.inner_text('.cluta summary'), 'derrota: a história continua')
        # Com animação: inimigo que começa ataca na abertura, dado na tela, toque adianta, nada sobra depois
        w1 = lutar(414, 719, calma=False, fila=(1, 20, 19, 15, 2)); ok(salvo(w1)['cena']['cb']['levou'] > 0 and salvo(w1)['h']['pv'] == int(w1.inner_text('.minha .cb-pv').split('/')[0]) and w1.locator('.cb-ordem > span').first.get_attribute('class').startswith('el'), 'iniciativa do inimigo: ele abre a luta'); w1.click('#combate [data-id=For]'); w1.wait_for_selector('.cb-face canvas'); t0 = time.time(); w1.click('.cb-cena'); w1.wait_for_function(PRONTO, timeout=9000); ok(time.time() - t0 < 1.5 and w1.locator('.cb-face canvas').count() == 0, 'combate: toque adianta o turno'); w1.click('#combate [data-id=For]'); w1.wait_for_function(PRONTO, timeout=20000); w1.wait_for_timeout(500); e1 = salvo(w1); ok(w1.locator('.golpe').count() == 0 and w1.inner_text('.dele .cb-pv') == f"{e1['cena']['pv']}/{e1['cena']['max']}", 'combate: barras iguais ao estado')
        # Animações: cada momento da luta toca a sua, a do chefe não é a genérica, e nada fica tocando fora do lugar
        ANOTA = "window.AN=[];const A=Element.prototype.animate;Element.prototype.animate=function(q,o){if(o&&o.id)AN.push([o.id,q.length,o.duration]);return A.call(this,q,o)}"
        n1 = lutar(calma=False, ini='o Carrasco Aposentado', fila=(20, 1, 15, 3, 2, 3, 2, 19, 15, 3), eu=300, antes=ANOTA); an = lambda: [x[0][8:] for x in n1.evaluate('AN')]; ok(an()[0] == 'p', 'animação: chefe respira'); vez(n1, 'Agi'); ok('leva' in an() and ['inimigo-a', 5, 780] in n1.evaluate('AN'), 'animação: golpe acerta e chefe ataca do jeito dele'); vez(n1, 'Men'); ok('esquiva' in an() and 'prepara' in an(), 'animação: esquiva e preparo'); vez(n1, 'Men'); ok(['inimigo-e', 6, 1150] in n1.evaluate('AN'), 'animação: golpe especial próprio')
        ok(n1.evaluate("document.querySelector('.cb-alvo').getAnimations().length") == 0 and n1.evaluate("document.querySelector('.cb-alvo svg').getAnimations().length") == 1, 'animação: depois do turno só a respiração'); mexe(n1, "s.cena.pv=1;s.fila=[19]"); vez(n1, 'Agi'); ok('tomba' in an() and 'Vitória' in n1.inner_text('.cb-turno'), 'animação: inimigo tomba'); n1.wait_for_timeout(200); n1.screenshot(path=f'{IMG}/28-tomba.png')
        n2 = lutar(calma=False, fila=(20, 1, 15, 3), antes=ANOTA); vez(n2, 'Agi'); ok(any(x[0] == 'inimigo-a' and x[2] == 620 for x in n2.evaluate('AN')), 'animação: comum usa a genérica'); n3 = lutar(fila=(20, 1, 15, 3), antes=ANOTA); vez(n3, 'Agi'); ok(n3.evaluate('AN') == [], 'animação: movimento reduzido fica parado')
        # Pular e sair no meio; campanha antiga em luta continua na conversa
        w1.click('.cb-extra summary') if e1['cena']['t'] == 'luta' else None
        if e1['cena']['t'] == 'luta': w1.click('.cb-extra >> text=Pular cena'); w1.wait_for_function(PRONTO, timeout=9000); w1.wait_for_timeout(500); ok(not w1.is_visible('#combate') and 'a cena foi pulada' in w1.inner_text('#log'), 'combate: pular cena')
        mexe(f, "s.cena={t:'luta',ini:'a loba de cinza',pv:9,max:9};s.esc=null;s.ant=null"); ok(not f.is_visible('#combate') and f.is_visible('#ini') and f.locator('#escolhas button').count() == 3, 'luta antiga segue na conversa')
        for w, h in ((360, 640), (390, 664), (414, 719), (820, 1100), (1024, 700), (1440, 900)): d1 = lutar(w, h, fila=(20, 1, 15, 2)); vez(d1, 'Agi'); m1 = d1.evaluate("(()=>{const c=document.querySelector('#combate'),b=[...c.querySelectorAll('.cb-acoes button')].pop().getBoundingClientRect();return [c.scrollWidth<=c.clientWidth,b.bottom<=innerHeight,c.scrollHeight<=innerHeight+1]})()"); assert all(m1), (w, h, m1); audita(d1, f'combate {w}x{h}'); d1.screenshot(path=f'{IMG}/26-{w}.png'); d1.context.close()
        # Golpes: arma do herói no inimigo e marca do inimigo na tela
        y = pagina(390, 844, calma=False); cria(y, 'Lia', 0)
        def cena(ini, itens, fila, classe='guerreiro', pv=60):
            y.evaluate("a=>{const k=Object.keys(localStorage).find(k=>k.startsWith('taverna:')),s=JSON.parse(localStorage[k]);s.cena={t:'luta',ini:a[0],pv:a[4],max:60};s.h.itens=a[1];s.fila=a[2];s.h.classe=a[3];s.h.pv=s.h.max=40;s.esc=null;s.ant=null;s.guardado=null;s.tensao=2;localStorage[k]=JSON.stringify(s)}", [ini, itens, fila, classe, pv]); y.reload(); y.wait_for_timeout(300); y.click('text=Jogar'); y.wait_for_timeout(150)
        def bate(nome, botao, deu, levou):
            y.locator('#escolhas button, #ops button').filter(has_text=botao).first.click() if y.locator('#escolhas button').filter(has_text=botao).count() else (y.click('#mais'), y.locator('#ops button').filter(has_text=botao).first.click())
            for cl, tem in (('deu', deu), ('levou', levou)):
                if not tem: continue
                y.wait_for_selector('.golpe.' + cl, timeout=9000); y.wait_for_timeout(330); y.screenshot(path=f'{IMG}/17-{nome}-{cl}.png'); assert tem in y.inner_text('.golpe.' + cl), (tem, y.inner_text('.golpe.' + cl)); y.wait_for_selector('.golpe.' + cl, state='detached')
            y.wait_for_function(PRONTO, timeout=9000); ok(y.locator('.golpe').count() == 0, 'golpe: ' + nome)
        cena('a loba de cinza', [{'n': 'a espada velha', 'a': 'For'}], [15, 19]); bate('espada', 'Atacar com força', 'espada velha', '−')
        cena('o vaqueiro de ferro', [{'n': 'a garrucha de dois canos', 'a': 'Agi'}], [15, 19], 'pistoleiro'); bate('pistola', 'Atirar', 'garrucha', '−')
        cena('o cavaleiro oco', [{'n': 'o machado cego', 'a': 'For'}], [15, 19], pv=1); y.locator('#escolhas button').filter(has_text='Atacar com força').first.click(); y.wait_for_selector('.golpe.deu'); y.evaluate("document.getAnimations().forEach(a=>{a.pause();a.currentTime=430})"); y.screenshot(path=f'{IMG}/18-arma.png'); y.evaluate("document.getAnimations().forEach(a=>a.play())"); ok(y.locator('.alvo-g.tomba').count() == 1, 'inimigo vencido tomba'); y.wait_for_function(PRONTO, timeout=9000)
        cena('a loba de cinza', [], [15, 19]); y.locator('#escolhas button').filter(has_text='Atacar com força').first.click(); y.wait_for_selector('.rolando'); t0 = time.time(); y.evaluate("document.querySelector('.rolando').click()"); y.wait_for_function(PRONTO, timeout=9000); ok(time.time() - t0 < 1.2 and y.locator('#log canvas').count() == 0, 'toque na conversa acelera o turno')
        cena('a coisa do duto', [], [20], 'ocultista'); bate('ritual', 'Fazer um ritual', 'ritual', None)
        cena('o Gerente', [], [2, 20]); bate('critico', 'Intimidar', None, '−')
        poe_luta(q, True); q.locator('#escolhas button').first.click(); q.wait_for_timeout(200); ok(q.locator('.corte').count() == 0 and q.is_visible('#combate'), 'movimento reduzido: sem cutscene')
        for w, h in ((820, 1100), (1440, 900)): k = pagina(w, h); cria(k, 'Lia', 1); k.locator('#escolhas button').first.click(); k.wait_for_function(PRONTO); k.wait_for_timeout(200); audita(k, f'{w} px'); k.screenshot(path=f'{IMG}/7-{w}.png')
        assert not erros, erros
finally:
    for x in procs: x.terminate()
print(len(feitos), 'verificações, nenhum erro de página. Imagens em', IMG)
