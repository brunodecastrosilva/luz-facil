/* Metade da Laranja · modo claro e escuro. Na primeira vez, o app segue o aparelho; depois do toque no sol/lua, vale a
   escolha, guardada só neste celular. Este arquivo carrega antes da tela, para ela já nascer na cor certa. */
const TEMA = 'laranja-tema', DO_APARELHO = matchMedia('(prefers-color-scheme: dark)');
const temaEscolhido = () => { try { const t = localStorage.getItem(TEMA); return t === 'claro' || t === 'escuro' ? t : ''; } catch { return ''; } };
const tema = () => document.documentElement.dataset.tema, rotuloTema = () => tema() === 'claro' ? 'Mudar para o modo escuro' : 'Mudar para o modo claro';
function pintarTema(t) {
  document.documentElement.dataset.tema = t; document.querySelector('meta[name=theme-color]').content = t === 'claro' ? '#CBE5C4' : '#0F4029';
  document.querySelectorAll('.tema').forEach(b => b.setAttribute('aria-label', rotuloTema()));
}
pintarTema(temaEscolhido() || (DO_APARELHO.matches ? 'escuro' : 'claro'));
/* onde o navegador não abre a cor em círculo, as cores passam de uma para a outra */
function esmaecer(f) { if (POUCO.matches) return f(); const c = document.documentElement.classList; c.add('virando'); f(); setTimeout(() => c.remove('virando'), 480); }
DO_APARELHO.addEventListener('change', e => { if (!temaEscolhido()) esmaecer(() => pintarTema(e.matches ? 'escuro' : 'claro')); });
/* a cor nova se abre em círculo a partir do botão */
function virarTema(e) {
  const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = tema() === 'claro' ? 'escuro' : 'claro';
  try { localStorage.setItem(TEMA, t); } catch { /* sem memória no navegador, vale até fechar */ }
  if (!document.startViewTransition || POUCO.matches) return esmaecer(() => pintarTema(t));
  const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => pintarTema(t)).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { /* a troca já valeu */ });
}
