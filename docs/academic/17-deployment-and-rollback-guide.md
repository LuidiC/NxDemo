# 17 — Implantação, rollback e demonstração

## Destino e pré-requisitos

Destino principal: Docker local, sem hospedagem pública. Docker Desktop4.86.0, Engine/CLI29.7.2, Compose5.3.1, contexto desktop-linux, Linuxamd64. O daemon inicialmente não respondia; a instalação existente em AppData/Local/Programs/DockerDesktop foi iniciada normalmente. Não houve instalação, alteração invasiva de virtualização, prune, remoção de volumes ou intervenção em containers alheios. Containers de outros projetos foram inventariados e preservados. Espaço inicial livre aproximadamente39,4GB.

O guia operacional completo e multiplataforma está em [deploy/README.md](../../deploy/README.md). Scripts Node não dependem de shell específico. Recebem imagem por digest de registry ou ID local completo; tags mutáveis são recusadas. A recuperação de candidato verifica SHA256, configuração e camadas, carrega o TAR e apresenta a identidade local real.

## Operação

Baixe do run aprovado o artifact candidate, extraia em uma pasta, confira release.json e execute:

```sh
node deploy/load.cjs CAMINHO_DO_CANDIDATO
node deploy/deploy.cjs deploy --image sha256:ID_LOCAL_COMPLETO --port 3000
node deploy/smoke.cjs http://127.0.0.1:3000
node deploy/deploy.cjs status
node deploy/deploy.cjs restart
node deploy/deploy.cjs rollback
```

O estado versionado da entrega é registrado em arquivo local ignorado pelo Git. As evidências acadêmicas contêm resumos sem credenciais. A porta pode mudar; o bind permanece127.0.0.1. O container persistente padrão é nxdemo-tp1. Se a porta3000 pertencer a outro projeto, use outra porta, sem encerrar serviços externos.

O candidato é validado em porta dinâmica antes da troca. A imagem anterior e seu container são preservados; rollback requer versão anterior disponível. Se a substituição falhar, há tentativa de recuperação do container anterior. Não há blue-green, armazenamento persistente ou garantia contra falha externa de daemon/porta. Tarefas em memória desaparecem em restart, atualização ou rollback.

Os resultados de implantação, atualização, reinicialização, rollback e conflitos são registrados em evidence/stage05-deployment-evidence.json. Diferencie imagem de diagnóstico local, imagem candidata remota e publicação oficial: nenhuma equivale automaticamente à outra.

## Demonstração preliminar de sete minutos

Apresentação prevista09/12/2026 às19h. Preparar Docker e baixar a candidata antes da aula. Abrir diretamente repositório, PR e run aprovado; mostrar Commit, Aceitação, Release, testes, cobertura, auditoria e negativo. Mostrar publicação pulada em PR e explicar condição futura de push main. No terminal, mostrar docker ps, labels/identidade, health e smoke. Executar uma operação CRUD e explicar rollback/perda de dados em memória.

Usar histórico real da ferramenta quando o pipeline exceder a janela; não substituir por vídeo ou prints. A primeira execução CI em main levou163s. Tempos de Docker e smoke efetivamente medidos constam dos relatórios. Não foi realizada apresentação ao professor nem produzidos slides definitivos.

## Próxima autorização

Após revisão externa, integrar exclusivamente o PR da Etapa05 ao fork, acompanhar push main com os três estágios, confirmar publicação GHCR e digest real, recuperar a versão publicada e repetir implantação/health/smoke. Não criar tag definitiva1.0.0 ou GitHub Release antes dessa aprovação. PGC definitivo e entrega Canvas pertencem a etapas posteriores.

## Operações comprovadas nesta etapa

A imagem do run47111066804 foi baixada pelo plugin GitHub, ZIP e TAR verificados, carregada e implantada. Smoke10/10. Rollback retornou da imagem remota à imagem local anterior (IDs diferentes e verificáveis), com smoke10/10; a candidata remota foi posteriormente reimplantada. Uma imagem derivada com health propositalmente inválido foi recusada em2,965s, mantendo o container anterior saudável. Nenhuma imagem defeituosa foi publicada. Reinicialização e bloqueios de porta, propriedade, tag mutável, tentativa e checksum também foram executados. A recuperação automática após falha posterior à parada está implementada, mas não foi induzida uma corrida externa de porta para exercitá-la.
