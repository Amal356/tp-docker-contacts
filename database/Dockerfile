# Utiliser l'image officielle de MySQL
FROM mysql:8.0

# Définir les variables d'environnement pour MySQL
ENV MYSQL_ROOT_PASSWORD=password
ENV MYSQL_DATABASE=contacts_db
ENV MYSQL_USER=user
ENV MYSQL_PASSWORD=password

# Copier le script d'initialisation
COPY init.sql /docker-entrypoint-initdb.d/

# Exposer le port MySQL par défaut
EXPOSE 3306

# Utiliser le script d'entrée par défaut de l'image MySQL
CMD ["mysqld"]
