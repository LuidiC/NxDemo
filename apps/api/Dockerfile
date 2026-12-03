# Context prepared only from the previously verified application artifact.
FROM node:24.23.0-alpine3.24@sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c AS dependencies
RUN apk add --no-cache --upgrade busybox=1.37.0-r32 busybox-binsh=1.37.0-r32 ssl_client=1.37.0-r32 libcrypto3=3.5.10-r0 libssl3=3.5.10-r0 zlib=1.4-r0
WORKDIR /app
COPY app/ ./
COPY verify.cjs /verify.cjs
RUN node /verify.cjs verify /app \
    && npm ci --omit=dev --ignore-scripts \
    && npm cache clean --force

FROM node:24.23.0-alpine3.24@sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c AS runtime
RUN apk add --no-cache --upgrade busybox=1.37.0-r32 busybox-binsh=1.37.0-r32 ssl_client=1.37.0-r32 libcrypto3=3.5.10-r0 libssl3=3.5.10-r0 zlib=1.4-r0
ARG REVISION
ARG VERSION
ARG CREATED
ARG RUN_ID
ARG RUN_ATTEMPT
ARG ARTIFACT_HASH
LABEL org.opencontainers.image.source="https://github.com/LuidiC/NxDemo" \
      org.opencontainers.image.revision=$REVISION \
      org.opencontainers.image.version=$VERSION \
      org.opencontainers.image.created=$CREATED \
      org.opencontainers.image.description="NxDemo academic delivery of a verified application artifact" \
      io.github.luidic.nxdemo="true" \
      io.github.luidic.nxdemo.run=$RUN_ID \
      io.github.luidic.nxdemo.attempt=$RUN_ATTEMPT \
      io.github.luidic.nxdemo.artifact=$ARTIFACT_HASH \
      io.github.luidic.nxdemo.node="24.23.0"
WORKDIR /app
ENV NODE_ENV=production PORT=3000
# Package managers are unnecessary in the runtime image.
RUN rm -rf /usr/local/lib/node_modules/npm /opt/yarn* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=dependencies --chown=node:node /app/ ./
COPY --chown=node:node health.cjs /opt/nxdemo-health.cjs
USER node
EXPOSE 3000
HEALTHCHECK --interval=2s --timeout=3s --start-period=5s --retries=3 \
  CMD ["node", "/opt/nxdemo-health.cjs"]
CMD ["node", "main.cjs"]
