# 06 - Expansão funcional da Etapa 02

Data: 02/12/2026, America/Sao_Paulo. Continuação expressamente autorizada após aprovação externa da Etapa 01. Branch `feat/02-functional-expansion`, criada sobre `aa80a7eeb56a2e67865f68865ea786b9ec1bdcc3`, confirmado remotamente no fork LuidiC/NxDemo. Autoria Git e conexão GitHub: LuidiC. Main/upstream não recebem alterações; sem PR, merge, Actions ou implantação nesta etapa.

## Objetivos e limites

Implementar evolução funcional útil, corrigir entrada inválida e referências mutáveis, atingir os critérios internos conservadores e proteger o comportamento com regressões. Stack, monorepo e armazenamento em memória preservados. A organização completa de unidade/integração/aceitação pertence à Etapa 03, CI à 04 e Docker/deploy à 05.

## Arquitetura antes e depois

Antes: TodosController -> TodosService -> array interno, retornando referências mutáveis e confiando em interfaces TypeScript para os corpos. Depois: um armazenamento único no TodosService, validação central antes da mutação e snapshots defensivos nas saídas. Quatro providers registrados no AppModule e efetivamente usados pelo controller. HTTP real inicializou o módulo e exerceu todas as rotas, validando composição/DI no processo real.

```mermaid
flowchart TD
  C[TodosController] --> T[TodosService]
  C --> Q[TodoQueryService]
  C --> S[TodoStatisticsService]
  C --> E[TodoStateService]
  Q --> T
  S --> T
  E --> T
  T --> V[TodoValidationService]
  T --> A[Único array em memória]
```

Não há ciclos nesse grafo. TodoValidationService não depende de nenhum dos demais. As consultas/estatísticas usam snapshots, sem coleção ou contador persistido adicional. Complete/reopen reutilizam update, portanto compartilham as garantias de validação e preservação de campos.

## Funcionalidades e decisões

- Busca parcial por título, sem diferenciação de caixa; trim e compactação de espaços na comparação. Consulta vazia/ausente retorna todos os itens compatíveis com o filtro. Sem equivalência especial de acentos.
- Busca e status combináveis tanto em GET /todos quanto GET /todos/search; sem filtro, preserva lista/total originais. Query só aceita q e status escalares; inválidos/desconhecidos/repetidos retornam 400.
- Estatísticas derivadas: total/completed/pending/completionPercentage, arredondamento a duas casas; coleção vazia resulta em zero.
- Validação de criação/atualização centralizada; título string de 1-200 unidades UTF-16 após trim; corpo objeto JSON, sem arrays/null; campos desconhecidos/imutáveis rejeitados. Não há nova dependência.
- Atualização valida todo o corpo antes de buscar/mutar a tarefa; corpo inválido não causa mudança parcial, inclusive quando mistura campo válido e inválido. Corpo inválido com ID inexistente pode retornar 400 antes de verificar existência; ID sintaticamente inválido já é rejeitado pelo pipe.
- IDs numéricos inteiros seguros e positivos: 400 para zero/negativos/fracionários/inseguros; 404 para inteiro positivo inexistente. Exclusão não reutiliza IDs durante o processo. ID/title/createdAt preservados em mudanças de estado.
- Copia defensiva rasa é suficiente para o contrato Todo, composto apenas por primitivas. Create/findOne/update/findAll não expõem objetos internos. Banco, autenticação, frontend e concorrência complexa não foram introduzidos.
- Reiniciar o processo recria as duas tarefas originais e o contador inicial. Ausência de persistência segue explícita no contrato.

## Contagem AST comparável

Script histórico `scripts/code-inventory.cjs` preservado sem alteração. Novas fontes adicionadas ao índice antes da contagem; testes, scripts acadêmicos, configs, construtores, callbacks e contratos sem implementação continuam excluídos.

| Métrica                | Baseline | Atual | Mínimo interno | Diferença |
| ---------------------- | -------: | ----: | -------------: | --------: |
| Arquivos de produção   |        9 |    13 |             13 |        +4 |
| Arquivos com lógica    |        6 |    10 |             10 |        +4 |
| Classes                |        6 |    10 |             10 |        +4 |
| Métodos                |       13 |    29 |              - |       +16 |
| Funções                |        1 |     1 |              - |         0 |
| Métodos + funções      |       14 |    30 |             23 |       +16 |
| Interfaces (separadas) |        5 |     8 |              - |        +3 |

