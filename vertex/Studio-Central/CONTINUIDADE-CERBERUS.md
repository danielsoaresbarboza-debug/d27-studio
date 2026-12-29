# Cerberus • continuidade do D27 • 27/12/2026

Daniel quer manter o visual da Central 1.3 do Claude. Priorizar Caio, chats, memória comum, Lia e wallpaper. Sem API paga. PDF para Marcelo adiado. Não enviar mensagens reais nem publicar em testes.

## Validado
- Studio-Central/central.mjs (42736) usa Studio/central6.js (42734). O servidor antigo de missões Studio/server.js (42730) estava desligado. Central configurada para iniciar com Windows por windows.mjs ligar. Conferir novamente portas ao retomar.
- DriveFS iniciado. Unidade D montada e pasta minhas-pastas.json acessível. Central informou 187 itens, sync.n 0 e erro vazio. Confirmar ingestão antes de alegar sincronização integral.
- Ajuste de missão em Studio/caio.js guarda versão anterior e limpa resultado e parecer. Em Studio, node --test caio-central.test.mjs ../Studio-Central/testes/*.test.mjs passou 22 testes.
- Chat vinculado prepara pedido com código, aguarda envio pelo usuário ou Codex autorizado, recebe por colagem ou consulta de runtime/memoria-fonte. Conferir automação de memória antes de assumir frequência. A produção local por etapas usa o mesmo modelo local com papéis diferentes. QMD lexical em Studio/runtime/qmd-piloto é piloto separado, 3/5 perfis no topo em busca geral. cerebro.js usa SQLite FTS5 por perfil. Supabase, pgvector, Graphiti e Neo4j ainda não foram implementados.
- Nova página http://127.0.0.1:42736/cerberus.html usa mapa real /estado, retratos e controles de câmera. /atividade conta chamadas em MT.chama e runModel, não chats externos. Lia mostra decisões e lembretes. Em Studio, node runtime/verifica-wall.mjs validou canvas e faixa em 768x1366 e 2560x1080. Backup Studio-Central/copias/antes-cerberus contém banco privado, fontes e projetos Lively. Não compartilhar.
## Próximos passos
1. Os dois fundos ATIVOS do Lively Store ainda usam dados.js e D27_EVENTOS fictícios. A página real está pronta em separado. Confirmar caminhos pelos processos Lively.Player.WebView2, trocar apenas nos dois projetos D27 com backup, permitir reconexão, recarregar pelo método suportado e verificar. Não alterar as telas do Claude. Testar reinício com Caio disponível. Indicadores registram atividade dentro do D27 apenas.
2. Garantir rota automática sem cobrança nem fallback pago. OpenCode instalado e detectado pela Central, validar modelo -free antes de executar. Hermes instalado, porta 8642 indisponível, configuração auto Claude Opus, custo não verificado. Não ligar gateway nem alterar credenciais sem conferir provedor. Verificar Drive em próximo logon.
3. Testar retorno do chat com base temporária e código correto, inválido, truncado, repetido e de versão anterior. Testar Caio em modo local até aprovação. Integrar agenda da Lia, fontes da memória e estado por agente. Não confundir indicador de disponibilidade com trabalho real.
4. Windows exibiu diálogos para escolher aplicativo para powershell. Origem inconclusiva, não criar associação.
