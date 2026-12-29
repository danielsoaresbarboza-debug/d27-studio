/* Botão que troca a interface: a atual ou a Órbita. Guarda a escolha neste navegador e não grava nada na Central.
   A Órbita só aparece quando <html data-interface="orbita">. Sem o atributo, nada muda. */
(() => {
  'use strict';
  const R = document.documentElement, CH = 'd27.interface', Q = new URLSearchParams(location.search).get('interface');
  const le = () => { try { return localStorage.getItem(CH); } catch { return null; } };
  const poe = (v) => { if (v === 'orbita') R.dataset.interface = 'orbita'; else delete R.dataset.interface; };
  poe(Q || le()); // antes de pintar a tela; ?interface=orbita serve para testar sem guardar
  const chaveCor='vortex.tema'
  function aplicarCor(v){R.toggleAttribute('data-perfil',v!=='original')}
  aplicarCor(new URLSearchParams(location.search).get('tema')||le(chaveCor))
  function alternarCor(){
    const v=R.hasAttribute('data-perfil')?'original':'perfil'
    aplicarCor(v)
    try{localStorage.setItem(chaveCor,v)}catch{}
  }
  addEventListener('storage',e=>{if(e.key===chaveCor)aplicarCor(e.newValue)})
  const on = () => R.dataset.interface === 'orbita';
  const troca = (v = on() ? 'atual' : 'orbita') => { poe(v); try { localStorage.setItem(CH, v); } catch { /* sem armazenamento */ } botao(); requestAnimationFrame(() => window.D27Central?.raios?.()); return v; };
  const ic = '<svg class="d-ic" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-28 12 12)"/><circle cx="20.4" cy="7.4" r="1.2" fill="currentColor"/></svg>';
  function botao() { // o menu é redesenhado pela Central, então o botão volta sozinho para o rodapé dele
    const n = document.getElementById('nav'), rodape = n?.querySelector('.pe-n'); if (!rodape) return;
    const pe = getComputedStyle(rodape).display === 'none' ? n.querySelector('.itens') || rodape : rodape; // na tela em pé o rodapé do menu some
    let b = n.querySelector('[data-interface-b]'); if (b && b.parentElement !== pe) { b.remove(); b = null; } if (!b) { b = document.createElement('a'); b.dataset.interfaceB = ''; b.setAttribute('role', 'button'); b.tabIndex = 0; pe === rodape ? pe.prepend(b) : pe.append(b); }
    const t = on() ? 'Interface atual' : 'Interface Órbita'; if (b.dataset.t !== t) { b.dataset.t = t; b.title = 'Troca só a aparência. Nada do seu trabalho muda.'; b.innerHTML = `${ic}<span>${t}</span>`; }
  }
  document.addEventListener('click', (ev) => { if (ev.target.closest?.('[data-interface-b]')) { ev.preventDefault(); ev.stopPropagation(); troca(); } }, true);
  document.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('[data-interface-b]')) { ev.preventDefault(); ev.stopImmediatePropagation(); troca(); } }, true);
  addEventListener('resize', botao);
  addEventListener('storage', (ev) => { if (ev.key === CH) { poe(ev.newValue); botao(); } }); // outra janela aberta acompanha
  const liga = () => { const n = document.getElementById('nav'); if (n) new MutationObserver(botao).observe(n, { childList: true }); botao(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', liga) : liga();
  window.D27Interface = { alternarCor, get perfil(){return R.hasAttribute("data-perfil")}, troca, get atual() { return on() ? 'orbita' : 'atual'; } };
})();
