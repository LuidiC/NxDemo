# 02 - Rastreabilidade dos requisitos

Fontes: PDF oficial do professor (3 páginas, lido integralmente e não redistribuído) e atualização da apresentação reproduzida na seção 2 da orientação fornecida pelo usuário. O PDF define os requisitos acadêmicos; a orientação operacional limita esta etapa a diagnóstico/documentação. Não se atribuem pontos ou critérios não escritos. Datas e pitch atualizados têm procedência distinta do PDF.

ATENDIDO significa evidência suficiente para o requisito descrito. PARCIALMENTE ATENDIDO indica parte real/configurada, sem completar a obrigação. NÃO ATENDIDO indica ausência ou mínimo não atingido. NÃO VALIDADO indica evidência insuficiente ou obrigação futura não demonstrada. NÃO APLICÁVEL identifica requisito substituído/procedimento institucional. Um arquivo de configuração sozinho não prova execução. Requisitos parciais de pipeline distinguem sucesso local de execução remota.

| ID  | Descrição                                                          | Origem                                  | Status                | Evidência existente                                                        | Arquivo/configuração             | Ação necessária                                             | Etapa      |
| --- | ------------------------------------------------------------------ | --------------------------------------- | --------------------- | -------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------- | ---------- |
| R01 | Projeto existente e versionado                                     | p.1, escolha do projeto                 | ATENDIDO              | Fork vinculado, quatro commits originais                                   | Git/README.md                    | Manter procedência                                          | 1          |
| R02 | Pelo menos 10 classes ou arquivos                                  | p.1, mínimos                            | NÃO ATENDIDO          | 6 classes; 9 arquivos; 6 com lógica                                        | evidence/code-inventory.json     | Adicionar arquivos úteis de produção                        | 2          |
| R03 | Pelo menos 20 métodos ou funções                                   | p.1, mínimos                            | NÃO ATENDIDO          | 13 métodos + bootstrap = 14                                                | scripts/code-inventory.cjs       | Adicionar no mínimo 6 implementações úteis                  | 2          |
| R04 | Possibilidade de criar casos de teste                              | p.1, mínimos                            | ATENDIDO              | Jest/Nest TestingModule e HTTP executados                                  | apps/api\*/src                   | Ampliar cobertura comportamental                            | 3          |
| R05 | Criar Plano de Gerenciamento de Configuração                       | p.1, após escolha                       | NÃO ATENDIDO          | Decisões e roadmap são insumos, não PGC final                              | 04-technical-decisions.md        | Redigir conforme modelo                                     | 6          |
| R06 | Pipeline automático em commits main/master                         | p.1, pipeline                           | PARCIALMENTE ATENDIDO | on.push.main; duas execuções upstream; fork desabilitado                   | .github/workflows/ci.yml         | Corrigir e habilitar no fork                                | 4          |
| R07 | Build na etapa de Commit                                           | p.1, item 1a                            | PARCIALMENTE ATENDIDO | Build local aprovado; remoto pulado após falha Cloud                       | apps/api/project.json; ci.yml    | Validar remotamente como gate                               | 4          |
| R08 | Testes unitários na etapa de Commit                                | p.2, item 1b-i                          | PARCIALMENTE ATENDIDO | 2 testes locais aprovados, apenas Hello API                                | apps/api/src/app/\*.spec.ts      | Cobrir regras e provar execução CI                          | 3 e 4      |
| R09 | Testes de integração na etapa de Commit                            | p.2, item 1b-ii                         | PARCIALMENTE ATENDIDO | Teste de controller compila DI; HTTP smoke; sem suíte de integração CRUD   | app.controller.spec.ts; api-e2e  | Testar integração controller/service e erros; job explícito | 3 e 4      |
| R10 | Ao menos um teste de aceitação automatizado                        | p.2, item 2a                            | PARCIALMENTE ATENDIDO | 1 smoke HTTP aprovado localmente; sem etapa remota separada                | apps/api-e2e/src/api/api.spec.ts | Acrescentar cenário de usuário e gate de aceitação          | 3 e 4      |
| R11 | Validação funcional e/ou não funcional                             | p.2, item 2a                            | PARCIALMENTE ATENDIDO | Hello API automatizado; CRUD só auditado via HTTP nesta etapa              | 05-validation-evidence.md        | Automatizar critérios funcionais de tarefas                 | 3          |
| R12 | Lançamento: entrega do sistema aos usuários                        | p.2, item 3a                            | NÃO ATENDIDO          | Nenhum job de lançamento/entrega                                           | ci.yml                           | Implementar lançamento após testes                          | 5          |
| R13 | Implantar em servidor gratuito ou container Docker                 | p.2, item 3b                            | NÃO ATENDIDO          | Dockerfile e prune existem; nenhum ambiente implantado validado            | apps/api/Dockerfile              | Definir destino, implantar e testar health                  | 5          |
| R14 | Aplicar build, CI, CD, empacotamento e DevOps                      | p.1, contexto do trabalho               | PARCIALMENTE ATENDIDO | Git/Nx/build/prune reais; CI falho e CD ausente                            | nx.json; ci.yml; Dockerfile      | Completar gates, release e evidências                       | 4 a 6      |
| R15 | Apresentação de até 10 minutos com PGC oral                        | p.2, Apresentação; substituído          | NÃO APLICÁVEL         | Orientação posterior substitui por pitch de 7 min sem PGC oral             | Orientação fornecida, seção 2    | Seguir atualização e manter PGC entregue                    | 7          |
| R16 | Abordar tecnologias e pipeline do projeto                          | p.2, Apresentação                       | NÃO VALIDADO          | Apresentação ainda não realizada                                           | 03-implementation-roadmap.md     | Preparar demonstração coerente com produto                  | 7          |
| R17 | Apresentação refletir PGC e incluir lições aprendidas              | p.2, Apresentação                       | NÃO ATENDIDO          | PGC/apresentação não produzidos                                            | 03-implementation-roadmap.md     | Registrar lições e coerência sem exigir PGC oral            | 6 e 7      |
| R18 | Ordem por sorteio no início da aula                                | p.2, Apresentação                       | NÃO APLICÁVEL         | Procedimento do professor, sem ação técnica no repo                        | PDF p.2                          | Acompanhar orientação institucional                         | 7          |
| R19 | Entregar artefatos finais via Canvas                               | p.2, Entregáveis                        | NÃO VALIDADO          | Entrega final fora da Etapa 01                                             | 03-implementation-roadmap.md     | Validar pacote e enviar pelo responsável                    | 7          |
| R20 | PGC em PDF conforme modelo                                         | p.2, Entregáveis 1                      | NÃO ATENDIDO          | Modelo localizado; acesso não confirmado                                   | 04-technical-decisions.md        | Obter modelo, redigir e revisar PDF                         | 6          |
| R21 | Repositório completo em ZIP                                        | p.3, Entregáveis 2                      | NÃO ATENDIDO          | Fork não substitui arquivo ZIP final                                       | Git                              | Gerar ZIP da versão aprovada e revisar conteúdo             | 7          |
| R22 | Código-fonte do script de implantação                              | p.3, Entregáveis 3                      | NÃO ATENDIDO          | Dockerfile não constitui pipeline/script completo                          | ci.yml; Dockerfile               | Implementar script verificável                              | 5          |
| R23 | Slides da apresentação em PDF                                      | p.3, Entregáveis 4                      | NÃO ATENDIDO          | Slides opcionais no pitch; dispensa da entrega não confirmada              | 03-implementation-roadmap.md     | Planejar PDF e confirmar dispensa se houver                 | 7          |
| R24 | Apenas uma equipe usar o projeto público                           | p.3, Observações                        | NÃO VALIDADO          | Uso público confirmado; exclusividade acadêmica não verificável via GitHub | Fork público                     | Responsável confirmar com turma/professor                   | Antes da 2 |
| U01 | 09/12/2026 a partir de 19h; pitch até 7 min                        | Orientação posterior fornecida, seção 2 | NÃO VALIDADO          | Planejado, evento futuro                                                   | 03-implementation-roadmap.md     | Ensaiar e cumprir horário/duração                           | 7          |
| U02 | Demonstração prática e ao vivo do pipeline                         | Orientação posterior fornecida, seção 2 | NÃO ATENDIDO          | Pipeline do fork ainda não operacional                                     | ci.yml                           | Preparar pipeline e demonstração real                       | 4, 5 e 7   |
| U03 | Permitir histórico de runs; sem vídeo/screenshots como substitutos | Orientação posterior fornecida, seção 2 | NÃO VALIDADO          | Links reais de falha disponíveis; demonstração ainda futura                | 05-validation-evidence.md        | Demonstrar ferramenta e runs reais de sucesso               | 7          |
| U04 | Ambientes previamente configurados e testados                      | Orientação posterior fornecida, seção 2 | PARCIALMENTE ATENDIDO | Ambiente local validado; daemon/deploy ausentes                            | 05-validation-evidence.md        | Validar destino e ensaiar antes da aula                     | 5 e 7      |

