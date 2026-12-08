#!/usr/bin/env node
/* Verificação antes de publicar: versão igual em todo lugar, arquivos do service worker existem, sem segredos. */
import { readFile, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const ler = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
const falhas = []; const ok = m => console.log('  ok    ' + m); const falha = m => { falhas.push(m); console.log('  FALHA ' + m); };

const v = JSON.parse(await ler('package.json')).version;
const onde = {
  'app.js': (await ler('app.js')).match(/VERSAO = '([^']+)'/)?.[1],
  'sw.js': (await ler('sw.js')).match(/VERSAO = '([^']+)'/)?.[1],
  'CHANGELOG.md': (await ler('CHANGELOG.md')).match(/^## (\d+\.\d+\.\d+)/m)?.[1],
  'index.html (estilo)': (await ler('index.html')).match(/estilo\.css\?v=([\d.]+)/)?.[1],
  'index.html (app)': (await ler('index.html')).match(/app\.js\?v=([\d.]+)/)?.[1],
};
for (const [k, x] of Object.entries(onde)) x === v ? ok(`versão ${v} em ${k}`) : falha(`versão em ${k} é ${x}, e no package.json é ${v}`);

const sw = await ler('sw.js');
for (const a of [...sw.match(/ARQUIVOS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(a => a !== './' && !a.includes('?v='))) {
  try { await stat(new URL('../' + a, import.meta.url)); } catch { falha(`o service worker guarda ${a}, que não existe`); }
}
ok('arquivos do service worker conferidos');

const man = JSON.parse(await ler('manifest.webmanifest'));
for (const k of ['id', 'start_url', 'scope']) man[k] === '/luz-facil/' ? ok(`manifesto: ${k}`) : falha(`manifesto: ${k} devia ser /luz-facil/`);

const html = await ler('index.html');
/lang="pt-BR"/.test(html) ? ok('idioma da página') : falha('falta lang="pt-BR"');
/user-scalable=no|maximum-scale=1/.test(html) ? falha('o zoom está bloqueado') : ok('zoom liberado');
/Content-Security-Policy/.test(html) ? ok('política de segurança de conteúdo') : falha('falta a CSP');

const arquivos = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean).filter(a => !/\.(png|ico)$/.test(a));
const SEGREDOS = [/ghp_[A-Za-z0-9]{30,}/, /github_pat_[A-Za-z0-9_]{30,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /AIza[0-9A-Za-z_-]{35}/, /sk-[A-Za-z0-9]{32,}/];
let achou = false;
for (const a of arquivos) { const t = await ler(a).catch(() => ''); if (a !== 'tools/verificar.mjs' && SEGREDOS.some(r => r.test(t))) { achou = true; falha(`possível segredo em ${a}`); } }
if (!achou) ok('sem segredos no repositório');

for (const a of ['app.js', 'conta.js', 'dados.js', 'index.html']) { const t = await ler(a); if (/\b(opcional|se quiser)\b/i.test(t)) falha(`${a} diz "opcional" ou "se quiser"`); }
ok('textos sem "opcional" nem "se quiser"');

console.log(falhas.length ? `\n${falhas.length} falha(s).` : '\nTudo certo.'); process.exit(falhas.length ? 1 : 0);
