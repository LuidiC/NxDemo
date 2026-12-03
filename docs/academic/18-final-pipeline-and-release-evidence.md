# Etapa 06 — Pipeline definitivo e lançamento

Data: 03/12/2026. Conta autenticada: LuidiC. Apenas PR #2 foi integrado após conferência do head aprovado e dos checks; não há merge autorizado dos PRs posteriores.

## Integração e baseline

- Original preservado: `2b777cc80649a29b4ffb8cca5384a74710d05e27`.
- Main anterior: `118472d8f483c47e636aeb6bcab9d3eeee3136d3`.
- [PR #2](https://github.com/LuidiC/NxDemo/pull/2), head `737585c02f7eeba220c4ff6c4888166a4f6ad8fd`.
- Merge preservando histórico: `9be9418f092f2732a37f1711c69beb30b0d7e034`, 03/12/2026 às 10:31:51 (America/Sao_Paulo).

## Execução real de push main

[Run 47116676326, tentativa 1](https://github.com/LuidiC/NxDemo/actions/runs/47116676326). Evento `push`, SHA da baseline. Janela 10:31:55–10:35:45, 230 s. Commit 52 s; Acceptance 35 s; Release 87 s; Publish 44 s, todos success. São observações deste run, não médias.

56 testes unitários + 62 de integração + 4 de aceitação = 122; zero falhos/ignorados. Cobertura unitária: statements 92,21%, branches 95,23%, functions 100%, lines 92,19%. Acceptance e Release consomem o pacote compilado, sem rebuild. Release aprovou health, 10 smoke, negativo e limpeza dos containers temporários.

## Distribuição comprovada

- Registry GHCR: `ghcr.io/luidic/nxdemo:sha-9be9418f092f2732a37f1711c69beb30b0d7e034-run-47116676326-attempt-1`.
- Referência imutável: `ghcr.io/luidic/nxdemo@sha256:a2a0dfc28de788e7e5a5cd7ac4b8659b6f5e7cbb1c7d0fdcc027f4fbda540394`.
- Config/image ID do runner: `sha256:6af9e37e990c0cfa1b5a25204c56bab6c40caeed0ff753448f4f12e1afbe8e1f`.
- TAR: `6945bc839769b701696bde8d3cffbd3eca0d8dfc33d1488d33cc295ca357224a`, 194568192 bytes.
- Publicação: 2026-12-03T13:35:39.956Z; `GITHUB_TOKEN`, `packages:write` somente no job de publicação de push main; demais jobs `contents:read`.

O job carregou a imagem já aceita do TAR, sem construir outra imagem. Foram recuperados relatórios e metadata da main; o pull local por digest e o manifesto confirmaram config digest, camadas, labels e SHA correspondentes ao archive-config do run. SHA-256 verifica integridade; não se declara assinatura de proveniência.

A [página do pacote](https://github.com/LuidiC/NxDemo/pkgs/container/nxdemo) foi inspecionada e mostrou **Public**. Essa configuração não foi alterada pelo agente. Isso distribui a imagem, sem hospedar a API.

## Implantação da main

Container `nxdemo-tp1`, ID `fd9e9a755da21ef97bdcd08927cac3b743fe3eafaad0e89d28ad7ef1baf639d2`, implantado diretamente pela referência GHCR por digest. URL http://127.0.0.1:3105/api; health http://127.0.0.1:3105/api/health retornou ok; 10/10 smoke locais aprovados. Loopback, execução não root e backup do container anterior preservados. Docker Desktop pode representar o ID local pelo digest OCI; config e camadas foram conferidos explicitamente com o runner.

## Segurança e proposta separada

Baseline: zero HIGH/CRITICAL e segredos, **1 MEDIUM OS** em zlib 1.3.2-r1 (CVE-2026-4738). Audit completo npm: 34 moderadas de desenvolvimento, zero altas/críticas. Não houve filtro para ocultar severidades. API sem autenticação e persistência; restart/rollback não recuperam tarefas em memória.

[PR #3](https://github.com/LuidiC/NxDemo/pull/3), draft não integrado, fixa zlib 1.4-r0 e propõe label 1.0.0 apenas em push main. [Run 47117917975](https://github.com/LuidiC/NxDemo/actions/runs/47117917975): Commit/Acceptance/Release success, Publish skipped; scanner da imagem candidata sem findings, 10 smoke aprovados. O caminho futuro da label main ainda não executou. Essa validação não elimina retroativamente o alerta da baseline.

## Versão e retenção

Versão acadêmica proposta: 1.0.0. Label efetiva da imagem main: **1.0.0-candidate**. Identidade técnica válida é SHA + run + attempt + digest. Tag Git `v1.0.0` e GitHub Release são propostas para auditoria final, não criadas.

Artifacts retidos por 14 dias, cobrindo a apresentação de 09/12/2026, mas sujeitos à disponibilidade do serviço. Preservar cópia adicional verificada antes de expirar é política proposta, não backup independente comprovado. Não houve contratação de serviços pagos.

## Documentos e limites

[PGC técnico](20-configuration-management-plan.md), [aderência RUP](19-pgc-template-compliance.md), [rastreabilidade](02-requirements-traceability.md), [evidência estruturada](evidence/stage06-final-release.json) e [validação dos documentos](evidence/stage06-document-validation.json). Word/PDF nominais ficam fora do Git, com 13 páginas e conteúdo equivalente. Produzidos para revisão, com professor, turma e campus pendentes. ZIP, slides, submissão Canvas e apresentação pertencem à Etapa 07, não executada.
