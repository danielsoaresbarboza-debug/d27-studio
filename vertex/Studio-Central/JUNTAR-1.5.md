# Central 1.5: como juntar

Base usada: a versão que estava em `Studio-Central` em 27/12/2026 às 10:46 (a "1.4" com nuvem do outro chat), já com as rodadas do GPT (custo zero, aba IAs, Stories local) e o visual em movimento do outro chat do Claude (`vivo.css`, `vivo.js`). Se algum arquivo mudou depois disso, aplique só os trechos abaixo.

Arquivos novos: `lia.mjs`, `web/lia.js`, `web/lia.css`, `web/fino.css`, `web/arrasto.js`, `testes/lia.test.mjs`, `web/retratos/p00..p31`, `h00..h31` (holograma) e `reserva-*` (agentes futuros).

Arquivos alterados:
- `central.mjs`: importa `criarLia`, cria `LIA`, soma `LIA.chave()` à chave do cache, põe `painel.lia`, encaminha ações `lia-*` e lê o Google a cada minuto (só busca de novo a cada 10).
- `web/central.js`: menu, telas `agenda` e `lia`, função `rosto()`, `LUGAR` dos hologramas.
- `web/refs.css`, `web/index.html`, `web/retratos/nave.webp`.
- Papel de parede: fica o do outro chat (`?fundo=1`). Só entrou `web/arrasto.js`, que impede o Universo de seguir o mouse.
- `web/fino.css`: acabamento (letra normal, menu em uma linha, botões quietos). É o último CSS. Os pesos de letra dos outros CSS também desceram um degrau.

Dados que passam a existir e não podem ser apagados: `minha-agenda.json`, `meus-expedientes.json`, `minhas-atas.json`, `agenda-google.txt` (endereço secreto: nunca compartilhar, nunca mostrar na tela, nunca mandar para IA).

Rostos novos: troque os `pNN.webp` e rode `python testes/holograma.py web/retratos` para refazer os `hNN.webp`.

Agente novo com id acima de 31 usa `reserva-<setor>-1` ou `-2`.