## Resumo

- ATENDIDO: **2**.
- NÃO ATENDIDO: **11**.
- PARCIALMENTE ATENDIDO: **8**.
- NÃO APLICÁVEL: **2**.
- NÃO VALIDADO: **5**.

Esses números são uma decomposição de rastreabilidade, não uma nota. R01-R24 rastreiam o PDF; U01-U04 isolam a atualização posterior. As referências a exemplos Datasus e Wyllie College são materiais de apoio, sem transformá-los em entregáveis adicionais. Não há confirmação de exclusividade do projeto na turma, acesso ao modelo, entrega no Canvas ou aprovação do Tech Lead.

O smoke HTTP existente satisfaz uma parte técnica do teste mínimo, porém não demonstra a etapa de aceitação remota nem o comportamento central de tarefas. As chamadas HTTP diagnósticas não foram adicionadas como uma nova suíte do produto.

## Atualização da Etapa 02 - 02/12/2026

O quadro e as evidências anteriores permanecem como snapshot histórico da Etapa 01. O estado atual completo foi copiado e atualizado em `evidence/stage02-requirements-status.json`, sem sobrescrever requirements-status.json.

| Item                                     | Estado anterior       | Estado atual          | Evidência                                                                           |
| ---------------------------------------- | --------------------- | --------------------- | ----------------------------------------------------------------------------------- |
| R02 - classes/arquivos                   | NÃO ATENDIDO          | ATENDIDO              | 13 arquivos, 10 com lógica, 10 classes                                              |
| R03 - métodos/funções                    | NÃO ATENDIDO          | ATENDIDO              | 30 implementações por AST                                                           |
| R08 - unidade na etapa de Commit         | PARCIALMENTE ATENDIDO | PARCIALMENTE ATENDIDO | 63 testes locais; gate remoto continua futuro                                       |
| R09-R11 - integração/aceitação/validação | PARCIALMENTE ATENDIDO | PARCIALMENTE ATENDIDO | 61 regressões novas e 59 cenários HTTP diagnósticos; suítes formais na 03, CI na 04 |
| U04 - ambientes prévios                  | PARCIALMENTE ATENDIDO | PARCIALMENTE ATENDIDO | Ambiente local validado; deploy/Docker futuros                                      |

