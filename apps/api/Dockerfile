FROM node:24-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /app

# ── Production dependencies (only API + workspace deps) ──────────────────────
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/db/package.json       packages/db/
COPY packages/db/prisma             packages/db/prisma/
COPY packages/types/package.json    packages/types/
COPY packages/dota-api/package.json packages/dota-api/
COPY apps/api/package.json          apps/api/
COPY apps/web/package.json          apps/web/
RUN pnpm install --frozen-lockfile --prod --filter @dota-replay/api...

# ── Generate Prisma client ────────────────────────────────────────────────────
FROM prod-deps AS generated
RUN apk add --no-cache openssl
COPY packages/db/src packages/db/src/
RUN pnpm --filter @dota-replay/db exec prisma generate

# ── Runtime image ───────────────────────────────────────────────────────────────
FROM node:24-alpine AS runner
ENV NODE_ENV=production
RUN apk upgrade --no-cache && apk add --no-cache openssl \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /root/.cache/node/corepack
COPY --from=generated /app/node_modules ./node_modules
COPY --from=generated /app/packages/db/node_modules ./packages/db/node_modules/
COPY --from=generated /app/packages/dota-api/node_modules ./packages/dota-api/node_modules/
COPY --from=generated /app/apps/api/node_modules ./apps/api/node_modules/
COPY packages ./packages
COPY apps/api/src ./apps/api/src
COPY apps/api/package.json ./apps/api/
EXPOSE 3001
CMD ["apps/api/node_modules/.bin/tsx", "apps/api/src/index.ts"]

# ── Migrate image (prisma migrate deploy) ──────────────────────────────────────
FROM node:24-alpine AS prisma
WORKDIR /app
RUN apk upgrade --no-cache && apk add --no-cache openssl \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /root/.cache/node/corepack
COPY --from=generated /app/node_modules ./node_modules
COPY --from=generated /app/packages/db/node_modules ./packages/db/node_modules/
COPY --from=generated /app/packages/dota-api/node_modules ./packages/dota-api/node_modules/
COPY --from=generated /app/apps/api/node_modules ./apps/api/node_modules/
COPY packages/db ./packages/db
