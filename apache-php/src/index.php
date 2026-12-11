<?php

/*Session*/
session_start();

require 'flight/autoload.php';

//Connexion à la base de données POSTGRES
include('bdd.php');

//Empêche flight de gérer les erreurs, laisse le serveur Apache/PHP le faire
Flight::set('flight.handle_errors', false);

Flight::route('/', function() {
    Flight::render('accueil');
});

Flight::route('GET /api/objets', function () {
    // Récupération du lien de connexion à la base de données POSTGRES
    $link = Flight::get('db');
    // Si un identifiant est fourni dans l'URL
    if (isset($_GET['id'])) {
        // Récupération d'un objet spécifique
        $sql = "SELECT id, nom, ST_AsGeoJSON(geom) AS geom, fichier_image,niveau_zoom FROM objets WHERE id = $1";
        $query = pg_query_params($link, $sql, [$_GET['id']]);
    } else {
        // Récupération des objets permettant de commencer le jeu, on vas dire que c'est uniquement les 3 premiers
        $sql = "SELECT id, nom, ST_AsGeoJSON(geom) AS geom, fichier_image, niveau_zoom FROM objets WHERE id <= 3";
        $query = pg_query($link, $sql);
    }
    // Récupération des résultats
    $results = pg_fetch_all($query);
    // Conversion du GeoJSON en objet
    foreach ($results as &$objet) {
        $objet['geom'] = json_decode($objet['geom']);
    }
    unset($objet);
    // Envoi du résultat en format JSON
    Flight::json($results);
});

Flight::route('POST /api/score', function () {
    // Récupération du lien de connexion à la base de données POSTGRES
    $link = Flight::get('db');

    // Récupération des paramètres de l'URL
    ///////////////// TESTER POST
    $joueur = $_GET['joueur'];
    $score = $_GET['score'];

    // Insertion du score dans la base de données
    $sql = "INSERT INTO joueurs (nom, score) VALUES ($1, $2)";
    $query = pg_query_params($link, $sql, [$joueur, $score]);
});

Flight::route("GET /api/score", function () {
    // Récupération du lien de connexion à la base de données POSTGRES
    $link = Flight::get('db');
    // Récupération des scores depuis la base de données
    $sql = "SELECT * FROM joueurs ORDER BY score ASC LIMIT 5";
    $query = pg_query($link, $sql);
    // Récupération des résultats
    $results = pg_fetch_all($query);
    // Envoie du résultat en format JSON
    Flight::json($results);
});

Flight::start();

?>