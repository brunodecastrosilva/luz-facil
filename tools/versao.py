"""Troca a versão em todos os lugares: python3 tools/versao.py 0.2.0  (o CHANGELOG é escrito à mão)"""
import re, sys, pathlib
nova = sys.argv[1]
raiz = pathlib.Path(__file__).resolve().parent.parent
atual = re.search(r'"version": "([^"]+)"', (raiz / 'package.json').read_text())[1]
for nome in ['sw.js', 'package.json', 'package-lock.json', 'index.html', 'app.js']:
    f = raiz / nome; t = f.read_text()
    if nome == 'package-lock.json':
        t = t.replace(f'"version": "{atual}"', f'"version": "{nova}"', 2)
    else:
        t = t.replace(atual, nova)
    f.write_text(t)
print(atual, '->', nova)
