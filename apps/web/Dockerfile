FROM node:24-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /app

# ── Install dependencies ────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/types/package.json packages/types/
COPY apps/web/package.json       apps/web/
# api placeholder
COPY apps/api/package.json       apps/api/
COPY packages/db/package.json    packages/db/
COPY packages/dota-api/package.json packages/dota-api/
RUN pnpm install --frozen-lockfile

# ── Build Next.js ───────────────────────────────────────────────────────────────
FROM base AS builder
ENV NODE_OPTIONS="--max-old-space-size=3072"
COPY --from=deps /app/node_modules          ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY packages/types ./packages/types
COPY apps/web       ./apps/web
# NEXT_PUBLIC_API_URL is embedded at build time — browser calls this URL directly
ARG NEXT_PUBLIC_API_URL=http://localhost:3001
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN pnpm --filter @dota-replay/web build

# ── Runtime image (standalone) ──────────────────────────────────────────────────
FROM node:24-alpine AS runner
RUN apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /root/.cache/node/corepack
ENV NODE_ENV=production
WORKDIR /app

COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static     ./apps/web/.next/static
COPY --from=builder /app/apps/web/public           ./apps/web/public

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# El layout del standalone depende de outputFileTracingRoot: server.js puede
# quedar en /app o en /app/apps/web. Detectamos cuál existe.
CMD ["sh", "-c", "if [ -f apps/web/server.js ]; then exec node apps/web/server.js; else exec node server.js; fi"]