São 11 métodos nos quatro serviços novos (2 query, 3 statistics, 4 validation, 2 state), quatro rotas adicionais e getTodo privado no armazenamento. A diferença para a projeção de 27 corresponde a três helpers úteis: getRecord, validateTitle e getTodo. Não há métodos vazios ou contagem de interfaces como implementação. TodoStatus é alias de tipo, separado das oito interfaces.

| Fonte de produção                             | Classes | Métodos | Funções | Implementações                                                                    |
| --------------------------------------------- | ------: | ------: | ------: | --------------------------------------------------------------------------------- |
| `apps/api/src/app/app.controller.ts`          |       1 |       1 |       0 | getData                                                                           |
| `apps/api/src/app/app.module.ts`              |       1 |       0 |       0 |                                                                                   |
| `apps/api/src/app/app.service.ts`             |       1 |       1 |       0 | getData                                                                           |
| `apps/api/src/app/health.controller.ts`       |       1 |       1 |       0 | check                                                                             |
| `apps/api/src/app/todo-query.service.ts`      |       1 |       2 |       0 | search, filterByStatus                                                            |
| `apps/api/src/app/todo-state.service.ts`      |       1 |       2 |       0 | complete, reopen                                                                  |
| `apps/api/src/app/todo-statistics.service.ts` |       1 |       3 |       0 | getStatistics, countPending, countCompleted                                       |
| `apps/api/src/app/todo-validation.service.ts` |       1 |       4 |       0 | validateCreate, validateUpdate, getRecord, validateTitle                          |
| `apps/api/src/app/todos.controller.ts`        |       1 |       9 |       0 | findAll, search, getStatistics, complete, reopen, findOne, create, update, remove |
| `apps/api/src/app/todos.service.ts`           |       1 |       6 |       0 | findAll, findOne, create, update, remove, getTodo                                 |
| `apps/api/src/main.ts`                        |       0 |       0 |       1 | bootstrap                                                                         |
| `packages/types/src/index.ts`                 |       0 |       0 |       0 |                                                                                   |
| `packages/types/src/lib/types.ts`             |       0 |       0 |       0 |                                                                                   |

## Regressões e validações

Novo `apps/api/src/app/todos.regression.spec.ts`: 61 testes, instâncias independentes por beforeEach. Inclui criação válida/limite, entradas inválidas, atualização atômica, busca parcial/case/espaços, filtros combinados, estatísticas vazias/dinâmicas, idempotência, inexistentes, IDs e cópias defensivas. Dois unitários herdados preservados: 63 testes em três arquivos/suítes. E2E herdado: um teste em uma suíte. Total **64 aprovados, 0 reprovados, 0 ignorados/todo**. Não se declara cobertura percentual nem integral; categorias formais e cobertura serão estruturadas na Etapa 03.

| Comando                                                                                                                                 | Saída | Duração s |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----: | --------: |
| `npm exec -- nx build api --skip-nx-cache --outputStyle=static`                                                                         |     0 |      6.37 |
| `npm exec -- nx run-many -t lint --skip-nx-cache --outputStyle=static`                                                                  |     0 |     7.879 |
| `npm exec -- tsc -p apps/api/tsconfig.app.json --noEmit`                                                                                |     0 |     2.081 |
| `npm exec -- tsc -p apps/api/tsconfig.spec.json --noEmit`                                                                               |     0 |     2.509 |
| `npm exec -- tsc -p apps/api-e2e/tsconfig.spec.json --noEmit`                                                                           |     0 |     1.791 |
| `npm exec -- tsc -p packages/types/tsconfig.lib.json --noEmit`                                                                          |     0 |     1.547 |
| `npm exec -- nx run api:prune --configuration=production --skip-nx-cache --outputStyle=static`                                          |     0 |     7.178 |
| `npm exec -- nx graph --file=../audit-stage02/project-graph.json`                                                                       |     0 |     4.738 |
| `npm exec -- nx e2e api-e2e --skip-nx-cache --outputStyle=static --runInBand --json --outputFile=../audit-stage02/e2e-results.json`     |     0 |    19.575 |
| `npm exec -- nx format:check --all`                                                                                                     |     0 |     4.352 |
| `npm exec -- nx test api --skip-nx-cache --outputStyle=static --runInBand --json --outputFile=../../../audit-stage02/unit-results.json` |     0 |    13.582 |
| `node docs/academic/scripts/stage02-http-audit.cjs ../audit-stage02/http-results.json`                                                  |     0 |     5.959 |
| `npm audit --json`                                                                                                                      |     1 |     8.853 |
| `npm audit --omit=dev --json`                                                                                                           |     1 |     2.296 |

