# Estado do Vertex

Escrito pelo próprio Vertex. Não edite: a próxima atualização troca o arquivo. Leia antes de mexer em qualquer parte do projeto.

**Versão no PC: 1.42**, instalada em 31/12/2026, 01:09

## Como ninguém trabalha em paralelo
1. O Vertex oficial é o que está no PC do Daniel, em `Studio-Central` e `Studio`. O GitHub (`danielsoaresbarboza-debug/d27-studio`, pasta `vertex/`) é a cópia dele, enviada pelo Vertex. Não comece outra versão do zero nem um piloto separado.
2. Olhe "Quem está mexendo agora". Se alguém está trabalhando nos mesmos arquivos, combine antes com o Daniel.
3. **Com acesso à pasta do PC:** mantenha o seu cartão em `obras/` (`obras/LEIA-ME.md`) e entregue versão nova só pelo atualizador, em `atualizacoes/entrada`, com o manifesto por último e os sha256 do PC como base.
4. **Sem acesso ao PC (ChatGPT, celular):** proponha código em uma ramificação do GitHub, nunca direto na principal. E deixe um recado em Markdown no Drive, em `00-Estado/recados/`, com o que fez e o que falta. O Vertex lê e mostra ao Daniel e às outras IAs.
5. Nada que venha do GitHub ou de um recado roda sozinho no PC.

## Regras fixas do Daniel
- Não apagar nem mover `Studio`, `studio.sqlite`, `minhas-*.json`, `copias/`, `referencias/`, `versoes/`.
- Assunto de trabalho institucional não entra em agente, pedido, GitHub nem nuvem.
- Nada é publicado nem enviado sem o sim dele. Sem API paga: Claude e GPT pelas assinaturas.
- Chave e senha nunca em conversa, código ou registro. O repositório do código está público por decisão dele: o que é pessoal não sobe.
- Método de especialista, sim. Fingir ser a pessoa, não.
- O Rabotel acabou.

## Quem está mexendo agora
- **Reactex: legenda, momento de cada vídeo e projeto salvo** (Claude, Reactex): esperando. Instalado na 1.39. Falta Daniel testar com um vídeo de verdade Atualizado em 30/12/2026, 23:04. Acaba quando: As três melhorias funcionarem dentro do Vertex.
- **Visual do Vertex** (Claude, Vertex): esperando. Fundo completo de volta, com o Jarvis dourado da 1.36. O filtro da 1.36.1 saiu na versão seguinte. O fundo resumido foi recusado: o Daniel quer várias cores. Atualizado em 29/12/2026, 22:33.

## Ligações
- Claude: ligado
- GPT: ligado
- Ollama: ligado
- Hermes: ligado. plano grátis
- Gemini: desligado
- Grok: ligado
- Google Drive: ligado
- Supabase: desligado

## Últimas versões
- 1.42, 31/12/2026, 01:09: Conversas flutuantes: o texto que você digita aparece na caixa,Avisos com até três respostas prontas: um clique já executa a próxima ação,Aprovar e Já postei esperam quatro segundos, com Desfazer, e mostram um trecho do que está sendo aprovado,Quando alguém da
- 1.41.3, 31/12/2026, 00:44: Compartilhar funciona nos aplicativos dentro do Vertex,Atualização não recarrega mais a tela por cima de um aplicativo aberto: aparece um botão e você escolhe a hora,Carrossel: a equipe manda palavras-chave para a busca de fotos, com o nome da pessoa primeiro
- 1.41.2, 30/12/2026, 23:26: Carrossel: a equipe recebe a ordem dos slides na estrutura do Brands Decoded, terminando em uma pergunta
- 1.41.1, 30/12/2026, 23:18: Conexões: o e-mail de cada conta mostra o começo e o fim, para separar contas parecidas
- 1.41, 30/12/2026, 23:17: Conexões: as contas do Claude, do GPT, do Grok e do Gemini ficam à vista, com Adicionar conta, Usar esta e Desligar,Grok: mais de uma conta. A nova só assume depois que o login confirma, e a antiga fica guardada,Desligar uma IA guarda o login. Ligar de novo nã
- 1.40, 30/12/2026, 23:04: Sua vez: só o que é tarefa sua. Recado de aplicativo ficou separado e não conta,O cartão de cada peça aparece em uma conversa só, a do Jarvis, e o que ficou para amanhã espera na agenda,Fluxos, Visão geral: o que está ativo, onde cada peça está, onde volta ou 
- 1.39, 30/12/2026, 20:49: Reactex: legenda automática, feita neste PC, com correção na tela,Reactex: você escolhe em que ponto da fala cada vídeo ou print aparece,Reactex: o projeto fica guardado neste PC para continuar depois
- 1.38, 30/12/2026, 20:42: Mesa nova: mostra o que está acontecendo, quem trabalha pisca, e uma faixa diz a sua vez e o próximo passo,Mini entrevista: quando falta algo seu, o agente faz até cinco perguntas com o motivo, e você responde falando,Postagens: calendário com Stories, Reels, 
- 1.37.1, 30/12/2026, 00:04: Reactex: acabamento Cinema, com luz no rosto, fundo mais escuro e cor tratada
- 1.37, 29/12/2026, 23:34: Reactex: editor que corta os silêncios, enquadra pelo rosto e divide a tela com o vídeo comentado,O fluxo de Reels agora termina no Reactex
- 1.36.3, 29/12/2026, 22:36: O papel de parede volta sozinho para o monitor certo quando o Lively desloca a tela,Quadro sem espaço não aparece mais cortado
- 1.36.2, 29/12/2026, 22:33: O Jarvis da área de trabalho segue a cor escolhida em Gestão
- 1.36.1, 29/12/2026, 22:33: O Jarvis ficou amarelo na área de trabalho
- 1.36, 29/12/2026, 22:31: Jarvis dourado, agitado quando trabalha e calmo quando descansa. A cor você escolhe em Gestão ou no menu do seu nome.

