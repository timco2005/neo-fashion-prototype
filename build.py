"""Собирает index.html из src/: python3 build.py"""
from pathlib import Path
src = Path(__file__).parent / 'src'
js = '\n'.join((src / f).read_text() for f in ['i18n.js', 'i18n_v4.js', 'app.js', 'app_v4.js'] if (src / f).exists())
html = (src / 'shell.html').read_text().replace('/*I18N*/', '').replace('/*APP*/', js)
(Path(__file__).parent / 'index.html').write_text(html)
print('index.html built')
