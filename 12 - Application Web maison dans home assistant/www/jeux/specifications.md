# Application Web – Bibliothèque de jeux de société

## 1. Présentation du projet

Développer une application web permettant de gérer une bibliothèque personnelle de jeux de société.

L'application doit permettre :
- D'enregistrer tous les jeux de société possédés.
- De consulter l'intégralité de la bibliothèque sur une seule page.
- De rechercher et filtrer les jeux en fonction de plusieurs critères.
- De trouver rapidement les jeux compatibles avec un groupe de joueurs.
- D'ajouter, modifier et supprimer des jeux.
- D'importer et d'exporter la bibliothèque au format JSON pour sauvegarder et restaurer les données.

L'application doit être simple d'utilisation, moderne, responsive et utilisable aussi bien sur ordinateur que sur smartphone.

## 2. Technologies et architecture

Développer une application web autonome utilisant :
- HTML5 pour la structure.
- CSS3 pour le design.
- JavaScript pour la logique et les interactions.
- LocalStorage pour la sauvegarde permanente des données dans le navigateur.
- JSON pour l'importation et l'exportation des données.

Aucun serveur ni base de données externe ne doit être nécessaire.

L'application doit pouvoir être hébergée comme un site statique, notamment dans le dossier `www` de Home Assistant.

Organiser le code de manière claire et modulaire.

## 3. Gestion des jeux de société

Chaque jeu doit posséder les informations suivantes.

### 3.1 Informations générales

| Champ | Type | Obligatoire |
|---|---|---|
| Nom du jeu | Texte | Oui |
| Description | Texte multiligne | Non |
| Durée minimale (minutes) | Nombre entier | Non |
| Durée maximale (minutes) | Nombre entier | Non |
| Nombre minimum de joueurs | Nombre entier | Non |
| Nombre maximum de joueurs | Nombre entier | Non |
| Âge minimum recommandé | Nombre entier | Non |
| Âge maximum recommandé | Nombre entier | Non |
| Genres | Liste de catégories multiples | Non |
| Mécaniques | Liste de catégories multiples | Non |
| Thématiques | Liste de catégories multiples | Non |

Tous les champs numériques sont facultatifs individuellement.

Par exemple :
- Un jeu peut avoir une durée minimale de 30 minutes sans durée maximale renseignée.
- Un jeu peut accepter 2 joueurs minimum sans nombre maximum renseigné.
- Un jeu peut avoir uniquement un âge minimum recommandé.

Ne jamais obliger l'utilisateur à renseigner toutes les informations.

### 3.2 Gestion des catégories

Prévoir trois référentiels indépendants :

1. Genres de jeux.
2. Mécaniques de jeux.
3. Thématiques de jeux.

Chaque jeu peut être associé à plusieurs éléments de chaque référentiel.

Prévoir une interface de gestion permettant :
- D'ajouter une catégorie.
- De modifier une catégorie.
- De supprimer une catégorie.
- De consulter les catégories existantes.

Une catégorie déjà utilisée par un jeu ne doit pas être supprimée silencieusement. Demander une confirmation et proposer de retirer cette association des jeux concernés.

Les catégories doivent être stockées dans les données JSON.

## 4. Interface principale : bibliothèque

La page principale doit afficher l'ensemble des jeux enregistrés.

**Aucune pagination ne doit être utilisée.**

Tous les jeux doivent être visibles dans la même liste, même lorsque la bibliothèque contient un grand nombre de jeux.

### 4.1 Zone de recherche et de filtrage

Afficher une zone de filtres en haut de la page, au-dessus de la liste des jeux.

Les filtres doivent être dynamiques et fonctionner simultanément.

#### Recherche textuelle

Prévoir les champs suivants :

- Recherche par nom du jeu.
- Recherche dans la description.

La recherche doit être insensible à la casse et aux accents.

#### Filtre sur le nombre de joueurs

Prévoir deux champs numériques facultatifs :

- Nombre minimum de joueurs souhaité.
- Nombre maximum de joueurs souhaité.

Exemple :
- Minimum renseigné à 5 : rechercher les jeux pouvant accueillir au moins 5 joueurs.
- Maximum renseigné à 6 : rechercher les jeux pouvant accueillir jusqu'à 6 joueurs.

Un jeu dont la plage de joueurs est de 2 à 8 est compatible avec une recherche de 5 à 6 joueurs.

Un jeu dont la plage est de 2 à 4 ne doit pas apparaître.

#### Filtre sur la durée

Prévoir deux champs numériques facultatifs :

