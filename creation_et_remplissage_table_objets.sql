-- Active l'extension PostGIS si ce n'est pas déjà fait sur votre base
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE objets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom text NOT NULL,
    lon double precision,
    lat double precision,
    fichier_image text,
    niveau_zoom integer
);

INSERT INTO objets (nom, lon, lat, fichier_image, niveau_zoom)
VALUES 
    ('Canon', 2.3431236145340537, 48.88617843167782, 'canon.png', 10),
    ('Armurerie', 2.3691389324686254, 48.85317743642534, 'armurerie.png', 10),
    ('Louise Michel', 2.6041418545121138, 48.8532324587081, 'louise_michel.png', 10),
    ('Boulet', 2.369070386860893, 48.85304144989773, 'boulet.png', 10),
    ('Traité', 2.343104880857405, 48.8866959388633, 'traite.png', 10);

CREATE TABLE joueurs (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom text NOT NULL,
    score double precision NOT NULL
);

INSERT INTO joueurs (nom, score)
VALUES
    ('Lisa', 1);