Build, lint, quatro verificações reais de tipos, prune e testes usaram ferramentas locais; targets com --skip-nx-cache quando aplicável. NX_NO_CLOUD=true/NX_DAEMON=false e pasta curta exclusiva NX_SOCKET_DIR somente no processo. Nenhuma alteração permanente ao pipeline ou configuração Nx. Audit retorna 1 por alertas; não é erro da coleta nem correção aplicada. Formatação Nx --all aprovada com saída 0 em 4,352 s após criar os documentos; o resultado consta no JSON e na tabela. Revisão final confirmou blobs históricos protegidos e apêndices sem alteração do texto anterior. git diff --check é conferido novamente antes do commit.

O primeiro typecheck encontrou Object.hasOwn incompatível com lib ES2020; corrigido por keys.includes, sem mudar tsconfig. A tentativa de formatar .editorconfig via Prettier não tinha parser; arquivo foi editado diretamente e a checagem Nx considera formatos suportados. Falhas transitórias são registradas sem mascarar os resultados.

## Diagnóstico HTTP real

`node docs/academic/scripts/stage02-http-audit.cjs ../audit-stage02/http-results.json`, após build. Script reproduzível inicia somente um processo próprio, usa porta exclusiva, verifica códigos/corpos/estado e encerra o processo em finally. Registra esperado/observado/APROVADO por cenário. A chamada de readiness é separada dos cenários e não infla a contagem.

**59 cenários aprovados, zero falhas**, incluindo os 35 solicitados; porta 59665 liberada e processo encerrado. O e2e usou outra porta exclusiva (59679), também liberada. Permanecem os avisos herdados de watch/teardown ao encerrar o servidor; JSON comprova um teste e2e executado. Nenhum processo alheio foi encerrado.

