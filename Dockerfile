FROM node:24-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/client/package.json apps/client/
COPY apps/api/package.json apps/api/
RUN npm ci
COPY apps/client apps/client
RUN npm run build -w apps/client

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/client/package.json apps/client/
COPY apps/api/package.json apps/api/
RUN npm ci --omit=dev -w apps/api
COPY apps/api apps/api
COPY --from=web /app/apps/client/dist apps/api/public
WORKDIR /app/apps/api
USER node
EXPOSE 3000
CMD ["node", "src/index.ts"]
