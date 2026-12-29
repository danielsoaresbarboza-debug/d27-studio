# Proposta — Lia inteligente e campo de conversa
Base: Vertex 1.24.1, main 187b6cc. Não altera dados nem a versão instalada.

- Lia: nova aba Conversar, briefing sob demanda e conversa persistente local; contexto limitado à agenda própria, cobranças e últimas atas. Google Agenda permanece só na tela. Ollama local (sem troca automática para Claude/GPT), usando a fila existente. Não há execução de comandos pelo modelo.
- Cobranças: Já fiz para tarefa de meta e lembrete, Amanhã para tarefa de meta, Falar com Lia com contexto da cobrança. Missões e aprovações continuam pelo fluxo existente.
- Jarvis: regra de largura e grade explícita no último CSS, preservando áudio, controles e rascunhos. Sem alteração de HTML ou dependências.
- A conversa da equipe com Lia abre o expediente/chat local. O registro fica em minhas-conversas-lia.json, excluído da sincronização de código pelo filtro existente.
- Testes: 9 testes Lia passaram e arquivos JS/MJS alterados passaram node --check. Suíte completa: 155 passaram, 1 falhou porque iris-perguntas.mjs (arquivo pessoal excluído da cópia pública) não está no GitHub. Não houve teste de navegador nem Ollama real no PC.
- Pendências: conferir duas interfaces desktop/celular no PC, testar uma cobrança real e o Ollama real, oferecer desfazer para ações rápidas e avaliar se é desejável adicionar estados de impedimento/em andamento. Nada aplicado automaticamente. Só após aprovação, preparar atualização oficial com os hashes do PC e manifesto por último. Não mudar a main.
