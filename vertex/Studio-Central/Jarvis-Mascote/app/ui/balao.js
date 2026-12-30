'use strict';
J.vem('balao', (x) => { const p = document.getElementById('p'); if (x.cor) JarvisLuz.veste(x.cor); p.textContent = x.texto; p.className = x.tom || ''; document.body.className = x.lado; }); J.vai('pronto');
