// Source qui contiendra les objets
let objetsSource = new ol.source.Vector();
// Détéction du temps passé sur la page à résoudre le jeu
let startTime = Date.now();

Vue.createApp({
    // Les données utiles
    data() {
        return {
            lien_image_boulet_for_inventory: null,
            scores: []
        };
    },
    mounted() {
        // Initialisation de la carte après le montage de Vue
        map = new ol.Map({
            target: 'map',
            view: new ol.View({
                center: ol.proj.fromLonLat([2.3417616308098244, 48.886864293679274]),
                zoom: 15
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
            source: objetsSource,
        })
        map.addLayer(objetsLayer);

        // Fonction pour ajouter un objet à la carte
        const afficher_objet = (objet) => {
            // Création de la géométrie à partir du GeoJSON
            const formatGeoJSON = new ol.format.GeoJSON();
            // Création de la géométrie du point
            const point = formatGeoJSON.readGeometry(objet.geom, {
                dataProjection: 'EPSG:4326',
                featureProjection: map.getView().getProjection()
            });
            const feature = new ol.Feature({
                geometry: point,
            });
            // Association des informations de l'objet pour pouvoir les récupérer plus tard
            feature.set('objet', objet);
            // Style dynamique selon le niveau de zoom
            feature.setStyle((feature, resolution) => {
                const zoom = map.getView().getZoom();
                if (zoom < objet.niveau_zoom) {
                    return null;
                }
                return new ol.style.Style({
                    image: new ol.style.Icon({
                        src: '/assets/images/' + objet.fichier_image,
                        anchor: [0.5, 1],
                        scale: 0.1
                    })
                });
            });
            // Ajout de la feature à la source vectorielle
            objetsSource.addFeature(feature);
        }

        // Création du popup utilisable plusieurs fois
        const popupElement = document.createElement('div');
        popupElement.className = 'objet-popup';
        const popup = new ol.Overlay({
            element: popupElement,
            positioning: 'bottom-center',
            offset: [0, -20],
            autoPan: true
        });
        map.addOverlay(popup);

        // Fonction pour afficher le popup avec un contenu à des coordonnées précises
        function afficherPopup(contenu, coordonnees) {
            popupElement.replaceChildren();
            popupElement.textContent = contenu;
            popup.setPosition(coordonnees);
        }

        // Fonction d'affichage du formulaire de l'armurerie
        let formulaireArmurerieDejaAffiche = false;
        function afficherFormulaireArmurerie(coordonnees, nom) {
            // Si le formulaire a déjà été affiché, on arrête la fonction
            if (formulaireArmurerieDejaAffiche) {
                return;
            }
            // On indique que le formulaire a été affiché
            formulaireArmurerieDejaAffiche = true;
            popupElement.replaceChildren();
            const formulaire = document.createElement('form');
            formulaire.innerHTML = `
                <h3>Armurerie</h3>
                <p> Il manque le code donné par :
                `
                +nom+
                `
                . Trouve la dans le plus joli château de la banlieue Parisienne. </p>
                <label for="code">Quel est le code de l'armurerie :</label>
                <input type="text" id="code" name="code" required>
                <button type="submit">Valider</button>
            `;
            // Validation du formulaire
            formulaire.addEventListener('submit', (e) => {
                e.preventDefault();
                const code = formulaire.querySelector('#code').value;
                if (code === "1312") {
                    afficherPopup("Code correct ! Voilà ton boulet de canon : ", coordonnees);
                    // Appartition du boulet
                    fetch('/api/objets/?id=4')
                    .then(reponse => reponse.json())
                    .then(result => {
                        afficher_objet(result[0]);
                    });
                } 
                else {
                    afficherPopup("Code incorrect !", coordonnees);
                }
            });
            popupElement.appendChild(formulaire);
            popup.setPosition(coordonnees);
        }

        // Fonction d'affichage du formulaire de fin de partie pour enregistrer le score du joueur
        let formulaireFormulaireNomJoueurDejaAffiche = false;
        function afficherFormulaireNomJoueur(coordonnees) {
            // Si le formulaire a déjà été affiché, on arrête la fonction
            if (formulaireFormulaireNomJoueurDejaAffiche) {
                return;
            }
            // On indique que le formulaire a été affiché
            formulaireFormulaireNomJoueurDejaAffiche = true;
            // Fin du jeu, on calcule le temps écoulé
            const elapsedTime = Date.now() - startTime;
            const score = elapsedTime / 1000; // Convertir en secondes
            popupElement.replaceChildren();
            const formulaire = document.createElement('form');
            formulaire.innerHTML = `
                <h3>Félicitation !</h3>
                <label for="nom"> Quel est ton nom, Révolutionnaire ?</label>
                <input type="text" id="nom" name="nom" required>
                <button type="submit">Valider</button>
            `;
            formulaire.addEventListener('submit', (e) => {
                afficherPopup("Bravo !", coordonnees);
                e.preventDefault();
                const nom = formulaire.querySelector('#nom').value;
                // Envoi du score au serveur
                fetch('/api/score/?joueur=' + nom + '&score=' + score, {
                    method: 'POST',
                })
            });
            popupElement.appendChild(formulaire);
            popup.setPosition(coordonnees);
        }

        // Récupération des objets de base depuis l'API
        fetch('/api/objets')
            .then(reponse => reponse.json())
            .then(result => {
                // Ajout des objets sur la carte
                result.forEach(objet => {
                    afficher_objet(objet);
                });
        });

        // Affichage des scores, récupération depuis l'API
        fetch('/api/score')
        .then(reponse => reponse.json())
        .then(result => {
            // Mise à jour des scores dans l'application Vue
            this.scores = result;
        });
        
        // Interaction avec les objets de la carte
        map.on('singleclick', (e) => {
            // Récupération de l'objet à l'emplacement du clic
            const feature = map.forEachFeatureAtPixel(
                e.pixel,
                (feature) => feature, {layerFilter: layer => layer === objetsLayer, hitTolerance: 5}
            );
            // Aucun objet sous le curseur
            if (!feature) {
                return;
            }
            // Récupération des données de l'objet
            const objet = feature.get('objet');
            // Switch selon le nom de l'objet
            switch (objet.nom) {
                case "Canon":
                    // Vérifier si le joueur possède le boulet
                    if (this.lien_image_boulet_for_inventory) {
                        // Appartition du traité
                        fetch('/api/objets/?id=5')
                        .then(reponse => reponse.json())
                        .then(result => {
                            afficher_objet(result[0]);
                        });
                        this.lien_image_boulet_for_inventory = null; // Retirer le boulet de l'inventaire
                    }
                    // Sinon, on appelle l’API pour connaître l’objet bloquant et afficher l'indice associé
                    else {
                        fetch('/api/objets/?id=4')
                        .then(reponse => reponse.json())
                        .then(result => {
                            afficherPopup("Il me manque : " + result[0].nom + ". Trouve le à plus célèbre des prisons de Paris...", e.coordinate);
                        });
                        
                    }
                    break;
                case "Armurerie":
                    // Recherche du nom de l'objet qui donne le code
                    fetch('/api/objets/?id=3')
                    .then(reponse => reponse.json())
                    .then(result => {
                        afficherFormulaireArmurerie(e.coordinate, result[0].nom);
                    });
                    break;
                case "Louise Michel":
                    // Affichage simple du code utile
                    afficherPopup("Je comprends ta quête, révolutionnaire ! Voici le code de l'armurerie : 1312", e.coordinate);
                    break;
                case "Boulet":
                    // Ajout dans l'inventaire du boulet
                    this.lien_image_boulet_for_inventory = objet.fichier_image    
                    // Suppression du boulet de la carte
                    objetsSource.removeFeature(feature);
                    break;
                case "Traité": 
                    // Affichage simple du formulaire de fin de parties
                    afficherFormulaireNomJoueur(e.coordinate);
                    break;
            }
        });

        //Affichage de la heatmap des objets sur la carte
        heatmapLayer = new ol.layer.Image({
            source: new ol.source.ImageWMS({
                url: 'http://localhost:8080/geoserver/wms',
                params: {
                    'LAYERS': 'Projet_WEB:objets',
                    'STYLES': 'heatmap',
                    'FORMAT': 'image/png',
                    'TRANSPARENT': true
                },
                serverType: 'geoserver'
            }),
            opacity: 0.7,
            visible: false
        });
        map.addLayer(heatmapLayer);

        // Gestion de la case à cocher pour afficher ou non la heatmap
        const checkbox = document.querySelector('#heatmap-checkbox');
        checkbox.addEventListener('change', (event) => {
            const afficher = event.target.checked;
            heatmapLayer.setVisible(afficher);
        });
    },
}).mount('#interaction');




