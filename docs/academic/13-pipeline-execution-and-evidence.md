# 13 - Execuções e evidências

## Validação local

Node24.23.0/npm11.21.3 portátil. Instalação limpa aprovada. 56 unitários, 62 integração e 4 aceitação mantidos, sem falhas/ignorados. Aceitação convencional e do pacote isolado aprovadas; a segunda não executa build. Casos negativos: artefato ausente/hash divergente/SHA incorreto, relatório ausente, ausência de testes e cobertura101% retornaram 1. Nenhuma configuração de falha permaneceu no estado final.

| Verificação         | Saída | Duração s |
| ------------------- | ----: | --------: |
| format-write        |     0 |     0.937 |
| format              |     0 |     2.228 |
| lint                |     0 |    10.934 |
| typecheck           |     0 |     4.061 |
| build               |     0 |     4.089 |
| coverage            |     0 |     6.163 |
| integration         |     0 |     5.829 |
| acceptance          |     0 |     7.512 |
| prune               |     0 |      4.34 |
| pack                |     0 |     0.593 |
| absent              |     1 |      0.07 |
| corrupted           |     1 |     0.096 |
| integrity           |     0 |     0.115 |
| isolated-install    |     0 |     10.02 |
| artifact-audit      |     0 |     3.919 |
| resolution          |     0 |     0.073 |
| artifact-acceptance |     0 |      6.09 |
| report-summary      |     0 |     0.057 |
| coverage-block      |     1 |     3.228 |
| empty-tests         |     1 |     3.518 |
| missing-report      |     1 |     0.046 |
| sha-mismatch        |     1 |     0.055 |

## Remoto

Abertura do PR e validação Linux pendentes na versão inicial deste documento. Esta seção será atualizada com runs reais; não se declara CI verde por resultado local. O registro final do último SHA poderá ficar no corpo/comentário do PR para evitar ciclo de commits documentais.
