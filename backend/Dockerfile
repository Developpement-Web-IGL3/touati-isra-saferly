# Image de l'API Saferly (Node.js + Express)
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# On installe d'abord les dépendances (meilleur cache Docker)
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY src ./src
COPY db ./db

# On n'exécute pas l'application en root
USER node

EXPOSE 5000
CMD ["node", "src/server.js"]
