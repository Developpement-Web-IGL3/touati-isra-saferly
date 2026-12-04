# ---------- Étape 1 : compilation de l'application Angular (Node.js) ----------
FROM node:22-alpine AS build
WORKDIR /app

# On installe d'abord les dépendances (meilleur cache Docker)
COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build -- --configuration production

# ---------- Étape 2 : service des fichiers statiques (Nginx) ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/saferly/browser /usr/share/nginx/html
EXPOSE 80
