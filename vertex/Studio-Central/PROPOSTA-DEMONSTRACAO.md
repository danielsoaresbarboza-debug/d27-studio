# Modo demonstração do Vertex — entrega aprovada

Base: versão oficial instalada 1.24.1; main conferida no commit 5f0c7d83a804515999b2bbb8a48bd0c50a97e815. A main avançou somente no retrato de estado desde 187b6cc. A entrega continua na branch `proposta/modo-demonstracao-garok`, preservando as alterações posteriores ao primeiro protótipo (inclusive o limite de três ajustes).
Data: 29/12/2026. Daniel autorizou a instalação e pediu abertura visual e contagem 3, 2, 1 para gravação. **A instalação efetiva ainda depende da Engenharia com acesso ao PC.**

## O que muda

- Menu do perfil Daniel → Modo demonstração. Abre `/demonstracao.html` em outra aba, preservando a tela de trabalho.
- Tela de preparação isolada: iniciar com contagem 3–2–1 ou sem contagem, tela cheia se o navegador permitir. O contador não ativa nenhum gravador (Daniel pode iniciar seu gravador antes).
- Abertura de 4,2 s com identidade visual, retratos já existentes e animações locais. É possível pular, cancelar a contagem e rever a abertura. A versão real mantém sua abertura própria; a amostra não altera preferências nem memória.
- Fluxo do carrossel: Jarvis (tema), Astra (pauta), Cora (texto), Hermes (regras), Hadra (revisão), Rivi (guia da arte), Daniel (aprovação) e Editorex como próximo passo. O exemplo representa o caminho em que há regras aprovadas e duas IAs livres; na operação real essas conferências são condicionais.
- Cartões da equipe selecionáveis, decisão destacada e limite de três ajustes fictícios. O visitante pode inspecionar etapas, avançar, devolver o texto para ajuste, aprovar ou reiniciar.
- Tudo fica em memória. Nada chama IA, grava dados, publica, usa banco ou abre Editorex. Nenhum pedido operacional. O link de volta, deliberadamente acionado, retorna à Central real; nenhuma tela real é carregada no modo de gravação.

## Arquivos da entrega

Em `Studio-Central`, somente:

- `web/demonstracao.html`
- `web/demonstracao.css`
- `web/demonstracao-fluxo.js`
- `web/demonstracao.js`
- `web/demonstracao-abertura.js`
- `web/ux.js` (somente a entrada no menu do perfil)
- `testes/demonstracao.test.mjs`
- `PROPOSTA-DEMONSTRACAO.md`

Não modificar o servidor, dados, permissões, arquivos de usuário, menu do Studio, Lia, Jarvis ou a versão oficial fora do processo de entrega no PC. Não alterar a main.

## Conferência

```text
node --check web/demonstracao-fluxo.js
node --check web/demonstracao.js
node --check web/demonstracao-abertura.js
node --check web/ux.js
node --test --no-warnings testes/demonstracao.test.mjs
node --test --no-warnings testes/*.test.mjs
```

Em uma cópia recuperada do GitHub: oito testes específicos passaram; 160 testes gerais passaram e uma falha já conhecida ocorre porque `iris-perguntas.mjs` não está no repositório público. A conferência visual em Chromium não pôde ser executada porque o binário do navegador não está disponível. Não reconstruir perguntas nem simular a aprovação do teste.

## Instalação no PC (autorizada, condicionada aos testes)

1. Ler o estado e as obras atuais no PC. Conferir a branch e a versão instalada; não sobrescrever alterações de outros chats.
2. Conferir a lista de arquivos acima e trazer apenas essas mudanças (não substituir `ESTADO-VERTEX.md`, `central.mjs`, dados nem outras propostas).
3. Em uma cópia de teste com os arquivos oficiais do PC, executar todos os testes. Abrir `/demonstracao.html` pelo servidor real de teste; verificar desktop/celular, teclado, tela cheia, 3–2–1, sem contagem, pular/cancelar, rever, inspeção, ajuste, aprovação e reinício. Conferir que a amostra não dispara requisições operacionais.
4. Somente com tudo aprovado, registrar a obra, definir a próxima versão com a Engenharia, montar o pacote oficial em `atualizacoes/entrada/arquivos`, calcular os SHA-256 de base a partir do PC e do conteúdo recebido, e gravar `manifesto.json` por último. Não trocar arquivos diretamente. Deixar o atualizador aplicar quando livre e conferir saúde/versão. Se houver divergências de base ou testes falhando, parar e registrar, sem forçar.
5. Registrar no recado de continuidade a versão efetivamente instalada, os testes e o resultado, ou o bloqueio.

A autorização de Daniel permite prosseguir pelo atualizador; não é evidência de que o pacote tenha sido aplicado. O ChatGPT não tem acesso à pasta oficial do Windows nesta sessão.