| Cenário                                    | Método/endpoint                                            | HTTP esperado | HTTP observado | Resultado esperado (corpo/estado)                                                                                            | Status   |
| ------------------------------------------ | ---------------------------------------------------------- | ------------: | -------------: | ---------------------------------------------------------------------------------------------------------------------------- | -------- |
| 01 - Principal                             | GET `/api`                                                 |           200 |            200 | {'message': 'Hello API'}                                                                                                     | APROVADO |
| 02 - Health                                | GET `/api/health`                                          |           200 |            200 | status ok, ISO timestamp, nonnegative uptime                                                                                 | APROVADO |
| 03 - Listagem original                     | GET `/api/todos`                                           |           200 |            200 | two initial pending tasks                                                                                                    | APROVADO |
| 04 - Criacao com trim                      | POST `/api/todos`                                          |           201 |            201 | id 3, trimmed title, pending, ISO createdAt                                                                                  | APROVADO |
| 05 - Consulta individual                   | GET `/api/todos/3`                                         |           200 |            200 | {'id': 3, 'title': 'Audit Functional Task', 'completed': False, 'createdAt': '2026-12-02T23:27:29.120Z'}                     | APROVADO |
| 06 - Atualizacao original                  | PATCH `/api/todos/3`                                       |           200 |            200 | trimmed new title, original id and date                                                                                      | APROVADO |
| 07 - Exclusao                              | DELETE `/api/todos/3`                                      |           204 |            204 | None                                                                                                                         | APROVADO |
| 08 - Consulta apos exclusao                | GET `/api/todos/3`                                         |           404 |            404 | Not Found                                                                                                                    | APROVADO |
| 09 - Consulta inexistente                  | GET `/api/todos/999999`                                    |           404 |            404 | Not Found                                                                                                                    | APROVADO |
| 17 - Estatisticas iniciais e rota estatica | GET `/api/todos/statistics`                                |           200 |            200 | {'total': 2, 'completed': 0, 'pending': 2, 'completionPercentage': 0}                                                        | APROVADO |
| Preparacao - Alpha                         | POST `/api/todos`                                          |           201 |            201 | new pending task                                                                                                             | APROVADO |
| 18 - Estatisticas apos criacao             | GET `/api/todos/statistics`                                |           200 |            200 | {'total': 3, 'completed': 0, 'pending': 3, 'completionPercentage': 0}                                                        | APROVADO |
| Preparacao - Beta                          | POST `/api/todos`                                          |           201 |            201 | new pending task                                                                                                             | APROVADO |
| Preparacao - Beta concluida                | PATCH `/api/todos/5/complete`                              |           200 |            200 | {'id': 5, 'title': 'Review Beta Work', 'completed': True, 'createdAt': '2026-12-02T23:27:29.131Z'}                           | APROVADO |
| 10 - Busca completa                        | GET `/api/todos/search?q=Review%20Alpha%20Work`            |           200 |            200 | {'data': [{'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}], 'total': 1} | APROVADO |
| 11 - Busca parcial                         | GET `/api/todos/search?q=Alpha`                            |           200 |            200 | {'data': [{'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}], 'total': 1} | APROVADO |
| 12 - Busca case-insensitive e espacos      | GET `/api/todos/search?q=%20%20REVIEW%20%20%20alpha%20%20` |           200 |            200 | {'data': [{'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}], 'total': 1} | APROVADO |
| 13 - Busca sem correspondencia             | GET `/api/todos/search?q=missing-xyz`                      |           200 |            200 | {'data': [], 'total': 0}                                                                                                     | APROVADO |
| 14 - Filtro pending                        | GET `/api/todos?status=pending`                            |           200 |            200 | three pending tasks                                                                                                          | APROVADO |
| 15 - Filtro completed                      | GET `/api/todos?status=completed`                          |           200 |            200 | only Beta completed                                                                                                          | APROVADO |
| 16 - Busca com filtro em search            | GET `/api/todos/search?q=Review&status=completed`          |           200 |            200 | only Beta completed                                                                                                          | APROVADO |
| Extra - Busca com filtro na listagem       | GET `/api/todos?q=Alpha&status=pending`                    |           200 |            200 | {'data': [{'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}], 'total': 1} | APROVADO |
| Extra - Busca vazia                        | GET `/api/todos/search?q=%20%20`                           |           200 |            200 | four tasks                                                                                                                   | APROVADO |
| 19 - Conclusao                             | PATCH `/api/todos/4/complete`                              |           200 |            200 | {'id': 4, 'title': 'Review Alpha Work', 'completed': True, 'createdAt': '2026-12-02T23:27:29.129Z'}                          | APROVADO |
| 20 - Conclusao repetida                    | PATCH `/api/todos/4/complete`                              |           200 |            200 | {'id': 4, 'title': 'Review Alpha Work', 'completed': True, 'createdAt': '2026-12-02T23:27:29.129Z'}                          | APROVADO |
| Extra - Estatisticas com duas concluidas   | GET `/api/todos/statistics`                                |           200 |            200 | total 4, completed 2, pending 2, 50%                                                                                         | APROVADO |
| 21 - Reabertura                            | PATCH `/api/todos/4/reopen`                                |           200 |            200 | {'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}                         | APROVADO |
| 22 - Reabertura repetida                   | PATCH `/api/todos/4/reopen`                                |           200 |            200 | {'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}                         | APROVADO |
| 23 - Estatisticas apos mudancas de estado  | GET `/api/todos/statistics`                                |           200 |            200 | total 4, completed 1, pending 3, 25%                                                                                         | APROVADO |
| 24 - Conclusao inexistente                 | PATCH `/api/todos/999999/complete`                         |           404 |            404 | Not Found                                                                                                                    | APROVADO |
| 25 - Reabertura inexistente                | PATCH `/api/todos/999999/reopen`                           |           404 |            404 | Not Found                                                                                                                    | APROVADO |
| 26 - Criacao sem titulo                    | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| 27 - Titulo vazio                          | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| 28 - Titulo somente espacos                | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| 29 - Titulo incorreto                      | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| Extra - Corpo array                        | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| Extra - Corpo nulo                         | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| Extra - Titulo longo                       | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| Extra - Campo extra na criacao             | POST `/api/todos`                                          |           400 |            400 | Bad Request, no task created                                                                                                 | APROVADO |
| 30 - Completed incorreto                   | PATCH `/api/todos/4`                                       |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| 31 - Atualizacao vazia                     | PATCH `/api/todos/4`                                       |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| 32 - Campo imutavel                        | PATCH `/api/todos/4`                                       |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - Data imutavel                      | PATCH `/api/todos/4`                                       |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - Atualizacao parcialmente valida    | PATCH `/api/todos/4`                                       |           400 |            400 | Bad Request, atomic rejection                                                                                                | APROVADO |
| 33 - ID invalido                           | GET `/api/todos/not-an-integer`                            |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - ID 0                               | GET `/api/todos/0`                                         |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - ID -1                              | GET `/api/todos/-1`                                        |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - ID 1.5                             | GET `/api/todos/1.5`                                       |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - ID 9007199254740992                | GET `/api/todos/9007199254740992`                          |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| 34 - Status invalido                       | GET `/api/todos?status=done`                               |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - Parametro repetido                 | GET `/api/todos/search?q=Alpha&q=Beta`                     |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| Extra - Parametro desconhecido             | GET `/api/todos?other=value`                               |           400 |            400 | Bad Request                                                                                                                  | APROVADO |
| 35 - Integridade apos atualizacao invalida | GET `/api/todos/4`                                         |           200 |            200 | {'id': 4, 'title': 'Review Alpha Work', 'completed': False, 'createdAt': '2026-12-02T23:27:29.129Z'}                         | APROVADO |
| Extra - Integridade da colecao             | GET `/api/todos`                                           |           200 |            200 | four unique IDs; rejected creations had no effect                                                                            | APROVADO |
| Limpeza - Exclusao                         | DELETE `/api/todos/1`                                      |           204 |            204 | None                                                                                                                         | APROVADO |
| Limpeza - Exclusao                         | DELETE `/api/todos/2`                                      |           204 |            204 | None                                                                                                                         | APROVADO |
| Limpeza - Exclusao                         | DELETE `/api/todos/4`                                      |           204 |            204 | None                                                                                                                         | APROVADO |
| Limpeza - Exclusao                         | DELETE `/api/todos/5`                                      |           204 |            204 | None                                                                                                                         | APROVADO |
| Extra - Estatisticas sem tarefas           | GET `/api/todos/statistics`                                |           200 |            200 | all counts and percentage zero                                                                                               | APROVADO |

As respostas observadas completas, entradas e durações estão em evidence/stage02-http-validation.json. Esse diagnóstico não foi apresentado como suíte formal de aceitação da Etapa 03.

## Formatação e preservação histórica

Commit separado define LF em .gitattributes, .editorconfig e .prettierrc, com exceções CRLF para bat/cmd. Nenhuma configuração Git global mudou. Checkout de 75 arquivos foi normalizado fisicamente de CRLF para LF sem mudar seus blobs; lockfile não foi reformatado, manifests e dependências permanecem idênticos. O README recebeu ajuste de Markdown e depois instruções de uso. Três documentos auxiliares em .github foram conferidos pelo formatter, que não precisou modificá-los com a política explícita. Não houve mudança versionada de workflow/Docker/arquivos gerados. Documentos 01 e 05, três JSONs e script AST da Etapa 01 permanecem byte a byte no Git; 02/03/04 recebem apenas apêndices datados.

## Segurança e limites residuais

Audit completo: 44 (35 moderados, 8 altos, 1 crítico). Audit omit=dev da raiz: 5 (1 moderado, 4 altos, nenhum crítico). Consultados npm explain, lockfile e metadados npm de correções, sem alterações de dependências. Detalhamento individual em 08. Testes verdes não certificam segurança. Daemon Docker, Cloud, implantação, passWithNoTests, exclusividade acadêmica, modelo PGC e entregáveis finais seguem nas etapas/responsáveis apropriados.

## Versionamento

Commits anteriores ao fechamento documental:

```text
9652df3eea0eb2014283df467daa632dbd588ad1 chore: normalize source formatting and line endings
b04e30c7a34ef9956de70faf923c6096809ca39a feat: extend task management services and API contracts
50e6b6506647204a8caf4a2d16aa3a52cdd8e694 test: add regression coverage for task management
```

O commit documental posterior inclui este arquivo, contratos, segurança e evidências. Consultar git log para seu SHA, pois o próprio commit não pode conter seu identificador final. Publicação somente no origin da branch da etapa; confirmação remota e SHA final no relatório de encerramento.

## Proposta para a Etapa 03

Após revisão externa, separar testes unitários de cada serviço, integração via TestingModule/AppModule real e aceitação por HTTP contra processo/artefato iniciado. Cobrir CRUD/busca/filtro/estatísticas/validação/estado/erros/idempotência e isolamento. Configurações explícitas, remoção do risco passWithNoTests, relatórios JUnit/JSON e cobertura de código com metas justificadas por comportamento. Processo e porta próprios, encerramento por handle/PID e finally em vez de killPort genérico. Não implementado nesta etapa. A estratégia deve funcionar localmente e depois nos gates da Etapa 04.
