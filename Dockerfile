FROM node:22-slim

ENV NODE_ENV=production
ENV PORT=3043

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
  && npm cache clean --force \
  && rm -rf /root/.npm /root/.cache

COPY src ./src

USER node
EXPOSE 3043

CMD ["node", "src/index.js"]
