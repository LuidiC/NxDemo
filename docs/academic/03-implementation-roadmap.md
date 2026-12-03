# 03 - Roadmap de implementação

Planejamento sujeito à revisão externa. Não iniciar automaticamente a Etapa 02. A apresentação foi atualizada para 09/12/2026 a partir das 19h, pitch de até 7 minutos, com demonstração ao vivo; slides seguem no planejamento por não haver dispensa inequívoca da entrega PDF. Não publicar dados acadêmicos pessoais no fork.

| Etapa                                     | Trabalho proposto                                                                                         | Dependências                                              | Critérios de aceite                                                                                                 | Riscos                                                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1. Inicialização e diagnóstico            | Fork, ambiente, AST, execuções, matriz e decisões                                                         | Acesso ao original e conta LuidiC                         | Documentação e evidências revisáveis em branch própria; main intacta                                                | Docker indisponível; baseline não totalmente verde                                                         |
| 2. Adequação funcional                    | Busca, filtro, estatísticas, validação, conclusão/reabertura                                              | Aprovação do Tech Lead e confirmação de exclusividade R24 | Contratos claros; >=10 arquivos de produção e >=20 métodos úteis; AST atualizada                                    | Contagem de scaffold/contratos pode ser questionada; evitar inflação artificial                            |
| 3. Testes automatizados                   | Unidade das regras, integração Nest/controller/service e aceitação CRUD por HTTP                          | Contratos da 2                                            | Testes com asserções comportamentais; erros 400/404; cenários sem dados/IDs inválidos; nenhuma suíte vazia aceita   | Estado em memória exige reset/isolamento; teardown não deve atingir processos alheios                      |
| 4. Integração Contínua                    | Remover dependência obrigatória Cloud, padronizar Node, configurar gates reais e habilitar Actions        | 2 e 3 aprovadas                                           | Push main e PR do fork executam build/lint/tipos/unidade/integração/aceitação sem cache exclusivo; falhas bloqueiam | Actions desabilitado; run-many pode omitir target inexistente; dependências vulneráveis                    |
| 5. Entrega Contínua e implantação         | Validar Docker, versionar imagem, avaliar GHCR e implementar deploy/script/health                         | 4 verde e destino gratuito aprovado                       | Mesma imagem testada é implantada; aplicação acessível e health aprovado; logs/run verificáveis                     | Daemon local ausente; plano gratuito e disponibilidade do destino precisam ser confirmados; dados voláteis |
| 6. Plano de Gerenciamento de Configuração | Obter modelo e definir itens, baselines, mudança/revisão, builds, releases, auditoria e responsabilidades | Modelo acessível e decisões 1-5                           | PGC PDF conforme modelo e consistente com repo                                                                      | Modelo não acessível na ferramenta consultada; não inventar campos                                         |
| 7. Entregáveis e apresentação             | PGC PDF, ZIP completo, fonte do script, slides PDF e pitch ao vivo                                        | 4-6 e acesso ao Canvas                                    | Pacote revisado; ensaio <=7 min; ambientes prontos; histórico real disponível; lições aprendidas                    | Prazo próximo; vídeo/capturas não substituem demonstração; confirmar entrega dos slides                    |
| 8. Auditoria final                        | Reexecutar fluxo completo e matriz, conferir artefatos e segurança                                        | 2-7                                                       | Sem requisito declarado por mera configuração; aprovação externa                                                    | Ambiente pode divergir da CI; pendências não podem ser ocultadas                                           |

## Proposta funcional concreta (não implementada)

O mínimo aritmético é acrescentar 1 arquivo e 6 métodos/funções ao snapshot (9/14). Recomenda-se atender também à leitura mais conservadora de 10 arquivos contendo lógica: acrescentar quatro arquivos com responsabilidades reais, elevando 6 para 10 arquivos com lógica e 9 para 13 arquivos totais de produção.

| Novo arquivo proposto em apps/api/src/app | Responsabilidade                                       | Métodos propostos                               |
| ----------------------------------------- | ------------------------------------------------------ | ----------------------------------------------- |
| todo-query.service.ts                     | Consulta pura sobre tarefas existentes                 | search, filterByStatus (2)                      |
| todo-statistics.service.ts                | Medidas derivadas, sem armazenar contadores duplicados | getStatistics, countPending, countCompleted (3) |
| todo-validation.service.ts                | Validar corpos antes da alteração em memória           | validateCreate, validateUpdate (2)              |
| todo-state.service.ts                     | Casos de uso de mudança de estado, reutilizando CRUD   | complete, reopen (2)                            |

Somente esses nove métodos elevam 14 para **23 métodos/funções**, com **10 classes** e **13 arquivos de produção**, dos quais **10 com lógica**. Se aprovadas quatro rotas novas no TodosController (search, statistics, complete e reopen), haverá mais quatro métodos: projeção **27**, sem contar callbacks, DTOs, testes ou configs. A filtragem por status pode integrar o findAll atual sem inflar contagem. Os nomes são proposta e deverão ser validados pelo Tech Lead.

Usar módulos/providers Nest e injeção de dependências. Query/estatísticas/estado consomem TodosService, validação não depende dele; TodosService pode receber validação, evitando ciclo. Não introduzir banco/frontend nem métodos vazios. Validar títulos ausentes/vazios/tipos, completed booleano, atualizações inválidas e IDs; definir semântica de busca e repetição de complete/reopen. Garantir que filtros não mutem o array original. Serviços separados permitem testes diretos; endpoints exercitam integração e aceitação.

## Arquitetura futura do pipeline (somente proposta)

