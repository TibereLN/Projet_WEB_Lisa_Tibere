# Projet WEB de Lisa & Tibère

## Présentation du projet

Nous avons réalisé un escape game sur le thème de la **Commune de Paris**

## Consignes de déploiement

1. Récuperer le projet en local : 
```sh
# Lancer ce script dans un terminal dans le dossier voulu
git clone https://github.com/TibereLN/Projet_WEB_Lisa_Tibere
```

2. Se connecter sur _pgadmin_ et lancer le script SQL : `./db/backup.sql`. Si ce script ne fonctionne pas, lancer le script : `./db/creation_et_remplissage_table_objets.sql`

3. Se connecter sur le _geoserver_ et importer le workspace : `./geoserver-workspaces`

4. Lancer le site web `http://localhost:1234/`

5. **Jouer au jeu !**

## Justification des choix techniques

### Implémentation de la base de données

Nous n'avons pas implémenté le même modèle conceptuel de données proposé dans le sujet, préférant faire notre propore implémentation. Etant donné le faible nombre d'objets que nous avions besoin pour notre jeu, nous n'avons pas définit de classe générale pour les différents types d'objets (bloqués par un code, bloqués par un objet, etc...) car nous avons un seul objet de ces types dans notre jeu. Nous avons simplement créer un programme qui gère chaque objet indépendamment de son type. Nous avons une fonction pour chaque interraction avec chaque objet différents. Lorsqu'on clique sur la carte, on détecte l'objet sur lequel on clique puis on passe dans un switch en fonction du nom de l'objet et chaque case gère l'appuie sur un des 5 objets. Ce code ne permets pas l'implémentation d'autres types d'objets du même type que ceux déjà présent mais est le plus simple considérant notre jeu.

Nous avons une fonction générale pour faire apparaître les objets sur la carte (où on passe en paramètres les attributs de l'objet contenu dans la base de données)

#### Table **objet**

Cette table contient plusieurs attributs :

1. **nom** : Le nom de l'objet, utile pour l'afficher dans les indices, savoir avec quel objet on intérragit lorsque l'on clique sur la carte. 

2. **geom** : Géométrie de l'objet, utile pour le positionner sur la carte lorsqu'on le créer.

3. **fichier_image** : Lien vers l'image de l'objet pour l'afficher sur la carte lorsqu'on le créer.

4. **niveau_zoom** : Niveau de zoom minimum à partir duquel l'objet apparaît lorsqu'on zoom sur la carte.



#### Table **joueur**

## Solution des énigmes 

L'objectif est de trouver un **Boulet de canon** et l'utiliser dans le **Canon** pour terminer le jeu. Plusieurs étapes sont nécessaires :

1. Cliquer sur **Louise Michel** située au _Château de Champs sur Marne_, elle donne un code.

2. Utiliser le code `1312` sur l'**Armurerie** située à _Bastille_, celle-ci libère le **Boulet de canon**, situé juste à côté.

3. Récupérer le **Boulet de canon**, celui-ci se place dans l'inventaire.

4. Aller voir le **Canon** situé à _Montmartre_ et cliquer dessus en ayant le **Boulet de canon** dans l'inventaire. Il libère le **Traité** situé juste à côté.

5. Cliquer sur le **Traité** pour finir le jeu, rentrer son nom pour être enregitrer dans la BDD.

## Informations sur la structure du Docker

Construit un environnement Docker avec Apache+PHP+Flight, Postgres/PostGIS, pgAdmin, GeoServer.

### Structure générale

L’environnement est composé de 5 services (définis dans `docker-compose.yml`) :

| Service                | Nom interne | Rôle                                    | Ports exposés (hôte:docker) | Volume principal                         |
| ---------------------- | ----------- | --------------------------------------- | --------------------------- | ---------------------------------------- |
| **Apache+PHP**         | web         | Serveur web pour application Flight PHP | `1234:80`                   | `./apache-php/src:/var/www/html`         |
| **PostgreSQL+PostGIS** | db          | Base de données spatiale                | `5432`                      | `pg_data:/var/lib/postgresql/data`       |
| **pgAdmin**            | pgadmin     | Interface web pour gérer Postgres       | `5050:80`                   | `pgadmin_data:/var/lib/pgadmin`          |
| **GeoServer**          | geoserver   | Serveur cartographique (WMS, WFS, WCS)  | `8080:8080`                 | `geoserver_data:/opt/geoserver/data_dir` |
| **GDAL**               | gdal        | Librairie de conversion de données géo  |                             | `./data:/data`

### Détails des services

#### Apache+PHP+Flight

- basé sur `./apache-php/Dockerfile`
- fichiers sources dans `./apache-php/src`
- http://localhost:1234

#### Postgres+PostGIS

- user: `postgres`, pass: `postgres`, base: `mydb`, port: `5432`
- exécute `./db/init.sql` au premier démarrage (contruit une table points, avec 3 points)

#### pgadmin

- user: `admin@admin.com`, pass: `admin`
- permet de se connecter à postgres si besoin (host `db`, port `5432`, user/pass, sans SSL)
- http://localhost:5050

#### GeoServer

- user: `admin`, pass: `geoserver`
- http://localhost:8080/geoserver

#### GDAL

- permet de faire des transformations de rasters ou vecteurs
- accède au dossier `./data`
- ouvrir un shell dans le conteneur: `docker compose run --rm -it gdal sh`
- exécuter des commandes GDAL

### Volumes & persistance

Les volumes Docker permettent de conserver les données même si le conteneur est supprimé et/ou relancé :

- un volume pour Apache+PHP (monté sur le dossier `./apache-php/src`)
- trois autres volumes Docker pour les données (attention, les données de ces volumes ne sont pas accessibles en local, voir «Sauvegarde» plus loin)
- un volume pour les données géospatiales (`./data`)

```yml
volumes:
  pg_data:
  pgadmin_data:
  geoserver_data:
```

- `pg_data` stocke la base PostGIS (schémas, données, utilisateurs)
- `pgadmin_data` stocke les données pgadmin (connexions)
- `geoserver_data` stocke la configuration GeoServer (workspaces)

### Commandes de base

```sh
# lance la stack Docker
docker compose up
docker compose up -d # en mode daemon

# arrête la stack
docker compose down
docker compose down -v # supprime en plus les volumes
```

### Sauvegarde

Pour récupérer en local les données de la BDD et de GeoServer, exécutez les scripts respectifs depuis la racine du projet

```sh
# Copie des workspaces GeoServer
# docker compose cp <container>:<from> <to>
docker compose cp geoserver:/opt/geoserver/data_dir/workspaces/. ./geoserver-workspaces/

# Export SQL de la base (dump)
docker compose exec -t db pg_dump --inserts -U postgres -d mydb > "./db/backup.sql"
```

- un dossier `./geoserver-workspaces` est créé pour les données des workspaces GeoServer
- un fichier `./db/backup.sql` est créé pour un dump de la BDD

API : Expliquez et justifiez votre implémentation dans le README