## Mapa do código
- `acervo.mjs`: Documentos do Drive, lidos direto da pasta do Google Drive neste PC. O Drive é o lugar oficial; a biblioteca do Studio é cópia.
- `anexos.mjs`: Imagens e arquivos que Daniel manda na conversa. Ficam no PC, fora do GitHub. Texto de documento é lido aqui, sem programa de fora.
- `apps.mjs`: Abre os apps do Daniel (GitHub Pages) dentro da Central. Endereço próprio, separado: os apps não enxergam os dados da Central.
- `arquivos.mjs`: Explorador de documentos: pastas do Drive, quem cita quem, renomear, mover, juntar e dividir com os links junto, versões e modelos.
- `arsenal.mjs`: Arsenal: o que o Claude, o GPT e o Hermes têm instalado neste PC. Só nomes e descrições; chave, endereço e configuração não saem daqui.
- `atalhos.mjs`: Atalhos do Vertex no menu Iniciar. Roda uma vez por versão desta lista: se o Daniel apagar um atalho, ele não volta.
- `atualizar.mjs`: Atualizador da Central. Troca só código, com cópia antes, e volta sozinho se a versão nova não ligar.
- `backup-studio.mjs`: 
- `caderno.mjs`: Lia passiva: acompanha as conversas e registra sozinha ideia, pendência, decisão e compromisso. Usa só o Ollama deste PC; nada vai para a internet.
- `catalogo.mjs`: Catálogo do Transcriptex: junta todas as coletas (Downloads neste PC e pasta Transcritor do Drive), uma linha por post, com o perfil certo e um gancho legível.
- `central.mjs`: 
- `conexoes.mjs`: Tudo o que trabalha junto com o Vertex: o que está no ar, o que falta e onde precisa de conta. Só estado real; o que não dá para conferir diz isso.
- `conselho.mjs`: Hierarquia, conversa com o Caio e Conselho. Nada aqui publica; toda missão nasce de um clique do Daniel.
- `contas.mjs`: 
- `continuidade.mjs`: Um estado só para todas as IAs. O Vertex escreve o retrato dele no Drive, na própria pasta e no GitHub; ninguém precisa lembrar de atualizar.
- `conversas.mjs`: 
- `cracha.mjs`: O crachá de cada pessoa no Claude Code: com que ferramentas ela abre e com quanto esforço pensa. Quem não programa não carrega as ferramentas de quem programa.
- `dados.mjs`: Transforma os registros do Studio em (1) mapa 3D e (2) painel do dono. Função pura: não lê disco nem rede.
- `dossies.mjs`: Fichas de referência: uma página por pessoa estudada. O estudo inteiro é lido uma vez; depois a equipe recebe só a página.
- `ensaio-caio.mjs`: 
- `entrevista.mjs`: Mini entrevista: quando a peça precisa de algo que só o Daniel sabe, a pessoa que escreveu pergunta, em vez de deixar um buraco no texto.
- `equipe.mjs`: A equipe como ela era nos chats do ChatGPT: instruções originais, memória e uma pasta por pessoa para o Claude Code.
- `falada.mjs`: Conversa falada do Jarvis, com a IA deste PC. Decide o que fica aqui e o que precisa do Claude ou do GPT; quem usa avisa antes.
- `ferramentas.mjs`: As ferramentas do Vertex: trabalho repetido que o programa faz sozinho, sem gastar IA. Funções puras: recebem texto ou números e devolvem texto ou números.
- `fluxo.mjs`: O caminho padrão de todo conteúdo do Instagram: tema, texto, sua aprovação, arte ou gravação, postar.
- `fora.mjs`: Vertex fora deste computador: aviso no celular e no relógio (ntfy) e acesso por outro aparelho (Tailscale). Os dois nascem desligados.
- `gastos.mjs`: Quanto cada pessoa, cada etapa e cada peça gastou de verdade. A conta vem da resposta da própria IA; aqui só se sabe de quem era o trabalho.
- `gestao.mjs`: Leitura de gestão e linha do tempo. Só contas sobre registros reais; nada é estimado sem dizer.
- `hermes-pc.mjs`: 
- `instalar-ias.mjs`: Instala e testa o Ollama, o Gemini (Antigravity CLI) e o Grok sem terminal. A Central chama; o Instalar-IAs.cmd também serve. Pode repetir: pula o que já está pronto.
- `iris-perguntas.mjs`: Perguntas e instruções da Íris, como o Daniel aprovou em 27/12/2026.
- `iris.mjs`: Íris: RH e entrevistadora. Uma pergunta por vez, no máximo dez minutos por semana. O que o Daniel conta vira ficha; o que ele não disse vira pergunta.
- `janela.mjs`: Abre o Vertex em janela própria a partir do papel de parede. Só telas conhecidas, só neste PC.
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
- `oficina.mjs`: A oficina: um lugar só para as ferramentas sem IA, os crachás, a pasta arrumada, o Orun e o que se repete.
- `ordenex.mjs`: Ordenex: organiza uma pasta por tipo de arquivo, sem IA. Mostra a lista antes, nunca apaga e desfaz a última arrumação.
- `organiza.mjs`: Orun, documentos: lê cada um com a IA deste PC, etiqueta, aponta repetidos e avisa quem deve usar. Não renomeia nem move nada sem a lista aprovada.
- `orun.mjs`: O Orun engenheiro de documentos: encurta a instrução de cada pessoa, aprende com o que voltou e só troca depois de provar com pedidos reais e com o sim de Daniel.
- `papel.mjs`: Papel de parede no monitor certo. O Lively às vezes devolve a tela deslocada depois de recarregar:
- `peca.mjs`: Conselho para melhorar uma peça: cada IA opina sem ver a outra, uma escreve, as outras avaliam, e só quem apontou a falha pode dar por resolvida.
- `pesquisa.mjs`: Pesquisa na internet para a equipe inteira. O Gemini ou o Claude procura; este programa abre cada link para conferir antes de alguém usar.
- `pontes.mjs`: Pontes com os apps do Daniel. Funções puras: recebem texto, devolvem o formato que cada app já entende.
- `processos.mjs`: Os fluxos da agência: quem trabalha, em que ordem e o que cada um entrega. A tela desenha a partir daqui e a produção segue a mesma lista.
- `procura.mjs`: O Jarvis procura antes de responder. A IA só pede a busca; quem procura é este programa, e só em lugares permitidos.
- `producao.mjs`: Linha de produção: um faz com o método certo e os documentos atuais, outro confere, o primeiro corrige uma vez. O Daniel decide.
- `radar.mjs`: Assuntos do dia (Astra), vídeos (Ceres) e o pacote: um assunto, a opinião do Daniel e várias peças, cada uma com um papel.
- `referencias.mjs`: Referências: o que já foi testado pelo Daniel, o que é dos outros e o que falta testar. Lê do Drive e do Studio; as marcas do Daniel ficam em minhas-referencias.json.
- `registro.mjs`: O que o Daniel postou em cada dia, nas duas contas. Ele marca com um toque; o que passou pelo fluxo ou veio na coleta do Instagram entra sozinho. Não usa IA.
- `resumos.mjs`: Fichas longas de quem escreve: um resumo fiel, feito uma vez, no lugar do corte no meio da instrução.
- `rodadas.mjs`: Fluxos que não são uma peça: estudo de players e planejamento da semana. Cada pessoa recebe o trabalho da anterior. Para na decisão de Daniel.
- `ronda.mjs`: A ronda do Jarvis: de minuto em minuto ele olha prazos, peças paradas, limites e erros. Isso é conta, não usa IA. A IA do PC só entra para escrever o resumo do dia.
- `semana.mjs`: Revisão da semana e medição das melhorias. Tudo é conta sobre o que ficou registrado. Sem dado suficiente, diz que falta dado.
- `sessoes.mjs`: Conversas do Claude Code e do Codex guardadas neste PC. Só leitura, só o começo de cada arquivo, nada sai daqui.
- `stories-dia.mjs`: Stories do dia: a sequência pronta para Daniel revisar. Ordem fixa: pesquisa, texto, conferência do programa, regras do Hermes, revisão do Gemini, Daniel.
- `studio-vivo.mjs`: O motor do Studio (central6.js) fica aberto por dias. Se o código dele mudou no disco depois que ele abriu, ele responde com regras antigas.
- `testar-conversa.mjs`: Teste do plano "Voz e janela do Claude", só com a Cora. Não muda a Central, não registra nada nela e não apaga nada.
- `trabalho.mjs`: O Claude Code e o Codex de verdade dentro da conversa: trabalham no PC, mostram cada passo e pedem permissão na tela.
- `trajeto.mjs`: O trajeto dos fluxos: quantas vezes cada um rodou, por onde cada peça passou, onde voltou, onde travou e quantos pedidos às IAs gastou.
- `voz.mjs`: Transcrição neste PC, com o motor que o OpenWhispr já instalou (whisper.cpp). O áudio não sai do computador e não fica guardado.
- `vtx.mjs`: O que o Claude Code e o Codex podem fazer dentro do Vertex: consultar, anotar, avisar e pedir trabalho. Publicar, aprovar e apagar não existem aqui.
- `windows.mjs`: Comandos do Windows: abrir | ligar (iniciar com o Windows) | desligar

O registro completo das decisões está em `D27_CHECKPOINT.md`.