Resumo atual de 28 itens: **4 atendidos, 8 parciais, 9 não atendidos, 5 não validados, 2 não aplicáveis**. Os demais itens mantêm classificação e origem anteriores. Exclusividade acadêmica continua dependente de confirmação externa; a autorização expressa do prompt permitiu executar a Etapa 02 sem inventar essa confirmação. O resultado não representa aprovação acadêmica definitiva.

## Atualização Etapa 03

Suítes locais formalizadas conforme 09/10/11 e stage03-\*.json. Testes antes mistos reclassificados como integração real. Bootstrap recebeu comunicação IPC mínima para porta atribuída pelo SO; sem mudança de contrato HTTP. CI remoto permanece pendente na Etapa 04; histórico e evidências anteriores preservados.

## Atualização Etapa 04

Commit e Aceitação implementados conforme 12/13/14. Evidências stage04 preservam distinção local/remoto. Node24.23.0, npm11.21.3, Nx23.3.3, Nest11.2.12; correções compatíveis e override restrito undici documentados. Push main apenas configurado até merge autorizado; Release/deploy ficam para05.

### Evidência remota da Etapa 04

PR#1 no fork. Run47004880341: Commit e Aceitação Linux aprovados; run47005353197: falha unitária controlada e Aceitação skipped, seguida de reversão. Matriz atual:9 atendidos,3 parciais,9 não atendidos,5 não validados,2 não aplicáveis. Push main configurado, ainda não observado. Última execução do SHA publicado é registrada no comentário final do PR para manter rastreabilidade sem ciclo documental.

## Atualização Etapa 05 — 03/12/2026

PR#1 integrado por merge118472d após conferir head aprovado; push main run47018188084 success. Branch05 isolada, sem merge autorizado. Release candidato run47111066804: Commit/Aceitação/Docker aprovados; publicação GHCR skipped em PR. Docker local disponível; imagem remota implantada em loopback3105, health/smoke e rollback entre duas imagens comprovados. Matriz atual em evidence/stage05-requirements-status.json; detalhes em15/16/17. GHCR e lançamento completo em push main permanecem pendentes de revisão05. Histórico acima preservado.
