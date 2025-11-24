# TP Docker - Gestion de Contacts

## Description du projet

Application web de gestion de contacts permettant de saisir un nom et un email, puis d'afficher la liste des contacts enregistrés. L'application est décomposée en deux conteneurs :

- **Conteneur Frontend** : Interface web (HTML/CSS/JavaScript) avec serveur Node.js/Express
- **Conteneur Base de données** : MySQL 8.0

## Structure du projet

```
tp-docker-contacts/
├── frontend/
│   ├── Dockerfile
│   ├── server.js
│   ├── package.json
│   └── public/
│       ├── index.html
│       ├── app.js
│       └── style.css
├── database/
│   ├── Dockerfile
│   └── init.sql
├── docker-compose.yml
├── commandes.txt
└── README.md
```

## Technologies utilisées

- **Frontend** : HTML5, CSS3, JavaScript (Vanilla)
- **Backend** : Node.js, Express.js
- **Base de données** : MySQL 8.0
- **Containerisation** : Docker, Docker Compose

## Installation et utilisation

### Méthode 1 : Approche manuelle (sans Docker Compose)

Voir le fichier `commandes.txt` pour toutes les commandes détaillées.

#### Étapes rapides :

1. **Construire les images** :
   ```bash
   docker build -t contacts-frontend:latest ./frontend
   docker build -t contacts-db:latest ./database
   ```

2. **Créer le réseau** :
   ```bash
   docker network create contacts-network
   ```

3. **Lancer la base de données** :
   ```bash
   docker run -d --name contacts-db --network contacts-network -p 3306:3306 \
     -e MYSQL_ROOT_PASSWORD=password \
     -e MYSQL_DATABASE=contacts_db \
     -e MYSQL_USER=user \
     -e MYSQL_PASSWORD=password \
     -v db_data:/var/lib/mysql \
     contacts-db:latest
   ```

4. **Lancer le frontend** :
   ```bash
   docker run -d --name contacts-frontend --network contacts-network -p 3000:3000 \
     -e DB_HOST=contacts-db \
     -e DB_USER=user \
     -e DB_PASSWORD=password \
     -e DB_NAME=contacts_db \
     contacts-frontend:latest
   ```

5. **Accéder à l'application** :
   Ouvrir http://localhost:3000 dans votre navigateur

### Méthode 2 : Avec Docker Compose (recommandé)

```bash
# Démarrer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter tous les services
docker-compose down
```

## Fonctionnalités

- ✅ Ajouter un nouveau contact (nom et email)
- ✅ Afficher la liste de tous les contacts
- ✅ Supprimer un contact
- ✅ Validation des emails (format et unicité)
- ✅ Interface utilisateur moderne et responsive

## API Endpoints

- `GET /contacts` - Récupérer tous les contacts
- `POST /contacts` - Ajouter un nouveau contact
- `DELETE /contacts/:id` - Supprimer un contact

## Configuration

### Variables d'environnement

**Frontend** :
- `PORT` : Port du serveur (défaut: 3000)
- `DB_HOST` : Adresse de la base de données (défaut: db)
- `DB_USER` : Utilisateur MySQL (défaut: user)
- `DB_PASSWORD` : Mot de passe MySQL (défaut: password)
- `DB_NAME` : Nom de la base de données (défaut: contacts_db)
- `DB_PORT` : Port MySQL (défaut: 3306)

**Base de données** :
- `MYSQL_ROOT_PASSWORD` : Mot de passe root MySQL
- `MYSQL_DATABASE` : Nom de la base de données à créer
- `MYSQL_USER` : Utilisateur MySQL à créer
- `MYSQL_PASSWORD` : Mot de passe de l'utilisateur

## Réponses aux questions de réflexion

### 1. Combien de commandes avez-vous dû exécuter pour lancer l'application complète ?

**Réponse** : Pour lancer l'application complète en mode manuel, il faut exécuter au minimum **6 commandes** :
1. Build de l'image frontend
2. Build de l'image base de données
3. Création du réseau
4. Lancement du conteneur base de données
5. Lancement du conteneur frontend
6. Vérification (docker ps)

En réalité, avec les options et configurations, cela peut monter à **8-10 commandes** si on inclut les vérifications et les tests de connexion.

### 2. Qu'arrive-t-il si vous redémarrez votre machine ?

**Réponse** :
- ❌ **Les conteneurs ne redémarrent pas automatiquement** avec l'approche manuelle (sauf si on utilise `--restart=always`)
- ⚠️ **Ordre de redémarrage important** : Il faut d'abord démarrer la base de données, attendre qu'elle soit prête, puis démarrer le frontend
- 🔄 **Avec Docker Compose** : On peut utiliser `restart: unless-stopped` dans le docker-compose.yml pour gérer automatiquement le redémarrage

**Ordre de redémarrage manuel** :
```bash
docker start contacts-db
# Attendre quelques secondes
docker start contacts-frontend
```

### 3. Comment gérer les dépendances entre conteneurs ?

