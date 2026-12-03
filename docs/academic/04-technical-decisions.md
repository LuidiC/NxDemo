# 04 - Decisões técnicas

## D01 - Preservar origem e autoria

Decisão aplicada: fork verdadeiro em LuidiC, clone desse fork e branch `chore/01-project-baseline`. Commits locais usam `LuidiC <130425520+LuidiC@users.noreply.github.com>`, endereço público noreply já configurado. Não acrescentar autor/coautor de IA. Alternativa rejeitada: repositório independente, que perderia vínculo. Consequência: histórico original permanece acessível e alterações são isoladas. Push padrão origin e pushurl local do upstream desabilitado reduzem erro operacional. Nenhuma configuração do repositório original foi modificada.

## D02 - Lockfile e ambiente nativo preservados

Aplicado: npm ci no Windows/PowerShell com Node 24.14.1 já instalado. Nenhuma instalação global de ferramentas, alteração de PATH, dependência, lockfile ou sistema. Node 24 satisfaz as engines efetivas. Alternativas: instalar Node 22 ou usar WSL; desnecessárias para o diagnóstico que passou. Pendente: fixar uma versão compatível entre `.nvmrc`, CI, Docker e types do Node, após aprovação. A família 22 precisa de patch >=22.18 para o tsdown atual.

## D03 - Execução diagnóstica Nx

Aplicado somente aos processos: `NX_NO_CLOUD=true`, `NX_DAEMON=false`, `NX_TUI=false`, `CI=true` e pasta curta exclusiva `NX_SOCKET_DIR` sob o TEMP normal do usuário. Targets executados com `--skip-nx-cache`. Não se alterou nx.json/workflow. O sandbox possuía TEMP longo e rede isolada; comandos autorizados rodaram fora dele quando necessário. Tentativa inicial com `NX_CACHE_PROJECT_GRAPH=false` foi retirada porque impedia o executor de ler o grafo e fazia lint pular enforce-module-boundaries. Build e lint foram repetidos com sucesso real. Não desativar regras para obter verde. Ajuda/skills locais usados; Nx MCP não estava exposto nas ferramentas disponíveis.

## D04 - Documentar falhas antes da evolução

Aplicado: manter código e CI herdados intactos. A falha de formatação, o POST sem título, os alertas npm e a indisponibilidade Docker são resultados da auditoria, não justificativas para alterações funcionais nesta etapa. Não executar audit fix/force nem atualizar dependências em massa. Alternativa de corrigir imediatamente foi descartada pelo escopo. Próxima revisão deve priorizar validação de entrada, testes e triagem de vulnerabilidades conforme alcance real.

## D05 - Contagem conservadora e reproduzível

Aplicado: AST TypeScript em fontes rastreadas do produto, com 9 arquivos totais e 6 com lógica. Configs, testes, suporte, docs e script auditor ficam fora da contagem. Interfaces não contam como métodos e construtores/callbacks não contam. Proposta futura usa quatro novos arquivos de lógica, evitando depender de interpretação favorável sobre barrels/módulos. A origem de scaffold não é tratada como prova de código manual.

## D06 - Segurança das execuções locais

Aplicado: e2e e auditoria HTTP usaram portas livres exclusivas; API encerrada ao fim e portas fechadas verificadas. O teardown herdado usa killPort, portanto não foi executado na porta padrão potencialmente ocupada por terceiros. Nenhuma imagem/registry externo foi publicado, nenhum container alheio foi alterado. Dockerfile foi apenas inspecionado; build diagnóstico falhou por daemon ausente. Prune local foi testado como evidência adicional, sem afirmar validação Linux/Alpine.

## D07 - Actions do fork e revisão

Aplicado: Actions permanece desabilitado conforme estado herdado observado. Não reexecutar jobs conhecidos como falhos, não abrir PR, não fazer merge, não alterar pipeline. Pendente de etapa posterior aprovada: eliminar Cloud obrigatório, separar Commit/Aceitação/Lançamento, habilitar Actions e validar no fork. O start-ci-run anterior ao setup-node/npm ci usa CLI não fixado e falhou com 401; fix-ci não recuperou execução obrigatória.

## D08 - Fonte primária, modelo e apresentação

