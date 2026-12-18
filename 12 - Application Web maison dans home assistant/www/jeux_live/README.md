# La Ludothèque

Application web statique en français pour gérer une bibliothèque personnelle de jeux de société.

## Utilisation

Configurer `API_BASE` et `NOM_APPLICATION` au début de `data.js` (par défaut `jeux`), puis ouvrir `index.html` dans un navigateur moderne. L'application lit la bibliothèque avec une requête GET et enregistre chaque modification avec une requête PUT vers `${API_BASE}/${NOM_APPLICATION}`. L'API doit renvoyer un objet JSON contenant `games` et `categories`, et accepter ce même objet en PUT. Une réponse `[]` est interprétée comme une bibliothèque initialement vide. Pour Home Assistant, copier les fichiers de l'application dans un sous-dossier de `www` puis ouvrir le chemin statique correspondant. L'API doit autoriser les requêtes depuis l'origine du site (CORS).

La bibliothèque est enregistrée sur le serveur et partagée entre les appareils. Utilisez « Recharger depuis le serveur » pour annuler les changements non enregistrés affichés et relire la version de l'API (une confirmation est demandée). Les sauvegardes JSON permettent de déplacer ou restaurer les données via l'importation. Pensez à exporter régulièrement une copie.

Le fichier `bibliotheque-jeux.json` est une bibliothèque exemple que vous pouvez importer dans l'application. Les âges maximum à 99 ans signifient qu'aucune limite supérieure n'est indiquée; les fourchettes de durée sont des estimations usuelles et peuvent varier selon l'édition. Les noms « Anabi », « Carcasse », « Cold Express » et « Duel » ont été interprétés comme Hanabi, Carcassonne, Colt Express et 7 Wonders Duel.

Les catégories dans les filtres et dans les formulaires d'ajout/modification sont des menus déroulants à cases : cliquez sur les choix pour les activer ou les désactiver, sans touche Ctrl. Chaque menu propose aussi « Tout sélectionner » et « Tout désélectionner ».

## Fichiers

- `index.html` : structure et formulaires.
- `style.css` : thème sombre, responsive et animations.
- `app.js` : bibliothèque, filtres, catégories, import/export et persistance.
- `data.js` : configuration de l'API, version du format et catégories initiales.

## Sauvegarde JSON

Le format d'export utilise `version: 1`, une liste `games` et les trois référentiels sous `categories` (`genres`, `mechanics`, `themes`). Les champs numériques inconnus sont représentés par `null`. L'import valide l'ensemble du fichier avant de modifier les données et propose le remplacement ou la fusion par identifiant.
