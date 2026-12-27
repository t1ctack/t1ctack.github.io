"""Gera os PDFs do currículo e a folha que aparece na prancheta, a partir de js/curriculo.js.
Uso: pip install playwright pillow pdf2image && playwright install chromium && python3 curriculo.py"""
import functools, http.server, os, pathlib, threading
from playwright.sync_api import sync_playwright
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=R)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    for l, n in (('pt', 'Curriculo'), ('en', 'Resume')):
        g = b.new_page(viewport={'width': 794, 'height': 1123}, device_scale_factor=1.6); g.goto(f'http://127.0.0.1:{s.server_port}/curriculo.html?l={l}'); g.wait_for_selector('html[data-pronto]')
        g.pdf(path=R / f'curriculo/Luis-Felipe-Rodrigues-de-Souza-{n}.pdf', prefer_css_page_size=True, print_background=True, tagged=True)
        g.add_style_tag(content='main{margin:0!important}'); g.screenshot(path='/tmp/cv.png', clip={'x': 0, 'y': 0, 'width': 794, 'height': 1123}); Image.open('/tmp/cv.png').convert('RGB').save(R / f'assets/quadro-curriculo-{l}.webp', quality=84)
    b.close()
