FROM node:26-alpine AS base

ARG PNPM_VERSION=10.29.3

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

WORKDIR /app

RUN npm install --global pnpm@${PNPM_VERSION}

FROM base AS prod-deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --prod --frozen-lockfile

FROM base AS builder

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm run build

FROM node:26-alpine AS runner

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/drizzle ./drizzle
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/src/modules/identity/infrastructure/mail/templates ./src/modules/identity/infrastructure/mail/templates
COPY --from=builder --chown=node:node /app/src/shared/infrastructure/mail/templates ./src/shared/infrastructure/mail/templates

USER node

EXPOSE 3000

CMD ["node", "dist/main"]
