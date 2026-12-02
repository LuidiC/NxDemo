# 08 - Segurança das dependências (Etapa 02)

Consultas em 02/12/2026. Nenhum manifest/lockfile/override foi alterado. Foram executados separadamente npm audit --json e npm audit --omit=dev --json, ambos com saída 1 por vulnerabilidades. Dados completos sem credenciais: evidence/stage02-audit-full.json e evidence/stage02-audit-production.json. Análise por pacote/caminho, versões, faixas e fixAvailable em evidence/stage02-security-assessment.json.

## Audit completo

**44 pacotes/entradas vulneráveis: 35 moderados, 8 altos, 1 crítico.** Mesma distribuição observada na Etapa 01. A contagem é do audit, não de CVEs independentes; dependentes podem herdar severidade. Nx e plugins são devDependencies. Não se considera tooling irrelevante: build/CI/Windows podem executar comandos e processar entradas não confiáveis.

## Audit de produção

**5 entradas: 1 moderada, 4 altas e nenhuma crítica.** Altas: @nestjs/platform-express, body-parser, multer e follow-redirects. Moderada: path-to-regexp. O audit omit=dev é da raiz do monorepo, onde Axios é dependência de produção; não é um scan de uma imagem. O manifest gerado para a API não declara Axios. A ausência de chamadas Axios no backend limita o alcance observado de follow-redirects, sem provar segurança de um futuro deploy.

O crítico cross-spawn 7.0.6 não aparece em produção. Assim, não foi acionada a condição do prompt para solicitar atualização de crítico em produção. Nenhuma árvore de dependências foi modificada. Correções selecionadas precisam de aprovação e validação própria; não executar audit fix --force nem migração ampla para reduzir números.

## Resumo individual de altas e crítica

| Pacote                   | Severidade | No audit de produção | Alternativa                                                                               | Necessidade de major                                                                       |
| ------------------------ | ---------- | -------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| @nestjs/platform-express | high       | Sim                  | 11.2.12 (metadata npm confirma multer 2.5.0)                                              | Não para essa alternativa: permanece Nest 11 e peers ^11                                   |
| axios                    | high       | Não                  | 1.20.0 para advisories reportados; raiz já usa 1.20.0                                     | Nx fixa Axios 1.18.1; audit propõe migração coordenada @nx/js 24.1.0 (major)               |
| body-parser              | high       | Sim                  | 2.4.0, aceito por Express ^2.2.1                                                          | Não; correção minor compatível pela faixa declarada                                        |
| brace-expansion          | high       | Não                  | 5.0.12 para todos os advisories agrupados                                                 | Nx fixa 5.0.9; audit propõe @nx/js 24.1.0 major                                            |
| cross-spawn              | critical   | Não                  | 7.1.0, engines >=8                                                                        | Não; pais usam ^7.0.6/^7.0.3                                                               |
| follow-redirects         | high       | Sim                  | 1.16.2                                                                                    | Não no Axios ^1.16.0; Nx fixa 1.16.0 e precisa de atualização do pai                       |
| multer                   | high       | Sim                  | 2.5.0; plataforma 11.2.12 já declara essa versão                                          | Não; a plataforma atual fixa 2.4.0, então requer atualizar o pai                           |
| nx                       | high       | Não                  | 23.2.1 corrige o traversal próprio; audit agrega transientes e sugere @nx/js 24.1.0 major | Patch próprio não garante zerar o agregado; solução sugerida pelo audit é major coordenada |
| smol-toml                | high       | Não                  | Versão fora das faixas <=1.7.0 e <=1.8.0; confirmar versão-alvo na migração Nx            | Audit propõe @nx/js 24.1.0 major por dependência fixa no pai                               |

As alternativas são baseadas em npm audit, faixas do lockfile, npm explain e npm view. Metadados consultados confirmaram Node mínimo compatível para cross-spawn 7.1.0, body-parser 2.4.0, multer 2.5.0 e follow-redirects 1.16.2. Plataforma Nest 11.2.12 exige peers core/common ^11 e fixa multer 2.5.0. Isso demonstra uma alternativa plausível sem major Nest, não um lockfile já resolvido/testado. Nx fixa vários transientes; atualizar a cópia raiz não resolve automaticamente cópias aninhadas.

