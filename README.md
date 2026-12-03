# NxDemo - API de tarefas

Backend NestJS em monorepo Nx. Projeto original: [joaomarcelocpa/NxDemo](https://github.com/joaomarcelocpa/NxDemo). Fork acadêmico: [LuidiC/NxDemo](https://github.com/LuidiC/NxDemo). Histórico/autoria original preservados.

## Ambiente

Node **24.14.1** e npm **11.11.0** foram usados na validação. As engines do tsdown exigem Node ^22.18.0 ou >=24.11.0; `.nvmrc` ainda indica apenas a família 22. Use uma versão que satisfaça o mínimo; não misture instalações Windows/WSL. Instale pelo lockfile, sem audit fix automático:

```powershell
npm.cmd ci
$env:NX_NO_CLOUD = 'true'
$env:NX_DAEMON = 'false'
$env:NX_TUI = 'false'
$env:NX_SOCKET_DIR = Join-Path $env:TEMP "nx-nxdemo-$PID"
```

Use TEMP normal e caminho curto: Nx limita o comprimento de sockets. As variáveis acima valem somente para a sessão. Não alteram nx.json nem o pipeline. `.gitattributes` mantém LF mesmo em checkout Windows; sem mudança Git global.

## Executar a API

```powershell
npm.cmd exec -- nx build api --skip-nx-cache
$env:PORT = '3000' # escolha uma porta livre
node dist/apps/api/main.cjs
```

Encerre com Ctrl+C. Em outro terminal:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
Invoke-RestMethod 'http://localhost:3000/api/todos?status=pending'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/todos -ContentType application/json -Body '{"title":"Revisar pipeline"}'
```

CRUD preservado, busca `/api/todos/search?q=texto`, estatísticas `/api/todos/statistics`, conclusão `PATCH /api/todos/:id/complete` e reabertura `PATCH /api/todos/:id/reopen`. q/status combináveis na listagem ou busca. Título de 1-200 unidades UTF-16 após trim; completed exige booleano real; campos desconhecidos/imutáveis são rejeitados. [Contratos completos](docs/academic/07-api-contracts.md).

Dados ficam **somente em memória**: reiniciar restaura duas tarefas e contador inicial. Sem banco, autenticação ou frontend. Não há implantação validada nesta etapa.

## Verificações

Execute com as variáveis Nx da sessão acima:

```powershell
npm.cmd exec -- nx test api --skip-nx-cache --runInBand
npm.cmd exec -- nx run-many -t lint --skip-nx-cache
npm.cmd exec -- nx format:check --all
npm.cmd exec -- tsc -p apps/api/tsconfig.app.json --noEmit
npm.cmd exec -- tsc -p apps/api/tsconfig.spec.json --noEmit
npm.cmd exec -- tsc -p apps/api-e2e/tsconfig.spec.json --noEmit
npm.cmd exec -- tsc -p packages/types/tsconfig.lib.json --noEmit
npm.cmd exec -- nx run api:prune --configuration=production --skip-nx-cache
node docs/academic/scripts/code-inventory.cjs
node docs/academic/scripts/stage02-http-audit.cjs ../stage02-http-results.json
```

O diagnóstico HTTP inicia e encerra seu próprio processo em porta livre, verifica respostas/estado e grava evidência; não substitui a futura suíte formal de aceitação. O inventário conta fontes rastreadas pelo Git; adicione novos arquivos ao índice antes de comparar.

Para e2e herdado, escolha uma porta exclusiva, pois seu teardown usa killPort:

```powershell
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$env:PORT = $listener.LocalEndpoint.Port.ToString()
$listener.Stop()
$env:HOST = '127.0.0.1'
npm.cmd exec -- nx e2e api-e2e --skip-nx-cache --runInBand
```

## Documentação e pendências

[Baseline](docs/academic/01-project-baseline.md), [rastreabilidade](docs/academic/02-requirements-traceability.md), [roadmap](docs/academic/03-implementation-roadmap.md), [decisões](docs/academic/04-technical-decisions.md), [evidências históricas](docs/academic/05-validation-evidence.md), [expansão funcional](docs/academic/06-functional-expansion.md) e [segurança](docs/academic/08-security-assessment.md).

Etapa 02: 13 arquivos de produção, 10 com lógica, 10 classes e 30 métodos/funções; 63 testes unitários + 1 e2e e 59 cenários HTTP diagnósticos aprovados. Essas evidências não representam cobertura integral nem aprovação definitiva.

Audit completo reporta 44 alertas; omit=dev reporta 5 (4 altos, 1 moderado), sem crítico em produção. Dependências permanecem inalteradas; recomendações individuais em 08. GitHub Actions do fork segue desabilitado; workflow herdado depende de Nx Cloud sem conexão válida e será tratado na Etapa 04. Docker/deploy pertencem à Etapa 05. PassWithNoTests e teardown serão revisados na Etapa 03. Publicação atual por branches, sem PR/merge automático.

## Testes formais - Etapa 03

Use `npm run test:unit`, `npm run test:integration`, `npm run test:acceptance`, `npm run test:all` e `npm run test:coverage`. Relatórios em reports/; cobertura HTML/LCOV em coverage/unit. Scripts configuram Nx Cloud/daemon somente no processo. Veja docs/academic/09-automated-test-strategy.md e 11-test-results-and-coverage.md. As contagens anteriores acima são snapshots históricos.

## CI - Etapa 04

Versão atual padronizada: Node24.23.0/npm11.21.3; .nvmrc é a referência, versões anteriores acima são snapshots. Novo workflow Commit → Aceitação em PR para main e push main, sem Nx Cloud. Execute npm ci, npm run typecheck, npm run test:coverage e npm run test:integration. Para pacote pronto, defina API_ARTIFACT_DIR com caminho absoluto fora do checkout, verifique com node tools/artifact.cjs verify e execute npm run test:acceptance:artifact; esse modo não reconstrói. Detalhes em docs/academic/12-continuous-integration-architecture.md. Docker/deploy ainda não implementados.

## Entrega Docker — Etapa 05

CI da Etapa04 integrado e validado em push main. Etapa05 acrescenta Release candidato em PR: imagem Node24.23.0 a partir do pacote aceito, sem recompilação, auditoria Trivy, health,10 smoke tests, negativo e cleanup. Imagem exportada com checksum; publicação GHCR somente após push main autorizado. [Implantação e rollback](deploy/README.md), [arquitetura](docs/academic/15-continuous-delivery-architecture.md), [segurança](docs/academic/16-docker-packaging-and-security.md), [demonstração](docs/academic/17-deployment-and-rollback-guide.md). Implantação local validada em http://127.0.0.1:3105/api; dados em memória. Etapa05 aguarda revisão, sem merge ou publicação oficial.

## Integração e PGC — Etapa 06

Os estados anteriores são snapshots históricos. PR #2 integrado; main `9be9418f092f2732a37f1711c69beb30b0d7e034` validada por [run completo](https://github.com/LuidiC/NxDemo/actions/runs/47116676326), com publicação GHCR e implantação local por digest. [Evidência final](docs/academic/18-final-pipeline-and-release-evidence.md), [aderência ao modelo RUP](docs/academic/19-pgc-template-compliance.md), [PGC técnico público](docs/academic/20-configuration-management-plan.md) e [rastreabilidade atual](docs/academic/evidence/stage06-requirements-status.json). Word/PDF acadêmicos pessoais permanecem locais, produzidos para revisão e complementação de professor/turma/campus. PR3 corretivo separado, não integrado. Tag/release e entregas da Etapa07 ainda pendentes.
