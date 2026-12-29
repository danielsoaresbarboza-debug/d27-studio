/* Abertura: o Jarvis chama a equipe quando o Vertex é aberto. Uma vez por janela; recarregar ou atualizar não repete.
   Não aparece no papel de parede nem com o movimento parado. Liga, desliga e revê em Gestão, Movimento da tela. */
(() => {
  const le = (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, poe = (k, v, s = localStorage) => { try { s.setItem(k, v); } catch { /* sem memória: só não lembra */ } };
  const EQ = [['inteligencia', 'Astra', 'Inteligência', '#6fb1ff'], ['editorial', 'Cora', 'Editorial', '#b79bff'], ['arte', 'Rivi', 'Direção de arte', '#5fd4ea'], ['tecnologia', 'Garok', 'Engenharia', '#d4dde1'], ['social', 'Bumi', 'Social', '#ffa26b'], ['audiovisual', 'Fenro', 'Audiovisual', '#ff8fc0'], ['estrategia', 'Hadra', 'Estratégia', '#4fd1b5']];
  const DURA = 8000; let viva = null;
  function abre() {
    if (viva) return; const h = new Date().getHours(), oi = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite', o = document.createElement('div'); o.id = 'abertura'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Abertura do Vertex');
    o.innerHTML = `<canvas class="ab-f"></canvas><div class="ab-j"></div>${EQ.map(([k, n, s, c]) => `<div class="ab-a" style="--s:${c}"><img src="retratos/${k}.webp" alt=""><b>${n}</b><small>${s}</small></div>`).join('')}<div class="ab-t"><b>Vertex</b><span>${oi}, Daniel</span></div><div class="ab-b"><button data-ab="hoje" class="d-bt is-principal">Hoje</button><button data-ab="mapa" class="d-bt">Universo</button></div>`;
    document.body.append(o); document.documentElement.classList.add('tem-ab');
    const c = o.querySelector('canvas'), g = c.getContext('2d'), J = o.querySelector('.ab-j'), A = [...o.querySelectorAll('.ab-a')], T = performance.now(); let w, H, q, fim = false, ult = 0, resta = DURA, segura = false;
    const mede = () => { q = Math.min(devicePixelRatio || 1, 1.5); w = innerWidth; H = innerHeight; c.width = w * q; c.height = H * q; }; mede(); addEventListener('resize', mede);
    const sobe = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
    const sai = (tela) => { if (fim) return; fim = true; if (tela && location.hash !== '#' + tela) location.hash = tela; o.classList.add('vai-se'); removeEventListener('keydown', tecla, true); removeEventListener('resize', mede); document.documentElement.classList.remove('tem-ab'); setTimeout(() => { o.remove(); viva = null; }, 750); };
    const tecla = (v) => { if (v.key === 'Tab') { v.preventDefault(); const b = [...o.querySelectorAll('button')]; b[(b.indexOf(document.activeElement) + 1) % b.length].focus(); segura = true; return; } if (v.key === 'Enter' && o.contains(document.activeElement)) return; if (['Escape', 'Enter', ' '].includes(v.key)) { v.preventDefault(); v.stopPropagation(); sai(''); } };
    addEventListener('keydown', tecla, true); o.addEventListener('click', (v) => { v.stopPropagation(); sai(v.target.closest('[data-ab]')?.dataset.ab || ''); });
    const bs = o.querySelector('.ab-b'); bs.onpointerenter = () => { segura = true; }; bs.onpointerleave = () => { segura = false; };
    const anda = (t) => {
      if (!o.isConnected) return; requestAnimationFrame(anda); if (t - ult < 30) return; const dt = ult ? Math.min(t - ult, 100) : 0; ult = t; if (!segura) resta -= dt; if (resta <= 0) sai('');
      if (!J.firstChild && window.D27Jarvis) J.innerHTML = window.D27Jarvis('', true); const s = t - T; if (s > 4200) J.firstElementChild?.classList.remove('vai');
      const cx = w / 2, cy = H * .46, alto = w < H, rx = alto ? w * .36 : Math.min(w * .36, H * .78), ry = alto ? H * .27 : H * .31; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, H);
      const e0 = sobe((s - 700) / 1600); g.strokeStyle = `rgba(111,199,255,${.14 * e0})`; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, rx * e0, ry * e0, 0, 0, 7); g.stroke();
      A.forEach((d, i) => { const k = sobe((s - 900 - i * 230) / 1100), f = -Math.PI / 2 + (i + .5) * 2 * Math.PI / 7 + (1 - k) * .9 + Math.sin(s / 9000 + i) * .04, x = cx + Math.cos(f) * rx * k, y = cy + Math.sin(f) * ry * k; d.style.transform = `translate(${x}px,${y}px) scale(${.3 + .7 * k})`; d.style.opacity = Math.min(1, k * 1.3); if (k < .02) return;
        const l = g.createLinearGradient(cx, cy, x, y); l.addColorStop(0, '#4db4ff00'); l.addColorStop(.4, '#4db4ff66'); l.addColorStop(1, EQ[i][3] + '99'); g.strokeStyle = l; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
        const m = ((s - 2600 - i * 330) % 2600) / 1300; if (s > 2600 + i * 330 && m < 1) for (let j = 0; j < 8; j++) { const z = .24 + (m * m * (3 - 2 * m) - j * .012) * .66; if (z < .24) continue; g.globalAlpha = 1 - j / 8; g.fillStyle = EQ[i][3]; g.beginPath(); g.arc(cx + (x - cx) * z, cy + (y - cy) * z, H * .005 * (1 - j / 11), 0, 7); g.fill(); g.globalAlpha = 1; } });
    }; requestAnimationFrame(anda); viva = { sai };
  }
  const F = new URLSearchParams(location.search).has('fundo'), parado = le('d27.vivo') === 'parado' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.VertexAbertura = { abre, liga: (v) => poe('vertex.abertura', v ? '1' : '0'), get ligada() { return le('vertex.abertura') !== '0'; } };
  document.addEventListener('click', (v) => { const b = v.target.closest?.('[data-abertura]'); if (!b) return; if (b.dataset.abertura === 'ver') return abre(); const n = !window.VertexAbertura.ligada; window.VertexAbertura.liga(n); b.setAttribute('aria-pressed', n); b.textContent = n ? 'Abertura ligada' : 'Abertura desligada'; });
  if (F || parado || !window.VertexAbertura.ligada || le('vertex.aberto', sessionStorage)) return; poe('vertex.aberto', '1', sessionStorage); abre();
})();
