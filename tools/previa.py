"""Monta em ../previa a cópia que vai para a prévia privada (artefato do claude.ai): sem CSP própria, sem manifesto."""
import re, shutil, os
os.makedirs('../previa/icons', exist_ok=True)
for a in ['estilo.css', 'app.js', 'conta.js', 'dados.js']: shutil.copy(a, '../previa/' + a)
shutil.copy('icons/icon-192.png', '../previa/icons/icon-192.png')
s = open('index.html').read()
s = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', '', s)
s = s.replace('<title>Luz Fácil</title>', '<title>Luz Fácil (prévia)</title>\n<meta name="claude:search" content="Prévia do Luz Fácil, um aplicativo que mostra para onde vai a conta de luz. A pessoa lista os aparelhos da casa, anota leituras do relógio e simula mudanças. A tela tem um relógio de luz antigo com disco girando e fios acesos ligando cada aparelho. Também conhecido como calculadora de consumo de energia.">')
s = s.replace('<link rel="manifest" href="manifest.webmanifest">\n', '').replace('<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n', '')
s = re.sub(r'\?v=[\d.]+', '', s)
open('../previa/index.html', 'w').write(s)
print('prévia pronta')
