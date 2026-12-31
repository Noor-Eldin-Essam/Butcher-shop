FROM node:24-slim AS base
# Prisma needs OpenSSL, which the slim image does not include
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# A new volume on /uploads starts with this folder's owner, so the server can write in it
RUN mkdir /uploads && chown node:node /app /uploads
ENV UPLOADS_DIR=/uploads
USER node
EXPOSE 4000
# Stops Prisma from checking for updates
ENV CHECKPOINT_DISABLE=1
# npm ci also generates the Prisma client, which needs the schema
COPY --chown=node:node package*.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma

# Development: all dependencies, restarts on change
FROM base AS dev
RUN npm ci
COPY --chown=node:node . .
CMD ["npm", "run", "dev"]

FROM dev AS build
RUN npm run build

# Production (default target): compiled JavaScript, no dev dependencies
FROM base AS production
ENV NODE_ENV=production
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# Migrations run first: if one fails, the server does not start
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node dist/index.js"]
