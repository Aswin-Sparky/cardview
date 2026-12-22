# Deployment & Self-Hosting Guide

## Vercel (Recommended)

`vercel.json` is preconfigured to bundle `fonts/**` alongside `api/index.ts` and rewrite `/api/*` to the Hono Fetch handler.

```bash
npm install
npm run deploy:prod
```

## Standalone Node.js / Docker

```bash
npm ci
npm run build
PORT=3000 npm start
```

Minimal Dockerfile example:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/fonts ./fonts
COPY --from=build /app/package*.json ./
RUN npm ci --omit=dev
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

## Cloudflare Workers

`src/api/app.ts` uses **Hono** and Web Standard `Request`/`Response` APIs with no mandatory Node-only dependencies for core rendering (font filesystem loading degrades gracefully to system stacks). Export `app` as the Worker default handler with `nodejs_compat` disabled or enabled.
