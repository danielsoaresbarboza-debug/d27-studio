/* Só no papel de parede (?fundo=1). O Lively manda o movimento do mouse mesmo com outra janela na frente e perde o "soltou"
   fora da área de trabalho. Sem botão apertado aqui, nada chega ao Universo; e um arrasto parado se solta sozinho. */
(() => {
'use strict';
if (!new URLSearchParams(location.search).has('fundo')) return; document.body.dataset.fundo = '1';
let p = null; const cena = (x) => x.target instanceof Element && x.target.closest('#mapa') && !x.target.closest('button,a,input');
const solta = () => { if (!p) return; const q = p; clearTimeout(q.t); p = null; q.alvo.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: q.id, clientX: q.x, clientY: q.y, pointerType: 'mouse' })); }, relogio = () => { clearTimeout(p.t); p.t = setTimeout(solta, 900); };
addEventListener('pointerdown', (x) => { if (!x.isTrusted || !cena(x)) return; solta(); p = { id: x.pointerId, alvo: x.target, x: x.clientX, y: x.clientY }; relogio(); }, true);
addEventListener('pointermove', (x) => { if (!x.isTrusted) return; if (!p) { if (cena(x)) x.stopImmediatePropagation(); return; } if (Math.hypot(x.clientX - p.x, x.clientY - p.y) > 320) { x.stopImmediatePropagation(); solta(); return; } p.x = x.clientX; p.y = x.clientY; relogio(); }, true);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (x) => { if (p && x.isTrusted) { clearTimeout(p.t); p = null; } }, true);
addEventListener('blur', solta);
// No papel de parede, passar o mouse em um link mostra o endereço no canto e uma etiqueta. O clique continua valendo, sem o endereço.
const limpa = () => { for (const a of document.querySelectorAll('a[href]')) { a.dataset.rota = a.getAttribute('href'); a.removeAttribute('href'); a.setAttribute('role', 'link'); a.tabIndex = 0; a.style.cursor = 'pointer'; } for (const x of document.querySelectorAll('[title]')) { if (!x.getAttribute('aria-label') && !x.textContent.trim()) x.setAttribute('aria-label', x.title); x.removeAttribute('title'); } };
const vai = (x) => { const a = x.target.closest?.('a[data-rota]'); if (!a) return; const d = a.dataset.rota; if (d.startsWith('#')) location.hash = d; else window.open(d, '_blank', 'noopener'); };
addEventListener('click', vai, true); document.addEventListener('keydown', (x) => { if (x.key === 'Enter' && x.target.matches?.('a[data-rota]')) vai(x); });
new MutationObserver(limpa).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'title'] }); limpa();
})();
