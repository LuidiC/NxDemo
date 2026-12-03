# 11 - Resultados locais e cobertura

Execuções locais Windows em 02/12/2026. Não são runs GitHub Actions. Relatórios completos regeneráveis em reports/ e coverage/, resumos versionados em evidence/. Duas execuções completas sem cache foram realizadas; isso aumenta confiança mas não prova ausência absoluta de flakiness. Unitários também aprovados com --randomize --seed=42: 56 testes, 5 suítes, saída 0, tempo Jest 4,748 s. Integração/aceitação não tiveram ordem alternativa medida. Linux não executado. Dependências vulneráveis continuam conforme Etapa 02, sem atualização.

| Categoria   | Suítes | Executados | Aprovados | Reprovados | Ignorados | Duração s |
| ----------- | -----: | ---------: | --------: | ---------: | --------: | --------: |
| unit        |      5 |         56 |        56 |          0 |         0 |     7.384 |
| integration |      2 |         62 |        62 |          0 |         0 |     5.579 |
| acceptance  |      1 |          4 |         4 |          0 |         0 |     4.961 |

## Cobertura unitária por arquivo

| Arquivo                                     | Statements % | Branches % | Functions % | Lines % |
| ------------------------------------------- | -----------: | ---------: | ----------: | ------: |
| total                                       |        92.21 |      95.23 |         100 |   92.19 |
| apps\api\src\app\app.controller.ts          |          100 |        100 |         100 |     100 |
| apps\api\src\app\app.module.ts              |            0 |        100 |         100 |       0 |
| apps\api\src\app\app.service.ts             |          100 |        100 |         100 |     100 |
| apps\api\src\app\health.controller.ts       |          100 |        100 |         100 |     100 |
| apps\api\src\app\todo-query.service.ts      |          100 |        100 |         100 |     100 |
| apps\api\src\app\todo-state.service.ts      |          100 |        100 |         100 |     100 |
| apps\api\src\app\todo-statistics.service.ts |          100 |         50 |         100 |     100 |
| apps\api\src\app\todo-validation.service.ts |          100 |        100 |         100 |     100 |
| apps\api\src\app\todos.controller.ts        |          100 |         50 |         100 |     100 |
| apps\api\src\app\todos.service.ts           |          100 |        100 |         100 |     100 |

Lacunas exatas são consultáveis no HTML/LCOV. AppModule decorativo pode não ser importado por unidade; está incluído na coleta. main não instrumentado nesta categoria; aceitação prova execução funcional. Cobertura combinada/E2E não medida.

## Comandos e demonstrações negativas

As três seleções sem arquivos e a asserção propositalmente errada devem retornar 1. Arquivos temporários de falha foram removidos antes de repetir os testes legítimos. Sem skip/only, continue-on-error ou forceExit. A segunda execução completa vem após as demonstrações. Erros iniciais de runner e executor foram investigados e corrigidos, sem classificá-los como sucesso.

| Comando/verificação              | Saída | Duração s |
| -------------------------------- | ----: | --------: |
| empty-unit                       |     1 |     6.165 |
| empty-integration                |     1 |     6.929 |
| empty-acceptance                 |     1 |     9.094 |
| failure                          |     1 |     1.005 |
| all-repeat                       |     0 |    36.201 |
| coverage                         |     0 |    13.105 |
| lint                             |     0 |    10.782 |
| apps-api-tsconfig.app.json       |     0 |     2.462 |
| apps-api-tsconfig.spec.json      |     0 |     3.245 |
| apps-api-e2e-tsconfig.spec.json  |     0 |     2.451 |
| packages-types-tsconfig.lib.json |     0 |     1.844 |
| prune                            |     0 |     9.741 |
| historical-http                  |     0 |     6.558 |
| format                           |     0 |     3.839 |
