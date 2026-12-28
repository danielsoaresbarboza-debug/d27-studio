# D27 Studio — núcleo de automação e sincronização

Primeira base técnica pública de homologação. Este repositório contém componentes originais do piloto, **não** a interface desktop completa, nem uma implantação ativa. O código original da interface precisa ser reconciliado com este piloto posteriormente, preservando seu histórico e alterações existentes.

## Componentes
- `automation/d27_workflow.py`: fila persistente, lease, retomada, idempotência e auditoria.
- `automation/d27_memory.py`: documentos com versão, citações verificáveis, pesquisa textual e backlinks.
- `automation/d27_catalog.py`: índice local de arquivos autorizados, hashes e metadados; ambiente POSIX.
- `automation/d27_model_router.py`: política de seleção local/gratuito/pago e orçamento, sem chamadas reais de IA.
- `automation/d27_inbox.py`: caixa de entrada, propostas de decisão e rascunhos de saída, sem envio externo.
- `automation/d27_insights.py`: análise de snapshots de métricas com proveniência.
- `automation/d27_universe.py`: projeção de estado real da fila para visualizações.
- `automation/d27_video.py`: rotina de renderização com FFmpeg, áudio/legendas e material autorizado.
- `cloud/`: adaptador de ideias e agenda, testes simulados e migração SQL proposta para Supabase.

## Testar em Linux
Pré-requisitos: Python 3.12+, Node.js 20+, FFmpeg e FFprobe com libx264/AAC/libass, fontes do sistema. Não requer credenciais nem APIs pagas.

```sh
cd automation
python run_checks.py
cd ../cloud
node --test test/sync.test.mjs
```

Os testes usam arquivos temporários e dados sintéticos; não publicam posts, não acionam modelos, não aplicam SQL ao banco e não enviam dados. O executor retorna falha se qualquer teste Python falhar ou for ignorado. A sincronização é testada com um serviço simulado; o SQL exige validação em PostgreSQL/Supabase de homologação.

## Integração futura e VPS
1. Importar a versão atual da interface depois de revisar arquivos, dependências e segredos; não substituir o aplicativo existente por este piloto.
2. Integrar autenticação, autorizações e persistência, revisar migração com o schema existente e validar com duas contas de teste.
3. Disponibilizar a fila e o worker com autenticação e controle de privilégios; executar testes antes de implantar.
4. Configurar um servidor Linux e CI/CD com credenciais de escopo mínimo, backups e monitoramento.
5. Integrar endpoints autorizados de modelos, orçamento e aprovações reais; validar geração de carrossel e vídeo de ponta a ponta.
6. Integrar o comando móvel e notificações; não confundir execução local/CI com execução permanente na VPS.

## Segurança
Este repositório é público por decisão do proprietário. Apenas fontes e fixtures sintéticas devem ser versionadas. Não incluir chaves, tokens, documentos pessoais, bases de dados, gravações, transcrições ou mídias privadas. Não expor os componentes SQLite como servidor de rede. Não aplicar a migração a produção sem revisão. A autenticação e a integração com serviços externos ainda são pendências. 
