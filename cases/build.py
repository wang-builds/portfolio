"""Build the single-file demo with Python 3, no dependencies."""
from pathlib import Path
BASE = Path(__file__).resolve().parent
DEST = BASE.parent / 'docs' / 'work' / 'index.html'

def read(name):
    return (BASE / name).read_text(encoding='utf-8')

def render():
    scripts = ['launch.js', 'support.js', 'shift.js', 'shell.js']
    body = '\n'.join(read(name) for name in scripts)
    assert '</script' not in body.lower()
    return (read('page.html')
            .replace('/* STYLE */', read('style.css'))
            .replace('/* LOGIC */', "'use strict';\n" + body))

if __name__ == '__main__':
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(render(), encoding='utf-8')
