"""Собирает index.html из src/: python3 build.py"""
from pathlib import Path
root = Path(__file__).parent
src = root / 'src'
read = lambda f: (src / f).read_text() if (src / f).exists() else ''
app = read('app.js').replace('/*V4*/', read('app_v4.js') + '\n' + read('app_v5.js'))
js = read('i18n.js') + '\n' + read('i18n_v4.js') + '\n' + read('i18n_v5.js') + '\n' + app
html = read('shell.html').replace('/*I18N*/\n/*APP*/', js)
(root / 'index.html').write_text(html)
print('index.html built')