- Durée minimale souhaitée.
- Durée maximale acceptable.

Exemple :
- Minimum de 30 minutes : exclure les jeux dont la durée maximale connue est inférieure à 30 minutes.
- Maximum de 60 minutes : exclure les jeux dont la durée minimale connue est supérieure à 60 minutes.

Un jeu dont la durée est comprise entre 30 et 90 minutes est compatible avec une recherche comprise entre 45 et 60 minutes.

#### Filtre sur l'âge

Prévoir deux champs numériques facultatifs :

- Âge minimum des joueurs.
- Âge maximum des joueurs.

Exemple :
- Âge minimum renseigné à 12 ans : rechercher les jeux adaptés à partir de 12 ans.
- Âge maximum renseigné à 16 ans : rechercher les jeux dont l'âge minimum recommandé ne dépasse pas 16 ans.

#### Filtres sur les catégories

Prévoir trois filtres multisélectionnables :

- Genres.
- Mécaniques.
- Thématiques.

Permettre de sélectionner plusieurs catégories dans chaque filtre.

La sélection de plusieurs catégories au sein d'une même famille doit fonctionner en OU : un jeu correspondant à au moins une catégorie sélectionnée est retenu.

Entre les différentes familles de filtres, appliquer une logique ET.

Exemple :
- Genre : Stratégie ou Coopératif.
- Mécanique : Placement d'ouvriers.
- Nombre de joueurs : minimum 4.

Le jeu doit correspondre à au moins un des genres, à la mécanique sélectionnée et au critère de joueurs.

### 4.2 Comportement des filtres numériques

Les filtres numériques doivent être souples.

Une valeur saisie ne doit jamais être interprétée comme une égalité stricte.

Lorsqu'un utilisateur saisit une valeur dans un filtre minimum, celle-ci représente un seuil : valeur renseignée ou davantage.

Lorsqu'il renseigne un filtre maximum, celle-ci représente un plafond : valeur renseignée ou moins.

Les deux champs peuvent être renseignés simultanément.

Si un seul des deux champs est renseigné, l'autre limite n'est pas appliquée.

### 4.3 Gestion des informations manquantes

Les caractéristiques numériques d'un jeu peuvent être partiellement ou totalement inconnues.

Ne pas éliminer automatiquement un jeu dont les informations sont absentes lorsqu'un filtre correspondant est actif.

Par défaut :
- Une donnée inconnue ne doit pas être considérée comme incompatible.
- Le jeu doit rester visible.
- Afficher visuellement que certaines informations sont manquantes.

Prévoir éventuellement une option permettant d'activer un filtrage strict qui exclut les jeux dont les caractéristiques nécessaires ne sont pas renseignées.

### 4.4 Affichage des résultats

Afficher le nombre de jeux correspondant aux critères sélectionnés.

Exemple : « 12 jeux correspondent à votre recherche sur 48 jeux ».

Les jeux doivent être affichés sous forme de cartes ou de lignes, avec les informations suivantes :

- Nom du jeu.
- Description.
- Durée minimale et maximale.
- Nombre minimum et maximum de joueurs.
- Âge recommandé.
- Genres.
- Mécaniques.
- Thématiques.

Les informations non renseignées ne doivent pas provoquer d'erreur d'affichage.

Prévoir un bouton permettant de réinitialiser tous les filtres.

Prévoir également un tri :
- Nom croissant.
- Nom décroissant.
- Durée croissante.
- Durée décroissante.
- Nombre de joueurs croissant.
- Nombre de joueurs décroissant.

## 5. Ajout, modification et suppression

Prévoir un bouton « Ajouter un jeu » en haut de la page.

L'ajout et la modification doivent utiliser un formulaire commun.

### 5.1 Formulaire

Le formulaire doit présenter :
- Les informations générales.
- Les caractéristiques numériques.
- Les sélecteurs de genres.
- Les sélecteurs de mécaniques.
- Les sélecteurs de thématiques.

Tous les champs, sauf le nom, sont facultatifs.

Les catégories doivent être sélectionnables facilement avec une interface multisélection.

Prévoir :
- Un bouton Enregistrer.
- Un bouton Annuler.

Vérifier la cohérence des valeurs numériques.

Par exemple :
- La durée maximale ne peut pas être inférieure à la durée minimale lorsque les deux sont renseignées.
- Le nombre maximum de joueurs ne peut pas être inférieur au nombre minimum.
- L'âge maximum ne peut pas être inférieur à l'âge minimum.

### 5.2 Modification

Chaque jeu doit disposer d'un bouton permettant de modifier ses informations.

