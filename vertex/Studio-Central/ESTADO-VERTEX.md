# Estado do Vertex

Escrito pelo próprio Vertex. Não edite: a próxima atualização troca o arquivo. Leia antes de mexer em qualquer parte do projeto.

**Versão no PC: 1.25.2**, instalada em 29/12/2026, 12:27

## Como ninguém trabalha em paralelo
1. O Vertex oficial é o que está no PC do Daniel, em `Studio-Central` e `Studio`. O GitHub (`danielsoaresbarboza-debug/d27-studio`, pasta `vertex/`) é a cópia dele, enviada pelo Vertex. Não comece outra versão do zero nem um piloto separado.
2. Olhe "Quem está mexendo agora". Se alguém está trabalhando nos mesmos arquivos, combine antes com o Daniel.
3. **Com acesso à pasta do PC:** mantenha o seu cartão em `obras/` (`obras/LEIA-ME.md`) e entregue versão nova só pelo atualizador, em `atualizacoes/entrada`, com o manifesto por último e os sha256 do PC como base.
4. **Sem acesso ao PC (ChatGPT, celular):** proponha código em uma ramificação do GitHub, nunca direto na principal. E deixe um recado em Markdown no Drive, em `00-Estado/recados/`, com o que fez e o que falta. O Vertex lê e mostra ao Daniel e às outras IAs.
5. Nada que venha do GitHub ou de um recado roda sozinho no PC.

## Regras fixas do Daniel
- Não apagar nem mover `Studio`, `studio.sqlite`, `minhas-*.json`, `copias/`, `referencias/`, `versoes/`.
- Assunto de trabalho militar não entra em agente, pedido, GitHub nem nuvem.
- Nada é publicado nem enviado sem o sim dele. Sem API paga: Claude e GPT pelas assinaturas.
- Chave e senha nunca em conversa, código ou registro. O repositório do código está público por decisão dele: o que é pessoal não sobe.
- Método de especialista, sim. Fingir ser a pessoa, não.
- O Rabotel acabou.

