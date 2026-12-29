(() => {
  'use strict';
  const F = globalThis.D27DemoFluxo;
  const $ = (id) => document.getElementById(id);
  let s = F.inicial(), vista = s.i;
  const el = (tag, classe, texto) => {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };
  const avatar = (e) => {
    const n = el('span', 'demo-avatar');
    n.style.setProperty('--tom', e.cor);
    if (e.rosto) {
      const img = el('img');
      img.src = 'retratos/' + e.rosto + '.webp';
      img.alt = '';
      img.width = 42; img.height = 42;
      n.append(img);
    } else n.textContent = e.pessoa.slice(0, 2).toUpperCase();
    return n;
  };
  const statusDe = (i) => i < s.i ? 'Concluída' : i === s.i ? (i === 6 ? 'Sua decisão' : i === 7 ? 'Próximo passo' : 'Em demonstração') : 'A seguir';
  function mostra() {
    $('progresso').value = s.i;
    $('progresso-texto').textContent = s.i === 7 ? 'Demonstração concluída' : s.i + ' de 7 etapas concluídas';
    $('trilha').replaceChildren();
    $('fluxo').replaceChildren();
    F.etapas.forEach((e, i) => {
      const li = el('li');
      const b = el('button', 'demo-etapa');
      b.type = 'button';
      b.dataset.estado = i < s.i ? 'feito' : i === s.i ? 'atual' : 'fila';
      b.setAttribute('aria-pressed', String(i === vista));
      if (i === s.i) b.setAttribute('aria-current', 'step');
      const texto = el('span', 'demo-etapa-texto');
      texto.append(el('b', '', e.nome), el('small', '', e.pessoa + ' · ' + statusDe(i)));
      b.append(avatar(e), texto, el('span', 'demo-ponto', i < s.i ? '✓' : i === s.i ? '●' : '○'));
      b.addEventListener('click', () => { vista = i; mostra(); $('trilha').querySelectorAll('button')[i]?.focus(); });
      li.append(b); $('trilha').append(li);
      const cartao = el('button', 'demo-agente');
      cartao.type = 'button';
      cartao.setAttribute('aria-pressed', String(i === vista));
      cartao.setAttribute('aria-label', 'Examinar ' + e.nome + ' — ' + e.pessoa);
      cartao.addEventListener('click', () => { vista = i; mostra(); $('fluxo').querySelectorAll('button')[i]?.focus(); });
      cartao.dataset.estado = b.dataset.estado;
      cartao.append(avatar(e), el('span', '', e.pessoa));
      if (i < s.i) cartao.append(el('small', '', 'Concluído'));
      else if (i === s.i) cartao.append(el('small', '', statusDe(i)));
      else cartao.append(el('small', '', 'A seguir'));
      $('fluxo').append(cartao);
    });
    const e = F.etapas[vista];
    $('detalhe').classList.toggle('d-decisao', s.i === 6 && vista === 6);
    $('detalhe-estado').textContent = statusDe(vista);
    $('detalhe-titulo').textContent = e.pessoa + ' · ' + e.nome;
    $('detalhe-descricao').textContent = e.descricao;
    $('detalhe-entrega').textContent = F.entrega(s, vista);
    $('avancar').textContent = s.i === 7 ? 'Recomeçar exemplo' : vista !== s.i ? 'Voltar à etapa atual' : s.i === 6 ? 'Aprovar na demo' : 'Concluir etapa de exemplo';
    $('ajustar').hidden = s.i !== 6 || vista !== 6;
    $('ajustar').disabled = s.ajustes >= 3;
    $('ajustar').textContent = s.ajustes >= 3 ? 'Limite de 3 ajustes atingido' : 'Pedir ajuste na demo';
    $('ata').replaceChildren(...s.ata.map((t) => el('li', '', t)));
  }
  function muda(acao) {
    s = F.transita(s, acao);
    vista = s.i;
    mostra();
    $('status').textContent = s.i === 7 ? 'Demonstração concluída. Nada foi publicado.' : F.etapas[s.i].nome + ': ' + statusDe(s.i);
  }
  $('avancar').addEventListener('click', () => {
    if (s.i === 7) return muda('reiniciar');
    if (vista !== s.i) { vista = s.i; mostra(); return; }
    muda(s.i === 6 ? 'aprovar' : 'avancar');
  });
  $('ajustar').addEventListener('click', () => muda('ajustar'));
  $('reiniciar').addEventListener('click', () => muda('reiniciar'));
  mostra();
})();
