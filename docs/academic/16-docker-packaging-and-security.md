# 16 — Docker e segurança

## Imagem e contexto

Dockerfile recebe somente o pacote compilado, seu manifesto e lockfile, verificador e health check. O contexto é criado em pasta nova por tools/release.cjs. A raiz do checkout não é contexto suportado. Não copia Git, credenciais, .env, node_modules local, testes ou documentação acadêmica. O sourcemap pertencente ao artefato aprovado é preservado; não introduz cópia adicional do código-fonte. A API fica limitada a loopback no host.

Dois estágios: dependências de produção com npm ci --omit=dev --ignore-scripts, e runtime sem npm/yarn. Não executa build TypeScript. Node24.23.0 oficial Alpine3.24 fixado pelo digest sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c. Usuário node, NODE_ENV=production, PORT=3000 configurável, EXPOSE3000, comando node main.cjs. Health usa o próprio Node, interval2s, timeout3s, start5s, retries3, validando HTTP200, status ok, timestamp e uptime. Implantação endurecida com filesystem read-only, /tmp temporário, cap-drop ALL e no-new-privileges.

## Auditoria e correções observadas

Trivy0.77.0 oficial, imagem aquasec/trivy fixada no digest sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36. Escaneia o próprio TAR exportado, sem montar socket Docker; scanner de vulnerabilidades e segredos. JSON integral preservado. A política rejeita qualquer HIGH/CRITICAL ou segredo; não usa ignore-unfixed nem lista de supressão. Exige resultado válido e compara o digest da configuração escaneada com o arquivo exportado.

A primeira base avaliada foi Node24.23.0 bookworm-slim fixada em sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f. Health, 10 smoke tests e integridade passaram, mas o scanner bloqueou31 resultados HIGH/CRITICAL (30altos/1crítico), incluindo PAM, util-linux, systemd, zlib e outros componentes do OS. A imagem não foi publicada nem implantada como versão aprovada. A auditoria inicial ocorreu após a execução; o fluxo foi corrigido para auditar antes de iniciar o candidato.

A alternativa Alpine reduziu os bloqueantes para7altos, com correções oficiais disponíveis: busybox, busybox-binsh e ssl_client 1.37.0-r32; libcrypto3 e libssl3 3.5.10-r0. Essas versões são fixadas no Dockerfile, sem atualização npm ou mudança do Node. A consulta apk policy confirmou sua disponibilidade. Os repositórios Alpine podem retirar versões antigas; se isso ocorrer o build falha e exige atualização revisada, não fallback silencioso. O digest da base e as versões OS devem ser revistos periodicamente com novo build, scanner e smoke.

O relatório inicial Alpine também expôs a diferença entre digest de manifesto do Docker Desktop e digest de configuração do Trivy. O gate recusou a comparação incorreta; a correção extrai e calcula a configuração real do TAR, sem tratar identidades diferentes como iguais.

## Escopos distintos

Alertas OS pertencem à distribuição Linux; alertas Node ao runtime; alertas npm de produção às bibliotecas presentes. A árvore completa da raiz contém34 alertas moderados históricos, principalmente ferramentas de desenvolvimento, que não são copiadas para a imagem. Zero alertas reportados não certifica segurança absoluta. O scanner tem cobertura e base temporal limitadas; não foram realizados exploits ou testes adversariais de proxy/TLS.

Resultados efetivamente observados de cada tentativa estão em evidence/stage05-image-security.json. Falhas anteriores são preservadas e não convertidas em aprovação. Publicação oficial permanece pendente de integração autorizada. Nenhum pacote GHCR teve visibilidade alterada.

Referências: [Dockerfile](https://docs.docker.com/reference/dockerfile/), [Trivy](https://trivy.dev/docs/latest/configuration/others/), [release oficial Trivy0.77.0](https://github.com/aquasecurity/trivy/releases/tag/v0.77.0).

## Resultado candidato observado

Após as correções, scanner reportou1MEDIUM e nenhum HIGH/CRITICAL/segredo. Residual OS: CVE-2026-4738, zlib1.3.2-r1, correção1.4-r0. O escopo node-pkg não reportou vulnerabilidades. Mitigações: usuário node, filesystem read-only, bind loopback e ausência de exposição pública; revisar a atualização residual antes do lançamento oficial. Localmente o Release corrigido levou117,034s e10smoke58ms. No run remoto47111066804, Release funcional levou45,553s; tempos de job incluem setup/upload. Health, correspondência dos arquivos, negativo e cleanup aprovados. Não se trata de prova de segurança absoluta.
