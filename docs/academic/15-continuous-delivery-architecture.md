# 15 — Arquitetura de entrega contínua

## Integração autorizada da Etapa 04

PR #1 integrado por merge commit 118472d8f483c47e636aeb6bcab9d3eeee3136d3, após conferir usuário LuidiC, fork/base, head aprovado 01c474997d1a839249bf8f78f74f8107f846597e e os dois checks aprovados. Main anterior: 2b777cc80649a29b4ffb8cca5384a74710d05e27. A consulta de checks ao SHA de merge virtual inicialmente retornou vazio; os checks estão associados ao head e foram confirmados nesse SHA antes da integração. O plugin recusou a operação de draft com 403; a credencial Git existente de LuidiC realizou a operação autorizada, sem criar token ou expor segredo.

Execução automática em push main: [47018188084](https://github.com/LuidiC/NxDemo/actions/runs/47018188084), Commit e Aceitação success; 56/62/4 testes, cobertura 92,21% statements, 95,23% branches, 100% functions, 92,19% lines. Janela UTC 03/12/2026 02:15:08–02:17:51 (02/12 23:15:08–23:17:51 em São Paulo). Duração observada 163 segundos. Essa execução comprova CI na main; ainda não executa o novo lançamento da Etapa 05.

## Pipeline completo proposto e validado por candidato

Commit → Aceitação → Release → Publicação GHCR. Commit e Aceitação preservados. Todos os consumidores usam pacote nomeado por checkout SHA, run_id e run_attempt. O Release verifica novamente arquivos, hashes, SHA, run e tentativa; recusa node_modules do produtor. A mesma aplicação compilada aprovada pela aceitação é copiada para Docker, sem TypeScript, Nx ou recompilação no lançamento.

Release Stage executa com contents:read, apenas no fork oficial e em push ou PR interno do próprio fork. PR externo não recebe validação de lançamento nem permissões de escrita. Não se utiliza pull_request_target. O job prepara contexto mínimo, constrói, exporta, audita, executa container, valida saúde e 10 smoke tests, demonstra health inválido e remove os containers temporários. Falha em gates reprova o job. Apenas coleta diagnóstica/cleanup usa always.

A publicação é um job separado, dependente de Commit, Aceitação e Release. Somente push em refs/heads/main do fork pode executá-lo. Apenas esse job recebe packages:write; usa GITHUB_TOKEN pelo stdin, verifica o arquivo exportado, recupera a mesma imagem, publica tag rastreável e registra digest realmente retornado pelo registry. Não cria release oficial ou Git tag nesta etapa. Tags de conveniência/latest não são utilizadas para implantação.

Em PR, o candidato é entregue como image.tar + SHA256SUMS + release.json, sem publicação oficial. Relatórios incluem auditoria integral, imagem/configuração, metadados do pacote, tempos, health, smoke, negativo e cleanup. Retenção14 dias, suficiente para 09/12/2026; expiração exige nova execução e identificação. O runner é temporário e não constitui hospedagem permanente.

## Rastreabilidade e limites

Head do PR e checkout de merge são identidades diferentes. A imagem recebe o SHA realmente compilado, versão acadêmica candidata1.0.0, data, run, tentativa, Node e hash do manifesto. O relatório preserva ambos os SHAs do pacote. Digest do registry, ID Docker, digest da configuração e checksum do TAR não são intercambiáveis. Docker Desktop com containerd pode mostrar digest de manifesto como ID; Trivy mostra o digest da configuração. A configuração extraída do TAR é calculada e comparada ao scanner; as camadas e labels são conferidas na recuperação. A imagem em execução também tem todos os arquivos compilados comparados ao manifesto do pacote.

Checksum e labels não substituem confiança na origem. Baixe do run aprovado no GitHub e confira sua ligação com o commit. Não foram criados PAT, runner self-hosted, serviço pago ou exposição pública. A publicação oficial e o pipeline completo em push main aguardam revisão e merge da Etapa 05.

Evidências históricas e locais estão em evidence/stage05-\*.json. O último run do SHA final é registrado no comentário do PR da Etapa 05, evitando ciclos de commits que mudariam o SHA auditado.
