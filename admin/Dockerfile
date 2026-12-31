FROM node:24-slim AS base
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package*.json ./
RUN npm ci
COPY --chown=node:node . .

# Development: Vite dev server
FROM base AS dev
EXPOSE 5174
CMD ["npm", "run", "dev", "--", "--host"]

FROM base AS build
RUN npm run build

# Production (default target): static files served by nginx
FROM nginx:stable-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