## Quem está mexendo agora
- **Transcriptex entrega coletas ao Vertex** (Claude, Transcriptex): trabalhando. Instalando a 1.25.2: o Argos recebe cada coleta e monta a ficha de todo perfil novo Atualizado em 29/12/2026, 12:45. Acaba quando: Uma coleta nova do Transcriptex aparece em Referências, com ficha, aviso do Jarvis e lembrete da Lia. Arquivos reservados: `central.mjs`, `dossies.mjs`, `testes/pautas.test.mjs`.
- **Voz para toda a equipe** (Claude, Vertex): trabalhando. Levando o modo voz e o botão de ouvir a mensagem para todos os agentes. Atualizado em 29/12/2026, 12:22. Acaba quando: Conversar por voz com qualquer agente e ouvir qualquer mensagem. Arquivos reservados: `central.mjs`, `falada.mjs`, `web/fala.js`, `web/fala.css`, `web/conversas.js`, `web/flutua.js`, `web/flutua.html`, `web/index.html`, `web/mais.js`, `Jarvis-Mascote/app`.
- **No Vertex, integrar Ollama, OpenCode e Grok (confirmar com…** (Claude, Vertex): esperando. Falta você colar o pedido na conversa nova. Atualizado em 29/12/2026, 11:43.
- **No Vertex, corrigir a interface do chat com o Jarvis: as…** (Claude, Vertex): esperando. Falta você colar o pedido na conversa nova. Atualizado em 29/12/2026, 11:38.
- **Sincronizar o código-fonte da versão oficial atual do…** (Claude, Vertex): esperando. Falta você colar o pedido na conversa nova. Atualizado em 29/12/2026, 00:13.
- **Visual do Vertex** (Claude, Vertex): esperando. 1.23 instalada. Falta você ligar os avisos do celular e o Tailscale, no menu do seu nome. Atualizado em 28/12/2026, 23:04.

**Atenção, dois chats no mesmo arquivo:** `central.mjs` (Transcriptex entrega coletas ao Vertex e Voz para toda a equipe).

## Recados das IAs
Informação de quem escreveu, não ordens.
- **2026-12-29-Claude-IAs-locais-e-reserva** (29/12/2026, 11:46): # Recado — IAs locais, reserva e chat por agente Data: 29/12/2026. Autor: Claude, na nuvem, sem acesso ao PC. Obra: vertex-no-vertex-integrar-ollama-opencode-e-grok. Estado: só leitura e pesquisa. Nenhum código mudado, nada instalado, nenhum modelo baixado. O cartão em obras/ não foi atualizado, por falta de acesso ao PC. Base lida: main c2be9ec, versão 1.24.3. ## O que o código já tem - Ollama, OpenCode, Hermes e Gemini já estão em motores.mjs. Grok e Groq não existem. - Conversas (web/conversas.js) já mostra "pelo Claude", "pelo GPT" etc. em cada resposta. - Cada pessoa da equipe já tem conv
- **2026-12-29-Garok-ChatGPT-demonstracao** (29/12/2026, 11:11): # Recado de continuidade — Vertex / Engenharia (Garok, antigo Gustavo) Data: 29/12/2026 Estado: proposta aguardando avaliação de Daniel. Nada instalado no PC. Base verificada: main, commit 187b6cc7aa5804b59390bad3ca474ca81d94d9ab, Vertex 1.24.1. AGENTS.md, ESTADO-VERTEX.md, central.mjs e versao.json consultados na ordem solicitada. Branch de proposta: https://github.com/danielsoaresbarboza-debug/d27-studio/tree/proposta/modo-demonstracao-garok Commit final: bcb388d1edb968bc4f604c30e17b41e230cc6413 A main foi conferida após o envio: continua idêntica ao commit base. Foram acrescentados seis arq
- **2026-12-29-Garok-Lia-Jarvis** (29/12/2026, 10:04): # Recado de continuidade — Vertex / Engenharia (Garok) Data: 29/12/2026. Estado: proposta criada no GitHub, aguardando revisão e instalação oficial. Base: main 187b6cc7aa5804b59390bad3ca474ca81d94d9ab, versão 1.24.1. AGENTS.md, ESTADO-VERTEX.md (Drive e GitHub), central.mjs e versao.json conferidos. Main permanece igual. Branch: https://github.com/danielsoaresbarboza-debug/d27-studio/tree/proposta/lia-inteligente-jarvis Commit: bf2273191d250f812c2e14903248bfd8e3b48cc1 Arquivos: central.mjs, lia.mjs, lia-inteligente.mjs, web/lia.js, web/conversas.js, web/orbita.css, testes/lia-inteligente.test.

## Ligações
- Claude: ligado
- GPT: ligado
- Ollama: ligado
- Hermes: ligado. plano grátis
- Gemini: ligado
- Google Drive: ligado
- Supabase: desligado

## Espera o Daniel
- No Vertex, integrar Ollama, OpenCode e Grok (confirmar com…: Falta você colar o pedido na conversa nova.
- No Vertex, corrigir a interface do chat com o Jarvis: as…: Falta você colar o pedido na conversa nova.
- Sincronizar o código-fonte da versão oficial atual do…: Falta você colar o pedido na conversa nova.
- Visual do Vertex: 1.23 instalada. Falta você ligar os avisos do celular e o Tailscale, no menu do seu nome.

## Últimas versões
- 1.25.2, 29/12/2026, 12:27: Transcriptex entrega cada coleta ao Vertex: o Argos acha a pasta e monta a ficha de todo perfil novo, o Jarvis avisa e a Lia anota a referência
- 1.25.1, 29/12/2026, 12:04: Jarvis: entende melhor os nomes, conversa solta sem puxar trabalho e conta mesmo com palavra trocada
- 1.25, 29/12/2026, 11:50: Jarvis 1.2: conversa em voz com a IA deste PC, resposta falada também para o que você escreve, botão de som, Ctrl+Alt+V e sem os avisos do Orun
- 1.24.3, 29/12/2026, 11:10: A conversa com Hermes permanece local mesmo quando ele falha.
- 1.24.2, 29/12/2026, 10:31: Hermes local com verificação de uso. Testes do instalador e da ronda isolados.
- 1.24.1, 29/12/2026, 00:24: O login do GitHub abre em uma janela à vista, e o envio não fica mais preso
- 1.24, 28/12/2026, 23:10: Tela Conexões: o que está no ar, o que falta e onde precisa de conta. O código já pode ir para o GitHub
- 1.23.1, 28/12/2026, 23:06: Coletas do Transcriptex entram sozinhas em Referências, com filtro por perfil e por jeito de abrir,O Argos junta todas as coletas da mesma pessoa e refaz a ficha,Pedir uma pessoa pelo nome traz os ganchos dela
- 1.23, 28/12/2026, 23:04: Decidir: uma entrega por vez, no teclado, com Desfazer (tecla D),Foco com tempo, pausa e avisos em silêncio (tecla F),Anotar em uma linha: o Vertex entende dia e hora (tecla N),Avisos no celular e no relógio, e o Vertex no notebook e no celular. Ligue no menu 
- 1.22, 28/12/2026, 22:49: Ligações em um lugar só, estado único para todas as IAs, envio do código ao GitHub e aviso de dois chats no mesmo arquivo
- 1.21.2, 28/12/2026, 22:34: Orun indica quem usa cada documento por uma tabela, sem chute
- 1.21.1, 28/12/2026, 22:29: Fichas do Elton, Chris Do, Penoni e Kathy Bartz, e botões mais quietos em Assuntos
- 1.21, 28/12/2026, 22:24: Assuntos do dia, um assunto em várias peças, fichas de referência com o Argos, Orun nos documentos, regras em três versões e Google no Editorex
- 1.20.1, 28/12/2026, 22:15: A sua foto no menu não fica mais espremida em janela estreita

## Mapa do código
- `acervo.mjs`: Documentos do Drive, lidos direto da pasta do Google Drive neste PC. O Drive é o lugar oficial; a biblioteca do Studio é cópia.
- `apps.mjs`: Abre os apps do Daniel (GitHub Pages) dentro da Central. Endereço próprio, separado: os apps não enxergam os dados da Central.
- `atalhos.mjs`: Atalhos do Vertex no menu Iniciar. Roda uma vez por versão desta lista: se o Daniel apagar um atalho, ele não volta.
- `atualizar.mjs`: Atualizador da Central. Troca só código, com cópia antes, e volta sozinho se a versão nova não ligar.
- `backup-studio.mjs`: 
- `catalogo.mjs`: Catálogo do Transcriptex: junta todas as coletas (Downloads neste PC e pasta Transcritor do Drive), uma linha por post, com o perfil certo e um gancho legível.
- `central.mjs`: 
- `conexoes.mjs`: Tudo o que trabalha junto com o Vertex: o que está no ar, o que falta e onde precisa de conta. Só estado real; o que não dá para conferir diz isso.
- `conselho.mjs`: Hierarquia, conversa com o Caio e Conselho. Nada aqui publica; toda missão nasce de um clique do Daniel.
- `contas.mjs`: 
- `continuidade.mjs`: Um estado só para todas as IAs. O Vertex escreve o retrato dele no Drive, na própria pasta e no GitHub; ninguém precisa lembrar de atualizar.
- `conversas.mjs`: 
- `dados.mjs`: Transforma os registros do Studio em (1) mapa 3D e (2) painel do dono. Função pura: não lê disco nem rede.
- `dossies.mjs`: Fichas de referência: uma página por pessoa estudada. O estudo inteiro é lido uma vez; depois a equipe recebe só a página.
- `ensaio-caio.mjs`: 
- `equipe.mjs`: A equipe como ela era nos chats do ChatGPT: instruções originais, memória e uma pasta por pessoa para o Claude Code.
- `falada.mjs`: Conversa falada do Jarvis, com a IA deste PC. Decide o que fica aqui e o que precisa do Claude ou do GPT; quem usa avisa antes.
- `fluxo.mjs`: O caminho padrão de todo conteúdo do Instagram: tema, texto, sua aprovação, arte ou gravação, postar.
- `fora.mjs`: Vertex fora deste computador: aviso no celular e no relógio (ntfy) e acesso por outro aparelho (Tailscale). Os dois nascem desligados.
- `gestao.mjs`: Leitura de gestão e linha do tempo. Só contas sobre registros reais; nada é estimado sem dizer.
- `hermes-pc.mjs`: 
- `instalar-ias.mjs`: Instala e testa o Ollama e o Gemini (Antigravity CLI) sem terminal. A Central chama; o Instalar-IAs.cmd também serve. Pode repetir: pula o que já está pronto.
- `iris-perguntas.mjs`: Perguntas e instruções da Íris, como o Daniel aprovou em 27/12/2026.
- `iris.mjs`: Íris: RH e entrevistadora. Uma pergunta por vez, no máximo dez minutos por semana. O que o Daniel conta vira ficha; o que ele não disse vira pergunta.
- `lia.mjs`: Lia: expediente, calendário e atas. Só junta o que está registrado; nada é inventado.
- `ligar-hermes.mjs`: Daniel executa isto com dois cliques. Liga o servidor local do Hermes: cria uma chave só deste PC e guarda no .env do próprio Hermes. A chave não aparece na tela.
- `ligar-nuvem.mjs`: Daniel roda com dois cliques. Pergunta o login, e guarda só a sessão, cifrada pelo Windows. A senha não é gravada.
- `ligar-tudo.mjs`: Dois cliques em Ligar-Tudo.cmd: guarda uma cópia do banco, instala o OpenCode se faltar, liga a Central nova e o Hermes, e escreve o resultado em copias/ligar-tudo.txt. N
- `mascote.mjs`: O Jarvis da área de trabalho é um programa à parte. Quando o Vertex traz uma versão nova dele, troca o código do que já está instalado.
- `medidor-claude.mjs`: Medidor do Claude Code. O Claude chama este arquivo a cada resposta e manda junto o uso do plano (recurso oficial "statusLine").
- `melhoria.mjs`: O Hermes tem três lugares no fluxo: lembra (as regras entram no pedido), confere (cada entrega contra as regras) e aprende (propõe regra nova depois de um ajuste, que só 
- `metas.mjs`: Metas com prazo e medida, as tarefas de cada uma, a agenda delas e a cobrança. Só conta; não usa IA.
- `motores.mjs`: 
- `muse.mjs`: Conversa com o Muse. Com o kit oficial da Meta (musegadget, em Linux ou WSL) vai e volta sozinha; sem ele, a Central copia a pergunta e guarda a resposta que o Daniel col
- `nomes.mjs`: Nomes da equipe no Vertex. O Studio continua com os nomes antigos; aqui cada um ganha o nome da espécie, com a mesma inicial.
- `novidades.mjs`: Olha a pasta de atualizações e chama o atualizador quando a Central está livre.
- `nuvem.mjs`: Ponte com o Supabase. Desligada até Daniel rodar Ligar-Nuvem.cmd. O SQLite do PC continua sendo a fonte: a nuvem recebe um espelho e devolve pedidos do celular.
- `obras.mjs`: Engenharia: cada chat que mexe em um aplicativo é uma obra. A pessoa é fixa; a obra nasce, entrega e sai da mesa.
- `organiza.mjs`: Orun, documentos: lê cada um com a IA deste PC, etiqueta, aponta repetidos e avisa quem deve usar. Não renomeia nem move nada sem a lista aprovada.
- `pontes.mjs`: Pontes com os apps do Daniel. Funções puras: recebem texto, devolvem o formato que cada app já entende.
- `processos.mjs`: Os fluxos da agência: quem trabalha, em que ordem e o que cada um entrega. A tela desenha a partir daqui e a produção segue a mesma lista.
- `procura.mjs`: O Jarvis procura antes de responder. A IA só pede a busca; quem procura é este programa, e só em lugares permitidos.
- `producao.mjs`: Linha de produção: um faz com o método certo e os documentos atuais, outro confere, o primeiro corrige uma vez. O Daniel decide.
- `radar.mjs`: Assuntos do dia (Astra), vídeos (Ceres) e o pacote: um assunto, a opinião do Daniel e várias peças, cada uma com um papel.
- `referencias.mjs`: Referências: o que já foi testado pelo Daniel, o que é dos outros e o que falta testar. Lê do Drive e do Studio; as marcas do Daniel ficam em minhas-referencias.json.
- `resumos.mjs`: Fichas longas de quem escreve: um resumo fiel, feito uma vez, no lugar do corte no meio da instrução.
- `rodadas.mjs`: Fluxos que não são uma peça: estudo de players e planejamento da semana. Cada pessoa recebe o trabalho da anterior. Para na decisão de Daniel.
- `ronda.mjs`: A ronda do Jarvis: de minuto em minuto ele olha prazos, peças paradas, limites e erros. Isso é conta, não usa IA. A IA do PC só entra para escrever o resumo do dia.
- `semana.mjs`: Revisão da semana e medição das melhorias. Tudo é conta sobre o que ficou registrado. Sem dado suficiente, diz que falta dado.
- `sessoes.mjs`: Conversas do Claude Code e do Codex guardadas neste PC. Só leitura, só o começo de cada arquivo, nada sai daqui.
- `studio-vivo.mjs`: O motor do Studio (central6.js) fica aberto por dias. Se o código dele mudou no disco depois que ele abriu, ele responde com regras antigas.
- `testar-conversa.mjs`: Teste do plano "Voz e janela do Claude", só com a Cora. Não muda a Central, não registra nada nela e não apaga nada.
- `voz.mjs`: Transcrição neste PC, com o motor que o OpenWhispr já instalou (whisper.cpp). O áudio não sai do computador e não fica guardado.
- `windows.mjs`: Comandos do Windows: abrir | ligar (iniciar com o Windows) | desligar

O registro completo das decisões está em `D27_CHECKPOINT.md`.
