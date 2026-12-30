/* Cor do Jarvis: controle deslizante, cores prontas e uma prova dos movimentos. A mesma cor vale na abertura e no Jarvis da área de trabalho. */
(() => {
'use strict';
const K = window.D27Central, L = () => window.D27JarvisLuz, J = window.JarvisLuz; if (!K || !J) return;
const PRONTAS = [['Ouro', 43, 1], ['Âmbar', 28, 1], ['Vermelho', 2, .95], ['Rosa', 330, .9], ['Roxo', 272, .9], ['Azul', 208, 1], ['Ciano', 186, 1], ['Verde', 150, .85], ['Prata', 43, 0]], PROVAS = [['calmo', 'Parado'], ['ouve', 'Ouvindo'], ['pensa', 'Trabalhando'], ['diz', 'Falando']];
let c = null, antes = null, tm = 0; const $ = (s) => document.querySelector(s), igual = (a, h, s) => Math.abs(a.h - h) < 2 && Math.abs(a.s - s) < .03;
function mostra() { L()?.amostra(c); const p = $('.jc'); if (!p) return; p.style.setProperty('--h', J.css(c).cor); $('#jc-h').value = c.h; $('#jc-s').value = Math.round(c.s * 100); p.querySelectorAll('[data-jc-p]').forEach((b) => { const [, h, s] = PRONTAS[+b.dataset.jcP]; b.setAttribute('aria-pressed', igual(c, h, s)); }); }
/** Guarda sozinho um instante depois de parar de mexer. */
function guarda() { clearTimeout(tm); const x = { ...c }; tm = setTimeout(async () => { tm = 0; const r = await K.manda({ tipo: 'jarvis-cor', h: x.h, s: x.s }); if (r?.ok) { try { localStorage.setItem('vortex.jarvis', JSON.stringify(x)); } catch { /* sem armazenamento */ } await K.puxa(); } else K.avisa(r?.texto || 'Não consegui guardar a cor.', true); if (!$('.jc') && !tm) L()?.amostra(null); }, 350); }
function abre() {
  c = { ...(L()?.cor || J.OURO) }; antes = { ...c };
  K.folha('Cor do Jarvis', `<div class="jc"><div class="jc-v">${window.D27Jarvis('jc-j')}</div><div class="jc-p" role="group" aria-label="Movimentos">${PROVAS.map(([k, n]) => `<button data-jc-m="${k}">${n}</button>`).join('')}</div>
<label class="jc-l" for="jc-h"><span>Cor</span></label><input id="jc-h" class="jc-r arco" type="range" min="0" max="359" step="1" aria-label="Cor">
<label class="jc-l" for="jc-s"><span>Força da cor</span><small>À esquerda fica prata</small></label><input id="jc-s" class="jc-r forca" type="range" min="0" max="100" step="1" aria-label="Força da cor">
<div class="jc-c" role="group" aria-label="Cores prontas">${PRONTAS.map(([n, h, s], i) => `<button data-jc-p="${i}" style="--c:${J.css({ h, s }).cor}"><i></i>${n}</button>`).join('')}</div></div>`, '<button class="d-bt" data-jc="ouro">Voltar ao ouro</button><button class="d-bt" data-jc="desfaz">Desfazer</button>');
  mostra(); L()?.prova('pensa', 5); marca('pensa');
}
const marca = (k) => document.querySelectorAll('[data-jc-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.jcM === k));
document.addEventListener('input', (v) => { if (v.target.id === 'jc-h') c.h = +v.target.value; else if (v.target.id === 'jc-s') c.s = +v.target.value / 100; else return; mostra(); guarda(); });
document.addEventListener('click', (v) => { const b = v.target.closest?.('[data-cor-jarvis],[data-jc],[data-jc-p],[data-jc-m]'); if (!b) return; v.stopPropagation(); if ('corJarvis' in b.dataset) return abre(); if (b.dataset.jcM) { L()?.prova(b.dataset.jcM, 9); return marca(b.dataset.jcM); } if (b.dataset.jcP) { const [, h, s] = PRONTAS[+b.dataset.jcP]; c = { h, s }; } else c = b.dataset.jc === 'ouro' ? { ...J.OURO } : { ...antes }; mostra(); guarda(); }, true);
// fechou a folha: a amostra sai e fica a cor guardada
new MutationObserver(() => { if (c && !$('.jc') && !tm) { c = null; L()?.amostra(null); L()?.prova('calmo', 0); } }).observe(document.getElementById('folha'), { childList: true, subtree: true });
window.D27JarvisCor = { abre };
})();
