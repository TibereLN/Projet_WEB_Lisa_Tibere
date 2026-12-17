<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/svg+xml" href="/assets/images/Louise_Michel2.jpg">

    <!-- Librairie OpenLayers -->
    <link rel="stylesheet" href="https://unpkg.com/ol/ol.css">
    <script src="https://unpkg.com/ol/dist/ol.js"></script>
    <!-- Librairie Vue  -->
    <script src="https://cdn.jsdelivr.net/npm/vue"></script>
    <!-- CSS perso  -->
    <link rel="stylesheet" href="assets/style/style-acceuil.css">

    <title>COMMUNE DE PARIS</title>
</head>

<body>
    <header> 
        <h1> COMMUNE DE PARIS </h1>
        <p>Horreur ! Le soldats d'Adolphe Thiers veulent envahir Paris... Trouve les boulets de canon pour empêcher cela et instituer la commune !</p>
    </header>

    <div id="interaction">

        <div id="inventory"> 
            <h2>INVENTAIRE</h2>
            <img v-if="lien_image_boulet_for_inventory" :src="'/assets/images/' + lien_image_boulet_for_inventory">
        </div>
        <div id=map>
            <div id="heatmap-checkbox">
                <label>
                    <input type="checkbox">
                    Afficher la heatmap
                </label>
            </div>
        </div>
        <div id="hall_of_fame">
        <h2>HALL OF FAME</h2>
        <ol>
            <li v-for="score in scores" :key="score.id">
                {{ score.nom }} - {{ score.score }}
            </li>
        </ol>
        </div>
        
    </div>

    <footer> 
        <p> Créé par Lisa Verrier et Tibère Le Nalinec</p>
    </footer>

    <!-- Notre fichier js  -->
    <script src="/assets/js/accueil.js"></script>
</body>
</html>

