/* Quadros da entrada da casa (para julgar a animação): node tools/quadros.mjs → /tmp/q/NN.png */
import { chromium } from 'playwright';
import { servir } from '../tests/servidor.mjs';
import { mkdirSync, rmSync } from 'node:fs';
rmSync('/tmp/q', { recursive: true, force: true }); mkdirSync('/tmp/q', { recursive: true });
const s = await servir();
const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'pt-BR' });
await p.goto(s.url); await p.waitForTimeout(600);
await p.click('[data-acao=montar]'); await p.waitForTimeout(500);
await p.click('dialog [data-ok]');
for (let i = 0; i < 8; i++) { await p.waitForTimeout(i < 4 ? 120 : 350); await p.screenshot({ path: `/tmp/q/${i}.png` }); }
await b.close(); await s.fechar();
