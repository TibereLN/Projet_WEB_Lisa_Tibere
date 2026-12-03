// Source qui contiendra les objets
let objetsSource = new ol.source.Vector();

Vue.createApp({
    // Les données utiles
    data() {
        return {
            boulet_taken: true,
            boulet_in_inventory: null
        };
    },
    mounted() {
        // Initialisation de la carte après le montage de Vue
        map = new ol.Map({
            target: 'map',
            view: new ol.View({
                center: ol.proj.fromLonLat([2.35, 48.85]),
                zoom: 12
            }),
            layers: [
                // Fond de carte Cassini
                new ol.layer.Tile({
                    source: new ol.source.TileWMS({
                        url: 'https://data.geopf.fr/wms-r',
                        params: {
                            'LAYERS': 'BNF-IGNF_GEOGRAPHICALGRIDSYSTEMS.CASSINI',
                            'FORMAT': 'image/png',
                            'VERSION': '1.3.0'
                        },
                        serverType: 'geoserver',
                        transition: 0
                    })
                })
            ]
        });

        // Création de la couche contenant les objets
        const objetsLayer = new ol.layer.Vector({
            source: objetsSource
        });

        // Ajout de la couche à la carte
        map.addLayer(objetsLayer);

        // Fonction pour ajouter un objet à la carte
        const afficher_objet = (objet) => {
            // Création de la géométrie du point
            const point = new ol.geom.Point(
                ol.proj.fromLonLat([
                    Number(objet.lon),
                    Number(objet.lat)
                ])
            );
            // Création du marqueur
            const feature = new ol.Feature({
                geometry: point
            });
            // Association des informations de l'objet
            feature.set('objet', objet);
            // Définition du style du marqueur
            const style = new ol.style.Style({
                image: new ol.style.Icon({
                    // Chemin de l'image
                    src: '/assets/images/' + objet.fichier_image,
                    // Point d'ancrage : milieu inférieur
                    anchor: [0.5, 1],
                    // Taille de l'image
                    scale: 0.1
                })

            });
            feature.setStyle(style);
            // Ajout du marqueur à la source vectorielle
            objetsSource.addFeature(feature);
        }

        // Récupération des objets depuis l'API
        fetch('/api/objets')
            .then(reponse => reponse.json())
            .then(result => {
                // Création des marqueurs pour chaque objet
                result.forEach(objet => {
                    afficher_objet(objet);
                });
        });

    // Interaction avec les objets de la carte
    map.on('singleclick', (e) => {
        // Recherche d'un marqueur à l'emplacement du clic
        const feature = map.forEachFeatureAtPixel(
            e.pixel,
            (feature) => feature,
            {
                // On ne sélectionne que les objets de notre couche
                layerFilter: layer => layer === objetsLayer,
                // Tolérance de détection en pixels
                hitTolerance: 5
            }
        );
        // Aucun objet sous le curseur
        if (!feature) return;
        // Récupération des données de l'objet
        const objet = feature.get('objet');
        // Traitement selon le nom de l'objet
        switch (objet.nom) {
            case "Canon":
                // Vérifier si le joueur possède le boulet
                if (this.boulet_taken) {
                    // Appartition du traité
                    fetch('/api/objets/?id=5')
                    .then(reponse => reponse.json())
                    .then(result => {
                        afficher_objet(result[0]);
                    });
                }
                break;
            case "Armurerie": //////////////////////////////////////////// A FAIRE
                console.log("Armurerie cliquée");
                break;
            case "Louise Michel": //////////////////////////////////////////// A FAIRE
                // Élément HTML du popup
                const popupElement = document.createElement('div');
                popupElement.className = 'objet-popup';

                // Création de l'overlay
                const popup = new ol.Overlay({
                    element: popupElement,
                    positioning: 'bottom-center',
                    offset: [0, -20],
                    autoPan: true
                });
                popupElement.textContent = "CODE = 123";
                // Positionnement géographique
                //popup.setPosition(coordonnees);
                // Ajout du popup à la carte
                map.addOverlay(popup);
                break;
            case "Boulet": //////////////////////////////////////////// A FAIRE
                console.log("Boulet récupéré");
                break;
            case "Traité": //////////////////////////////////////////// A FAIRE
                console.log("Traité cliqué");
                break;
            }
        });
    },
}).mount('#interaction');




