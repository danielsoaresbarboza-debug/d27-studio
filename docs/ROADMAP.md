# D27 - trilha de integração

Última revisão: 28/12/2026. Nesta base estão apenas os componentes de homologação; não é a distribuição completa do Vertex. Não sobrescrever o trabalho de outros executores.

| Prioridade | Entrega | Critério de aceite |
|---|---|---|
| P0 | Reconciliar árvore atual do Vertex e seu checkpoint | Acesso ao código atual, comparação de versões e merge sem substituir os módulos existentes. |
| P0 | Integração contínua | Testes com dados sintéticos; nenhum token de produção, API paga ou publicação no CI. |
| P0 | Conectar comando móvel à fila atual | Usuário autenticado; comando versionado e idempotente; leitura de status real; prova de recuperação e teste por duas contas em homologação. |
| P0 | Motor editorial | Usar o contrato JSON e o motor autoral existente; missão com artefato e revisão, sem publicar automaticamente. |
| P1 | Hospedar worker | VPS/ambiente autorizado, credenciais externas ao Git, TLS, backup/restore, health check e limite de recursos. |
| P1 | Memória / Argos | Reusar catálogo, fontes versionadas, backlinks e controle de escopo; material externo apenas autorizado; sem inventar decisões. |
| P1 | Roteamento de IA | Adaptadores oficiais, orçamento e isolamento; testes da revisão cruzada sem simular chamadas reais. |
| P1 | Video Studio | Lote de narrações e clipes próprios; variantes, artefatos e revisão; benchmark antes de ampliar. |
| P2 | Widgets e universo | Telemetria real, estados e revisões; teste no aparelho; nenhuma animação implica execução. |

Não expor bases de dados, segredos, arquivos privados ou registros sensíveis no repo público. Aprovação de desenvolvimento não equivale a aprovação de conteúdo específico para publicação. Nenhuma contratação ou conexão paga automática.
