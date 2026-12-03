Vue.createApp({
    // Les données utiles
    data() {
        return {
            inventory: [],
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

        //--------------------------------------------------- Affichage des points ---------------------------------------------------------

        // // Lien vers la base de donnée du geoserver
        // let urlPoints = 'http://localhost:8080/geoserver/objets/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=objets%3Apoints&outputFormat=application%2Fjson&maxFeatures=50';

        let canon = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [
                    new ol.Feature(
                        new ol.geom.Point(
                            ol.proj.fromLonLat([2.3401, 48.8863])
                        )
                    )
                ]
            }),
            style: new ol.style.Style({
                image: new ol.style.Icon({
                    src: '/assets/image/canon.png',
                    scale: 0.1,
                })
            }),
        })
        map.addLayer(canon);

        let louiseM = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [
                    new ol.Feature(
                        new ol.geom.Point(
                            ol.proj.fromLonLat([2.6038, 48.8554])
                        )
                    )
                ]
            }),
            style: new ol.style.Style({
                image: new ol.style.Icon({
                    src: '/assets/image/louise-michel.png',
                    scale: 0.1,
                })
            }),
        })
        map.addLayer(louiseM);

        let armurerie = new ol.layer.Vector({
            source: new ol.source.Vector({
                features: [
                    new ol.Feature(
                        new ol.geom.Point(
                            ol.proj.fromLonLat([2.6038, 48.8554])
                        )
                    )
                ]
            }),
            style: new ol.style.Style({
                image: new ol.style.Icon({
                    src: '/assets/image/bouletcanon.png',
                    scale: 0.1,
                })
            }),
        })
        map.addLayer(louiseM);



        // var points = new ol.layer.Vector({
        //         source: new ol.source.Vector({
        //             url: urlPoints,
        //             format: new ol.format.GeoJSON(),
        //         }),
        //         style: [
        //             new ol.style.Style({
        //                 image: new ol.style.Icon({
        //                     src: '/assets/image/canon.png',
        //                     scale: 0.1,
        //                 })
        //             }),
        //             new ol.style.Style({
        //                 image: new ol.style.Icon({
        //                     src: '/assets/image/louise-michel.png',
        //                     scale: 0.1,
        //                 }),
        //             }),
        //         ]
        //     });
        // map.addLayer(points);




        // Récupération du premier objet avec une requête fetch à index.php qui nous renvoie l'objet situé dans la base de données
        fetch('/api/objets')
        .then(function (reponseHttp) {
            // reponseHttp est un objet Response
            // parse le résulat en json (possible d'utiliser reponseHttp.text())
            return reponseHttp.json();
        })
            .then((result) => {
            this.inventory = result;
            console.table(this.inventory);
        });
    },
}).mount('#interaction');




