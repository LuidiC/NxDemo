# 12 - Arquitetura da Integração Contínua

Etapa 04 sobre 4480456, branch ci/04-continuous-integration, fork LuidiC/NxDemo. Implementa somente Commit e Aceitação; sem CD/deploy, sem merge e sem alteração do upstream.

## Diagnóstico e ambiente

Workflow anterior iniciava Nx Cloud antes de setup-node/npm ci, distribuía tarefas, usava record e fix-ci. As runs originais 39332425431 e 38448923040 falharam no start-ci-run, pulando build/testes; steps consultados novamente via plugin. O HTTP 401 está documentado nas evidências anteriores. Nova solução usa runners GitHub ubuntu-24.04 sem serviços pagos/tokens Cloud. nxCloudId removido, analytics desativado, NX_NO_CLOUD explícito nos jobs e runners locais; monorepo, grafo e cache local preservados.

Node exato 24.23.0 LTS, confirmado na distribuição oficial https://nodejs.org/en/download/current/ e arquivo oficial cujo SHA256 foi verificado localmente. .nvmrc/engines/Actions alinhados; npm 11.21.3 incluído na distribuição, registrado por packageManager. Localmente foi usada instalação portátil fora do repositório, sem mudar Node global. Engines de Nest >=20, Jest/Nx/tsdown/TS e undici são compatíveis. Docker permanece Node22 por decisão de escopo, para alinhamento e validação na Etapa 05.

## Eventos, jobs e gates

Push em main e pull_request com base main. Sem pull_request_target, deploy ou publicação de imagem. Concurrency por ref cancela runs superadas; timeout 20 min Commit, 15 min Aceitação. Permissão contents:read; actions oficiais checkout/setup-node/upload/download fixadas pelos SHAs de releases consultados no GitHub (ver ci.yml). Cache somente de downloads npm; correctness não depende dele.

Commit: checkout, Node exato, npm ci, formato de todo repo, lint explícito api/api-e2e/types, quatro tsconfig pelo typecheck, build, testes unitários com cobertura/thresholds, integração, prune, manifesto e upload do pacote. Prune declara build como dependência e pode reconstruir ao usar skip cache; é o pacote final produzido por prune que segue para aceitação, sem novo build nesse job. Relatórios são lidos, rejeitando arquivos ausentes, zero testes, falhas ou ignorados. Coverage é obrigatório no resumo unitário.

Aceitação depende de needs:commit e não usa always no job. Faz checkout do mesmo evento, instala runner com npm ci, baixa artifact nomeado por github.sha/run_id, verifica hashes/SHA/run e instala dependências runtime no diretório /tmp fora do checkout. Verifica resolução dos pacotes dentro desse diretório. Executa test:acceptance:artifact; target sem dependsOn e sem build. Fixture usa caminho absoluto fornecido, cwd do pacote, NODE_PATH vazio, IPC/PORT=0 e processo próprio. Logs/cleanup continuam seguros. Relatórios diagnósticos podem usar always apenas no upload, preservando falhas.

## Artefato e integridade

main.cjs, sourcemap, package.json, package-lock.json, workspace_modules e assets de dist/api, sem node_modules. build-metadata.json registra SHA real de git HEAD (checkout do merge em PR), SHA da origem PR separado, run_id, Node/npm e UTC. integrity.json registra SHA256 por arquivo. Verificação rejeita arquivo ausente/extra, symlink, hash divergente, SHA ou run divergente. Caminhos são validados; manifesto transferido pelo artifact da mesma execução. Isso é integridade do transporte/conteúdo, não assinatura de proveniência independente contra um produtor malicioso.

Nome app-${github.sha}-${github.run_id}; relatórios commit-reports e acceptance-reports por run, retenção de 14 dias. Nenhum node_modules é transferido. Instalação runtime pelo lockfile empacotado. O manifesto é conferido antes da instalação e novamente antes de executar. Relatórios e build locais não são versionados; apenas resumos acadêmicos. Metadados locais foram gerados durante desenvolvimento não commitado e têm SHA do checkout inicial; evidência definitiva é a run remota do estado publicado.

## Comandos

npm run typecheck; npm run test:coverage; npm run test:integration; npm run test:acceptance (local com build); API_ARTIFACT_DIR=<caminho absoluto> npm run test:acceptance:artifact (definir variável conforme shell, script em si é multiplataforma). npm run artifact:pack -- <diretório novo>; node tools/artifact.cjs verify <diretório>. Ver comandos efetivamente executados em stage04-local-validation.json.

## Release futuro

Commit → Aceitação → Release. Na Etapa 05, usar o mesmo pacote/hash validado para montar imagem, sem compilar fonte diferente; alinhar Node/Docker, auditar OS/imagem, testar container, definir destino gratuito, registry se aprovado, deploy real, health e rollback por digest anterior. Publicação de imagem não equivale a deploy. Push main está configurado nesta etapa, mas só será observado depois de integração explicitamente autorizada.
