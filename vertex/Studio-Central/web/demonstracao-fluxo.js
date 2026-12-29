// Estado da amostra: vive só nesta página; não conversa com a Central.
(() => {
  'use strict';
  const etapas = Object.freeze([
    { nome: 'Tema', pessoa: 'Jarvis', rosto: 'jarvis', cor: '#4fd1b5', descricao: 'Recebe a ideia e escolhe o caminho do carrossel.', entrega: 'Tema e formato definidos.' },
    { nome: 'Pauta', pessoa: 'Astra', rosto: 'p01', cor: '#6fb1ff', descricao: 'Define o ângulo e separa o que ainda precisa ser confirmado.', entrega: 'A primeira versão permite descobrir o que precisa mudar. Mostrar um exemplo cotidiano, sem inventar fatos.' },
    { nome: 'Texto', pessoa: 'Cora', rosto: 'p29', cor: '#b79bff', descricao: 'Transforma a pauta em uma sequência de slides.', entrega: 'Capa: A primeira versão não precisa ser perfeita. Slide 2: Faça uma versão pequena. Slide 3: Teste. Slide 4: Use o resultado para melhorar.' },
    { nome: 'Regras', pessoa: 'Hermes', cor: '#d4dde1', descricao: 'Confere as regras aprovadas. Nesta amostra, o conteúdo não promete resultados nem inventa experiências.', entrega: 'Conferência demonstrativa: sem afirmações não verificadas.' },
    { nome: 'Revisão', pessoa: 'Hadra', rosto: 'p14', cor: '#ff935a', descricao: 'Confere fatos, clareza, voz e adequação ao formato.', entrega: 'Revisão de exemplo: o texto está claro e oferece uma ação praticável.' },
    { nome: 'Guia da arte', pessoa: 'Rivi', rosto: 'p07', cor: '#5fd4ea', descricao: 'Orienta a montagem visual, slide por slide.', entrega: 'Capa com frase curta. Demais slides com uma ação por tela. Contraste forte e texto de fácil leitura.' },
    { nome: 'Sua aprovação', pessoa: 'Você', cor: '#ffbf00', descricao: 'A peça para aqui. Você pode aprovar o exemplo ou devolver o texto para ajuste.', entrega: 'Texto e orientação visual da amostra prontos para sua decisão.' },
    { nome: 'Arte', pessoa: 'Editorex', cor: '#7ed3a4', descricao: 'O próximo passo seria montar a arte. Nesta demonstração, o aplicativo não é aberto.', entrega: 'Fluxo de exemplo encerrado antes da arte. Nenhuma publicação foi feita.' }
  ].map(Object.freeze));
  const ata = (s, texto) => [...s.ata, texto];
  const inicial = () => ({ i: 0, ajustes: 0, ata: ['Pedido fictício recebido.'] });
  const transita = (s, acao) => {
    if (acao === 'reiniciar') return inicial();
    if (acao === 'ajustar' && s.i === 6 && s.ajustes >= 3) return s.ata.at(-1) === 'Limite de três ajustes da demonstração atingido. Aprove ou reinicie o exemplo.' ? s : { ...s, ata: ata(s, 'Limite de três ajustes da demonstração atingido. Aprove ou reinicie o exemplo.') };
    if (acao === 'ajustar' && s.i === 6) return { i: 2, ajustes: s.ajustes + 1, ata: ata(s, 'Você pediu um ajuste de exemplo. O texto voltou para a Cora.') };
    if (acao === 'aprovar' && s.i === 6) return { ...s, i: 7, ata: ata(s, 'Você aprovou o exemplo. Editorex é o próximo passo; não foi aberto.') };
    if (acao === 'avancar' && s.i < 6) return { ...s, i: s.i + 1, ata: ata(s, etapas[s.i].pessoa + ' concluiu ' + etapas[s.i].nome + ' na simulação.') };
    return s;
  };
  const entrega = (s, i) => i === 2 && s.ajustes
    ? 'Capa: Em vez de esperar a ideia perfeita, teste uma pequena parte. Depois: observe o que funcionou e use isso para decidir a próxima versão.'
    : etapas[i].entrega;
  globalThis.D27DemoFluxo = Object.freeze({ etapas, inicial, transita, entrega });
})();
