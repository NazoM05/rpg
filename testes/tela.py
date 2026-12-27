"""Testes de tela em celular (390 e 360 px), com um Gemini falso. Uso: python3 testes/tela.py [pasta para as imagens]"""
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(); LOG = tempfile.mktemp()
CHROME = next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None)
procs = [subprocess.Popen(['node', 'testes/gemini-falso.js'], cwd=RAIZ, env={**os.environ, 'PORT': '4001', 'DIARIO': LOG}), subprocess.Popen(['node', 'servidor.js'], cwd=RAIZ, env={**os.environ, 'PORT': '3100', 'GEMINI_API_KEY': 'x', 'GEMINI_URL': 'http://localhost:4001'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)]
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
            p.locator('#mundos button').nth(mundo).click(); p.fill('#nome', nome); p.click('text=Começar aventura'); p.wait_for_selector('#escolhas button'); p.wait_for_timeout(150)
        def diz(p, t):
            p.fill('#txt', t); p.click('#env'); p.wait_for_function(PRONTO); p.wait_for_timeout(120)
        dado = lambda p: p.locator('.dado').last.locator('.res span').inner_text()
        p = pagina(); audita(p, 'início'); p.locator('#mundos button').first.click(); p.click('summary'); p.wait_for_timeout(100); audita(p, 'criação'); p.screenshot(path=f'{IMG}/1-sessao-zero.png', full_page=True)
        p.check('#ln-criancas'); p.fill('#ln-livre', 'aranhas gigantes'); p.select_option('#ln-tom', 'leve'); p.fill('#nome', 'Eldrin'); p.click('text=Começar aventura'); p.wait_for_selector('#escolhas button'); p.wait_for_timeout(200)
        # 1. três escolhas, com o texto livre sempre à mão
        ok(p.locator('#escolhas button').count() == 3 and p.is_visible('#txt'), 'três escolhas e campo livre'); ok(not p.is_visible('#ops'), 'mais ações recolhidas no celular'); audita(p, 'conversa'); p.screenshot(path=f'{IMG}/2-conversa.png')
        p.click('#mais'); ok(p.is_visible('#ops') and p.locator('#ops button').count() >= 2, 'mais ações abrem'); p.click('#mais')
        # 2. modos
        diz(p, 'escalo o muro'); p.click('#modos >> text=Falar'); diz(p, 'Quem mandou você?'); ok(p.locator('.fala.eu').last.get_attribute('data-m') == 'falar' and 'Persuasão' in p.locator('.dado').last.inner_text(), 'falar')
        n = p.locator('.dado').count(); p.click('#modos >> text=Guiar'); diz(p, 'quero mais mistério'); ok(p.locator('.dado').count() == n and 'Rumo novo' in p.locator('.fala.dm').last.inner_text(), 'guiar não rola dado'); p.screenshot(path=f'{IMG}/3-modos.png'); p.click('#modos >> text=Agir')
        ped = [json.loads(x) for x in open(LOG)]; u = [x for x in ped if 'acao' in x]; ok([x['modo'] for x in u] == ['agir', 'falar', 'guiar'] and u[-1]['limites'] == {'evitar': ['Crianças em perigo'], 'outros': 'aranhas gigantes', 'tom': 'Leve: aventura com humor, sem crueldade'}, 'limites e modo chegam ao mestre')
        # 3. gerar de novo mantém o dado; desfazer volta e devolve o texto
        diz(p, 'puxo a corda'); d, tx, m = dado(p), p.locator('.fala.dm').last.inner_text(), p.locator('#log > *').count(); p.click('text=Gerar de novo'); p.wait_for_function(PRONTO); p.wait_for_timeout(150); ok(dado(p) == d and p.locator('.fala.dm').last.inner_text() != tx and p.locator('#log > *').count() == m, 'gerar de novo: outra narração, mesmo dado')
        p.click('#turno >> text=Desfazer'); p.wait_for_timeout(100); ok(p.locator('#log > *').count() < m and p.input_value('#txt') == 'puxo a corda' and not p.is_visible('#turno'), 'desfazer'); diz(p, 'puxo a corda'); ok(dado(p) == d, 'desfazer não troca o dado')
        # 5. ficha que rola
        p.click('#bf'); p.wait_for_timeout(100); audita(p, 'ficha'); p.screenshot(path=f'{IMG}/4-ficha.png'); p.click('#fe >> text=Furtividade'); p.wait_for_function(PRONTO); p.wait_for_timeout(100); ok('Furtividade' in p.locator('.dado').last.inner_text() and 'guardado' in p.locator('.fala.dm').last.inner_text(), 'ficha rola e manda para a conversa'); d = dado(p)
        diz(p, 'passo pelo guarda'); ok(dado(p) == d and 'Furtividade' in p.locator('.dado').last.inner_text(), 'teste da ficha vale na próxima ação')
        # 7. pular cena, mesmo com o mestre pensando
        p.fill('#txt', 'espero LENTO'); p.click('#env'); p.wait_for_timeout(200); ok(p.is_visible('#pula') and p.is_enabled('#pula'), 'pular cena visível durante a espera'); p.click('#pula'); p.wait_for_function(PRONTO); p.wait_for_timeout(4300); ok('LENTO' not in p.locator('#log').inner_text() and 'Pular cena' in p.locator('#log').inner_text(), 'pular cena cancela a espera')
        diz(p, 'tento FALHA na IA'); ok(p.locator('.dado').count() > 0, 'sem IA o motor responde')
        # 8. arquivos e recap
        p.click('#bf'); p.click('#fk >> text=WhatsApp'); p.wait_for_timeout(150); z = p.evaluate('navigator.clipboard.readText()'); ok(z.startswith('🎲 *') and '*Missão:*' in z, 'recap para WhatsApp')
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
        e = pagina(); cria(e, 'Rui'); est = lambda: e.evaluate("JSON.parse(localStorage[Object.keys(localStorage).find(k=>k.startsWith('taverna:'))])"); pedidos = lambda: [json.loads(x) for x in open(LOG)]
        for _ in range(12):
            diz(e, 'puxo a corda')
            if est()['h']['bolsa'] and est()['cena']['t'] == 'local': break
        z = est(); ok(z['h']['bolsa'] == ['a chave de osso'] and z['missoes'][0]['n'] == 'Achar o gato da vizinha' and z['npcs'][0]['n'] == 'Tereza' and any(r['n'] == 'A maré sobe' for r in z['relogios']), 'mudança da IA entra na campanha')
        e.click('#bf'); e.wait_for_timeout(150); tx = e.inner_text('#painel'); ok(all(x in tx for x in ('chave de osso', 'Achar o gato da vizinha', 'Tereza', 'A maré sobe', f"{z['tensao']}/10")), 'ficha mostra inventário, missões, conhecidos, relógios e tensão'); audita(e, 'ficha com estado'); e.locator('#ten').scroll_into_view_if_needed(); e.screenshot(path=f'{IMG}/8-estado.png'); e.click('#ff')
        diz(e, 'olho o poço'); u = pedidos()[-1]['estado']; ok('a chave de osso' in u['inventario'] and u['vida'] == f"{z['h']['pv']}/{z['h']['max']}" and u['tensao'] == z['tensao'] and [m['nome'] for m in u['missoes']][1:] == ['Achar o gato da vizinha'], 'mestre recebe o estado da ficha')
        for _ in range(8):
            if est()['esc']: break
            diz(e, 'olho em volta')
        t3 = e.locator('#escolhas button').first.inner_text().split('\n')[0]; n = len(pedidos()); e.screenshot(path=f'{IMG}/9-escolhas-ia.png'); e.locator('#escolhas button').first.click(); e.wait_for_function(PRONTO); ok(t3.startswith('Sigo a trilha') and pedidos()[-1]['acao'] == t3 and len(pedidos()) == n + 1, 'escolha da IA vira ação')
        def torto(acao, vezes, aplica):
            for _ in range(20):
                if est()['cena']['t'] == 'local': break
                e.click('#pula'); e.wait_for_timeout(80)
            a, n = est(), len(pedidos()); diz(e, acao); d, nv = est(), pedidos()[n:]; ch = lambda s: (s['h']['bolsa'], s['missoes'], s['npcs'], [r for r in s['relogios'] if not r.get('cap')])
            assert len(nv) == vezes, (acao, len(nv)); assert ('Deu ' in e.locator('.fala.dm').last.inner_text() or 'Deu ' in e.locator('.fala.dm').nth(-2).inner_text()), acao; assert (ch(a) != ch(d)) == aplica, (acao, ch(a), ch(d)); return nv
        nv = torto('salto TORTO1', 2, True); ok('hp' in nv[1]['correcao'], 'resposta torta: pede de novo com o motivo e aplica a segunda')
        torto('salto TORTO2', 2, False); ok(True, 'duas respostas tortas: só a narração'); torto('salto CORTADO', 2, False); ok(True, 'JSON cortado: só a narração'); torto('salto SEMESQUEMA', 2, True); ok(True, 'API recusa o esquema: manda como texto')
        # animação ligada, tela estreita e tela grande
        g = pagina(360, 640, calma=False); cria(g, 'Ana', 3); audita(g, '360 px'); g.locator('#escolhas button').first.click(); g.wait_for_timeout(500); ok(g.locator('.rolando canvas').count() == 1, 'd20 em 3D rolando'); g.wait_for_function(PRONTO, timeout=15000); g.wait_for_timeout(600); g.screenshot(path=f'{IMG}/6-360.png')
        for w, h in ((820, 1100), (1440, 900)): k = pagina(w, h); cria(k, 'Lia', 1); k.locator('#escolhas button').first.click(); k.wait_for_function(PRONTO); k.wait_for_timeout(200); audita(k, f'{w} px'); k.screenshot(path=f'{IMG}/7-{w}.png')
        assert not erros, erros
finally:
    for x in procs: x.terminate()
print(len(feitos), 'verificações, nenhum erro de página. Imagens em', IMG)
