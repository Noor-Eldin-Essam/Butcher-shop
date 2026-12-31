FROM node:24-slim AS base
WORKDIR /app
RUN chown node:node /app
USER node
EXPOSE 4000
COPY --chown=node:node package*.json ./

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
CMD ["node", "dist/index.js"]
