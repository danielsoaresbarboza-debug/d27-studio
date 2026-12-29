# Proposta: modo demonstração do Vertex

Base: versão 1.24.1, commit 187b6cc7aa5804b59390bad3ca474ca81d94d9ab.
Data: 29/12/2026. Estado: proposta para avaliação pelo Daniel e pela Engenharia.

## O que muda

Uma página de demonstração que fica dentro de `Studio-Central/web` e é servida pelo servidor existente em `/demonstracao.html`. Usa os tokens, os componentes, as fontes e os retratos já existentes no Vertex. Não é outro produto nem o Rabotel.

O exemplo segue o fluxo de carrossel de `processos.mjs`: Jarvis (tema), Astra (pauta), Cora (texto), Hermes (regras), Hadra (revisão), Rivi (guia da arte), Daniel (aprovação) e Editorex como próximo passo. O exemplo representa o caminho em que há regras aprovadas e duas IAs livres; na operação real essas conferências são condicionais.

O visitante pode inspecionar etapas, avançar, pedir um ajuste fictício que volta ao texto, aprovar a amostra e reiniciar. Tudo fica em memória. Não há chamadas de IA, endpoints de operação, acesso ao banco, gravação, publicação ou abertura do Editorex.

## Como conferir

Somente em uma cópia de teste desta ramificação, com a Central iniciada conforme o procedimento oficial, abra `http://127.0.0.1:42736/demonstracao.html`. A versão oficial instalada no PC não foi alterada.

```text
node --check vertex/Studio-Central/web/demonstracao-fluxo.js
node --check vertex/Studio-Central/web/demonstracao.js
node --test --no-warnings vertex/Studio-Central/testes/demonstracao.test.mjs
node --test --no-warnings vertex/Studio-Central/testes/*.test.mjs
```

Os três testes específicos passaram no ambiente de proposta. A suíte completa e a conferência visual com navegador real e Central Windows ficam pendentes (checkout completo e binário Chromium indisponíveis no ambiente). Antes de aprovar: testar desktop e celular, teclado, aprovação/ajuste, ausência de requisições operacionais e executar toda a suíte. Não entregar pelo atualizador enquanto houver pendências.

## Próximas decisões

1. Daniel avalia a demonstração.
2. Se aprovada, decidir se o acesso deve aparecer no menu do perfil ou na tela Hoje, sem ocupar outro item fixo da navegação.
3. Só então a Engenharia integra o acesso, define versão e prepara o pacote pelo atualizador, com os hashes do PC como base e manifesto por último.

Nenhum arquivo original foi alterado, nem `versao.json`, `ESTADO-VERTEX.md`, o menu ou o servidor.
