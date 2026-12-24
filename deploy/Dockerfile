# The whole live game in one small image: the built page and the server (server/index.mjs), which has no
# dependencies. It answers /healthz with the build. Runs on the hub (deploy/hub/, docs/deploy.md);
# .github/workflows/deploy.yml builds it on every merge to main.
#
# Try it from the repo root:
#   docker build -f deploy/Dockerfile --build-arg BUILD_ID=$(git rev-parse --short=7 HEAD) -t eruption-day .
#   docker run --rm -p 8080:8080 eruption-day        then open http://localhost:8080

FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG BUILD_ID=dev
ENV VITE_BUILD_ID=${BUILD_ID}
RUN npm run build

FROM node:22-slim
WORKDIR /app
COPY --from=build /app/server ./server
COPY --from=build /app/dist ./dist
ARG BUILD_ID=dev
ENV NODE_ENV=production PORT=8080 DIST_DIR=/app/dist DATA_DIR=/app/data BUILD_ID=${BUILD_ID}
# Notes are kept in /app/data/feedback.json. On the hub that's the eruption-day-data volume, which outlives
# deploys. A new empty volume takes this folder's owner, so the node user can write to it.
RUN mkdir -p /app/data && chown node:node /app/data
EXPOSE 8080
USER node
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://localhost:8080/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server/index.mjs"]
