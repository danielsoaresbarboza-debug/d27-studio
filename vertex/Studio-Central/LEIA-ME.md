# D27 Central 1.4

Painel do dono para o D27 Studio. Lê o banco do Studio **sem gravar nele**. Quando Daniel clica em aprovar, pedir ou guardar, ou quando uma rotina ligada por ele chega na hora, a Central pede ao próprio Studio, que valida e grava.

## Visual em movimento (27/12, 10h)
- `web/vivo.css` e `web/vivo.js`: fundo que respira, vidro, IAs e linhas. Só aparência, não gravam nada. Leem `/estado` e `/atividade`.
- **Linhas do Caio às equipes:** pontilhada fraca, livre. Tracejada na cor da equipe, na fila. Cheia com arquivo indo, trabalhando. Cheia amarela com arquivo voltando ao Caio, a entrega espera Daniel.
- **IAs:** só aceleram quando `/atividade` diz que estão trabalhando. Os desenhos são próprios, não são os logotipos.
- **Peso:** Gestão, "Movimento da tela": Completo, Leve ou Parado. Se a tela ficar abaixo de 28 quadros por segundo várias vezes seguidas, cai sozinha para Leve.
- Na tela Hoje entraram o Conselho com campo de pauta e a lista "Comece por aqui".

## Nuvem (Supabase), desligada por padrão
- `nuvem.mjs` espelha missões e lembretes, manda roteiros e traz pedidos do celular. O SQLite do PC continua sendo a fonte. Banco em `../supabase/migrations`.
- Ligar: `Ligar-Nuvem.cmd` pede só o e-mail e a senha do usuário criado no Supabase. Só a sessão fica guardada, cifrada pelo Windows, em `minhas-nuvem.dpapi`. Desligar: `Ligar-Nuvem.cmd desligar`.
- Decisão vinda do celular só vale para a versão e a etapa que Daniel leu. Textos com assunto de quartel não sobem.

## Usar
0. Para fazer tudo de uma vez: dois cliques em `Ligar-Tudo.cmd`. Guarda uma cópia do banco, fecha a Central antiga, instala o OpenCode se faltar, liga Hermes e Central e escreve o resultado em `copias/ligar-tudo.txt`.
1. A pasta `Studio-Central` fica ao lado da pasta `Studio`.
2. `Iniciar-Central.cmd` liga e abre no navegador (`http://127.0.0.1:42736/`).
3. `Ligar-com-o-Windows.cmd` faz ligar sozinha. `Desligar-do-Windows.cmd` desfaz.
4. No Lively, importe `lively/D27-Central-Horizontal.zip` e `lively/D27-Central-Vertical.zip`. Eles só abrem o endereço acima.

Precisa do Node.js 24, o mesmo do Studio. Sem outras instalações. Internet só para abrir os apps pela primeira vez.

## Novo na 1.1
- **Hoje:** o Caio e a Lia no centro, os sete setores em volta. Amarelo espera você, linha andando é trabalho em curso.
- **Caio:** clique nele para conversar. Ele lê missões, agenda e números do Studio, propõe ações e só age depois da confirmação. Usa Claude Code, Codex ou Hermes, com a conta que já está no PC.
- **Conselho:** os chefes opinam, o Caio fecha, Daniel decide. Aprovado, cada tarefa vira missão no Studio e a decisão é guardada como Referência, que o Studio usa nas próximas entregas. "Rápida" faz uma consulta; "Completa" faz uma por chefe, mais a do Caio; "Pelo chat" copia o pedido.
- **Equipe:** hierarquia e proposta do que é agente, skill e ferramenta (`PAPEIS` em `conselho.mjs`). É só uma classificação na tela: nenhum cadastro do Studio mudou.
- **Linha:** missões, posts, coletas e prazos no tempo. Roda do mouse anda, Ctrl + roda aproxima. Exporta `.ics`.
- **Apps:** Motor Editorial, Motor Stories e Ponto abrem dentro da Central. Dentro de uma missão, "Levar para" entrega o conteúdo ao app, separa para X (280) e Threads (500) ou gera CSV para o Canva.
- **Gestão:** o que destrava mais, ritmo da meta, constância, gargalo e rotinas com hora marcada. Todas as rotinas vêm desligadas.
- **Hermes:** entra como mais um executor. A resposta volta para a missão e para na aprovação.

