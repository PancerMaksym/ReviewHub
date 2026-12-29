FROM node:22-slim AS builder

WORKDIR /post

RUN corepack enable && \
    corepack prepare yarn@4.17.0 --activate

RUN mkdir -p apps/post-service

COPY package.json yarn.lock .yarnrc.yml nx.json tsconfig.base.json tsconfig.json ./

COPY apps/post-service/package.json apps/post-service/tsconfig.json apps/post-service/tsconfig.app.json apps/post-service

COPY .yarn ./.yarn
COPY libs ./libs
COPY apps/post-service ./apps/post-service

RUN yarn install

RUN yarn nx sync

RUN yarn nx build @review-hub/post-service

FROM node:22-slim

WORKDIR /post

COPY --from=builder /post/package.json ./
COPY --from=builder /post/node_modules ./node_modules
COPY --from=builder /post/apps/post-service/dist ./apps/post-service/dist
COPY --from=builder /post/libs/prisma/dist ./libs/prisma/dist
COPY --from=builder /post/libs/prisma/package.json ./libs/prisma/package.json

CMD ["node", "apps/post-service/dist/main.js"]
