# Quem é o trouxa? — imagem de produção.
# Um único processo Node entrega as telas (dist/) e o tempo real (/socket.io/) na mesma porta.
# Rode UMA instância só: as salas ficam na memória.

# 1) Compila as telas.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Imagem final: só o servidor, as telas compiladas e as dependências de produção.
FROM node:24-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY servidor ./servidor
COPY compartilhado ./compartilhado
USER node
EXPOSE 3000
CMD ["node", "servidor/index.ts", "--producao"]
