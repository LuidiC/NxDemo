# 01 - Baseline do projeto

Auditoria em 02/12/2026 (America/Sao_Paulo). Etapa de diagnóstico; não constitui aprovação acadêmica, implantação ou autorização para a Etapa 02.

## Contexto e procedência

TP1 de Gerência de Configuração e Evolução de Software. O PDF oficial fornecido foi lido integralmente (3 páginas) e conferido visualmente. A matriz referencia páginas e seções sem redistribuir o PDF ou informações acadêmicas pessoais. A atualização da apresentação foi informada no texto de orientação: 09/12/2026, a partir de 19h, pitch de até 7 minutos e demonstração ao vivo. Essa atualização é uma fonte distinta do PDF original.

| Item                                 | Evidência                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| Original                             | https://github.com/joaomarcelocpa/NxDemo                                      |
| Fork verdadeiro                      | https://github.com/LuidiC/NxDemo; vínculo “forked from” conferido no GitHub   |
| Conta                                | LuidiC, confirmada pelo plugin e pelo Git Credential Manager fora do sandbox  |
| Main original e main inicial do fork | `2b777cc80649a29b4ffb8cca5384a74710d05e27`                                    |
| Sincronização inicial                | `git rev-list --left-right --count origin/main...upstream/main`: `0 0`        |
| Branch de trabalho                   | `chore/01-project-baseline`                                                   |
| Origin                               | `https://github.com/LuidiC/NxDemo.git`                                        |
| Upstream (fetch)                     | `https://github.com/joaomarcelocpa/NxDemo.git`                                |
| Proteção local                       | `remote.pushDefault=origin`; `remote.upstream.pushurl=DISABLED-UPSTREAM-PUSH` |

O fork foi criado pela interface GitHub autenticada. O plugin foi usado para validar identidade/repositórios e consultar jobs e logs. O histórico original (4 commits) foi preservado. Não houve push no upstream, PR ou merge. Não se alterou configuração remota do original; a proteção de push existe somente em `.git/config` do clone.

## Ambiente e versões efetivas

Windows x64, kernel `10.0.26200.0`, PowerShell `7.6.9`. Execuções nativas Windows, sem WSL. Consulta CIM no sandbox falhou; a versão do kernel veio de `System.Environment.OSVersion`.

| Ferramenta        | Versão           | Disponibilidade                                |
| ----------------- | ---------------- | ---------------------------------------------- |
| Git               | 2.48.1.windows.1 | Disponível                                     |
| GitHub CLI        | ausente          | Plugin, navegador e GCM supriram as operações  |
| Node.js           | 24.14.1          | Disponível e usado                             |
| npm               | 11.11.0          | Disponível; uso de `npm.cmd` no PowerShell     |
| Nx local          | 23.2.0           | Disponível após npm ci; sem instalação global  |
| TypeScript        | 6.0.3            | Disponível                                     |
| Jest / ts-jest    | 30.3.0 / 29.4.14 | Disponíveis e testes executados                |
| tsdown / rolldown | 0.22.14 / 1.2.13 | Build aprovado                                 |
| NestJS            | 11.2.7           | common/core/platform-express                   |
| Axios / RxJS      | 1.20.0 / 7.8.2   | Dependências efetivas do lockfile              |
| ESLint / Prettier | 9.39.5 / 3.6.2   | Disponíveis                                    |
| Docker CLI        | 29.7.2 (a7dcaa6) | Instalado; daemon Linux indisponível           |
| Docker Compose    | v5.3.1           | Instalado; execução de containers não validada |

`npm ci` instalou 1047 pacotes em 91,313 s, saída 0, sem modificar manifests ou lockfile v3. O relatório npm audit aponta 44 vulnerabilidades (35 moderadas, 8 altas, 1 crítica). Não houve atualização nem `audit fix`. O alerta crítico é transitivo em `cross-spawn`; o resumo inclui dependências diretas e transitivas e não equivale a uma análise de explorabilidade da aplicação.