Le formulaire doit être prérempli avec les données existantes.

### 5.3 Suppression

Chaque jeu doit disposer d'un bouton Supprimer.

Demander une confirmation avant toute suppression définitive.

## 6. Importation et exportation JSON

Prévoir une section dédiée à la sauvegarde de la bibliothèque.

### 6.1 Exportation

Ajouter un bouton « Exporter en JSON ».

L'export doit contenir :
- L'ensemble des jeux.
- Les catégories.
- Les mécaniques.
- Les thématiques.
- La structure et la version du format de données.

Le fichier téléchargé doit être nommé avec la date de sauvegarde.

Exemple : `bibliotheque-jeux-2026-12-17.json`

### 6.2 Importation

Ajouter un bouton « Importer un JSON ».

L'utilisateur doit pouvoir sélectionner un fichier JSON depuis son ordinateur ou son smartphone.

Vérifier :
- La validité du fichier JSON.
- La présence des informations obligatoires.
- La compatibilité de la version du format.
- La cohérence des données.

Proposer deux modes d'importation :

**Remplacement complet :**
Remplacer toute la bibliothèque actuelle par les données du fichier importé.

**Fusion :**
Ajouter les jeux du fichier importé à la bibliothèque existante.

Lors d'une fusion, utiliser un identifiant unique pour chaque jeu afin d'éviter les doublons.

En cas de conflit, proposer une règle claire : conserver les données existantes ou remplacer par les données importées.

Toujours demander confirmation avant de modifier la bibliothèque.

En cas d'erreur d'importation, ne modifier aucune donnée existante.

## 7. Modèle de données JSON

Utiliser un identifiant unique pour chaque jeu.

Proposer une structure similaire à celle-ci :

    {
      "version": 1,
      "games": [
        {
          "id": "uuid-123",
          "name": "Exemple de jeu",
          "description": "Description du jeu",
          "durationMin": 30,
          "durationMax": 60,
          "playersMin": 2,
          "playersMax": 5,
          "ageMin": 10,
          "ageMax": null,
          "genres": ["Stratégie", "Coopératif"],
          "mechanics": ["Gestion de ressources"],
          "themes": ["Fantasy"]
        }
      ],
      "categories": {
        "genres": [
          "Stratégie",
          "Coopératif",
          "Ambiance",
          "Famille"
        ],
        "mechanics": [
          "Gestion de ressources",
          "Déduction",
          "Placement d'ouvriers"
        ],
        "themes": [
          "Fantasy",
          "Science-fiction",
          "Historique"
        ]
      }
    }

Les valeurs numériques inconnues doivent être représentées par `null`.

Les listes de catégories doivent pouvoir être étendues librement.

Le modèle de données doit être conçu pour permettre des évolutions ultérieures sans perdre les anciennes sauvegardes.

## 8. Sauvegarde locale

Utiliser LocalStorage pour conserver les données.

À chaque ajout, modification ou suppression :
- Mettre à jour les données.
- Enregistrer automatiquement la bibliothèque.
- Actualiser l'affichage.

Au démarrage de l'application :
- Charger les données depuis LocalStorage.
- Initialiser une bibliothèque vide si aucune donnée n'existe.
- Gérer proprement les éventuelles erreurs de lecture.

Ne jamais écraser une bibliothèque existante sans action explicite de l'utilisateur.

## 9. Design et ergonomie

Créer une interface moderne, dynamique, flashy et visuellement attractive.

L'application doit donner l'impression d'utiliser une véritable application moderne, avec une identité graphique forte, et non un simple tableau de gestion.

### 9.1 Direction artistique

Adopter un style graphique :
- Moderne et contemporain.
- Coloré et dynamique.
- Flashy, avec des couleurs vives et contrastées.
- Inspiré des interfaces modernes de jeux vidéo et des applications de loisirs.
- Avec une identité visuelle ludique, en cohérence avec l'univers des jeux de société.

Utiliser :
- Une palette de couleurs vives et harmonieuses.
- Des dégradés de couleurs pour certains éléments importants.
- Des badges colorés pour les genres, mécaniques et thématiques.
- Des boutons avec des couleurs franches et des effets visuels au survol.
- Des cartes de jeux avec des coins arrondis et des ombres légères.
- Des animations discrètes pour rendre l'interface vivante.

Éviter une interface trop sobre, administrative ou ressemblant à un tableau Excel.

### 9.2 Interactions et animations

L'application doit être réactive et agréable à utiliser.