1. **Commit**: checkout, Node fixado conforme engines reais, npm ci, formatação, lint, typecheck com target explícito, build, unidade e integração. Testes precisam reportar contagens reais, falhando se nenhum teste for encontrado. Não usar continue-on-error nos gates.
2. **Aceitação**: depende do Commit; inicializa artefato em porta exclusiva ou container temporário e executa cenário de criar/listar/consultar/atualizar/concluir/reabrir/excluir, incluindo erros. Encerra processos próprios mesmo em falha e publica relatórios adequados.
3. **Lançamento**: depende da Aceitação, somente para evento aprovado em main do fork. Constrói/testa imagem, usa tag imutável baseada em SHA e, se aprovado, versão semântica. GHCR é opção de publicação, com permissões mínimas packages:write no job necessário. Define destino gratuito/container, implanta a mesma imagem por digest, valida health após deploy e conserva evidências/rollback. PR valida gates sem publicar/implantar.

Push automático em main é requisito final; merges continuam condicionados à aprovação explícita. Publicar no registry não é implantar. O destino, acesso, custo zero e disponibilidade serão definidos e validados na Etapa 5. A lista acima não altera workflow nem habilita Actions agora.

## Atualização da Etapa 02 - 02/12/2026

Etapa 01 aprovada pelo Tech Lead conforme autorização fornecida. Etapa 02 implementada e submetida à revisão: quatro serviços, rotas, validação atômica, cópias defensivas, política LF, triagem completa/produção, 30 métodos/funções, 64 testes e 59 cenários HTTP aprovados. O plano anterior permanece como registro histórico; a proposta funcional agora está implementada conforme 06/07.

Próximo passo condicionado à revisão: Etapa 03, separar unidade por serviço, integração TestingModule/AppModule/controllers/armazenamento e aceitação por HTTP de processo real. Cobrir CRUD, busca, filtros, estatísticas, validações, estado, erros e idempotência com fixtures isoladas. Remover posteriormente passWithNoTests, configurar relatórios/cobertura e cleanup por processo próprio. A suíte completa não foi antecipada. Segurança exige rodada seletiva aprovada; CI, Actions e deploy permanecem para 04/05. Apresentação de 09/12/2026 segue planejada, sem evidência de entrega/aprovação final.

## Atualização Etapa 03

Suítes locais formalizadas conforme 09/10/11 e stage03-\*.json. Testes antes mistos reclassificados como integração real. Bootstrap recebeu comunicação IPC mínima para porta atribuída pelo SO; sem mudança de contrato HTTP. CI remoto permanece pendente na Etapa 04; histórico e evidências anteriores preservados.

## Atualização Etapa 04

Commit e Aceitação implementados conforme 12/13/14. Evidências stage04 preservam distinção local/remoto. Node24.23.0, npm11.21.3, Nx23.3.3, Nest11.2.12; correções compatíveis e override restrito undici documentados. Push main apenas configurado até merge autorizado; Release/deploy ficam para05.

### Evidência remota da Etapa 04

PR#1 no fork. Run47004880341: Commit e Aceitação Linux aprovados; run47005353197: falha unitária controlada e Aceitação skipped, seguida de reversão. Matriz atual:9 atendidos,3 parciais,9 não atendidos,5 não validados,2 não aplicáveis. Push main configurado, ainda não observado. Última execução do SHA publicado é registrada no comentário final do PR para manter rastreabilidade sem ciclo documental.

## Atualização Etapa 05 — 03/12/2026

PR#1 integrado por merge118472d após conferir head aprovado; push main run47018188084 success. Branch05 isolada, sem merge autorizado. Release candidato run47111066804: Commit/Aceitação/Docker aprovados; publicação GHCR skipped em PR. Docker local disponível; imagem remota implantada em loopback3105, health/smoke e rollback entre duas imagens comprovados. Matriz atual em evidence/stage05-requirements-status.json; detalhes em15/16/17. GHCR e lançamento completo em push main permanecem pendentes de revisão05. Histórico acima preservado.

## Atualização — Etapa 06 (03/12/2026)

Snapshot atual; as seções anteriores permanecem históricas. PR #2 integrado exclusivamente após autorização e verificação do head aprovado; baseline `9be9418f092f2732a37f1711c69beb30b0d7e034`. Pipeline completo de push main, GHCR e implantação por digest comprovados. PGC Word/PDF produzido para revisão; dados acadêmicos pendentes não foram inventados. Nenhum merge dos PRs posteriores, tag ou GitHub Release nesta etapa.

Etapa06 executada: integração autorizada, quatro jobs main, publicação comprovada, implantação, PGC RUP, matrizes e revisão visual. Próximo gate: revisão externa da Etapa06 e revisão dos PRs3/documental. Etapa07 não iniciada: complementar dados acadêmicos, revisar PGC, decidir tag/release, preparar ZIP/script/auxiliares/slides, ensaiar pitch e submeter Canvas. Confirmar exclusividade acadêmica e eventuais dispensas com professor. Não presumir aprovação ou entrega.

## Atualização — Etapa 07 (03/12/2026)

Os registros anteriores permanecem históricos. Software 1.0.0 validado na main `dca43bd1251d27f32999ffd1087c8c7a8ec26be2`, após integração autorizada do PR #3. Run47129723144/tentativa 1 aprovou os quatro jobs; digest, label e implantação conferidos. PGC 1.1 e materiais produzidos para revisão, sem aprovação acadêmica ou submissão.

Consolidação técnica, PGC, pacote de implantação, apresentação, comandos e contingência preparados. ZIP candidato e reprodução independente associados ao head no manifesto local. PR #4 permanece aberto para nova revisão. Etapa 08 reservada: auditar entregáveis/head, integrar documentação somente com autorização, executar main completa, selecionar SHA final, conferir 1.0.0, criar tag/release se aprovadas, regenerar ZIP e manifestos, revisar documentos e ensaiar antes da submissão. Nenhuma dessas operações reservadas foi antecipada.
