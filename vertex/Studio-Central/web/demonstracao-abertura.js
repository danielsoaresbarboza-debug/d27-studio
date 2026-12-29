/* Abertura isolada do modo demonstração. Não inicia gravador, IA ou operação real. */
(() => {
  'use strict';
  const DURACAO = 4200;
  // Relógio injetável: nenhuma contagem fica ativa após cancelar, pular ou rever.
  function criar({ mostrar, depois = setTimeout, cancelar = clearTimeout }) {
    let etapa = 'preparar', tempo = null, rodada = 0;
    const limpa = () => { rodada++; if (tempo !== null) cancelar(tempo); tempo = null; };
    const exibe = (nome, n) => { etapa = nome; mostrar(nome, n); };
    const aguarda = (ms, fn) => {
      const vez = rodada;
      tempo = depois(() => { if (vez !== rodada) return; tempo = null; fn(); }, ms);
    };
    const entrar = () => { limpa(); exibe('demo'); };
    const preparar = () => { limpa(); exibe('preparar'); };
    const cinema = () => { exibe('cinema'); aguarda(DURACAO, entrar); };
    const conta = (n) => { exibe('contagem', n); aguarda(1000, () => n > 1 ? conta(n - 1) : cinema()); };
    const iniciar = (comContagem = true) => { limpa(); if (comContagem) conta(3); else cinema(); };
    return Object.freeze({ iniciar, preparar, entrar, get etapa() { return etapa; } });
  }
  globalThis.D27DemoAbertura = Object.freeze({ criar, DURACAO });
  const d = globalThis.document;
  if (!d) return; // permite testar a máquina de estados sem navegador
  const $ = (id) => d.getElementById(id);
  const paineis = { preparar: $('demo-preparar'), contagem: $('demo-contagem'), cinema: $('demo-cinema'), demo: $('demo-conteudo') };
  const capa = $('demo-abertura');
  let anterior = '';
  const C = criar({ mostrar(fase, n) {
    // hidden impede interação com o conteúdo abaixo durante a abertura.
    capa.hidden = fase === 'demo';
    Object.entries(paineis).forEach(([k, v]) => { v.hidden = k !== fase; });
    if (fase === 'contagem') $('demo-numero').textContent = String(n);
    if (anterior !== fase) {
      const foco = { preparar: 'demo-preparar-titulo', contagem: 'demo-cancelar', cinema: 'demo-pular', demo: 'demo-titulo' }[fase];
      $(foco).focus({ preventScroll: true });
      if (fase === 'demo') globalThis.scrollTo(0, 0);
    }
    anterior = fase;
  } });
  $('demo-com-contagem').addEventListener('click', () => C.iniciar(true));
  $('demo-sem-contagem').addEventListener('click', () => C.iniciar(false));
  $('demo-cancelar').addEventListener('click', C.preparar);
  $('demo-pular').addEventListener('click', C.entrar);
  $('demo-rever').addEventListener('click', C.preparar);
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && C.etapa === 'contagem') { e.preventDefault(); C.preparar(); }
    else if (e.key === 'Escape' && C.etapa === 'cinema') { e.preventDefault(); C.entrar(); }
  });
  const tela = $('demo-tela-cheia');
  if (d.fullscreenEnabled && d.documentElement.requestFullscreen) {
    tela.hidden = false;
    tela.addEventListener('click', async () => {
      try { if (d.fullscreenElement) await d.exitFullscreen(); else await d.documentElement.requestFullscreen(); }
      catch { /* bloqueado pelo navegador: a demonstração continua utilizável */ }
    });
    d.addEventListener('fullscreenchange', () => { tela.textContent = d.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
  }
  C.preparar();
})();
