"""Transforma os desenhos de inimigos.js e chefes.js em pixel art: public/inimigos.webp. Uso: python3 ferramentas/pixel.py
Precisa de Playwright, OpenCV e Node. Cada desenho ocupa 120x142 pixels, na ordem de PIXEL (chefes.js)."""
import json, os, subprocess, tempfile
import cv2, numpy as np
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PUB = os.path.join(RAIZ, 'public'); L, A, E, COL = 120, 142, 6, 8
JS = """const fs=require('fs'),d=process.argv[1]+'/';const M=new Function(['textos','inimigos','chefes','classes','mundos','estado','memoria','golpes','campanha','motor'].map(f=>fs.readFileSync(d+f+'.js','utf8')).join('\\n')+';return {INIMIGOS,GENERICO,PIXEL}')();
console.log(JSON.stringify(M.PIXEL.map(n=>[n,M.INIMIGOS[n]||M.GENERICO]).map(([n,f])=>[n,f.s(),!!f.semSombra])))"""
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47

def ruido(rng, esc):
    g = rng.random((A // esc + 3, L // esc + 3)).astype('float32'); return cv2.resize(g, None, fx=esc, fy=esc, interpolation=cv2.INTER_CUBIC)[:A, :L] - .5

def pixela(rgba, sombra, semente):
    """rgba em 6x, cores chapadas. Volume por peça, luz do alto à esquerda, 6 tons por cor, pontilhado e contorno preto."""
    rng = np.random.default_rng(semente); yy, xx = np.mgrid[:A, :L]
    # Cor de cada pixel: a mais comum no bloco 6x6, para não misturar bordas.
    b = rgba.reshape(A, E, L, E, 4).swapaxes(1, 2).reshape(A, L, E * E, 4); ch = (b[..., 0].astype(np.uint32) << 16) | (b[..., 1].astype(np.uint32) << 8) | b[..., 2]; op = b[..., 3] > 225
    cor = np.zeros((A, L), np.uint32); cheio = op.mean(2) >= .5
    for y, x in zip(*np.where(cheio)):
        v, n = np.unique(ch[y, x][op[y, x]], return_counts=True); cor[y, x] = v[np.argmax(n)]
    cor3 = np.dstack([cor >> 16 & 255, cor >> 8 & 255, cor & 255]).astype('float32')
    # Lado claro e lado escuro da mesma peça viram uma peça só: o tom escuro vira sombra, sem costura no meio.
    luz = np.zeros((A, L), 'float32'); cs = [c for c in np.unique(cor[cheio]) if (cor == c).sum() > 90]; rgb = lambda c: np.array([c >> 16 & 255, c >> 8 & 255, c & 255], 'float32')
    lados = lambda m, q, e: (m & np.roll(q, 1, e)).sum() + (m & np.roll(q, -1, e)).sum(); feitos = set()
    for c in sorted(cs, key=lambda c: rgb(c).sum()):
        m = (cor == c) & cheio
        if c in feitos: continue
        for o in sorted(cs, key=lambda o: -rgb(o).sum()):
            x, y = rgb(c), rgb(o); r = x.sum() / y.sum()
            if .5 < r < .97 and x.sum() > 45 and np.abs(x / x.sum() - y / y.sum()).max() < .05:
                q = (cor == o) & cheio; v, h = lados(m, q, 1), lados(m, q, 0)
                if v > 12 and v > 1.6 * h: luz[m] += (r - 1) * 1.25; cor[m] = o; feitos.add(o); break
    cor3 = np.dstack([cor >> 16 & 255, cor >> 8 & 255, cor & 255]).astype('float32')
    pecas = np.zeros((A, L), int); k = 0
    for c in np.unique(cor[cheio]):
        n, q, st, _ = cv2.connectedComponentsWithStats(((cor == c) & cheio).astype('uint8'), connectivity=8)
        for i in range(1, n):
            m = q == i; k += 1; pecas[m] = k; area = st[i, 4]
            if area < 14: continue
            d = cv2.distanceTransform(np.pad(m, 1).astype('uint8'), cv2.DIST_L2, 5)[1:-1, 1:-1]; r = min(d.max(), 13); h = np.sqrt(np.clip(1 - (1 - np.clip(d / r, 0, 1)) ** 2, 0, 1)) * r
            h = cv2.GaussianBlur(h, (0, 0), 1.1); gy, gx = np.gradient(h); luz[m] += np.clip((gx * .55 + gy * .75), -1.1, 1.1)[m] * .62
            if area > 420 and st[i, 3] > 34 and st[i, 1] + st[i, 3] > 80: # pano: dobras que abrem para baixo
                cx = st[i, 0] + st[i, 2] / 2; f = (xx - cx) / (.55 + (yy - st[i, 1]) / st[i, 3] * .75); o = np.sin(f * .62 + ruido(rng, 22) * 3.2 + semente); luz[m] += (np.sign(o) * np.abs(o) ** .7 * .26 * np.clip((yy - st[i, 1]) / 22, 0, 1))[m]
    sil = cv2.distanceTransform(np.pad(cheio, 1).astype('uint8'), cv2.DIST_L2, 5)[1:-1, 1:-1]; g = cv2.GaussianBlur(np.minimum(sil, 16), (0, 0), 2); gy, gx = np.gradient(g)
    luz += np.clip(gx * .5 + gy * .45, -.8, .8) * .5 + ruido(rng, 5) * .34 + ruido(rng, 2) * .22 - (yy - 60) / A * .3
    miudo = np.bincount(pecas.ravel(), minlength=k + 1)[pecas] < 14
    n = np.round(luz * 3 + BAYER[yy % 4, xx % 4] * .75); n = np.clip(n, -3, 3) / 3; n[miudo] = 0
    # Rampa: sombra puxa para o roxo, luz para o creme; cor mais viva que a do desenho.
    cinza = cor3.mean(2, keepdims=True); viva = np.clip(cinza + (cor3 - cinza) * 1.28, 0, 255); viva[miudo] = cor3[miudo]; n = n[..., None]
    esc = viva * (1 + n * .72) + np.array([10, 2, 22]) * -n; cla = viva + (np.array([255, 238, 205]) - viva) * n * .46; out = np.where(n < 0, esc, cla + n * 6)
    # Linha escura entre peças de cor bem diferente; contorno preto por fora.
    for dy, dx in ((0, 1), (1, 0)):
        p2, c2 = np.roll(pecas, (-dy, -dx), (0, 1)), np.roll(cor3, (-dy, -dx), (0, 1)); borda = (pecas != p2) & cheio & (p2 > 0) & (np.abs(cor3 - c2).sum(2) > 70) & ~miudo & ~np.roll(miudo, (-dy, -dx), (0, 1)); out[borda] = out[borda] * .42
    fora = cv2.dilate(cheio.astype('uint8'), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))).astype(bool) & ~cheio
    res = np.zeros((A, L, 4), 'uint8')
    if sombra: e = ((xx - 60) / 47) ** 2 + ((yy - 134) / 7) ** 2; s = e + BAYER[yy % 4, xx % 4] * .5 < 1; res[s] = (8, 6, 16, 255)
    # Brilho e véu (transparentes no desenho) viram pontilhado.
    am = b[..., 3].astype('float32').mean(2) / 255; tom = (b[..., :3].astype('float32') * b[..., 3:]).sum(2) / np.maximum(b[..., 3:].astype('float32').sum(2), 1); veu = ~cheio & (am > .28) & (am * .85 + BAYER[yy % 4, xx % 4] > .36); res[veu, :3] = tom[veu]; res[veu, 3] = 255
    res[cheio, :3] = np.clip(out, 0, 255)[cheio]; res[cheio, 3] = 255; res[fora] = (9, 7, 14, 255); return res

lista = json.loads(subprocess.run(['node', '-e', JS, PUB], capture_output=True, text=True, check=True).stdout); folha = np.zeros((A * -(-len(lista) // COL), L * COL, 4), 'uint8')
with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if os.path.exists(c)), None), args=['--no-sandbox']); p = nav.new_page(viewport={'width': L * E, 'height': A * E})
    for i, (nome, svg, sem) in enumerate(lista):
        p.set_content(f'<style>body{{margin:0;background:none}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {A}" width="{L * E}" height="{A * E}" shape-rendering="crispEdges">{svg}</svg>')
        q = cv2.cvtColor(cv2.imdecode(np.frombuffer(p.screenshot(omit_background=True), 'uint8'), -1), cv2.COLOR_BGRA2RGBA); y, x = i // COL * A, i % COL * L; folha[y:y + A, x:x + L] = pixela(q, not sem, i + 1)
arq = os.path.join(PUB, 'inimigos.webp'); cv2.imwrite(arq, cv2.cvtColor(folha, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 101]); print(len(lista), 'desenhos,', os.path.getsize(arq) // 1024, 'KB')
