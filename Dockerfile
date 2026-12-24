FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.mjs"]
