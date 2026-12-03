-- Active l'extension PostGIS si ce n'est pas déjà fait sur votre base
CREATE EXTENSION IF NOT EXISTS postgis;

-- Création de la table
CREATE TABLE objets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom text NOT NULL,
    geom geometry(Point, 4326),
    lien_icone text,
    niveau_zoom integer
);

-- Création d'un index spatial (recommandé pour la rapidité d'affichage sur une carte)
CREATE INDEX idx_objets_geom ON objets USING GIST (geom);

INSERT INTO objets (nom, geom, lien_icone, niveau_zoom)
VALUES 
    ('Canon', ST_SetSRID(ST_MakePoint(2.3431236145340537, 48.88617843167782), 4326), 'canon.png', 10),
    ('Armurerie', ST_SetSRID(ST_MakePoint(2.3691389324686254, 48.85317743642534), 4326), 'armurerie.png', 10),
    ('Louise Michel', ST_SetSRID(ST_MakePoint(2.6041418545121138, 48.85323245870816), 4326), 'louise_michel.png', 10),
    ('Boulet', ST_SetSRID(ST_MakePoint(2.369070386860893, 48.85304144989773), 4326), 'boulet.png', 10),
    ('Traité', ST_SetSRID(ST_MakePoint(2.343104880857405, 48.8866959388633), 4326), 'traite.png', 10);



