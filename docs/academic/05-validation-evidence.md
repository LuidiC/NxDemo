# 05 - Evidências de validação

Data: 02/12/2026, America/Sao_Paulo. Snapshot: `2b777cc80649a29b4ffb8cca5384a74710d05e27`. Dados estruturados revisáveis em `evidence/validation-summary.json`; contagem AST em `evidence/code-inventory.json`; matriz em `evidence/requirements-status.json`. Logs brutos, PDF e arquivos temporários permanecem fora do repositório para evitar dados pessoais e ruído. Os JSONs publicados são resumos saneados, não uma transcrição integral dos logs.

## Preparação e comandos Git

Identidade confirmada pelo plugin `get_user_login`: LuidiC (ID público 130425520); mesma identidade verificada via GET /user usando credencial GCM em memória, sem imprimir segredo. Git name/email já configurados para LuidiC/noreply; não houve atribuição de autoria a IA.

Comandos efetivamente executados: `git --version`, consulta de disponibilidade de `gh`, `node --version`, `npm.cmd --version`, `docker --version`, `docker compose version`, consultas de autoria Git, clone do fork, `git remote add upstream`, `git config remote.pushDefault origin`, `git config remote.upstream.pushurl DISABLED-UPSTREAM-PUSH`, `git switch -c chore/01-project-baseline`, `git fetch upstream`, `git remote -v`, `git status`, `git branch -a`, `git log -5 --oneline`, `git rev-parse HEAD`, `git rev-list --left-right --count origin/main...upstream/main`.

Resultados Git de preparação: clone/fetch/configuração/branch com saída 0. Primeiro clone no sandbox falhou por getaddrinfo; repetição autorizada fora do sandbox concluiu. Histórico observado: `2b777cc fix`, `09d45dd add readme`, `4021dd4 Remove configs de assistentes de IA e adiciona .nvmrc`, `dfb02e5 Initial commit`. HEAD inicial e as duas mains: `2b777cc80649a29b4ffb8cca5384a74710d05e27`. Ahead/behind inicial: `0 0`. Estado inicial: working tree clean. Branches após preparação: local main e chore/01-project-baseline, origin/main, upstream/main e HEADs remotos. Origin fetch/push aponta para LuidiC; upstream fetch para joaomarcelocpa e push local desabilitado.

## Resultados técnicos efetivos

Nos comandos abaixo, `npm` representa `npm.cmd` no PowerShell. Duração inclui inicialização do CLI e não é benchmark. Código 0 não significa cobertura completa. Descoberta, build/lint/e2e usaram pasta curta exclusiva NX_SOCKET_DIR fora do sandbox, daemon/Cloud desligados somente no processo. Cache de resultados foi explicitamente ignorado em build, testes, lint e prune; o cache do grafo precisa continuar disponível aos executores.

