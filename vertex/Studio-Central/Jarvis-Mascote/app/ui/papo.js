'use strict';
const $ = (i) => document.getElementById(i), l = $('l'), t = $('t'); let e = {}, d = { chat: [], parcial: '' }, chave = '';
const limpa = (x) => String(x).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/^#{1,4}\s+/gm, '').trim();
function pinta() {
  const k = JSON.stringify([d.chat.length, d.chat.at(-1)?.quando, d.parcial, e.st, e.ocupado]); if (k === chave) return; chave = k; const cola = l.scrollHeight - l.scrollTop - l.clientHeight < 90 || !l.childElementCount; l.replaceChildren();
  const poe = (c, x) => { const m = document.createElement('div'); m.className = 'm ' + c; m.textContent = limpa(x); l.append(m); return m; };
  if (!d.chat.length && !d.parcial) { const p = document.createElement('p'); p.className = 'vazio'; p.textContent = 'Peça algo, tire uma dúvida ou toque no microfone para conversar falando.'; l.append(p); }
  for (const m of d.chat) { const x = poe(['daniel', 'aviso'].includes(m.de) ? m.de : 'caio', m.texto); if (m.acoes) { const b = document.createElement('button'); b.textContent = m.acoes > 1 ? 'Ver as propostas no Vertex' : 'Ver a proposta no Vertex'; b.onclick = () => J.vai('central'); x.append(document.createElement('br'), b); } }
  if (d.parcial) poe('caio vivo', d.parcial); else if (e.ocupado) poe('caio vivo', 'Pensando…'); if (cola) l.scrollTop = l.scrollHeight;
}
const ajusta = () => { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; $('en').disabled = !t.value.trim() || e.ocupado || e.ligada === false; }, manda = () => { const x = t.value.trim(); if (!x || $('en').disabled) return; J.vai('manda', x); t.value = ''; ajusta(); };
J.vem('dados', (x) => { d = x; pinta(); });
J.vem('estado', (x) => { e = x; document.body.className = x.ligada === false ? 'off' : x.st; $('st').textContent = x.ligada === false ? 'O Vertex está fechado. Toque na seta para abrir' : { calmo: x.decisoes ? (x.decisoes === 1 ? '1 decisão espera você' : x.decisoes + ' decisões esperam você') : 'Pronto', ouve: 'Pode falar', fala: 'Ouvindo você', pensa: 'Pensando', diz: 'Falando. Fale por cima para interromper' }[x.st] || ''; $('mic').setAttribute('aria-pressed', !!x.vivo); $('mic').title = x.vivo ? 'Encerrar a conversa por voz' : 'Conversar por voz'; ajusta(); pinta(); });
J.vem('foco', () => { t.focus(); l.scrollTop = l.scrollHeight; }); t.oninput = ajusta; t.onkeydown = (v) => { if (v.key === 'Enter' && !v.shiftKey && !v.isComposing) { v.preventDefault(); manda(); } }; $('en').onclick = manda; $('mic').onclick = () => J.vai('vivo'); $('fe').onclick = () => J.vai('fecha'); $('cen').onclick = () => J.vai('central'); addEventListener('keydown', (v) => { if (v.key === 'Escape') J.vai('fecha'); }); J.vai('pronto');
