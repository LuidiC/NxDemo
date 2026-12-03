# Implantação Docker do NxDemo

Requer Node 24.23.0 e Docker com containers Linux. Não usa npm serve, não compila TypeScript e não expõe a API à rede por padrão. Dados são somente em memória: restart, atualização e rollback restauram os dados iniciais.

## Recuperar a imagem candidata aprovada

No PR, abra a execução aprovada e baixe o artifact `candidate-<checkout>-<run>-<attempt>`. Extraia `image.tar`, `SHA256SUMS` e `release.json` em uma pasta. Confirme no GitHub o run e o SHA de origem antes de usar arquivos recebidos. O checksum detecta corrupção; não autentica um remetente desconhecido.

```powershell
node deploy/load.cjs C:/caminho/candidate
node deploy/deploy.cjs deploy --image sha256:ID_COMPLETO --port 3000
node deploy/smoke.cjs http://127.0.0.1:3000
node deploy/deploy.cjs status
```

`load.cjs` exige relatório aprovado, confere o SHA256 do TAR, executa docker load e confirma o ID real. Use o ID completo mostrado pelo relatório, não o hash do arquivo TAR.

Após publicação oficial autorizada, também será possível:

```sh
node deploy/deploy.cjs deploy --image ghcr.io/luidic/nxdemo@sha256:DIGEST_DO_REGISTRY --port 3000
```

A referência GHCR por digest provoca pull. Um ID local completo usa uma imagem já carregada. Tags mutáveis são recusadas. A disponibilidade de pull do GHCR dependerá das permissões reais do pacote; este script não cria tokens nem altera visibilidade.

## Parâmetros e segurança

Comandos: `deploy`, `status`, `restart`, `rollback`. Parâmetros: `--image`, `--port` (3000), `--name` (`nxdemo-tp1`) e `--state` (`deploy/deployment-state.json`). O diretório do arquivo de estado deve existir. Escolha uma porta livre entre 1024 e 65535.

O bind é sempre 127.0.0.1. O script verifica Docker, identidade imutável, labels de procedência, propriedade do container e conflitos de porta. Não encerra processos externos. Um container homônimo sem a label do projeto causa falha. A API executa como node, sem capabilities adicionais, com filesystem somente leitura e /tmp temporário.

O candidato passa por readiness em porta dinâmica antes de substituir o container atual. A versão anterior é parada e preservada com nome próprio. O script registra ID do container, ID da imagem, labels, URL, saúde e versão anterior. Falhas retornam código diferente de zero. Não armazena credenciais no estado.

## Atualização, reinicialização e rollback

```sh
node deploy/deploy.cjs deploy --image sha256:NOVO_ID_COMPLETO --port 3000
node deploy/deploy.cjs restart
node deploy/deploy.cjs rollback
node deploy/smoke.cjs http://127.0.0.1:3000
```

Rollback requer uma implantação anterior registrada e sua imagem disponível. Cria um container usando o ID anterior e valida a saúde; não recupera tarefas em memória. Não apague a imagem anterior antes da revisão. Containers anteriores são preservados, sem limpeza global ou remoção de volumes.

Se o candidato falhar, a implantação atual continua em execução. Se a falha ocorrer após a parada, o script tenta restaurar nome e execução do container anterior. Um conflito externo de porta pode impedir essa recuperação; o erro é propagado, sem encerrar o processo concorrente.

## Construção local para diagnóstico

```sh
npm ci
npx nx run api:prune --configuration=production --skip-nx-cache
npm run artifact:pack -- CAMINHO_NOVO_DO_PACOTE
```

Defina `API_ARTIFACT_DIR` para esse pacote e `RELEASE_REPORT_DIR` para uma pasta nova, então execute `node tools/release.cjs`. O script prepara o contexto mínimo, constrói, exporta, audita com Trivy fixado por digest, verifica o container, executa os 10 smoke tests, demonstra falha de health e faz cleanup. A auditoria exige zero HIGH/CRITICAL e zero segredos, sem ignore-unfixed. Imagens bloqueadas não devem ser implantadas.

O Dockerfile não aceita a raiz do checkout como contexto. Recebe apenas app/, Dockerfile, health.cjs e verify.cjs preparados pelo script. A imagem local de diagnóstico deve ser distinguida da imagem exportada pelo runner; para a demonstração, prefira a candidata do run aprovado.

## Troubleshooting

- Daemon indisponível: inicie o Docker Desktop e confirme `docker info` com OSType linux.
- Porta ocupada: escolha outra porta; não finalize processos alheios.
- Health inválido: consulte `docker logs NOME` e `docker inspect NOME`; não ignore o gate.
- Checksum divergente: descarte a transferência e baixe novamente do run aprovado.
- Vulnerabilidade bloqueante: inspecione trivy.json e atualize a base compatível após revisão; não desative a auditoria.
- Artifact expirado: a retenção é 14 dias. Reexecute o pipeline e use os identificadores da nova tentativa.

Publicação no GHCR e lançamento oficial em push main aguardam integração autorizada da Etapa 05. Runner GitHub é temporário; a implantação local Docker é o destino da demonstração.
