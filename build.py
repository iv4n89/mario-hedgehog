from pathlib import Path
from base64 import b64encode
root = Path(__file__).parent
docs = root / 'docs'
html = (docs/'index.html').read_text(encoding='utf8')
for name in ['data.js','game.js']:
    html = html.replace(f'<script src="{name}"></script>', '<script>'+ (docs/name).read_text(encoding='utf8')+'</script>')
for name in ['actors.png','fg.png','bg.png']:
    html = html.replace(name,'data:image/png;base64,'+b64encode((docs/name).read_bytes()).decode())
(root/'Jugar.html').write_text(html,encoding='utf8')
