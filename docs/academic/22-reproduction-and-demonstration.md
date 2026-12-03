# Reprodução, empacotamento e demonstração

## Fonte e versões

Software validado: `dca43bd1251d27f32999ffd1087c8c7a8ec26be2`, entrega OCI 1.0.0. Documentação candidata: head atualizado do PR #4, ainda não integrado. O manifesto local da entrega registra o SHA exato do ZIP acadêmico; esse identificador não é inserido recursivamente no próprio commit.

## Reproduzir a partir do ZIP do repositório

Extrair `NxDemo_Repositorio_Completo.zip` em pasta independente e abrir PowerShell em `NxDemo/`. O pacote contém todos os arquivos versionados do head selecionado, incluindo configurações ocultas, sem .git/config, node_modules, caches, builds, .env, credenciais, estado local ou documentos privados. Histórico/autoria permanecem rastreáveis pelo fork e SHA; não se copia a pasta .git indiscriminadamente.

```powershell
node --version
npm --version
$env:NX_NO_CLOUD = 'true'
$env:NX_DAEMON = 'false'
$env:NX_TUI = 'false'
npm ci
npm exec -- nx build api --skip-nx-cache
npm run test:unit
npm run test:integration
npm run test:acceptance
```

Node 24.23.0 e npm 11.21.3 são as referências. Nx pode precisar de TEMP normal e caminho curto para sockets no Windows. Usar as variáveis somente no processo. O relatório de reprodução independente fica no manifesto local, associado ao SHA selecionado. ZIP é candidato para revisão, não substitui a regeneração após integração documental na Etapa 08.

## Pacote de implantação

`NxDemo_Script_de_Implantacao.zip` disponibiliza efetivamente `deploy/*.cjs`, auxiliares relativos, Dockerfile, workflow e ferramentas. Deploy local por digest/TAR usa Node nativo, Docker CLI e tar para o carregador, sem npm install. O CI completo exige o ZIP do repositório com fontes/configurações/lockfile. A extração independente, carregamento do TAR e deploy isolado 3106 passaram por health e 10 smoke; somente o container próprio de teste foi removido.

```powershell
$digest = 'sha256:b8c1c2bf89e29951888b7d6383982db166a478d29cfe5a4f8a20c3c38a84f649'
$imagem = 'ghcr.io/luidic/nxdemo@' + $digest
node deploy/deploy.cjs status
Invoke-RestMethod http://127.0.0.1:3105/api/health
node deploy/smoke.cjs http://127.0.0.1:3105
```

## Disparo controlado e evidência ao vivo

Reexecutar **todos os jobs** de um run `pull_request` conferido, sem criar novo gatilho ou modificar a main. Conferir evento e head antes do disparo. Identificar a nova tentativa em andamento e consultar em outra aba o [run anterior completo da main](https://github.com/LuidiC/NxDemo/actions/runs/47129723144). Publish é corretamente skipped em PR. A janela anterior de 227 s é observação, não promessa de duração futura.

Demonstrar workflow, testes/cobertura, pacote, imagem e GHCR diretamente nas ferramentas, além de requisições reais ao container já saudável. O [roteiro PowerShell](scripts/stage07-demonstration.ps1) usa ID retornado pela criação e limpa apenas a tarefa criada. Validado também o CRUD manual, sem ID fixo e sem alterar tarefas alheias.

## Contingência e limites

Se o pipeline demorar, mostrar progresso atual e execução anterior identificada. Falha remota/internet: preservar API, imagem e relatórios reais locais, declarar indisponibilidade e não simular demonstração remota. Docker/porta: conferir daemon e disponibilidade antecipadamente, sem encerrar processos externos. GHCR: imagem já recuperada ou TAR verificado do mesmo run/tentativa. Porta alternativa 3106 validada com nome/estado próprios. Não executar rollback durante a fala se comprometer estabilidade ou tempo; os dados em memória reiniciam.

Vídeos/capturas não substituem a demonstração exigida. Roteiro e contingência completos, slides e documentos acadêmicos ficam nos entregáveis privados. Apresentação, ensaio oral coletivo e Canvas continuam futuros. Tag/release e integração do PR #4 somente após auditoria e autorização da Etapa 08.
