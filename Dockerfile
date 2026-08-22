# node:22-slim, not alpine: alpine is musl-based, and better-sqlite3's
# prebuilt binaries are glibc-only, so musl guarantees a from-source compile.
FROM node:22-slim AS deps
WORKDIR /app
# better-sqlite3 is a native addon. It PREFERS a prebuilt binary, but there
# isn't one for every node/ABI combination — when the download misses, npm
# silently falls back to `node-gyp rebuild`, which needs a C++ toolchain that
# node:22-slim does not ship. Installing it here rather than hoping for the
# prebuilt: this stage is discarded, only node_modules is copied forward, so
# the toolchain never reaches the final image.
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-slim AS builder
WORKDIR /app
# Next.js's build step statically analyzes every API route by actually
# importing its module tree, which runs lib/auth/jwt-secrets.ts's top-level
# code — it throws immediately if these are unset. The real values only need
# to exist at container RUNTIME (they're supplied there via .env.local /
# env_file); these build-time values are throwaway placeholders, deliberately
# NOT the real secrets, since a build-arg gets baked into the image's layer
# history where anyone with the image could read it back out.
ARG JWT_ACCESS_SECRET=build-time-placeholder-unused-at-runtime
ARG JWT_REFRESH_SECRET=build-time-placeholder-unused-at-runtime
ENV JWT_ACCESS_SECRET=$JWT_ACCESS_SECRET
ENV JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts

EXPOSE 3000
CMD ["npm", "start"]
