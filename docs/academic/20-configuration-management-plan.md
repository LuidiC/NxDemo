# Plano de Gerenciamento de Configuração — NxDemo

Versão técnica pública 1.0, 03/12/2026. Produzida para revisão coletiva. Capa nominal, Word e PDF acadêmicos são locais e não integram o fork. Professor, turma e campus permanecem pendentes. O conteúdo técnico segue as 22 seções do modelo RUP; esta versão Markdown não substitui o PDF de entrega.

## 1 Introdução

Este plano estabelece o controle de configuração do NxDemo no TP1 de Gerenciamento de Configuração de Software. A referência técnica é a main integrada e validada em 03/12/2026. O texto distingue mecanismos executados, decisões humanas e políticas propostas. A organização segue o modelo RUP disponibilizado na disciplina [R1–R3]; isso não implica adoção integral das fases do RUP.

### 1.1 Objetivo

Definir como os itens de configuração são identificados, versionados, modificados, aprovados, construídos, testados, distribuídos e recuperados. O plano liga cada baseline ao commit, à execução, ao artefato e à imagem implantada, permitindo reproduzir a entrega e auditar seus resultados. Aprovação técnica externa não equivale à avaliação acadêmica pelo professor.

### 1.2 Escopo

O NxDemo é uma API REST NestJS em monorepo Nx, com api, types e api-e2e. Oferece CRUD de tarefas, busca/filtro, estatísticas, conclusão/reabertura e health check. São 13 arquivos de produção, 10 com lógica, 10 classes, 30 métodos/funções e 11 endpoints HTTP [R4,R7].

O plano abrange fontes, contratos, testes, configurações, manifests, lockfiles, workflow, Dockerfile, scripts, documentação, relatórios, pacotes compilados e imagens. O armazenamento é somente em memória: restart restaura os dados iniciais. Não há autenticação, banco, frontend ou hospedagem pública permanente. Distribuição pública da imagem não equivale a exposição pública da API; a demonstração permanece em loopback.

### 1.3 Definições, Acrônimos e Abreviações

| Termo                     | Definição adotada                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| GCS / CM                  | Gerenciamento de Configuração de Software / Configuration Management.                                                |
| PGC / IC                  | Plano de Gerenciamento de Configuração / item de configuração.                                                       |
| CCB / RUP                 | Conselho de Controle de Mudanças / Rational Unified Process.                                                         |
| CI / CD                   | Integração Contínua / Entrega Contínua; validação automatizada e preparação da entrega.                              |
| API / REST / HTTP / CRUD  | Interface de programação; estilo de interfaces de recursos; protocolo; criar, consultar, atualizar e excluir.        |
| Git / SHA / SHA-256       | Controle de versões; identificador de commit; hash de integridade, que não equivale a assinatura de proveniência.    |
| PR / E2E                  | Pull Request / teste ponta a ponta da aplicação compilada.                                                           |
| OCI / GHCR                | Open Container Initiative / GitHub Container Registry.                                                               |
| Baseline / release        | Referência aceita para mudanças posteriores / conjunto identificável preparado para entrega.                         |
| Artifact / run / attempt  | Arquivo do pipeline / execução / tentativa; não misturar tentativas.                                                 |
| Digest / tag              | Identidade imutável do manifesto / referência nominal potencialmente mutável.                                        |
| Health / smoke / rollback | Disponibilidade / cenários essenciais pós-empacotamento / retorno a imagem anterior, sem recuperar dados em memória. |

### 1.4 Referências

- [R1] Roteiro TP1. PDF original do professor, três páginas, fornecido localmente; data editorial não confirmada. Fonte primária acadêmica, não redistribuída.

- [R2] Orientação atualizada fornecida pelo usuário: 09/12/2026 às 19h, pitch até sete minutos; dispensa somente da apresentação oral do PGC.

