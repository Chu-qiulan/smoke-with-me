"""Rebuild the four offline applications using only the Python standard library."""
import argparse
import base64
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
ASSETS = ROOT / 'assets'
OUT = ROOT / 'dist'
DEBUG = SRC / 'debug'
sys.path.insert(0, str(DEBUG))
from motion_panel import install


def read(path):
    return path.read_text(encoding='utf-8-sig')


def inline(path):
    def script(match):
        return '<script>' + read(ROOT / match[1]) + '</script>'
    html = re.sub(r'<script src="([\w./-]+\.js)"></script>', script, read(path))
    for name in ('canon.ogg', 'forget-me-not.ogg'):
        token = '{{' + name + '}}'
        if token in html:
            audio = base64.b64encode((ASSETS / 'audio' / name).read_bytes()).decode('ascii')
            html = html.replace(token, audio)
    looks = []
    for i in range(6):
        look = json.loads(read(ASSETS / 'characters' / f'{i}.json'))
        if look.get('format') != f'five-v2-{i}' or not isinstance(look.get('values'), dict):
            raise ValueError(f'Unexpected character format at slot {i}')
        looks.append(look)
    data = json.dumps(looks, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    return html.replace('/*CHARACTER_DEFAULTS*/[]', data.replace('</', '<\\/'))


def applications():
    layers = json.loads(read(ASSETS / 'paint.json'))
    for idx, image in layers.items():
        if idx not in list('012345') or not image.startswith('data:image/png;base64,'):
            raise ValueError('Invalid paint layer')
    paint = json.dumps(layers)
    wall = inline(SRC / 'wallpaper/index.html').replace('{{PAINT_DATA}}', paint)
    yield 'index.html', wall

    # Only the developer page has action overrides and the inspector.
    hooks = wall.replace('  pairHistory.remember(pairId(),name);',
                         '  if(!lab.active)pairHistory.remember(pairId(),name);')
    hooks = hooks.replace('acceptedAt=elapsed;love.visible=false;\n\n',
                          'acceptedAt=elapsed;love.visible=false;\n   if(lab.active)lab.refresh=true\n')
    yield 'development.html', install(hooks, DEBUG)
    yield 'model-editor.html', inline(SRC / 'model/index.html')

    # The paint studio exports the ordinary wallpaper, with its own UI removed.
    start = wall.index('<script type="application/json" id="paintData">')
    header = wall[:start]
    boot = 'const cleanHeader=' + json.dumps(header, ensure_ascii=False) + ';\n'
    boot += read(SRC / 'paint/paintStudio.js')
    studio = header.replace('陪一根 · 晚风阳台', '晚风 · 模型涂绘室')
    studio += read(SRC / 'paint/paintStudio.html') + wall[start:wall.rindex('</body>')]
    studio += '<script id="studioCode">' + boot.replace('</script', '<\\/script') + '</script>'
    yield 'paint-editor.html', studio + '</body></html>'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify committed HTML without writing it')
    parser.add_argument('--zip', action='store_true', help='Create an offline bundle in packages/')
    args = parser.parse_args()
    if not args.check:
        OUT.mkdir(exist_ok=True)
    files = []
    for name, html in applications():
        path = OUT / name
        payload = html.replace('\r\n', '\n').replace('\n', '\r\n').encode('utf-8')
        if args.check:
            if not path.is_file() or path.read_bytes() != payload:
                sys.exit(f'Out of date: {path.name}')
        else:
            path.write_bytes(payload)
        files.append(path)
        print(name, len(payload))
    if args.zip:
        folder = ROOT / 'packages'
        folder.mkdir(exist_ok=True)
        with ZipFile(folder / 'smoke-with-me-v2.0.zip', 'w', ZIP_DEFLATED, compresslevel=9) as archive:
            for f in files + [ROOT / 'docs/debug.md', ROOT / 'vendor/THREE-LICENSE.txt',
                              ROOT / 'NOTICE.md', ROOT / 'docs/offline.md']:
                archive.write(f, 'smoke-with-me/' + f.name)


if __name__ == '__main__':
    main()
