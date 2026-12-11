CREATE EXTENSION IF NOT EXISTS postgis;

---------------------------- Création de la table d'objets à trouver ----------------------
CREATE TABLE objets (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom text NOT NULL,
    geom geometry(Point, 4326),
    fichier_image text,
    niveau_zoom integer
);

INSERT INTO objets (nom, geom, fichier_image, niveau_zoom)
VALUES 
  ('Canon', ST_SetSRID(ST_MakePoint(2.3431236145340537, 48.88617843167782), 4326), 'canon.png', 10),
  ('Armurerie', ST_SetSRID(ST_MakePoint(2.3691389324686254, 48.85317743642534), 4326), 'armurerie.png', 10),
  ('Louise Michel', ST_SetSRID(ST_MakePoint(2.6041418545121138, 48.8532324587081), 4326), 'louise_michel.png', 10),
  ('Boulet', ST_SetSRID(ST_MakePoint(2.369070386860893, 48.85304144989773), 4326), 'boulet.png', 10),
  ('Traité', ST_SetSRID(ST_MakePoint(2.343104880857405, 48.8866959388633), 4326), 'traite.png', 10);


--------------------------- Création de la liste de joueur pour le Wall of Fame ----------------------
CREATE TABLE joueurs (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom text NOT NULL,
    score double precision NOT NULL
);

INSERT INTO joueurs (nom, score)
VALUES
    ('Tibère', 1);

