#!/usr/bin/env node
/* Servidor local: serve o repositório em http://127.0.0.1:<porta>/luz-facil/, o mesmo caminho do GitHub Pages. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };

export function servir(porta = 0) {
  const srv = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (p === '/' || p === '/luz-facil') { res.writeHead(302, { location: '/luz-facil/' }); return res.end(); }
    if (!p.startsWith('/luz-facil/')) { res.writeHead(404); return res.end('Não encontrado'); }
    p = p.slice('/luz-facil'.length); if (p.endsWith('/')) p += 'index.html';
    const arq = resolve(RAIZ, '.' + p);
    if (!arq.startsWith(RAIZ + sep) || arq.split(sep).some(x => x === '.git' || x === 'node_modules')) { res.writeHead(404); return res.end(); }
    try { const corpo = await readFile(arq); res.writeHead(200, { 'content-type': TIPOS[extname(arq).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(corpo); }
    catch { res.writeHead(404); res.end('Não encontrado'); }
  });
  return new Promise(ok => srv.listen(porta, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}/luz-facil/`, fechar: () => new Promise(r => srv.close(r)) })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await servir(Number(process.argv[2]) || 8080); console.log('Luz Fácil em ' + s.url); }
