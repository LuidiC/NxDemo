# Etapa 07 — Consolidação da entrega 1.0.0

## Integração controlada

Conta LuidiC. PR #3 conferido no head aprovado `a0798bb49de9cc036a563021bba7f0b9fb5e563d`, somente Dockerfile/zlib e identificação de versão. Checks Commit/Acceptance/Release success, Publish skipped. Merge commit autorizado em 03/12/2026: `dca43bd1251d27f32999ffd1087c8c7a8ec26be2`. Main anterior `9be9418f092f2732a37f1711c69beb30b0d7e034`. Upstream preservado. A branch documental incorporou a main por merge, sem force push. PR #4 permanece aberto, sem autorização de merge nesta etapa.

## Nova execução completa

[Run 47129723144/tentativa 1](https://github.com/LuidiC/NxDemo/actions/runs/47129723144), evento push main. Janela observada 227 s, 14:42:16Z–14:46:03Z. Commit 53 s, Acceptance 44 s, Release 80 s, Publish 38 s, todos success. Datas UTC; horário de Brasília corresponde a três horas a menos.

Relatórios recuperados confirmam 56 unitários, 62 integração e 4 aceitação: 122 testes, zero falhos/ignorados. Cobertura 92,21% statements, 95,23% branches, 100% functions e 92,19% lines. Pacote compilado transferido sem rebuild para Acceptance e Release. Health e 10 smoke aprovados no runner e localmente.

## Imagem, integridade e implantação

Tag: `ghcr.io/luidic/nxdemo:sha-dca43bd1251d27f32999ffd1087c8c7a8ec26be2-run-47129723144-attempt-1`.

Referência imutável: `ghcr.io/luidic/nxdemo@sha256:b8c1c2bf89e29951888b7d6383982db166a478d29cfe5a4f8a20c3c38a84f649`.

Config digest/image ID do produtor: `sha256:6731a6570cbff03b92f067ff3623ab528bf8bd547e2c5ff2a66d9a6b7d800eb6`.

TAR: 194678272 bytes; SHA-256 `0479f92a560c404eebe08dfd018a91ba17e59942fbf80c2c803c0d8122e4537d`. O SHA do ZIP do artifact é distinto do checksum do TAR e do digest OCI. Os seis artifacts foram recuperados e seus ZIPs comparados aos digests registrados pelo GitHub. TAR, manifesto, configuração, camadas, labels, SHA/run/tentativa e hash do artefato foram conferidos. A label efetiva é 1.0.0.

Container principal `nxdemo-tp1`, ID `8fa26a91fb7b7bfeeda399d714a017d25e17a362e51d702859ff853fed60a8f1`, implantado por digest em http://127.0.0.1:3105/api. Health ok e 10 smoke locais. Imagem anterior preservada; sem hospedagem pública da API e sem alteração de visibilidade do pacote.

## Segurança por escopo

Trivy 0.77.0 não detectou vulnerabilidades ou segredos na auditoria dessa imagem. zlib 1.4-r0 consta da correção integrada. Isso não representa ausência absoluta de riscos. O audit npm completo mantém 34 moderadas de desenvolvimento, sem altas/críticas. Não há autenticação ou persistência; dados em memória reiniciam. A execução anterior com 1 MEDIUM OS e label candidate é um snapshot histórico, preservado em stage06-final-release.json.

## Documentos e recuperação

PGC 1.1 revisado a partir da cópia do DOCX anterior, com backup preservado; 22 títulos oficiais RUP, 13 páginas, TOC/campos atualizados, Word/PDF equivalentes. Campos opcionais sem confirmação foram omitidos. A revisão técnica assistida por IA foi descrita sem parecer fictício de engenheiro humano. A versão privada mantém os seis integrantes confirmados, fora do Git.

Slides editáveis de seis páginas, PDF e roteiro de duas páginas produzidos. Conteúdo e fontes correspondem à baseline. Cronograma de 420 s, com 20 s de margem; não houve ensaio oral coletivo ou apresentação declarada como realizada.

O pacote de implantação foi extraído e validado independentemente: fontes e imports relativos presentes, TAR carregado e conferido, container próprio na porta 3106 saudável e 10 smoke aprovados. O teste foi removido; container principal preservado. Há backup local dos relatórios, cobertura, aplicação, Trivy, publicação e TAR por SHA/run/tentativa; não é cópia externa ou recuperação de desastre comprovada.

## Versões e próximo gate

Entrega de software/imagem 1.0.0; manifests npm privados 0.0.0 herdados, sem publicação npm; PGC 1.1; ZIP acadêmico candidato do head documental, identificado no manifesto externo. Tag Git v1.0.0, GitHub Release, integração do PR #4 e ZIP definitivo pertencem à Etapa 08. Canvas não submetido.

Evidências estruturadas: [main](evidence/stage07-main-release.json), [documentos](evidence/stage07-document-validation.json), [pacote de implantação](evidence/stage07-deployment-package-validation.json), [demonstração](evidence/stage07-demonstration-validation.json), [licenças](evidence/stage07-license-provenance.json) e [rastreabilidade](evidence/stage07-requirements-status.json).