**Réponse** :
- ⏳ **Problème** : Le frontend peut démarrer avant que la base de données soit prête, causant des erreurs de connexion
- ✅ **Solutions** :
  - **Approche manuelle** : Attendre manuellement ou utiliser un script de retry dans le code (comme dans server.js avec setTimeout)
  - **Docker Compose** : Utiliser `depends_on` avec `condition: service_healthy` et un `healthcheck` pour la base de données
  - **Scripts d'attente** : Utiliser des outils comme `wait-for-it` ou `dockerize`

### 4. Que se passe-t-il si vous devez partager ce projet avec un collègue ?

**Réponse** :
- 📝 **Instructions nécessaires** : Il faut fournir un document détaillé avec toutes les commandes à exécuter dans l'ordre
- ⚠️ **Risques d'erreurs** : Facile de se tromper dans l'ordre, oublier une variable d'environnement, ou mal configurer le réseau
- ✅ **Avec Docker Compose** : Il suffit de partager le fichier `docker-compose.yml` et d'exécuter `docker-compose up -d`
- 📦 **Avantage Docker Compose** : Configuration versionnée, reproductible, et facile à partager

**Instructions à fournir manuellement** :
1. Installer Docker
2. Cloner le projet
3. Exécuter les 6-10 commandes dans l'ordre
4. Configurer les variables d'environnement correctement
5. Vérifier que les ports ne sont pas déjà utilisés

### 5. Comment gérer les volumes pour la persistance des données ?

**Réponse** :
- 💾 **Problème** : Sans volume, toutes les données sont perdues à la suppression du conteneur
- ✅ **Solution** : Utiliser des volumes Docker nommés ou bind mounts
- 📌 **Approche manuelle** : 
  ```bash
  docker run -v db_data:/var/lib/mysql ...
  ```
- 📌 **Docker Compose** : Définition dans la section `volumes` du fichier YAML
- 🔒 **Avantage volumes nommés** : Gérés par Docker, persistance garantie même après suppression des conteneurs

### 6. Listez toutes les difficultés que vous avez rencontrées

**Réponse** :

1. **Gestion de l'ordre de démarrage** :
   - Le frontend démarre avant que la base soit prête
   - Nécessité d'implémenter un mécanisme de retry dans le code

2. **Configuration réseau** :
   - Oublier de créer le réseau ou de connecter les conteneurs
   - Utilisation des noms de conteneurs pour la résolution DNS

3. **Variables d'environnement** :
   - Facile d'oublier une variable ou de se tromper dans la valeur
   - Pas de validation centralisée

4. **Gestion des ports** :
   - Risque de conflit si un port est déjà utilisé
   - Nécessité de vérifier manuellement

5. **Persistance des données** :
   - Oublier de créer un volume = perte de données
   - Gestion manuelle des volumes

6. **Débogage** :
   - Difficile de comprendre pourquoi un conteneur ne démarre pas
   - Nécessité de consulter les logs manuellement pour chaque conteneur

7. **Reproductibilité** :
   - Difficile de reproduire exactement la même configuration
   - Dépend de l'ordre d'exécution des commandes

8. **Maintenance** :
   - Arrêt/redémarrage nécessite plusieurs commandes
   - Pas de gestion centralisée de l'état des services

9. **Partage du projet** :
   - Instructions longues et sujettes à erreurs
   - Chaque développeur doit exécuter les mêmes commandes

10. **Scalabilité** :
    - Ajouter un nouveau service nécessite de nouvelles commandes
    - Complexité croît rapidement avec le nombre de conteneurs

## Comparaison des approches

| Critère | Approche manuelle | Docker Compose |
|---------|-------------------|----------------|
| **Nombre de commandes** | 6-10 commandes | 1-2 commandes |
| **Gestion du réseau** | Manuelle (création et connexion) | Automatique (défini dans YAML) |
| **Partage du projet** | Instructions longues | Fichier YAML versionné |
| **Ordre de démarrage** | Manuel ou scripts custom | `depends_on` avec healthcheck |
| **Maintenance** | Plusieurs commandes | `docker-compose up/down` |
| **Variables d'env** | Passées ligne par ligne | Centralisées dans YAML |
| **Volumes** | Création manuelle | Définis dans YAML |
| **Reproductibilité** | Difficile | Excellente |
| **Débogage** | Logs séparés | Logs unifiés |
| **Scalabilité** | Complexité croissante | Facile d'ajouter des services |

## Conclusion

Ce TP démontre clairement les avantages de Docker Compose pour la gestion de conteneurs multiples :

- ✅ **Simplicité** : Une seule commande pour tout démarrer
- ✅ **Reproductibilité** : Configuration versionnée et partageable
- ✅ **Maintenance** : Gestion centralisée de tous les services
- ✅ **Fiabilité** : Gestion automatique des dépendances et de l'ordre de démarrage

L'approche manuelle reste utile pour comprendre le fonctionnement interne de Docker, mais Docker Compose est l'outil recommandé pour les projets réels.

## Auteur

TP réalisé dans le cadre d'un cours sur Docker et la containerisation.

## Licence

Ce projet est à des fins éducatives.

