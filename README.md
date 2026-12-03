# NxDemo — API de tarefas e CI/CD

Projeto original: [joaomarcelocpa/NxDemo](https://github.com/joaomarcelocpa/NxDemo). Fork: [LuidiC/NxDemo](https://github.com/LuidiC/NxDemo). Autoria, histórico e avisos existentes preservados.

## Ambiente reproduzível

Node **24.23.0**, npm **11.21.3**, Nx 23.3.3 e NestJS 11.2.12. `.nvmrc`, engines, packageManager e lockfile são as referências. Docker Desktop utiliza containers Linux. O runtime da entrega é identificado como **1.0.0 na label OCI**; manifests npm privados mantêm 0.0.0 herdado, sem publicação npm.

```powershell
$env:NX_NO_CLOUD = 'true'
$env:NX_DAEMON = 'false'
$env:NX_TUI = 'false'
npm ci
npm exec -- nx build api --skip-nx-cache
npm run test:unit
npm run test:integration
npm run test:acceptance
```

Para cobertura, usar `npm run test:coverage`; para tipagem, `npm run typecheck`. No Windows, usar TEMP normal e caminho curto para sockets do Nx. Não misturar instalações Windows/WSL. A aplicação compilada inicia com `node dist/apps/api/main.cjs`; selecionar porta livre para execução de desenvolvimento.

## Baseline validada

Software `dca43bd1251d27f32999ffd1087c8c7a8ec26be2`, [PR #3 integrado](https://github.com/LuidiC/NxDemo/pull/3), [run 47129723144/tentativa 1](https://github.com/LuidiC/NxDemo/actions/runs/47129723144): Commit, Acceptance, Release e Publish success. **56 unitários + 62 integração + 4 aceitação = 122 testes**, sem falhas/ignorados. Cobertura de linhas 92,19%; dez smoke tests da imagem. Trivy não detectou vulnerabilidades ou segredos no scan da imagem dessa execução; audit npm completo mantém 34 moderadas de desenvolvimento, em escopo separado.

Imagem: `ghcr.io/luidic/nxdemo@sha256:b8c1c2bf89e29951888b7d6383982db166a478d29cfe5a4f8a20c3c38a84f649`.

## Implantação

```powershell
$digest = 'sha256:b8c1c2bf89e29951888b7d6383982db166a478d29cfe5a4f8a20c3c38a84f649'
$imagem = 'ghcr.io/luidic/nxdemo@' + $digest
docker pull $imagem
node deploy/deploy.cjs deploy --image $imagem --port 3105
Invoke-RestMethod http://127.0.0.1:3105/api/health
node deploy/smoke.cjs http://127.0.0.1:3105
node deploy/deploy.cjs status
```

Container `nxdemo-tp1`, bind 127.0.0.1:3105. [Guia operacional](deploy/README.md). A API não possui autenticação ou persistência; restart/rollback reiniciam dados em memória. Não há hospedagem pública da API.

## Documentação atual e histórica

[Evidência 1.0.0](docs/academic/21-release-1.0.0-and-delivery-evidence.md), [reprodução e demonstração](docs/academic/22-reproduction-and-demonstration.md), [PGC técnico 1.1](docs/academic/20-configuration-management-plan.md), [aderência RUP](docs/academic/19-pgc-template-compliance.md), [rastreabilidade](docs/academic/evidence/stage07-requirements-status.json) e [licenças/procedência](docs/academic/23-license-and-provenance-review.md).

Os arquivos 01–18 e stage01–stage06 preservam snapshots históricos; seus resultados não substituem a baseline atual. Word/PDF nominais, slides, ZIPs e evidências volumosas são locais e ficam fora do fork. O ZIP acadêmico desta etapa é candidato do head documental selecionado no manifesto externo. PR #4 permanece em revisão; tag v1.0.0, GitHub Release e integração documental dependem da auditoria da Etapa 08. Canvas não submetido.
