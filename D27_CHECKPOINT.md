# D27 CHECKPOINT: decisões que valem

Versão, quem está mexendo e histórico ficam em `ESTADO-VERTEX.md`, escrito pelo Vertex. Aqui ficam só as decisões do Daniel e a arquitetura. O registro longo, versão por versão, está no projeto do Claude.

## Regras fixas
1. Não reconstruir. Não apagar nem mover `Studio`, `studio.sqlite`, `minhas-*.json`, `copias/`, `referencias/`, `versoes/`.
2. Versão nova entra só pelo atualizador (`atualizacoes/entrada`, manifesto por último, sha256 do PC como base).
3. Assunto de trabalho institucional não entra em agente, pedido, GitHub nem nuvem.
4. Nada é publicado nem enviado sem o sim dele. Sem API paga.
5. Chave e senha nunca em conversa, código ou registro.
6. Método de especialista, sim. Fingir ser a pessoa, não. Foto de pessoa real só ele coloca.
7. O Rabotel acabou.
8. Preservar Jarvis, Lia, a equipe, Universo, Conselho e papel de parede.
9. O Jarvis (antes Caio) é uma esfera de luz dourada com uma lua, sem rosto; a cor é escolha do Daniel (29/12). Na área de trabalho, a voz rápida foi aprovada: não mudar o caminho dela sem motivo.
10. Nomes: Vertex (o sistema), Promptex (teleprompter), Transcriptex, Editorex (motor editorial), Storyex, Clipex (cortes para Stories). Endereços, pastas e repositórios mantêm o nome antigo.

## Arquitetura
- O SQLite do PC é a fonte. O Supabase é espelho para o celular: missões, lembretes, roteiros e comandos. O celular não muda missão, só cria um comando; o PC confere e executa uma vez.
- Documentos ficam no Google Drive, pasta `A-D27-ProjetoCriatividade`. Documento, conversa, referência e número do Instagram não sobem para o Supabase nem para o GitHub.
- O GitHub guarda cópia do código em `vertex/`, enviada pelo Vertex. O que mudar lá vira proposta e nunca roda sozinho no PC.
- O Vertex atende só `127.0.0.1:42736`.
- Quem faz o quê: Claude escreve, GPT revisa e cuida da parte técnica, Hermes confere as regras aprovadas e propõe novas, Ollama resume e organiza neste PC, Gemini só por escolha dele. Se uma falha, a próxima livre continua a mesma conversa.

## Jeito de fazer tela
- Um botão amarelo por tela. O que dá para desfazer oferece Desfazer, em vez de perguntar antes.
- Letra a partir de 13, contraste mínimo de 4,5, tela vazia diz o próximo passo.
- O que a equipe produz aparece em folha noturna opaca. O aplicativo fica em vidro.
- Poucas palavras, português simples, poucos toques.
- `web/orbita.css` é sempre o último CSS. São duas interfaces: testar nas duas.

## Conteúdo
- Regra principal: Stories 10x, do Ladeira. Uma opinião dele vale mais que a notícia.
- Quem escreve recebe a ficha de uma página da referência, não o estudo inteiro.