Compatibilidade conferida nos manifests instalados/lockfile: Nest >=20; Jest admite Node 22/24; ts-jest 29.4.14 admite Jest 30 e TS >=4.3 <7, apesar da diferença de versão principal entre os nomes. tsdown exige Node `^22.18.0 || >=24.11.0`, rolldown `^20.19.0 || >=22.12.0`. Node 24.14.1 satisfaz essas condições. `.nvmrc=22` não garante o mínimo 22.18. Docker usa `22-alpine`, workflow usa 24 e tsdown gera código para node22. Padronização de patch/digest fica para aprovação posterior; o teste local em 24 não valida automaticamente o container Alpine em 22.

## Arquitetura

API REST NestJS em monorepo Nx, sem frontend ou banco de dados. Fluxo: HTTP -> controllers -> services -> array de tarefas em memória. `AppModule` registra três controllers e dois services; o bootstrap importa reflect-metadata antes das classes decoradas, define prefixo `/api` e usa `PORT` ou 3000.

```mermaid
flowchart LR
  E[api-e2e: Jest e Axios] -->|HTTP e dependência implícita| A[api: NestJS]
  A -->|contratos TypeScript| T[types: biblioteca compartilhada]
  A --> M[Array em memória]
```

Grafo Nx efetivamente gerado: `api-e2e -> api` (implícita), `api -> types` (estática), `types -> []`. A biblioteca contém apenas contratos; não existe dependência funcional circular. Dependências externas principais: Nest/Express, reflect-metadata, RxJS; Axios é usado no e2e e também está no manifest raiz. Toolchain: Nx, TypeScript, tsdown/rolldown, Jest/ts-jest e ESLint/Prettier.

| Projeto | Targets resolvidos                                                      |
| ------- | ----------------------------------------------------------------------- |
| api     | build, serve, test, lint, prune, prune-lockfile, copy-workspace-modules |
| api-e2e | e2e, lint                                                               |
| types   | build, lint                                                             |

Não existe target `typecheck`; as quatro verificações de tipos usaram diretamente o `tsc` local, pois não havia target equivalente. Os targets inferidos foram consultados com `nx show project --json`, além da leitura das configurações.

## Inventário e contagem

| Arquivo                                 | Responsabilidade                                      | Classes | Métodos | Funções | Categoria              |
| --------------------------------------- | ----------------------------------------------------- | ------: | ------: | ------: | ---------------------- |
| `apps/api/src/app/app.controller.ts`    | Entrada GET /api                                      |       1 |       1 |       0 | Controller             |
| `apps/api/src/app/app.module.ts`        | Composição Nest e injeção de dependências             |       1 |       0 |       0 | Módulo                 |
| `apps/api/src/app/app.service.ts`       | Resposta Hello API                                    |       1 |       1 |       0 | Service                |
| `apps/api/src/app/health.controller.ts` | Status, timestamp e uptime                            |       1 |       1 |       0 | Controller             |
| `apps/api/src/app/todos.controller.ts`  | Rotas CRUD e conversão de IDs                         |       1 |       5 |       0 | Controller             |
| `apps/api/src/app/todos.service.ts`     | CRUD em memória e erros de ausência                   |       1 |       5 |       0 | Service                |
| `apps/api/src/main.ts`                  | Bootstrap, prefixo api e porta                        |       0 |       0 |       1 | Inicialização          |
| `packages/types/src/index.ts`           | Reexportação dos contratos                            |       0 |       0 |       0 | Barrel                 |
| `packages/types/src/lib/types.ts`       | Cinco interfaces, incluindo DTOs                      |       0 |       0 |       0 | Contratos              |
| **Total**                               | **9 arquivos de produção; 6 com lógica implementada** |   **6** |  **13** |   **1** | **14 métodos/funções** |

Metodologia reproduzível: executar `node docs/academic/scripts/code-inventory.cjs` na raiz, após npm ci. O script usa a AST do TypeScript 6.0.3 e a lista de arquivos rastreados pelo Git em `apps/api/src` e `packages/types/src`. Conta classes, métodos com corpo e funções implementadas nomeadas; exclui construtores, callbacks anônimos, interfaces como implementação, testes, configs, tooling, dependências, declarações e builds. Há cinco interfaces e dois construtores excluídos. “Com lógica implementada” significa conter pelo menos um método/função contado; propriedades e decoradores não elevam essa contagem. Não se afirma que o código original foi escrito manualmente: a origem gerada de trechos de scaffold não é demonstrável pelo snapshot. Arquivos gerados de saída e ferramentas de auditoria são explicitamente excluídos. Uma eventual exclusão adicional do scaffold só reduziria os totais e não mudaria o não atendimento atual.