## @nestjs/platform-express (high)

Produção direta; severidade herdada de multer. Faixa agregada afetada: `10.4.18 - 10.4.22 || 11.1.2 - 11.2.8 || 12.0.0-alpha.0 - 12.2.0`.

Instâncias reportadas: `node_modules/@nestjs/platform-express` @ 11.2.7.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nestjs/core@11.2.7 -> @nestjs/platform-express@11.2.7`.
- `root -> @nestjs/platform-express@11.2.7`.
- `root -> @nestjs/testing@11.2.7 -> @nestjs/platform-express@11.2.7`.
- `root -> @nx/nest@23.2.0 -> @nestjs/core@11.2.7 -> @nestjs/platform-express@11.2.7`.

Alcance: Multer instalado pelo adaptador; API atual não possui rotas de upload.

Recomendação: 11.2.12 (metadata npm confirma multer 2.5.0). Não para essa alternativa: permanece Nest 11 e peers ^11. Atualizar adaptador Nest de forma coordenada e validar HTTP, DI, uploads e dependências transitivas. Express 5.2.1 permanece na alternativa consultada.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

Severidade herdada das dependências indicadas no JSON.

## axios (high)

Cópia vulnerável de desenvolvimento em nx/node_modules/axios. Faixa agregada afetada: `1.0.0 - 1.19.0`.

Instâncias reportadas: `node_modules/nx/node_modules/axios` @ 1.18.1.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/eslint@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/jest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/js@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/nest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/node@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/web@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> @nx/workspace@23.2.0 -> nx@23.2.0 -> axios@1.18.1`.
- `root -> nx@23.2.0 -> axios@1.18.1`.

Alcance: Alerta não corresponde ao Axios raiz; remediação só na raiz não resolve a cópia do Nx.

