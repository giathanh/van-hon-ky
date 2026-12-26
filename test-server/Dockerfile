FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable && apk add --no-cache curl ca-certificates
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
# Before the source, so the art is downloaded again only when the pinned release changes.
COPY scripts/assets.lock scripts/fetch-assets.sh scripts/
RUN FETCH_ONLY=public/assets sh scripts/fetch-assets.sh
COPY . .
# Only this image loses its limits: the game itself has no switch that could be left on in production.
RUN cp test-server/dev.ts src/server/dev.ts && node test-server/patch.mjs src/server && pnpm run build && pnpm prune --prod

FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist-server ./dist-server
COPY --from=build /app/db ./db
COPY --from=build /app/dist ./dist
COPY --from=build /app/test-server/start.mjs ./
USER node
EXPOSE 2567
HEALTHCHECK --interval=3s --timeout=3s --start-period=20s CMD wget -qO- http://127.0.0.1:2567/health || exit 1
CMD ["node", "start.mjs"]
