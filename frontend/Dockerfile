# Étape de construction
FROM node:16-alpine as build

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier les fichiers de l'application
COPY . .

# Construire l'application (si nécessaire)
# RUN npm run build

# Étape de production
FROM node:16-alpine

# Installer les dépendances système nécessaires
RUN apk add --no-cache tini

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers package.json et package-lock.json
COPY package*.json ./

# Installer uniquement les dépendances de production
RUN npm install --only=production

# Copier les fichiers de l'application depuis l'étape de construction
COPY --from=build /app .

# Exposer le port 3000
EXPOSE 3000

# Utiliser tini comme point d'entrée pour une meilleure gestion des signaux
ENTRYPOINT ["/sbin/tini", "--"]

# Commande pour démarrer le serveur
CMD ["node", "server.js"]