Recomendação: 1.20.0 para advisories reportados; raiz já usa 1.20.0. Nx fixa Axios 1.18.1; audit propõe migração coordenada @nx/js 24.1.0 (major). Validar resolução do grafo, plugins, build, testes e CI; não atualizar plugins Nx isoladamente.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [Axios: Prototype pollution gadget in fetch adapter can alter outbound requests](https://github.com/advisories/GHSA-vh66-26gq-q6x8), faixa `>=1.7.0 <1.20.0`.
- [Axios: Prototype-Pollution Gadget in the Default Instance Allows Inherited Object.prototype.method to Override HTTP Method](https://github.com/advisories/GHSA-9fr6-4gfg-395g), faixa `>=1.0.0 <1.20.0`.
- [Axios: ReDoS in fromDataURI data: URL parser freezes the Node event loop (DoS)](https://github.com/advisories/GHSA-c29m-xwm3-cm6r), faixa `>=1.16.1 <1.20.0`.
- [Axios: ReDoS (O(N²)) in shouldBypassProxy host normalization, reachable via untrusted redirect Location](https://github.com/advisories/GHSA-mghh-pgcx-3jjj), faixa `>=1.15.0 <1.20.0`.
- [Axios: Prototype Pollution Gadget in axios toFormData Options](https://github.com/advisories/GHSA-x97p-jq2g-jp4f), faixa `>=1.15.1 <1.20.0`.
- [Axios: HTTP/2 adapter bypasses configured DNS lookup and proxy controls](https://github.com/advisories/GHSA-3pq3-5fj3-cg6v), faixa `>=1.13.0 <1.20.0`.
- [Axios: Denial of Service via Unhandled 'error' Event in HTTP/2 ClientHttp2Session Initialization](https://github.com/advisories/GHSA-542g-h47m-68v8), faixa `>=1.13.0 <1.20.0`.
- [Axios: Header Injection via Inherited headers After Minimal Interceptor](https://github.com/advisories/GHSA-j8rh-479h-cp32), faixa `>=1.0.0 <1.20.0`.
- [Axios: Fetch Adapter Header Injection via Inherited FormData getHeaders](https://github.com/advisories/GHSA-4hqw-qxg8-jxx2), faixa `>=1.12.0 <1.20.0`.
- [Axios: Node HTTP adapter prototype-pollution gadget allows request socket hijack via inherited createConnection](https://github.com/advisories/GHSA-m8m8-qj5v-23w3), faixa `>=1.15.2 <1.20.0`.
- [Axios: CIDR-form NO_PROXY entries are ignored, causing proxy exclusion bypass for internal IP ranges](https://github.com/advisories/GHSA-44g4-m2mj-wpvx), faixa `>=1.15.0 <1.20.0`.
- [Axios: maxRedirects: 0 is not enforced by the fetch adapter, allowing redirect-based SSRF](https://github.com/advisories/GHSA-r4gj-5m52-g5wh), faixa `>=1.17.0 <1.20.0`.

## body-parser (high)

Produção transitiva via Express/Nest. Faixa agregada afetada: `2.0.0 - 2.3.0`.

Instâncias reportadas: `node_modules/body-parser` @ 2.3.0.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nestjs/core@11.2.7 -> @nestjs/platform-express@11.2.7 -> express@5.2.1 -> body-parser@2.3.0`.
- `root -> @nestjs/platform-express@11.2.7 -> express@5.2.1 -> body-parser@2.3.0`.
- `root -> @nestjs/testing@11.2.7 -> @nestjs/platform-express@11.2.7 -> express@5.2.1 -> body-parser@2.3.0`.
- `root -> @nx/nest@23.2.0 -> @nx/node@23.2.0 -> express@5.2.1 -> body-parser@2.3.0`.
- `root -> @nx/node@23.2.0 -> express@5.2.1 -> body-parser@2.3.0`.

Alcance: Parser de corpos HTTP é usado no backend; não foram enviados payloads de exploração que derrubam processos.

Recomendação: 2.4.0, aceito por Express ^2.2.1. Não; correção minor compatível pela faixa declarada. Atualização seletiva do lockfile após aprovação e regressão de parsing JSON/comprimido.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body](https://github.com/advisories/GHSA-27r3-jxmh-p828), faixa `>=2.0.0 <2.4.0`.

## brace-expansion (high)

Desenvolvimento, cópia 5.0.9 fixa no Nx. Faixa agregada afetada: `4.0.0 - 5.0.11`.

Instâncias reportadas: `node_modules/nx/node_modules/brace-expansion` @ 5.0.9.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/eslint@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/jest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/js@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/nest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/node@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/web@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> @nx/workspace@23.2.0 -> nx@23.2.0 -> brace-expansion@5.0.9`.
- `root -> nx@23.2.0 -> brace-expansion@5.0.9`.

Alcance: DoS ao processar padrões malformados; não há uso direto pela API.

Recomendação: 5.0.12 para todos os advisories agrupados. Nx fixa 5.0.9; audit propõe @nx/js 24.1.0 major. Validar globs e ferramentas; cópias não afetadas também existem e não devem ser confundidas.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [brace-expansion: Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr), faixa `>=4.0.0 <5.0.12`.
- [brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion](https://github.com/advisories/GHSA-qhr7-859c-m2p7), faixa `>=4.0.0 <5.0.11`.
- [brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p), faixa `>=4.0.0 <5.0.10`.

## cross-spawn (critical)

Somente desenvolvimento no lockfile atual; crítico. Faixa agregada afetada: `7.0.0 - 7.0.6`.

Instâncias reportadas: `node_modules/cross-spawn` @ 7.0.6.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> eslint-config-prettier@10.1.8 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> @nx/eslint@23.2.0 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> @nx/jest@23.2.0 -> jest@30.3.0 -> @jest/core@30.3.0 -> jest-changed-files@30.3.0 -> execa@5.1.1 -> cross-spawn@7.0.6`.
- `root -> @nx/nest@23.2.0 -> @nx/eslint@23.2.0 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> @nx/node@23.2.0 -> @nx/eslint@23.2.0 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> @nx/web@23.2.0 -> @nx/eslint@23.2.0 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> eslint-config-prettier@10.1.8 -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> eslint@9.39.5 -> cross-spawn@7.0.6`.
- `root -> jest@30.3.0 -> @jest/core@30.3.0 -> jest-changed-files@30.3.0 -> execa@5.1.1 -> cross-spawn@7.0.6`.
- `root -> ts-jest@29.4.14 -> jest@30.3.0 -> @jest/core@30.3.0 -> jest-changed-files@30.3.0 -> execa@5.1.1 -> cross-spawn@7.0.6`.
- `root -> typescript-eslint@8.71.2 -> eslint@9.39.5 -> cross-spawn@7.0.6`.

Alcance: npm explain aponta ESLint, execa e foreground-child. Não aparece no audit omit=dev; risco de tooling continua relevante.

Recomendação: 7.1.0, engines >=8. Não; pais usam ^7.0.6/^7.0.3. Prioridade alta em Windows/build/CI; planejar atualização seletiva e testar execução de comandos, sem argumentos de origem não confiável.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [cross-spawn: Command injection on Windows when spawning batch files](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), faixa `>=7.0.0 <7.1.0`.

## follow-redirects (high)

Produção via Axios raiz e desenvolvimento via Nx/http-proxy. Faixa agregada afetada: `1.16.0 - 1.16.1`.

Instâncias reportadas: `node_modules/follow-redirects` @ 1.16.1, `node_modules/nx/node_modules/follow-redirects` @ 1.16.0.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/eslint@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/jest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/js@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/nest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/node@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/web@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> @nx/web@23.2.0 -> http-server@14.1.1 -> http-proxy@1.18.1 -> follow-redirects@1.16.1`.
- `root -> @nx/workspace@23.2.0 -> nx@23.2.0 -> follow-redirects@1.16.0`.
- `root -> axios@1.20.0 -> follow-redirects@1.16.1`.
- `root -> nx@23.2.0 -> follow-redirects@1.16.0`.

Alcance: API não faz chamadas Axios; audit de produção é da raiz, que declara Axios. Manifest empacotado da API não declara Axios; Docker/deploy ainda não validado.

Recomendação: 1.16.2. Não no Axios ^1.16.0; Nx fixa 1.16.0 e precisa de atualização do pai. Validar redirecionamentos, e2e e ferramentas. Distinguir cópias aninhadas, sem resolver só a raiz.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [follow-redirects array-form headers bypass cross-origin credential stripping](https://github.com/advisories/GHSA-q3jh-wrc6-jgq8), faixa `>=1.16.0 <1.16.1`.
- [follow-redirects sensitiveHeaders regex escaping can expose credential headers](https://github.com/advisories/GHSA-8r9p-f939-6h3c), faixa `>=1.16.0 <1.16.1`.
- [follow-redirects: Cross-realm sensitiveHeaders arrays are discarded and custom credentials can follow redirects](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p), faixa `>=1.16.0 <=1.16.1`.

## multer (high)

Produção transitiva via adaptador Nest. Faixa agregada afetada: `2.0.0 - 2.4.0`.

Instâncias reportadas: `node_modules/multer` @ 2.4.0.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nestjs/core@11.2.7 -> @nestjs/platform-express@11.2.7 -> multer@2.4.0`.
- `root -> @nestjs/platform-express@11.2.7 -> multer@2.4.0`.
- `root -> @nestjs/testing@11.2.7 -> @nestjs/platform-express@11.2.7 -> multer@2.4.0`.
- `root -> @nx/nest@23.2.0 -> @nestjs/core@11.2.7 -> @nestjs/platform-express@11.2.7 -> multer@2.4.0`.

Alcance: O advisory exige upload com fileFilter assíncrono; esse caminho não existe na API atual. Alerta continua pendente.

Recomendação: 2.5.0; plataforma 11.2.12 já declara essa versão. Não; a plataforma atual fixa 2.4.0, então requer atualizar o pai. Testar integração do adaptador; não propor override automático nem criar upload só para auditoria.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [multer vulnerable to Denial of Service via a pending asynchronous fileFilter after request teardown](https://github.com/advisories/GHSA-q7qp-rjg7-q26m), faixa `>=2.0.0 <2.5.0`.

## nx (high)

Dependência direta de desenvolvimento, com alertas próprios e herdados. Faixa agregada afetada: `<=0.0.0-pr-34253-d811c6c || 17.0.4 - 17.0.5 || 17.3.0-beta.1 - 24.0.6 || 24.1.0-beta.0 - 24.1.0-rc.0`.

Instâncias reportadas: `node_modules/nx` @ 23.2.0.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/eslint@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/jest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/js@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/nest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/node@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/web@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0`.
- `root -> @nx/workspace@23.2.0 -> nx@23.2.0`.
- `root -> nx@23.2.0`.

Alcance: Traversal em extração de nx migrate e riscos das dependências fixas; não foi executada migração.

Recomendação: 23.2.1 corrige o traversal próprio; audit agrega transientes e sugere @nx/js 24.1.0 major. Patch próprio não garante zerar o agregado; solução sugerida pelo audit é major coordenada. Planejar migração e checar compatibilidade de todos os @nx/\*, TS, executores, sockets e CI.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [Nx: Path traversal in nx migrate package-migrations extraction](https://github.com/advisories/GHSA-hrvq-x7jp-36xv), faixa `>=23.0.0 <23.2.1`.

## smol-toml (high)

Desenvolvimento, versão 1.6.1 fixa no Nx. Faixa agregada afetada: `<=1.8.0`.

Instâncias reportadas: `node_modules/smol-toml` @ 1.6.1.

Caminhos encontrados por npm explain (até 12 caminhos representativos; todos os caminhos calculados no JSON):

- `root -> @nx/eslint-plugin@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/eslint@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/jest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/js@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/nest@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/node@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/web@23.2.0 -> @nx/devkit@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> @nx/workspace@23.2.0 -> nx@23.2.0 -> smol-toml@1.6.1`.
- `root -> nx@23.2.0 -> smol-toml@1.6.1`.

Alcance: DoS por TOML malformado; sem uso direto nas rotas da API.

Recomendação: Versão fora das faixas <=1.7.0 e <=1.8.0; confirmar versão-alvo na migração Nx. Audit propõe @nx/js 24.1.0 major por dependência fixa no pai. Validar parsing TOML e operações Nx na atualização coordenada.

Advisories próprios reportados pelo npm (outros itens via nomes de pacotes são herança transitiva):

- [smol-toml: Denial of Service via malformed TOML documents](https://github.com/advisories/GHSA-7w5x-hrqm-74c2), faixa `<=1.7.0`.
- [smol-toml: Quadratic-time parse() from parseKey rescanning to end of document on each key line](https://github.com/advisories/GHSA-r4xh-jqrq-34v2), faixa `<=1.8.0`.

## Priorização e risco residual

1. Priorizar cross-spawn no Windows/build/CI e body-parser na superfície HTTP. A correção cross-spawn 7.1.0 é compatível com as faixas dos pais; planejar mudança seletiva aprovada e regressões de execução de comandos. Body-parser 2.4.0 cabe em Express ^2.2.1; planejar alteração controlada do lockfile e teste de parsing.
2. Atualizar o adaptador Nest 11 de forma coordenada para incluir multer corrigido. A rota vulnerável de upload assíncrono não foi identificada, mas o pacote permanece na produção.
3. Corrigir follow-redirects compatível com Axios e avaliar separadamente cópia fixa do Nx. Para Axios/brace-expansion/smol-toml e severidade agregada Nx, preparar migração coordenada dos plugins; a sugestão major do audit não é autorização para aplicá-la.
4. Revisar também moderadas, incluindo path-to-regexp em produção, na rodada aprovada. Reexecutar ambos audits após qualquer alteração e comparar versões/alcance, além de build/testes/tipos/lint/prune.

Fontes primárias consultadas para confirmar impacto e patch: [cross-spawn](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), [body-parser](https://github.com/advisories/GHSA-27r3-jxmh-p828), [multer](https://github.com/advisories/GHSA-q7qp-rjg7-q26m), [follow-redirects](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p). Demais links acima são os advisories referenciados no relatório npm; não se declara teste de exploração. A aplicação não executa shells a partir de requisições HTTP e os testes usam argumentos controlados. Não foram enviados payloads para exploração de DoS/injeção.

Build e testes aprovados não eliminam alertas nem certificam segurança. Imagem Docker e implantação continuam não validadas; não foi antecipada a Etapa 05. Os riscos residuais estão documentados para revisão e não receberam aprovação definitiva do Tech Lead.