Inventário complementar excluído dos totais acadêmicos:

| Arquivo                                     | Responsabilidade                       | Categoria        |
| ------------------------------------------- | -------------------------------------- | ---------------- |
| apps/api/src/app/app.controller.spec.ts     | Hello API pelo controller com DI Nest  | Teste            |
| apps/api/src/app/app.service.spec.ts        | Hello API pelo service                 | Teste            |
| apps/api-e2e/src/api/api.spec.ts            | GET /api via HTTP/Axios                | Teste            |
| apps/api-e2e/src/support/global-setup.ts    | Aguarda a porta da API                 | Suporte de teste |
| apps/api-e2e/src/support/global-teardown.ts | Encerra processo da porta com killPort | Suporte de teste |
| apps/api-e2e/src/support/test-setup.ts      | Configura baseURL Axios                | Suporte de teste |

Configurações relevantes auditadas: package.json e lockfile raiz, `.nvmrc`, nx.json, tsconfig.base.json, configs tsconfig de cada projeto, três project.json, manifests dos dois projetos publicáveis, três eslint.config.mjs de projeto e o da raiz, Jest configs/preset, tsdown.config.mts, Dockerfile, .dockerignore, .editorconfig, .prettierrc, .prettierignore, .gitignore e workflow ci.yml. README, AGENTS e CLAUDE foram lidos; skills locais Nx foram localizadas em `.github/skills`. Arquivos de configuração de assistentes e scripts em `.github/skills` não pertencem ao produto e não entram na contagem.

## Funcionalidades e regras existentes

| Método e caminho      | Comportamento                                                |
| --------------------- | ------------------------------------------------------------ |
| GET /api              | `{message: 'Hello API'}`                                     |
| GET /api/health       | status ok, timestamp ISO e uptime                            |
| GET /api/todos        | Lista data/total, inicialmente duas tarefas                  |
| POST /api/todos       | ID incremental desde 3, completed=false e createdAt ISO; 201 |
| GET /api/todos/:id    | Retorna tarefa ou 404                                        |
| PATCH /api/todos/:id  | Atualiza title/completed quando definidos; 404 se ausente    |
| DELETE /api/todos/:id | Remove; 204 sem corpo; 404 se ausente                        |

ParseIntPipe rejeita IDs não numéricos (400). CreateTodoDto e UpdateTodoDto são interfaces apagadas em runtime; não há ValidationPipe ou validação do corpo. POST `{}` retornou 201, sem título, confirmado por HTTP. Não há busca, filtros, estatísticas, operações dedicadas de conclusão/reabertura, paginação, persistência ou autenticação. Alterações desaparecem ao reiniciar. Array e objetos são retornados por referência internamente; não há isolamento para modificações dentro do processo. Não há decisão nesta etapa para adicionar autenticação, banco ou frontend.

## Problemas e limitações

- Faltam pelo menos 1 arquivo e 6 métodos/funções no critério de produção; no critério mais conservador de 10 arquivos com lógica, faltam 4 arquivos. Proposta útil em 03.
- Três testes apenas para Hello API; sem cobertura automatizada de tarefas/health/validação. Sem medição percentual de cobertura nesta etapa.
- `passWithNoTests=true` no api:test e api-e2e:e2e permite falso positivo se a descoberta deixar de encontrar testes. Aqui houve execução real de 2+1 testes.
- Nx Cloud interrompe CI antes de instalar dependências; fork com Actions desabilitado.
- `nx run-many ... typecheck` pode omitir silenciosamente a checagem, pois não existe esse target.
- Formatação: checkout CRLF amplifica falhas; blobs LF da baseline também têm quatro arquivos fora do Prettier. Detalhes em 05.
- CLI Docker disponível, daemon ausente; imagem e execução em Alpine não validadas.
- Sem lançamento, publicação de imagem ou implantação automatizados. api:prune funciona localmente, mas não equivale a deploy.
- Alertas de segurança do lockfile exigem triagem futura; nenhuma correção automática aplicada.

Todos os resultados e tentativas malsucedidas estão resumidos em 05 e em `evidence/validation-summary.json`. A baseline funcional e o workflow foram preservados.