PDF oficial lido e renderizado integralmente; não copiado ao fork público. Modelo referenciado na p.2, Entregáveis 1: [Plano de Gerenciamento de Configuração](https://docs.google.com/document/d/1SzuuLHqmpD_LtYranE4kIlNmNLzDRQO5/edit). A tentativa de leitura pela ferramenta web não conseguiu acessar a página; isso não prova que o usuário não tenha acesso. Obter com a conta adequada na Etapa 6. Não inventar seções do modelo.

Exemplos de apoio da p.3: [Datasus](https://docs.google.com/document/d/1KuExCMc88oFbcw-Z99qPcN0bUbgR1GTI/edit) e [Wyllie College - RUP](https://docs.google.com/document/d/1yJqHf2Ry-4g-e49XPMpoy94Jdhux47Ruck0NJ1xkIFU/edit). Links identificados nas anotações do PDF; conteúdos não acessados. Links públicos foram reduzidos à forma canônica, sem parâmetros de identificação.

Planejar pitch de até 7 min em 09/12/2026 às 19h conforme atualização fornecida, com demonstração ao vivo e sem obrigatoriedade de apresentar PGC oralmente. Preservar PGC PDF e planejamento dos slides; dispensa de usar slides oralmente não prova dispensa de entregá-los. Pendente: confirmar exclusividade do projeto na turma com responsável/professor. Entrega no Canvas e aprovação final são externas e não foram simuladas.

## Decisões aguardando aprovação externa

Escopo funcional da Etapa 2; padrão Node/lockfile e correções de segurança; cenários e critérios dos testes; formato final dos três gates; habilitação de Actions; destino gratuito do deploy e uso de GHCR; modelo do PGC e política de releases; entrega de slides; exclusividade do projeto; qualquer merge na main. Este registro não autoriza a execução dessas etapas.

## Decisões da Etapa 02 - 02/12/2026

O prompt desta etapa aprovou a Etapa 01 e autorizou explicitamente a evolução funcional; as decisões anteriores permanecem como histórico de seu escopo.

- **D09 - Branch sucessiva:** feat/02-functional-expansion parte do commit aprovado aa80a7e, sem merge na main, PR, Actions ou push upstream. Autoria LuidiC preservada.
- **D10 - Validação central:** corpo unknown nas fronteiras, oito interfaces compartilhadas e validação runtime independente. Título 1-200 unidades UTF-16 após trim; campos não permitidos rejeitados também em criação. Atualização inteira validada antes de mutar; nenhum pacote de validação adicionado. Alternativa de nova biblioteca descartada por simplicidade.
- **D11 - Consultas:** q vazio significa coleção inteira filtrada; normalização de espaços/caixa sem remover acentos. q/status combináveis nos dois endpoints de coleção; parâmetros desconhecidos/repetidos rejeitados. Evita retorno silencioso quando o cliente usa filtro inválido.
- **D12 - Estado e referências:** único array; cópias defensivas rasas para contrato primitivo; IDs seguros positivos, 400 inválido/404 ausente. Complete/reopen usam update idempotente. Estatísticas calculadas por snapshot, sem contadores redundantes; percentual com duas casas e zero no vazio.
- **D13 - LF:** atributos de repositório/editor/Prettier, sem alterar Git global. Checkout físico normalizado, sem mudar conteúdo versionado do lockfile/workflow/Docker ou snapshots históricos. Commit puramente de formatação separado.
- **D14 - Segurança:** audits separados e caminhos npm explain confirmados. Crítico somente dev no snapshot atual; sem mudança de dependências. Alternativas compatíveis e migração major Nx descritas em 08, pendentes de aprovação específica. Não confundir versão raiz corrigida com cópia aninhada vulnerável.
- **D15 - Evidências:** script AST histórico intacto, contagem após staging, JSONs stage02 separados. Regressões essenciais em Jest e diagnóstico HTTP com asserções; cobertura integral e organização das três categorias ficam para a 03. Documentação 01/05 e evidências originais preservadas; 02/03/04 atualizados por apêndices.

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

Decisões: preservar SHA/run/attempt/digest como identidade; registrar label candidate real; propor1.0.0/tagv1.0.0 para auditoria futura. Isolar correção zlib/label no PR3, sem integrar. Gerenciamento coletivo sem atribuições individuais inventadas. PGC usa exatamente estrutura RUP; dados nominais somente em arquivos locais. Publicar conteúdo técnico e hashes, sem modelo original/PDF professor/credenciais/logs pessoais. Artifacts por14dias não equivalem a backup independente.

## Atualização — Etapa 07 (03/12/2026)

Os registros anteriores permanecem históricos. Software 1.0.0 validado na main `dca43bd1251d27f32999ffd1087c8c7a8ec26be2`, após integração autorizada do PR #3. Run47129723144/tentativa 1 aprovou os quatro jobs; digest, label e implantação conferidos. PGC 1.1 e materiais produzidos para revisão, sem aprovação acadêmica ou submissão.

Decisões: integrar somente PR3 no SHA autorizado; nova imagem por digest com label 1.0.0 e scan efetivo sem alertas, mantendo audit dev separado. Preservar PGC existente e backup, versão documental 1.1, responsabilidades coletivas e declaração correta de assistência IA. Omitir campos acadêmicos opcionais sem dados, manter exclusividade e detalhes não registrados da autorização no checklist externo. ZIP usa árvore versionada do head documental, sem .git/config ou privados; último run e SHA registrados fora do próprio commit. Demo por reexecução de PR controlado e histórico real de main, sem nova publicação ou mudança de código ao vivo.
