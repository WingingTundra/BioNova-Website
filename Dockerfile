FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run lint && npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build /app /app
# Static assets must remain readable after the entrypoint drops root privileges.
RUN find /app/public /app/dist -type d -exec chmod 755 {} + \
    && find /app/public /app/dist -type f -exec chmod 644 {} +
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=45s CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
ENTRYPOINT ["node", "--import", "tsx", "scripts/docker-entry.ts"]