| Comando                                                                                                                               | Código de saída | Duração (s) |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------: | ----------: |
| `npm exec -- nx --version`                                                                                                            |               0 |       1.214 |
| `npm exec -- nx show projects --json`                                                                                                 |               0 |       6.941 |
| `npm exec -- nx show project api --json`                                                                                              |               0 |       6.303 |
| `npm exec -- nx show project api-e2e --json`                                                                                          |               0 |       6.992 |
| `npm exec -- nx show project types --json`                                                                                            |               0 |       6.141 |
| `npm exec -- nx graph --file=../audit-local/project-graph.json`                                                                       |               0 |       6.528 |
| `npm exec -- nx build api --skip-nx-cache --outputStyle=static`                                                                       |               0 |       6.531 |
| `npm exec -- nx test api --skip-nx-cache --outputStyle=static --runInBand --json --outputFile=../../../audit-local/unit-results.json` |               0 |      11.049 |
| `npm exec -- nx run-many -t lint --skip-nx-cache --outputStyle=static`                                                                |               0 |       7.777 |
| `npm exec -- nx format:check --all`                                                                                                   |               1 |       2.947 |
| `npm exec -- tsc -p apps/api/tsconfig.app.json --noEmit`                                                                              |               0 |       2.224 |
| `npm exec -- tsc -p apps/api/tsconfig.spec.json --noEmit`                                                                             |               0 |       2.367 |
| `npm exec -- tsc -p apps/api-e2e/tsconfig.spec.json --noEmit`                                                                         |               0 |        1.85 |
| `npm exec -- tsc -p packages/types/tsconfig.lib.json --noEmit`                                                                        |               0 |       1.509 |
| `npm exec -- nx e2e api-e2e --skip-nx-cache --outputStyle=static --runInBand --json --outputFile=../audit-local/e2e-results.json`     |               0 |      18.702 |
| `npm ci`                                                                                                                              |               0 |      91.313 |
| `npm exec -- nx run api:prune --configuration=production --skip-nx-cache --outputStyle=static`                                        |               0 |       7.176 |
| `docker build -f apps/api/Dockerfile -t tp1-nxdemo-baseline:diagnostic .`                                                             |               1 |       0.362 |
| `npm audit --json`                                                                                                                    |               1 |      12.823 |
| `python http-audit.py (node bundle + HTTP real)`                                                                                      |               0 |       3.489 |

Interpretação: descoberta dos três projetos e grafo aprovada; build api/types e prune aprovados; lint aprovado nos três projetos sem o aviso de regra pulada; quatro tsconfig sem erro; unit/e2e passaram com testes reais. npm audit retorna 1 por vulnerabilidades, não por correção aplicada. Docker retorna 1 por daemon ausente. Formatação retorna 1 e permanece falha documentada. HTTP retorna 0 porque a coleta concluiu, inclusive registrando o comportamento inválido de POST vazio; não certifica conformidade funcional integral.

## Testes automatizados existentes

| Suíte       | Arquivos/suítes executadas | Testes | Aprovados | Reprovados | Ignorados/todo |
| ----------- | -------------------------: | -----: | --------: | ---------: | -------------: |
| api:test    |                          2 |      2 |         2 |          0 |              0 |
| api-e2e:e2e |                          1 |      1 |         1 |          0 |              0 |
| Total       |                          3 |      3 |         3 |          0 |              0 |

Unitários verificam apenas AppService.getData e AppController.getData, usando TestingModule Nest. E2e faz GET /api e confere 200 e Hello API. A montagem de DI fornece alguma integração técnica, mas não equivale a uma suíte de integração do CRUD. Não há teste automatizado de health, persistência, tarefas ou entrada inválida. Cobertura percentual não foi medida. `passWithNoTests=true` existe em ambos os targets; resultados foram confirmados por JSON com numTotalTests >0.

E2e executado em porta exclusiva 52310, fechada após a execução. O log apresenta aviso de carregamento ES module no jest.config.cts e mensagens de watch encerrado ao final; o JSON comprova 1 teste aprovado. O teardown herdado usa killPort e coincide com o encerramento do servidor monitorado; não se tratou a mensagem final de watch como reprovação do teste. Há risco de afetar processo alheio se a porta padrão for usada sem controle; não houve alteração no teardown nesta etapa. Consulta posterior não encontrou processos Node com os comandos do projeto/tsdown.

## Validação HTTP real da API

Comando de inicialização: `node dist/apps/api/main.cjs`, com `PORT=49159` e NODE_ENV=production. Cliente Python urllib, chamadas reais em loopback. Processo iniciado pela auditoria encerrado em finally; processo parado e porta fechada confirmados. Primeira tentativa no sandbox terminou por timeout de conexão e foi encerrada; repetição fora do isolamento de rede concluiu em 3.338 s. Dados de teste criados e removidos; listagem final retornou as duas tarefas originais.

