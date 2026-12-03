# 14 - Runtime e segurança de dependências

## Comparativo real

| Escopo             | Contagem npm audit                                                           |
| ------------------ | ---------------------------------------------------------------------------- |
| fullBefore         | {"info": 0, "low": 0, "moderate": 35, "high": 8, "critical": 1, "total": 44} |
| productionBefore   | {"info": 0, "low": 0, "moderate": 1, "high": 4, "critical": 0, "total": 5}   |
| fullAfter          | {"info": 0, "low": 0, "moderate": 34, "high": 0, "critical": 0, "total": 34} |
| productionAfter    | {"info": 0, "low": 0, "moderate": 0, "high": 0, "critical": 0, "total": 0}   |
| artifactProduction | {"info": 0, "low": 0, "moderate": 0, "high": 0, "critical": 0, "total": 0}   |

Resultados refletem consultas de 02/12/2026 local (UTC já 03/12). Audit completo mantém 34 entradas moderadas; raiz de produção e pacote isolado têm zero alertas reportados. Isso não certifica segurança absoluta nem audita a imagem Docker.

## Correções e justificativas

Nx e todos @nx/\* coordenados 23.2.0 → 23.3.3 (minor, sem migrar para24). Atualização elimina cópias históricas fixas vulneráveis de Axios/brace-expansion/smol-toml e corrige o pai. Nest common/core/platform-express/testing 11.2.7 →11.2.12; mantém arquitetura Nest11, incluindo multer2.5.0 corrigido. Schematics tem versão independente: tentativa11.2.12 não existe; faixa ^11 original preservada, sem substituir ferramenta.

Atualizações seletivas compatíveis no lockfile: cross-spawn7.1.2, body-parser2.4.0, follow-redirects1.16.3 e path-to-regexp. Node24.23.0 inclui manutenção do runtime. Nenhum audit fix --force ou migração major. Versões/faixas e advisories completos antes/depois estão no JSON stage04-security-assessment.

Nx23.3.3 fixa undici7.29.0, ainda afetado por advisories HTTP/WebSocket (incluindo GHSA-rfgv-xxqx-mfg5 e GHSA-2m5v-pch6-74hx). Override estritamente nx→undici7.30.1: minor dentro da mesma major7, engines >=20.18.1 compatíveis; inspeção de nx/dist/src/utils/http-client.js confirma uso de fetch e EnvHttpProxyAgent, APIs preservadas. Corrige faixas <7.29.1/<7.30.1 sem atualizar Nx para24. Esta exceção está documentada, não é override genérico. npm ci, grafo/build/lint/testes/prune e artefato foram validados após a alteração. Proxy/TLS com servidores adversariais não foi testado; não foram executados exploits.

## Três árvores e riscos residuais

Desenvolvimento da raiz: 34 alertas moderados, inclusive herança dos plugins; não tratados como irrelevantes para build/CI. Produção da raiz: zero; artefato real gerado pelo prune, copiado para diretório temporário fora do monorepo, instalado com npm ci --omit=dev --ignore-scripts e auditado com próprio lockfile: zero. Nenhuma dependência da raiz foi usada para compensar pacote ausente: runtime-resolution.cjs verifica caminhos críticos e fixture elimina NODE_PATH. Docker ainda não auditado e não validado; base22 deverá alinhar para24 na05. Não houve exposição pública.

Metadados npm usados para confirmar versões, engines e compatibilidade; advisories específicos constam do JSON integral. Os pacotes com scripts nativos emitiram avisos da política de lifecycle do npm11.21.3; as verificações confirmaram disponibilidade das ferramentas instaladas. Correções residuais devem ser direcionadas, sem buscar zero através de atualização major indiscriminada.