- [R3] Modelo RUP rup_cmpln.dot disponibilizado na disciplina; arquivo Word legado lido e inspecionado em 03/12/2026. [Fonte](https://docs.google.com/document/d/1SzuuLHqmpD_LtYranE4kIlNmNLzDRQO5/edit).

- [R4] NxDemo: repositório original e procedência. [Fonte](https://github.com/joaomarcelocpa/NxDemo).

- [R5] NxDemo: fork oficial de LuidiC. [Fonte](https://github.com/LuidiC/NxDemo).

- [R6] PR #2 de Docker/CD, aprovado externamente e integrado mediante autorização. [Fonte](https://github.com/LuidiC/NxDemo/pull/2).

- [R7] Documentação acadêmica das Etapas 01–05: inventário, contratos, testes, segurança e decisões. [Fonte](https://github.com/LuidiC/NxDemo/tree/9be9418f092f2732a37f1711c69beb30b0d7e034/docs/academic).

- [R8] Workflow da baseline técnica. [Fonte](https://github.com/LuidiC/NxDemo/blob/9be9418f092f2732a37f1711c69beb30b0d7e034/.github/workflows/ci.yml).

- [R9] Execução completa em push main, run 47116676326, tentativa 1, quatro jobs aprovados. [Fonte](https://github.com/LuidiC/NxDemo/actions/runs/47116676326).

- [R10] Negativo unitário: Commit reprovado e Acceptance skipped; mudança posteriormente revertida. [Fonte](https://github.com/LuidiC/NxDemo/actions/runs/47005353197).

- [R11] Guia versionado de implantação e rollback. [Fonte](https://github.com/LuidiC/NxDemo/blob/9be9418f092f2732a37f1711c69beb30b0d7e034/deploy/README.md).

- [R12] Docker Docs: Dockerfile e health check, consultado em 03/12/2026. [Fonte](https://docs.docker.com/reference/dockerfile/).

- [R13] Trivy: configuração de scanners/gates, consultado em 03/12/2026. [Fonte](https://trivy.dev/docs/latest/configuration/others/).

- [R14] Alpine Security Tracker: CVE-2026-4738 e zlib corrigido, consultado em 03/12/2026. [Fonte](https://security.alpinelinux.org/vuln/CVE-2026-4738).

- [R15] Licenças: manifests instalados e repositórios oficiais Docker Node/Trivy; componentes da imagem têm licenças próprias. [Fonte](https://github.com/aquasecurity/trivy/blob/main/LICENSE).

- [R16] Pacote GHCR publicado; página mostra visibilidade Public. [Fonte](https://github.com/LuidiC/NxDemo/pkgs/container/nxdemo).

- [R17] Proposta corretiva separada: zlib e label de versão; pendente de integração. [Fonte](https://github.com/LuidiC/NxDemo/pull/3).

### 1.5 Visão Geral

A seção 2 define organização e recursos. A seção 3 especifica itens, identificação, baselines, mudanças, status, armazenamento, lançamento e auditorias. A seção 4 registra marcos e revisões do plano. A seção 5 trata de capacitação. A seção 6 disciplina software de terceiros. Detalhes de execução permanecem nas evidências, sem transformar este plano em transcrição de logs.

## 2 Gerenciamento de Configuração de Software

O gerenciamento é coletivo e proporcional ao grupo acadêmico, apoiado por Git, PRs e gates automatizados. Autorizações e revisões são humanas; assistência por IA não substitui análise de impacto, revisão do grupo ou aprovação externa. Não existe departamento corporativo de configuração.

### 2.1 Organização, Responsabilidades e Interfaces

| Papel / responsabilidade     | Forma de exercício e interface                                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Responsável pelo projeto     | Gestão coletiva; LuidiC é a conta responsável pelo fork e pelas operações autenticadas. Sem divisão individual de tarefas não confirmada. |
| Desenvolvimento/configuração | Grupo define escopo e mantém código, branches, dependências, pipeline e baselines; implementação assistida passa por revisão.             |
| Revisão técnica              | Revisão externa do Tech Lead informada pelo usuário; decisão vinculada a SHA/PR. Nome do revisor não fornecido.                           |
| Testes/qualidade             | Grupo executa e interpreta gates; Actions automatiza verificações sem conceder aprovação acadêmica.                                       |
| Lançamento/implantação       | Grupo confere imagem, gates e destino; publicação somente em push main autorizado; preserva loopback e containers alheios.                |
| Documentação                 | Manutenção coletiva do PGC/matrizes; dados pessoais somente em entregáveis locais; revisão humana antes da entrega.                       |
| Professor/avaliação          | Avaliação acadêmica, sem atribuir aprovações técnicas não realizadas. Professor, turma e campus pendentes.                                |

Solicitações e decisões ficam no escopo autorizado e nos PRs. O grupo analisa impacto, valida o candidato e apresenta evidências. Somente o conteúdo aprovado pode ser integrado. As interfaces efetivas são GitHub, histórico de PRs, Actions e documentação; não se alega uso de outro sistema de demandas.

### 2.2 Ferramentas, Ambiente e Infra-estrutura

| Ferramenta / ambiente                    | Uso e identificação                                                                                                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Git / GitHub                             | Histórico, branches e PRs no fork LuidiC/NxDemo. Original preservado; push upstream desabilitado localmente.          |
| Actions / Ubuntu 24.04                   | Runners temporários; push main/PR main; contents:read por padrão e packages:write somente na publicação de push main. |
| Node 24.23.0 / npm 11.21.3               | Runtime exato, .nvmrc/engines/packageManager e instalação por lockfile.                                               |
| Nx 23.3.3 / TypeScript 6.0.3 / tsdown    | Grafo/targets, tipos e bundle CommonJS. Nx Cloud não é dependência obrigatória.                                       |
| NestJS 11.2.12 / RxJS / reflect-metadata | API e composição. fetch na aceitação, health e smoke; Axios na árvore raiz.                                           |
| Jest 30.3.0 / ts-jest                    | Categorias separadas e relatórios JSON/HTML/LCOV.                                                                     |
| ESLint / Prettier                        | Gates de lint/formato; versões do lockfile, sem CLI global como referência.                                           |
| Windows / PowerShell / Docker Desktop    | Containers Linux, contexto desktop-linux; destino127.0.0.1:3105. Distribuição geográfica da equipe não informada.     |
| Docker / Node Alpine / Trivy 0.77.0      | Base/scanner por digest; produção pelo lockfile; não root; auditoria de vulnerabilidades e segredos.                  |
| GHCR / artifacts                         | Publicação comprovada na main; pacote observado Public, sem alteração dessa configuração; artifacts por 14dias.       |

Não há servidor permanente, runner self-hosted ou serviço pago contratado. Fork e clone local preservam histórico, mas não comprovam backup independente ou recuperação de desastre. O TAR definitivo possui 194568192 bytes; volume e identidade são registrados por execução. Caminhos pessoais não integram o texto técnico público.

## 3 O Programa de Gerenciamento de Configuração

O programa controla a passagem entre trabalho, candidato validado e baseline técnica. Cada entrega deve relacionar commit, PR, run/tentativa, checks, manifesto, imagem e implantação. Mudanças futuras retomam esse ciclo sem alterar retrospectivamente evidências históricas.

### 3.1 Identificação da Configuração

A responsabilidade pelos itens é coletiva. Aprovação exige escopo autorizado, gates aplicáveis e revisão humana. Arquivos gerados volumosos não são adicionados indiscriminadamente ao Git.

| IC / nome / categoria         | Localização                           | Identificação e controle                  | Responsabilidade / aprovação                                    |
| ----------------------------- | ------------------------------------- | ----------------------------------------- | --------------------------------------------------------------- |
| IC01 API / fontes             | apps/api/src                          | Git/caminho/SHA e PR                      | Coletiva; build, lint, tipos e testes.                          |
| IC02 Contratos / tipos        | packages/types/src                    | Git/SHA e interfaces compartilhadas       | Coletiva; compatibilidade e tipos.                              |
| IC03 Testes / qualidade       | api e api-e2e                         | Git, categoria, arquivo e JSON/run        | Coletiva;56/62/4 sem falhas/ignorados e cobertura.              |
| IC04 Dependências / manifests | package.json e lockfile; manifest api | Git; .nvmrc, engines, packageManager      | Coletiva; instalação reproduzível, compatibilidade e auditoria. |
| IC05 Pipeline / automação     | workflow e tools/                     | Git/SHA; actions por commit; run/attempt  | Coletiva; needs, permissões e execução real.                    |
| IC06 Empacotamento / imagem   | Dockerfile e contexto preparado       | Git; base por digest; OS exato            | Coletiva; sem recompilar, não root, integridade e smoke.        |
| IC07 Operação / scripts       | deploy/                               | Git/SHA; estado local fora do Git         | Coletiva; identidade, propriedade, loopback e saúde.            |
| IC08 Plano / documentos       | docs/academic; entregáveis locais     | Texto técnico no Git; PGC1.0/data/hashes  | Coletiva; modelo, revisão visual; pessoais fora do fork.        |
| IC09 Relatórios / evidências  | Actions e evidence/                   | Run/attempt/hashes; snapshots preservados | Coletiva; dados reais, SHA e ausência de segredos.              |
| IC10 Pacote / distribuição    | app-<SHA>-<run>-<attempt>             | Metadados e manifesto SHA-256             | Coletiva; arquivos, SHA, tentativa e hashes.                    |
| IC11 Imagem / lançamento      | GHCR e artifact candidate             | Tag, digest/configuração e checksum TAR   | Coletiva; mesmo pacote aceito e imagem implantada.              |
| IC12 Baselines / referências  | Commits e registro de release         | SHA/critérios/aprovação; tag proposta     | Coletiva; nova revisão sem substituir histórico.                |

#### 3.1.1 Métodos de Identificação

Branches observadas: chore/01-project-baseline, feat/02-functional-expansion, test/03-automated-test-suites, ci/04-continuous-integration, cd/05-continuous-delivery e docs/06-configuration-management-plan. Commits usam prefixos como feat, test, build, cd, fix e docs. Não foi comprovada proteção automática de branch ou aprovação obrigatória por ruleset.

Commits são identificados por SHA; PRs por número/URL; execuções por run_id e run_attempt. O pacote app-<checkout>-<run>-<attempt> registra o SHA compilado, head do PR quando aplicável, Node/npm e horário UTC. Em PR, checkout de merge virtual difere do head; em push main, corresponde ao commit integrado. Manifesto SHA-256 detecta divergência sem oferecer assinatura independente contra produtor malicioso.

Labels OCI registram origem, revisão, versão e criação; labels adicionais registram execução, tentativa, Node e hash do manifesto. A tag GHCR inclui SHA/run/tentativa; implantação e rollback usam digest de registry ou ID local completo. Digest de manifesto, digest de configuração, ID local e checksum TAR não são intercambiáveis.

A versão acadêmica proposta é 1.0.0, mas a imagem publicada contém org.opencontainers.image.version=1.0.0-candidate. O PR #3 propõe distinguir eventos, sem integração. A tag Git v1.0.0 e uma GitHub Release ficam propostas para auditoria final, associadas ao commit tecnicamente validado; não foram criadas. O PGC tem versão documental 1.0, independente da versão do software.

#### 3.1.2 Linhas de Base do Projeto

As baselines selecionadas representam conjuntos revisados, não todos os commits intermediários. As aprovações externas foram informadas pelo usuário e condicionadas aos SHAs. A baseline acadêmica definitiva ainda não foi avaliada pelo professor.

| Baseline / data local          | SHA                                      | Conteúdo / validação                                           | Aprovação / condição                                          |
| ------------------------------ | ---------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| Original /19/10/2026           | 2b777cc80649a29b4ffb8cca5384a74710d05e27 | Procedência e snapshot original auditado.                      | Referência original, sem aprovação acadêmica alegada.         |
| Diagnóstico /02/12/2026        | aa80a7eeb56a2e67865f68865ea786b9ec1bdcc3 | Ambiente, inventário, riscos e roadmap.                        | Etapa 01 aprovada externamente.                               |
| Funcional /02/12/2026          | dd10bad2467c72d9865627f20df5571b41f94659 | 13 arquivos, 10 classes e 30 métodos/funções; regressões.      | Etapa 02 aprovada externamente.                               |
| Testes /02/12/2026             | 44804564c0f859ffb21aea08edf038a5c992f655 | 56/62/4 testes e cobertura; negativos.                         | Etapa 03 aprovada externamente.                               |
| CI /02/12/2026                 | 01c474997d1a839249bf8f78f74f8107f846597e | Linux, pacote isolado e bloqueio; integrado por PR #1.         | Etapa 04 aprovada externamente.                               |
| CD candidato /03/12/2026       | 737585c02f7eeba220c4ff6c4888166a4f6ad8fd | Docker, auditoria, implantação e rollback; run 47112902087.    | Etapa 05 aprovada; PR #2 autorizado.                          |
| Lançamento técnico /03/12/2026 | 9be9418f092f2732a37f1711c69beb30b0d7e034 | Merge PR #2; run 47116676326, quatro jobs, GHCR e implantação. | Conjunto aprovado integrado; resultado 06 para revisão final. |

A baseline técnica de lançamento é 9be9418f092f2732a37f1711c69beb30b0d7e034. Sua imagem é ghcr.io/luidic/nxdemo@sha256:a2a0dfc28de788e7e5a5cd7ac4b8659b6f5e7cbb1c7d0fdcc027f4fbda540394 e sua execução é [R9]. Correções posteriores e a versão documental não pertencem a esse conjunto sem nova validação. O PR #3 permanece fora da baseline.

### 3.2 Configuração e Controle de Alterações

O trabalho ocorre em branch isolada. Integrações no fork utilizam merge commit após autorização sobre conteúdo e SHA. Não há push direto na main para contornar falhas, force push ou alteração do upstream. Mudanças de pipeline, dependência, imagem ou infraestrutura exigem análise de impacto e repetição das validações afetadas; correções relevantes não herdam autorização de uma etapa anterior.

#### 3.2.1 Processamento e Aprovação de Controles de Mudanças

Fluxo adotado: identificar necessidade; analisar impacto; delimitar escopo; obter autorização; criar branch; implementar; executar testes locais; revisar diff; abrir PR; executar pipeline; obter decisão humana; integrar; atualizar documentação. A solicitação deve indicar problema, ICs, critérios e reversão. O PR liga commits e evidências ao SHA revisado.

Falha de gate é investigada como código, ambiente, disponibilidade ou permissão. Correção de código exige novo commit e execução. Reexecução sem alteração deve abranger todos os jobs, mantendo run_attempt consistente; não se misturam tentativas. Integração exige gates obrigatórios aprovados, escopo autorizado e ausência de mudanças posteriores à revisão.

Exemplos reais: remoção da dependência obrigatória Nx Cloud, separação das suítes, correções compatíveis e Docker consumindo o pacote aceito. O teste unitário negativo foi revertido pelo commit e33e609de78d0b945047d506c6c88cde6210c1fd. A revisão do zlib está proposta separadamente, sem modificar a imagem já validada.

#### 3.2.2 CCB (Conselho de Controle de Mudanças)

O CCB é adaptado como mecanismo simplificado de decisão coletiva, sem cargos corporativos ou integrantes formalmente designados. Grupo e revisão técnica humana avaliam necessidade, risco, esforço, compatibilidade, evidência e impacto nos entregáveis. Priorizar segurança bloqueante e quebra de build sobre melhorias opcionais é política proposta.

| Estado                      | Registro / decisão                                                               |
| --------------------------- | -------------------------------------------------------------------------------- |
| Solicitada / em análise     | Necessidade, ICs, impacto e critérios no escopo/PR.                              |
| Autorizada para implementar | Decisão humana específica; não autoriza merge de conteúdo futuro indiscriminado. |
| Em validação / revisão      | Candidato executado; falhas e limites visíveis.                                  |
| Aprovada para integrar      | SHA/checks conferidos e decisão humana registrada.                               |
| Rejeitada / adiada          | Motivo e alternativa documentados; main preservada.                              |
| Integrada / verificada      | Merge, push main, imagem e implantação registrados.                              |

A IA auxilia implementação, inspeção e redação. A responsabilidade do grupo e a aprovação humana não se confundem com status automático. Não se atribuem ao professor decisões técnicas que ele não realizou.

### 3.3 Contabilidade do Status de Configuração

O registro deve responder qual configuração está aprovada, qual foi executada e qual está implantada: SHA, PR, evento, run/tentativa, jobs, relatórios, manifesto, tag/digest/configuração, container e saúde. Matrizes distinguem implementado, executado, validado, aguardando revisão, pendente de entrega e dependente de confirmação externa. Produzir o PGC não significa envio ao Canvas.

Git conserva mudanças; artifacts conservam resultados por 14 dias; resumos saneados em docs/academic/evidence preservam referências após expiração. Logs e dados pessoais não são copiados indiscriminadamente ao fork. O estado local de implantação fica fora do Git e deve refletir cada troca.

#### 3.3.1 Armazenamento de Mídia do Projeto e Processo de Release

```mermaid
flowchart TD
  A[PR para main ou push main] --> B[Commit: formato, lint, tipos, build, unidade, integração]
  B --> C[Pacote compilado com SHA e manifesto]
  C --> D[Acceptance: instalação isolada e 4 testes, sem rebuild]
  D --> E[Release: Docker, Trivy, health, 10 smoke, negativo e TAR]
  E --> F{push main em LuidiC/NxDemo?}
  F -->|Sim| G[Publish: verificar TAR, carregar mesma imagem, GHCR]
  F -->|Não| H[Somente candidato, sem publicação]
  G --> I[Pull por digest e implantação local em loopback]
```

O workflow é automático em push main e PR para main. Commit → Acceptance → Release têm dependências explícitas; publicação é um quarto job auxiliar, somente em push main do fork. Container no runner é temporário; implantação local é operação posterior e reproduzível [R8–R11].

**Commit Stage**

Configura Node/npm, instala pelo lockfile, verifica formato, lint e quatro conjuntos de tipos, constrói o bundle, executa unidade com cobertura e integração, gera pacote pelo prune e produz metadados/manifesto SHA-256. Relatórios ausentes, vazios, com falhas ou ignorados bloqueiam. O pacote transferido não leva node_modules do produtor.

**Acceptance Stage**

Baixa o pacote da mesma execução/tentativa, confere arquivos/SHA/hashes, instala produção em diretório isolado e verifica resolução interna. Executa quatro testes da aplicação compilada sem recompilar. A fixture controla seu próprio processo, usa porta atribuída pelo sistema, confirma saúde e indisponibilidade após encerramento.

**Release Stage**

Revalida o pacote, prepara contexto mínimo e constrói Docker sem ferramentas TypeScript. Instala produção pelo lockfile; Node 24.23.0 Alpine e Trivy são fixados por digest, correções OS por versão. Audita antes de executar; HIGH/CRITICAL ou segredo bloqueiam. Executa como node, compara arquivos com o manifesto, verifica saúde, realiza dez smoke tests, prova rejeição de health inválido, exporta TAR e remove somente containers temporários próprios. Upload diagnóstico não transforma falha em sucesso.

**Publicação e destinatários**

O quarto job exige push main do fork e sucesso anterior. Apenas ele recebe packages:write. Usa GITHUB_TOKEN pelo stdin, verifica e carrega o arquivo aprovado, publica tag rastreável e valida manifesto por digest. A execução definitiva comprovou esse caminho. O pacote é observado como Public; a etapa não alterou sua visibilidade. Isso não significa hospedagem pública da API. Destinatários são grupo e avaliação acadêmica, com seleção da versão aprovada.

A alternativa é candidate com image.tar, SHA256SUMS e release.json do mesmo run. Recuperar somente de origem confiável: checksum não autentica remetente desconhecido. Tamanhos/hashes são particulares da entrega. A imagem publicada ainda contém label 1.0.0-candidate; não se relabela uma imagem validada para simular lançamento diferente.

**Implantação, atualização e rollback**

Destino: nxdemo-tp1 em http://127.0.0.1:3105/api. A recuperação confere digest/configuração/camadas/labels. O script aceita registry por digest ou ID local completo, recusa tag mutável, verifica propriedade e porta e testa o candidato em porta dinâmica antes de parar o atual. Registra imagem/container/saúde e preserva a versão anterior. Falha após a parada provoca tentativa de recuperação, sem encerrar processos externos.

A implantação definitiva usou node deploy/deploy.cjs deploy --image ghcr.io/luidic/nxdemo@sha256:a2a0dfc28de788e7e5a5cd7ac4b8659b6f5e7cbb1c7d0fdcc027f4fbda540394 --port 3105. A validação utiliza GET /api/health e node deploy/smoke.cjs http://127.0.0.1:3105. O guia [R11] documenta carga TAR, status, restart e rollback. A imagem da main foi efetivamente implantada por digest. Restart/rollback recriam dados iniciais e não recuperam tarefas em memória.

**Retenção, backup e recuperação**

Artifacts permanecem 14 dias, cobrindo 09/12/2026; depois é preciso reexecutar e utilizar novos identificadores. Fork/clone preservam código e histórico; imagem e entregáveis são mantidos localmente. Não há backup automatizado independente ou recuperação de desastre testada. Política proposta: conservar cópia adicional dos entregáveis e do TAR verificado antes da expiração, sob responsabilidade coletiva.

Recuperação de código: clone do fork, checkout do SHA aprovado, .nvmrc e npm ci. Original permanece intacto. Imagens/containers necessários ao rollback não são removidos por limpeza global. Registry, runners e versões OS podem ficar indisponíveis; a falha deve ser explícita e originar correção revisável, sem promessa de disponibilidade permanente.

**Problemas conhecidos**

A baseline mantém um alerta moderado de zlib e 34 moderados de desenvolvimento. O PR #3 propõe correção e label 1.0.0 na main, sujeito a revisão. A API não tem autenticação ou persistência e não foi validada para hospedagem pública. Esses limites acompanham a instalação e a decisão de manter loopback.

#### 3.3.2 Relatórios e Auditorias

| Categoria              | Resultado                                                         | Evidência                            |
| ---------------------- | ----------------------------------------------------------------- | ------------------------------------ |
| Unidade                | 56 aprovados; 0 falhos/ignorados                                  | Commit e JSON [R9].                  |
| Integração             | 62 aprovados; 0 falhos/ignorados                                  | Commit e JSON.                       |
| Aceitação              | 4 aprovados; 0 falhos/ignorados                                   | Acceptance, pacote isolado.          |
| Total Jest             | 122, sem somar cobertura novamente                                | Logs e relatórios definitivos.       |
| Smoke Docker           | 10/10 remoto e 10/10 local                                        | release.json e smoke local.          |
| Cobertura              | 92,21% statements; 95,23% branches; 100% functions; 92,19% lines  | HTML/LCOV/JSON; thresholds 85/75%.   |
| Segurança npm          | 34 moderados completos; produção anteriormente sem alertas        | npm ci main e audits históricos.     |
| Segurança imagem       | 0 HIGH/CRITICAL/segredos; 1 MEDIUM OS                             | Trivy 0.77.0, JSON integral.         |
| Integridade            | Pacote/imagem/registry conferidos                                 | SHA, tentativa, manifesto e camadas. |
| Implantação / rollback | Main por digest saudável; rollback de candidatas comprovado na 05 | Estado e evidências 05/06.           |

A execução definitiva [R9] aprovou quatro jobs: Commit 52 s, Acceptance 35 s, Release 87 s e Publish 44 s. Janela total 230 s. São observações, não médias ou produtividade. Relatórios completos ficam nos artifacts; o plano registra os resultados relevantes.

O negativo [R10] teve 56 testes aprovados e 1 falho: Commit failure, Acceptance skipped e reversão posterior. Em Docker, health inválido foi recusado/removido; atualização local inválida preservou o container anterior. Falhas controladas não entram na contagem legítima de testes. Não foram medidos tempo médio de resolução, tendência de defeitos ou produtividade; seriam indicadores futuros, dependentes de dados próprios.

A auditoria confere origem, versões, licenças declaradas, permissões, ausência de segredos, SHA, integridade, testes e implantação. Snapshots antigos permanecem históricos mesmo quando superados. Não se copiam logs inteiros para o corpo do PGC.

## 4 Marcos

| Marco / data verificada        | Estado                 | Critério / próxima ação                                                     |
| ------------------------------ | ---------------------- | --------------------------------------------------------------------------- |
| Original:13/10 e19/10/2026     | Concluído              | Histórico e snapshot 2b777cc.                                               |
| Diagnóstico/fork:02/12/2026    | Concluído              | Baseline aa80a7e e procedência.                                             |
| Evolução funcional:02/12/2026  | Concluído              | 13 arquivos/10 classes/30 métodos-funções.                                  |
| Testes formais:02/12/2026      | Concluído              | 122 testes e cobertura;4480456.                                             |
| CI:02/12/2026                  | Concluído              | Linux/PR; integração PR #1 às 23:15.                                        |
| Docker/CD candidato:03/12/2026 | Concluído              | Auditoria, implantação e rollback;737585c.                                  |
| Main/GHCR:03/12/2026           | Concluído tecnicamente | 9be9418 e run 47116676326; revisão 06 pendente.                             |
| PGC 1.0:03/12/2026             | Produzido para revisão | Word/PDF; confirmar professor, turma e campus.                              |
| Correção PR #3                 | Aguardando revisão     | Não integrada; exige validação na futura main.                              |
| Entregáveis / Canvas           | Planejado              | ZIP, script/auxiliares, slides e revisão na 07; data Canvas não confirmada. |
| Apresentação:09/12/2026 às 19h | Planejado              | Pitch até 7min; não realizado.                                              |

Revisar o PGC quando mudarem ferramentas, pipeline, release, responsabilidades, infraestrutura, requisito acadêmico ou baseline. Atualizar versão, histórico, referências e matrizes; repetir revisão visual/equivalência Word-PDF. As etapas anteriores não são versões fictícias deste documento.

## 5 Treinamento e Recursos

Conhecimentos necessários: Git/GitHub (branches, diff, PR e reversão), Node/npm e lockfiles, Nx, NestJS/TypeScript, testes/cobertura, Actions, Docker, segurança, integridade, implantação e rollback. Não foram comprovados cursos ou treinamentos formais dos integrantes.

| Preparação recomendada | Recurso / verificação prática                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Executar/testar        | Node 24.23.0/npm 11.21.3; npm ci; scripts de unidade/integração/aceitação/cobertura; interpretar relatórios.       |
| Entender o pipeline    | Abrir [R9]; explicar needs, eventos, run_attempt, gates e publicação restrita.                                     |
| Recuperar a entrega    | Selecionar SHA/run; verificar arquivo/digest/configuração.                                                         |
| Implantar/recuperar    | Docker Linux; porta 3105 livre; deploy, health, smoke e rollback somente do projeto.                               |
| Preparar demonstração  | Ambiente/imagem prontos antes da aula; chamadas reais e histórico na ferramenta; sem substituir por vídeos/prints. |
| Revisar documentos     | Conferir dados acadêmicos, responsabilidades coletivas, sumário e referências antes da entrega.                    |

Ambiente comprovado: Windows/PowerShell e Docker Desktop Linux; runners Ubuntu 24.04. Recursos gratuitos disponíveis, sem contratação ou hospedagem permanente. Espaço deve comportar imagem/TAR e cache do scanner; havia aproximadamente 39,4 GB livres inicialmente. Capacidade de todos os computadores e distribuição da equipe não foram informadas. Ensaio coletivo é recomendado, não declarado concluído.

## 6 Controle de Software do Subfornecedor e do Fornecedor

Há componentes externos, sem evidência de fornecedores contratados, contratos comerciais ou SLA. O original joaomarcelocpa/NxDemo é a procedência; autoria/histórico são preservados no fork. Dependências npm são controladas por manifests/lockfile; mudanças exigem avaliar engines/peers e validar instalação, build, testes e auditoria.

| Origem / componente                               | Controle                                                          | Licença / condição verificada                                                                        |
| ------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Nx, NestJS, Jest, tsdown, ESLint, Prettier, Axios | Lockfile e atualização direcionada por PR; sem audit fix --force. | MIT nos manifests instalados.                                                                        |
| TypeScript, RxJS, reflect-metadata                | Manifest/lockfile e compatibilidade.                              | Apache-2.0 nos manifests instalados.                                                                 |
| Projeto original                                  | Fork/commits e atribuição preservados.                            | Raiz declara MIT; arquivo de licença autônomo não localizado no snapshot; revisar avisos na entrega. |
| Actions oficiais                                  | SHA fixado; origem oficial conferida.                             | Avisos próprios dos componentes; serviço GitHub tem condições próprias.                              |
| Imagem Node Alpine                                | Versão/digest e pacotes OS exatos; auditoria final.               | Projeto docker-node MIT; imagem reúne licenças distintas.                                            |
| BusyBox, musl, OpenSSL, zlib                      | Alpine oficial, versões e apk policy.                             | Metadados: GPL-2.0-only, MIT, Apache-2.0 e Zlib, respectivamente.                                    |
| Trivy 0.77.0                                      | Release/imagem oficiais por digest; scanners e JSON.              | Apache-2.0 no repositório oficial.                                                                   |
| Actions/GHCR/Docker Desktop                       | Serviços/instalação existentes e permissões mínimas.              | Sem alegar contratos, SLA ou direitos não verificados.                                               |

Não se trata de auditoria jurídica exaustiva das transitivas. Preservar avisos e atribuição ao redistribuir. Atualização de base, scanner, actions ou biblioteca exige revisar origem, compatibilidade, segurança e resultados. A correção zlib 1.4-r0 foi confirmada [R14], mas a baseline permanece inalterada até revisão do PR #3.

Riscos externos: indisponibilidade de registry/runners, expiração de artifacts, retirada de versões OS e novos advisories. Responder com falha explícita, evidência e proposta revisável, sem ampliar permissões indiscriminadamente, criar credenciais desnecessárias ou modificar imagem validada.