Prévoir notamment :
- Des transitions fluides lors de l'affichage et de la disparition des jeux.
- Une mise à jour instantanée des résultats lorsque les filtres changent.
- Des effets visuels au survol des cartes et des boutons.
- Des animations légères lors de l'ouverture des formulaires.
- Des retours visuels lors de l'ajout, de la modification ou de la suppression d'un jeu.
- Des indicateurs visuels clairs pendant les opérations d'importation et d'exportation.

Les animations doivent rester rapides et fluides, sans ralentir l'utilisation de l'application.

### 9.3 Ergonomie

- Design entièrement responsive.
- Interface lisible sur ordinateur, tablette et smartphone.
- Zone de filtres clairement séparée de la bibliothèque.
- Cartes de jeux compactes mais visuellement attractives.
- Catégories affichées sous forme de badges colorés.
- Boutons d'action facilement identifiables.
- Confirmation avant les actions destructives.
- Possibilité de replier la zone de filtres pour gagner de la place.
- Navigation simple et intuitive.

Sur ordinateur, privilégier une présentation en grille avec plusieurs cartes par ligne.

Sur smartphone, adapter automatiquement les cartes et les filtres à la largeur disponible.

### 9.4 Hiérarchie visuelle

La page principale doit mettre en avant :
1. Le nom et l'identité visuelle de l'application.
2. Les outils de recherche et de filtrage.
3. Le nombre de jeux correspondant aux critères.
4. La bibliothèque sous forme de cartes visuelles.
5. Les actions de gestion et de sauvegarde.

Les informations importantes (nom du jeu, nombre de joueurs, durée) doivent être immédiatement visibles sans devoir ouvrir la fiche détaillée.

### 9.5 Thème graphique

Privilégier un thème sombre moderne (Dark Mode), avec :
- Un arrière-plan sombre.
- Des cartes légèrement plus claires.
- Des couleurs vives pour les éléments interactifs.
- Des accents lumineux pour les boutons et les informations importantes.
- Un contraste suffisant pour garantir une bonne lisibilité.

Prévoir une architecture permettant éventuellement d'ajouter un thème clair ultérieurement.

## 10. Organisation des fichiers

Prévoir une structure simple :

    /bibliotheque-jeux
    ├── index.html
    ├── style.css
    ├── app.js
    ├── data.js
    └── README.md

Le fichier index.html doit être le point d'entrée de l'application.

Le code doit rester compréhensible, commenté lorsque nécessaire et facile à faire évoluer.

## 11. Critères de validation

L'application sera considérée comme fonctionnelle lorsque les tests suivants seront validés :

1. Ajouter plusieurs jeux avec des informations complètes et partielles.
2. Modifier un jeu existant.
3. Supprimer un jeu avec confirmation.
4. Filtrer par nom et description.
5. Filtrer par nombre minimum et maximum de joueurs.
6. Filtrer par durée minimale et maximale.
7. Filtrer par âge.
8. Combiner plusieurs filtres simultanément.
9. Sélectionner plusieurs genres, mécaniques et thématiques.
10. Afficher tous les résultats sans pagination.
11. Conserver les jeux dont certaines informations sont inconnues en mode de filtrage normal.
12. Réinitialiser les filtres.
13. Trier les résultats.
14. Exporter la bibliothèque au format JSON.
15. Importer une sauvegarde JSON.
16. Fusionner deux bibliothèques sans créer de doublons.
17. Retrouver les données après fermeture et réouverture du navigateur.
18. Utiliser l'application sur ordinateur et smartphone.

## 12. Évolutions possibles

Prévoir une architecture permettant d'ajouter ultérieurement :

- Une recherche aléatoire de jeu parmi les résultats filtrés.
- Un bouton « Trouver un jeu pour ce soir ».
- La gestion des jeux favoris.
- Une image ou une couverture pour chaque jeu.
- Une note personnelle.
- Un historique des parties.
- La gestion des extensions et des boîtes de jeux.
- Une recherche automatique des informations d'un jeu depuis une base de données externe.
- Une possibilité de partager une sélection de jeux.

Ces fonctionnalités ne sont pas nécessaires dans la première version.

## 13. Priorités de développement

Développer en priorité une première version complète comprenant :

1. Gestion de la bibliothèque.
2. Gestion des catégories.
3. Moteur de recherche multicritère.
4. Affichage intégral des résultats.
5. Ajout, modification et suppression.
6. Importation et exportation JSON.
7. Sauvegarde automatique dans LocalStorage.
8. Interface responsive.

Ne pas développer les évolutions futures tant que toutes les fonctionnalités de cette première version ne sont pas opérationnelles.