| Requisição                      | HTTP | Resultado                               |
| ------------------------------- | ---: | --------------------------------------- |
| GET `/api`                      |  200 | Resposta registrada em JSON             |
| GET `/api/health`               |  200 | Resposta registrada em JSON             |
| GET `/api/todos`                |  200 | Resposta registrada em JSON             |
| POST `/api/todos`               |  201 | Resposta registrada em JSON             |
| GET `/api/todos/3`              |  200 | Resposta registrada em JSON             |
| PATCH `/api/todos/3`            |  200 | Resposta registrada em JSON             |
| DELETE `/api/todos/3`           |  204 | Resposta registrada em JSON             |
| GET `/api/todos/3`              |  404 | Resposta registrada em JSON             |
| PATCH `/api/todos/999999`       |  404 | Resposta registrada em JSON             |
| DELETE `/api/todos/999999`      |  404 | Resposta registrada em JSON             |
| GET `/api/todos/not-an-integer` |  400 | Resposta registrada em JSON             |
| POST `/api/todos`               |  201 | Corpo vazio aceito: lacuna de validação |
| DELETE `/api/todos/4`           |  204 | Resposta registrada em JSON             |
| GET `/api/todos`                |  200 | Resposta registrada em JSON             |

GET health retornou status ok/timestamp/uptime. POST normal recebeu ID 3; PATCH confirmou título e completed=true; DELETE teve corpo vazio. GET após exclusão e PATCH/DELETE de ID 999999 retornaram 404; ID não numérico retornou 400. POST `{}` retornou 201 com ID 4 sem título, comprovando ausência de validação runtime dos DTOs; tarefa diagnóstica removida. Nenhuma função do produto foi modificada para melhorar resultados.

## Diagnóstico Docker

Dockerfile: dois estágios `node:22-alpine`, builder e runner. Contexto correto é raiz: `docker build -f apps/api/Dockerfile -t tp1-nxdemo-baseline:diagnostic .`. Copia manifests antes do código para cache de camadas; npm ci --ignore-scripts no builder; api:prune gera bundle/manifest/lockfile/workspace_modules; npm ci --omit=dev --ignore-scripts no dist; runner copia saída, define NODE_ENV=production e PORT=3000, EXPOSE 3000 e CMD node main.cjs. .dockerignore existe e exclui node_modules, dist, .git, .nx/cache, tmp e logs.

`docker info` falhou (1, aproximadamente 1,086 s). Build no sandbox encontrou acesso negado ao lock buildx; repetição fora dele falhou em 0,362 s porque a named pipe dockerDesktopLinuxEngine não existe. Não foi produzida imagem nem iniciado container. Health em container NÃO VALIDADO. Nenhum container/imagem alheio removido. api:prune aprovado localmente é evidência parcial do empacotamento, não validação do Dockerfile em Linux.

Riscos por inspeção: tags base mutáveis sem digest, ausência de USER não privilegiado e HEALTHCHECK no Dockerfile, dependência potencial do Nx Cloud durante prune sem NX_NO_CLOUD explícito, lifecycle scripts ignorados que exigem validação das dependências nativas em Alpine e contexto que não exclui todos os diretórios `.nx`. Não se declara nenhuma dessas hipóteses como falha reproduzida do build Linux. Dependências de produção são instaladas separadamente; Axios da raiz não está no manifest de produção da API. A política de vulnerabilidades da imagem requer auditoria futura.

## Auditoria do CI/CD

Arquivo: `.github/workflows/ci.yml`. Eventos push somente main e pull_request sem filtro de branch. Um job main em ubuntu-latest; não há jobs de aceitação/lançamento nem relações needs. Permissões actions:read e contents:read; nenhuma packages:write, deploy ou segredo de destino configurados no workflow.

