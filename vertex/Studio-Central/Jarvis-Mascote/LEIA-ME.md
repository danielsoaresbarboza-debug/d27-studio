# Jarvis na área de trabalho

- Instalar ou atualizar: dois cliques em `Instalar-Jarvis.cmd`. Tirar: `Remover-Jarvis.cmd`.
- Fica em `%LOCALAPPDATA%\D27-Jarvis`. Não altera o Vertex: usa `/estado`, `/vivo`, `/acao` (tipo `conversa`), `/voz` e `/fala`.
- Clique: conversa. Segurar: voz. Arrastar: muda de canto. Botão direito: opções.
- Avisos e conversas com a equipe ao lado da esfera (1.1): a página é `web/flutua.html`, do Vertex. O aviso que ficar 25 s sem resposta vai também para o Windows.
- Conversa falada (1.2): `/fala`, em `falada.mjs` do Vertex, com o modelo pequeno do Ollama (`qwen3.5:4b`). Claude ou GPT só com aviso. O botão "Com som" vale para fala e escrita.
- `conferir.mjs` roda uma vez por versão: `copias/jarvis-medida.txt` e `copias/hermes-trava.txt`. Tempos de uso, só números: `copias/jarvis-tempos.txt`.
- Ctrl+Alt+V voz, Ctrl+Alt+K conversa, Ctrl+Alt+E equipe, Ctrl+Alt+H esconder.
- O microfone só abre com a voz ligada e desliga após 90 s sem fala. O áudio é transcrito pelo motor do Vertex.
- Voz de saída: Piper com a voz Faber (CC0), neste PC. Sem ela, usa a voz do Windows.
- Terceiros: Electron (MIT), Piper (MIT, com espeak-ng, GPL-3.0), seek-bzip (MIT). Baixados dos endereços oficiais e conferidos por sha256.
- Configurações: `%APPDATA%\Jarvis\jarvis.json`.
- `hermes-gratis.mjs`: põe o Hermes na Nous com modelo `:free`, liga aprovação de memória e skills e desliga arquivo, terminal e código. Registro em `copias/hermes-gratis.txt`.
