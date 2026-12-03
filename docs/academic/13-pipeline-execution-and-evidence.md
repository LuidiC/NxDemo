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

## Execuções remotas observadas

PR draft #1: https://github.com/LuidiC/NxDemo/pull/1, base main do próprio fork, autoria LuidiC. Plugin confirmou identidade mas recusou criação com 403 Resource not accessible by integration; operação autorizada foi realizada com a credencial Git existente do mesmo usuário, sem expor segredo ou criar novo token. A API de permissões confirmou Actions enabled=true, e as runs comprovam habilitação operacional. Permissões preexistentes de allowed_actions não foram ampliadas.

| Run                                                                      | Evento / head SHA                                       | Commit Stage             | Acceptance Stage |
| ------------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------ | ---------------- |
| [47004880341](https://github.com/LuidiC/NxDemo/actions/runs/47004880341) | pull_request / 07cd8608bfe0181b20a047478615271df6a6c886 | success                  | success          |
| [47005353197](https://github.com/LuidiC/NxDemo/actions/runs/47005353197) | pull_request / f9c3e257c1234cd0730098a2030c579cde2a18bf | failure no unit/coverage | skipped          |

A primeira run foi executada em Ubuntu24.04.5, runner2.338.2, Node24.23.0/npm11.21.3. Logs consultados pelo plugin confirmam 56 unitários, 62 integração, 4 aceitação; zero falhas/ignorados. Cobertura statements92.21, branches95.23, functions100, lines92.19. Artefato app-6ae7833a760805f0ec2129a33ba34168223f981b-47004880341, ID15671393405, 24424 bytes e 13 arquivos no manifesto. SHA de checkout de merge6ae7833... é diferente do head07cd860... e ambos constam dos metadados. Verificação no consumidor ocorreu antes de npm ci e antes do Jest; logs de resolução confirmam cinco dependências críticas dentro do pacote isolado. npm ci runtime reportou zero vulnerabilidades. Nenhum target api:build foi executado na aceitação por artefato.

A run negativa executou exatamente a asserção temporária ci-gate-negative.spec.ts (blocked versus allowed): 56 testes aprovados e 1 falho, processo retornou1. Jobs seguintes não avançaram; o upload diagnóstico não converteu falha em sucesso. Commit de demonstração claramente identificado e revertido por commit explícito e33e609, sem force push. Depois da reversão, npm run test:all passou novamente localmente. O arquivo temporário não existe no estado final.

## Último estado publicado

A execução do commit documental final será acompanhada até conclusão. Seu SHA, run, checks, metadados e artifacts são registrados no comentário de encerramento do PR #1 para evitar ciclo infinito de commits que alteram o próprio SHA auditado. As duas runs acima são históricas e não são apresentadas como aprovação de um SHA posterior.

## Limitações e gates

Push automático na main está configurado, mas não foi executado por não haver merge autorizado. CD/Release/Docker não implementados nem API exposta publicamente. Avisos npm de depreciação e 34 alertas moderados dev permanecem, sem altos/críticos nos audits observados; segurança Docker não foi avaliada. Os mecanismos de falha de build/testes/cobertura usam códigos de saída obrigatórios; ausência de arquivos/relatórios/integidade foi demonstrada localmente, e bloqueio do job dependente foi comprovado remotamente.
