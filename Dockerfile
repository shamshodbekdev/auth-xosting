# syntax=docker/dockerfile:1.7
# Production image for this Next.js app.
#   docker build -t app --build-arg NEXT_PUBLIC_API_URL=https://api.xosting.net .
# NEXT_PUBLIC_* values are inlined at build time, so they are build arguments.
# Unset values fall back to the production defaults in the source.

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_AUTH_URL \
    NEXT_PUBLIC_DASHBOARD_URL \
    NEXT_PUBLIC_REDIRECT_ORIGINS \
    NEXT_PUBLIC_PANEL_URL \
    NEXT_PUBLIC_MANUAL_CARDS \
    NEXT_PUBLIC_TON_WALLET \
    NEXT_PUBLIC_HUMO_AUTO_CONFIRM \
    NEXT_PUBLIC_COMPANY_NAME \
    NEXT_PUBLIC_COMPANY_EMAIL \
    NEXT_PUBLIC_COMPANY_ADDRESS
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_AUTH_URL=$NEXT_PUBLIC_AUTH_URL \
    NEXT_PUBLIC_DASHBOARD_URL=$NEXT_PUBLIC_DASHBOARD_URL \
    NEXT_PUBLIC_REDIRECT_ORIGINS=$NEXT_PUBLIC_REDIRECT_ORIGINS \
    NEXT_PUBLIC_PANEL_URL=$NEXT_PUBLIC_PANEL_URL \
    NEXT_PUBLIC_MANUAL_CARDS=$NEXT_PUBLIC_MANUAL_CARDS \
    NEXT_PUBLIC_TON_WALLET=$NEXT_PUBLIC_TON_WALLET \
    NEXT_PUBLIC_HUMO_AUTO_CONFIRM=$NEXT_PUBLIC_HUMO_AUTO_CONFIRM \
    NEXT_PUBLIC_COMPANY_NAME=$NEXT_PUBLIC_COMPANY_NAME \
    NEXT_PUBLIC_COMPANY_EMAIL=$NEXT_PUBLIC_COMPANY_EMAIL \
    NEXT_PUBLIC_COMPANY_ADDRESS=$NEXT_PUBLIC_COMPANY_ADDRESS
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm prune --omit=dev --no-audit --no-fund

FROM node:${NODE_VERSION}-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/" || exit 1
CMD ["sh", "-c", "exec node_modules/.bin/next start -H 0.0.0.0 -p \"$PORT\""]
