# 07 - Contratos da API (Etapa 02)

Prefixo /api, JSON, porta definida por PORT (padrão 3000). Nenhuma autenticação, banco ou frontend. Todas as interfaces em packages/types são tipagem estática; validação runtime é realizada por TodoValidationService/TodoQueryService e pelos pipes de ID. Mensagens de erro preservam o idioma do código (inglês).

| Método | Endpoint                | Parâmetros/corpo                                      | Retorno                                       | HTTP                    |
| ------ | ----------------------- | ----------------------------------------------------- | --------------------------------------------- | ----------------------- |
| GET    | /api                    | nenhum                                                | {message:"Hello API"}                         | 200                     |
| GET    | /api/health             | nenhum                                                | HealthResponse: status, timestamp ISO, uptime | 200                     |
| GET    | /api/todos              | q e status opcionais                                  | TodoListResponse: data/total filtrados        | 200; 400 query inválida |
| GET    | /api/todos/search       | q e status opcionais                                  | TodoListResponse                              | 200; 400                |
| GET    | /api/todos/statistics   | nenhum                                                | TodoStatistics                                | 200                     |
| GET    | /api/todos/:id          | inteiro seguro positivo                               | Todo                                          | 200; 400; 404           |
| POST   | /api/todos              | {title:string}                                        | Todo criado                                   | 201; 400                |
| PATCH  | /api/todos/:id          | {title?:string,completed?:boolean}, ao menos um campo | Todo atualizado                               | 200; 400; 404           |
| PATCH  | /api/todos/:id/complete | id; sem corpo necessário                              | Todo com completed=true                       | 200; 400; 404           |
| PATCH  | /api/todos/:id/reopen   | id; sem corpo necessário                              | Todo com completed=false                      | 200; 400; 404           |
| DELETE | /api/todos/:id          | id                                                    | sem corpo                                     | 204; 400; 404           |

Rotas estáticas search/statistics são declaradas antes de :id e foram testadas por HTTP. Complete/reopen expressam a ação na rota e não dependem de campos de um corpo enviado. IDs não numéricos, fracionários, zero, negativos ou fora de Number.isSafeInteger retornam 400; inteiro positivo inexistente retorna 404. Em PATCH genérico, corpo inválido pode ser rejeitado com 400 antes da busca do ID; não há alteração parcial.

## Consultas

TodoStatus = pending | completed. TodoFilterParams contém status; TodoSearchParams adiciona q. Ambos os endpoints de coleção aceitam a combinação: `/api/todos?q=Review&status=pending` ou `/api/todos/search?q=Review&status=pending`. Comparação inclui substring do título, aplica trim/compactação de espaços e minúsculas. Não remove acentos. q ausente, vazio ou só espaços equivale a ausência de busca; ainda aplica status, se informado. Sem correspondências: `{data:[],total:0}`. Sem filtros: mesma coleção ordenada por inserção.

Status é exatamente pending/completed, sem conversão de caixa/booleanos; vazio/desconhecido ou repetido retorna 400. q deve ser um único parâmetro string; q repetido retorna 400. Parâmetros de coleção desconhecidos são rejeitados, evitando ignorar erros de digitação. Contrato de consultas vale para GET /todos e /todos/search; os demais GET não consomem esses filtros.

## Validação de corpos

POST/PATCH genérico exigem objeto JSON simples (null/array/primitivo não são válidos). POST só aceita title. PATCH aceita apenas title/completed, ao menos um. id, createdAt e quaisquer campos desconhecidos são rejeitados, inclusive se acompanhados de campo válido.

Título obrigatório em POST; se presente em PATCH, deve ser string e ter 1-200 unidades UTF-16 (`String.length`) após trim. Espaços internos são preservados no armazenamento. Não há coerção de números/null. completed exige valor do tipo booleano JSON; strings "true"/"false", números e null retornam 400. false é aceito. Validação completa precede a mutação; chamadas diretas a TodosService também passam pelo validador.

```json
{ "title": "Revisar pipeline" }
```

Exemplo de criação válida (id/data variam):

```json
{ "id": 3, "title": "Revisar pipeline", "completed": false, "createdAt": "2026-12-02T23:00:00.000Z" }
```

Atualização:

```json
{ "title": "Pipeline revisado", "completed": true }
```

Exemplo de erro de completed:

```json
{ "message": "completed must be a boolean", "error": "Bad Request", "statusCode": 400 }
```

Exemplo de estatística com um item concluído entre três:

```json
{ "total": 3, "completed": 1, "pending": 2, "completionPercentage": 33.33 }
```

Percentual arredondado a duas casas, zero em coleção vazia. Estatísticas refletem a coleção atual após qualquer operação. Complete/reopen são idempotentes e preservam ID, título e createdAt. Exclusão usa 204 sem corpo; inexistência usa 404 com statusCode/error/message padrão Nest.

## Armazenamento e compatibilidade

Único array por instância do TodosService; duas tarefas de demonstração ao iniciar e IDs novos a partir de 3. Contador não é decrementado/reutilizado após exclusão. Reinício elimina alterações e restaura seeds/contador. Contratos de respostas anteriores foram mantidos; validação estrita intencionalmente rejeita entradas inválidas anteriormente aceitas. Snapshot defensivo de array e objetos impede alterações externas à memória interna. Não há paginação, persistência, autorização, garantia multi-processo ou ambiente implantado validado nesta etapa.

Executar conforme README. Diagnóstico HTTP reproduzível e seus resultados em 06 e evidence/stage02-http-validation.json; não substitui a futura suíte formal de aceitação.