## Novo na 1.2
- **Documentos:** a pasta `A-D27-ProjetoCriatividade` do Drive é a origem. A Central lê a cada 45 segundos, atualiza a biblioteca do Studio e grava de volta quando Daniel edita. Se o arquivo mudou no Drive durante a edição, ela não grava por cima: guarda a versão dele em `versoes/` e avisa. Pastas de quartel ficam de fora.
- **Leitura limpa:** sem hashtags, com os dados técnicos fechados no fim. No Universo, parar o mouse no losango mostra a prévia. A tecla L troca Universo por lista.
- **Produção com duas IAs:** uma faz, outra confere, a primeira corrige uma vez. Depois para na aprovação. Pedir ajuste refaz sozinho.
- **Quem faz o quê:** mecânico vai para IA gratuita quando houver, técnico para o GPT, texto para o Claude. Perto do limite do plano, muda de IA. Daniel pode trocar na hora.
- **Métodos:** os especialistas de `00-Agentes/xquads-squads`. Só o método entra no pedido; biografia, bordões e a pessoa ficam de fora. "Comparar" gera versões sem nome e guarda o placar.
- **Uso das IAs:** tokens que passaram pela Central e a porcentagem do plano, quando o serviço informa.
- **Voz:** microfone em todos os campos e conversa ao vivo com o Caio. Usa o Whisper que veio com o OpenWhispr, no próprio PC. Sem ele, usa o reconhecimento do navegador, que pode mandar o áudio para a empresa do navegador.
- **Trazer do chat:** cola a resposta do site dentro da missão.
- **Enviar ao celular:** grava o roteiro em "D27 no celular", no Drive. No Ponto, importe desse lugar.

## Novo na 1.3
- **Referências:** `referencias.mjs` lê planilhas e textos das pastas de referência do Drive e os posts do Instagram que estão no Studio. Separa em já testado, dos outros e a testar. Ao produzir, entram até seis no pedido: o que funcionou com Daniel, o que funcionou com os outros e um modelo novo. A regra é usar a estrutura, nunca a frase. Capa mal lida fica de fora. Marcas e usos em `minhas-referencias.json`.
- **Trazer mais:** o que entrar em "Referências para entrar", no Drive, aparece em até um minuto. Aceita `.md` e o `headlines.csv` do Transcritor.
- **Conselho em grupo:** um chat só, em que os chefes respondem uns aos outros e Daniel entra na conversa. Outra IA confere no fim. A mesa fica em `web/retratos/nave.webp`.
- **Muse:** em Apps. Sem o kit da Meta, copia a pergunta e guarda a resposta colada. Com o kit, vai e volta sozinho: `LIGAR-MUSE.md`.
- **Hermes:** botão em Gestão, quando ele está instalado e desligado.

## Ligar o Hermes
Dois cliques em `Ligar-Hermes.cmd` e deixe a janela aberta. Ele guarda uma cópia do `.env` do Hermes, liga a porta local e cria uma chave que não aparece na tela. A Central lê a chave de lá.
O Hermes tem permissões próprias de terminal e arquivos. Limite essas permissões nele: a Central só envia texto e recebe texto.

## Para o Codex e o Claude Code
- Nenhum arquivo do Studio foi alterado. A biblioteca é atualizada pelo `ingest.js` do próprio Studio. Não precisa de merge.
- `dados.mjs` mapa e painel; `gestao.mjs` linha do tempo e gestão; `pontes.mjs` conversões; `conselho.mjs` hierarquia, conversa e reunião; `apps.mjs` apps na porta 42737, separada da 42736 para que um app não leia os dados da Central; `central.mjs` servidor e rotinas; `acervo.mjs` documentos do Drive e métodos; `motores.mjs` IAs, contagem e escolha; `producao.mjs` fazer, conferir e corrigir; `voz.mjs` ditado; `web/` interface.
- Leitura: `studio.sqlite`, `runtime/equipe.json`, `runtime/Memoria-D27`.
- Gravação: `POST 42734/caio` (`preview, start, approve, change, cancel, return, retry, save, remind, done, radar`), `POST 42734/board` (`set`) e `POST 42730/api` (`task, approve`) para as missões antigas.
- A Central confere versão e etapa antes de decidir. Se a entrega mudou, recusa.
- Se mudar o nome de um `status`, de um `op` ou do formato de `auto`, ajuste `missoesDe` em `dados.mjs`.
- Os apps vêm do GitHub Pages e ficam em `cache-apps/`. Se o Motor trocar `#json`/`#aplicar`, o Stories trocar `#jsonTxt`/`#btImportar` ou o Ponto trocar `importarTexto`, ajuste os receptores em `apps.mjs`.
- Ficam só nesta pasta e não devem ser apagados numa atualização: `minhas-metas.json`, `minhas-rotinas.json`, `minhas-conversas.json`, `minhas-reunioes.json`, `minhas-chefias.json`, `minhas-entregas.json`, `minhas-comparacoes.json`, `minhas-contagens.json`, `minhas-referencias.json`, `minhas-muse.json`, `versoes/`, `hermes-chave.txt`, `saidas/`.
- Testes: `node --test testes/*.mjs`.

## Limites
- Os chats do site do ChatGPT não falam entre si. Quem passa o texto de uma pessoa para outra é a Central e o Studio.
- Na conversa e no Conselho, o resumo das missões, da agenda e dos números vai para a IA escolhida.
- Nada é publicado em rede social. Não existe código de publicação aqui.
- Rotinas só rodam com o PC e a Central ligados.
- Só mostra o que está registrado no Studio. Conversa feita direto no ChatGPT aparece depois que a resposta volta.
- Os projetos do Motor Stories e do Ponto abertos aqui ficam separados dos que estão no celular.