Ordem: checkout@v5 com filter tree:0/fetch-depth 0 -> npx nx start-ci-run distribuindo para 3 agentes -> setup-node@v5 Node 24/cache npm -> npm ci -> nx record/format:check comparando origin/main -> run-many lint test build typecheck e2e -> nx fix-ci com if:always. Actions fixadas por major e não por SHA. O cache setup-node é do npm, apesar do comentário mencionar node_modules; há também cache/task distribution Nx Cloud. Não há upload explícito de relatórios, construção/publicação de imagem ou implantação/health remoto.

- [Run 39332425431](https://github.com/joaomarcelocpa/NxDemo/actions/runs/39332425431): job 118333608070, falha no step 3. Log consultado pelo plugin: HTTP 401, workspace antigo sem conexão Cloud. npx baixou nx 23.3.0 antes de npm ci (lockfile local usa 23.2.0); setup-node, instalação, formato e run-many pulados. fix-ci não recuperou o build/teste.
- [Run 38448923040](https://github.com/joaomarcelocpa/NxDemo/actions/runs/38448923040): job 115474493356, mesma etapa start-ci-run falha; steps seguintes pulados. Steps consultados; não se afirma um segundo HTTP 401 sem consultar seu log completo.
- [Actions do fork](https://github.com/LuidiC/NxDemo/actions): interface mostrou workflows desabilitados por ser fork. Não foram habilitados nem disparados nesta etapa.

Falha primária comprovada: dependência obrigatória de conexão Nx Cloud antes das validações. Riscos adicionais: CLI não fixado antes do npm ci, typecheck inexistente nos targets, ausência de separação das três etapas, cobertura funcional insuficiente, passWithNoTests, falta de release/deploy e inconsistência Node 22/24. Corrigir por etapas conforme 03, sem mexer no workflow agora. Formatação em CI usa diff contra main e não equivale à checagem --all executada nesta auditoria.

## Falhas diagnósticas e limitações de interpretação

Todas as tentativas relevantes, inclusive recuperação, estão no JSON. Sockets longos impediram as consultas Nx no sandbox; NX_SOCKET_DIR sob TEMP do próprio sandbox ainda excedia o limite. Uso do TEMP normal em execução autorizada resolveu. A opção NX_CACHE_PROJECT_GRAPH=false do harness causou erro de build 130 e lint aparentemente verde com regra pulada; foi removida, e as verificações afetadas repetidas. Nx sinalizou types:build como flaky após essa tentativa local; isso não prova flutuação do código, pois a causa inicial era ambiental.

Formatação --all falhou em arquivos do checkout e inicialmente no script novo ainda não formatado. `core.autocrlf=true` global produziu checkout CRLF de blobs LF. Diagnóstico separado em memória via Prettier sobre `git show HEAD:<arquivo>` encontrou quatro desvios reais nos blobs originais: `.github/skills/nx-import/references/JEST.md`, `.github/skills/nx-import/references/VITE.md`, `.github/skills/nx-workspace/SKILL.md`, `README.md`. Isso não transforma format:check em aprovado nem modifica arquivos originais. Documentação nova é formatada separadamente antes do commit.

O PDF foi extraído com pypdf do runtime e renderizado com pdftoppm; pdftotext não estava disponível no PATH e o Python do sistema não possuía pypdf. Runtime forneceu a dependência sem instalação global. Modelo do PGC identificado mas leitura web não acessível; não se conclui falta de permissão do usuário. Exclusividade acadêmica, aprovação externa e entregáveis finais continuam pendentes.

## Versionamento desta documentação

Revisão antes do commit: git status, git diff --check, git diff --stat e diff staged; confirmar allowlist docs/academic, ausência de credenciais/PDF/node_modules/dist/logs brutos. Mensagem: `docs: establish academic project baseline and technical roadmap`. Publicar somente `chore/01-project-baseline` em origin, após validar conta/autoria. O SHA final e o estado remoto confirmado são informados no relatório de encerramento; não se embute o próprio SHA no conteúdo que ele identifica. Main deve permanecer em `2b777cc80649a29b4ffb8cca5384a74710d05e27`; nenhum PR/merge autorizado nesta etapa.
