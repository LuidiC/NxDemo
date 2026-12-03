# 09 - Estratégia de testes automatizados

Etapa 03 autorizada sobre dd10bad; branch test/03-automated-test-suites. Skills nx-workspace/nx-run-tasks consultadas. Sem dependências novas; lockfile, pipeline e Docker preservados.

## Auditoria e pirâmide

Os dois testes principais foram preservados (controller agora usa AppService controlado); health ganhou contrato isolado. Os 61 cenários anteriores de todos.regression.spec.ts combinavam serviços reais: movidos integralmente para integration/todos.integration.spec.ts, com TestingModule importando AppModule e providers reais novos a cada teste. HTTP integration usa listen(0), prefixo api e app.close. O smoke HTTP anterior permanece no primeiro dos quatro cenários de aceitação.

Unitários em src/app: app.service.spec.ts, app.controller.spec.ts, health.controller.spec.ts, task-services.spec.ts e todos.controller.spec.ts. Task-services reúne validation/storage/query/statistics/state com stubs de suas dependências; nenhum mock copia algoritmos de negócio. Integração em src/integration: todos.integration.spec.ts e http.integration.spec.ts. Aceitação em api-e2e/src/api/api.spec.ts: quatro fluxos de usuário. Categorias têm testMatch disjunto, sem dupla contagem. Fixtures por beforeEach; mocks novos por teste; integrações fecham módulo/app.

## Execução e relatórios

npm run test:unit, test:integration, test:acceptance, test:all e test:coverage. Os scripts Node configuram ambiente multiplataforma, NX_NO_CLOUD temporário e pasta de sockets curta. Targets: api:test-unit, api:test-integration, api-e2e:e2e. nx test api mantém alias unitário. Nx run-commands executa Jest em processo filho; executor em processo @nx/jest apresentou abort nativo no Windows e foi substituído, sem mascarar retorno.

reports/unit.json, integration.json e acceptance.json contêm resultados completos, ignorados pelo Git; coverage/unit contém HTML, LCOV, JSON e texto. Resumos saneados em evidence/stage03-\*.json. CLI retorna erro se target/Jest falha; seleção sem arquivos também falha, sem passWithNoTests verdadeiro e sem forceExit.

## Ciclo de vida da aceitação

Artefato dist/apps/api/main.cjs construído pelo dependeOn api:build. Fixture usa fork com IPC, PORT=0 e canal pertencente ao processo criado. Bootstrap comunica URL efetivamente atribuída ao pai; comportamento normal preservado quando não há IPC. Readiness deve vir do filho e é confirmada por health. Timeout startup 10 s, requisições 3 s, encerramento 5 s com kill apenas no handle próprio. Logs limitados capturados para falhas. Cada teste inicia nova instância e após parar verifica que a URL não responde. global setup/teardown e killPort removidos; não há watch nem porta fixa. Linux não foi executado localmente; APIs Node usadas são multiplataforma.

## Cobertura

Coleta todos os arquivos src/app/\*_/_.ts inclusive não importados, excluindo somente specs. main.ts (inicialização do processo) fica fora da cobertura unitária e é executado nos quatro testes de aceitação; nenhuma cobertura E2E instrumentada é declarada. AppModule permanece no denominador. Metas internas: statements/lines/functions 85%, branches 75%, configuradas como thresholds Jest. Cobertura unitária efetivamente medida; combinada não medida, percentuais não somados.

## Próximo pipeline

Commit: Node compatível, npm ci, formato/lint/quatro tsc/build, test:unit, test:integration, test:coverage; reports e coverage como artifacts futuros. Acceptance depende do Commit, recebe artefato do mesmo SHA e executa test:acceptance (hoje target também constrói; na 04 definir consumo do artefato rastreável). Release depende dos dois, na Etapa 05: imagem/digest do mesmo build, deploy real e health. Remover dependência obrigatória Nx Cloud na 04, sem alterar workflow agora. Nenhum lançamento/PR/merge/Actions habilitado nesta etapa.
