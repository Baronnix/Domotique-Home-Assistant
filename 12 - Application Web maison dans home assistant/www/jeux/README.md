# La Ludothèque

Application web statique en français pour gérer une bibliothèque personnelle de jeux de société.

## Utilisation

Ouvrir `index.html` dans un navigateur moderne. À la première ouverture, l'application charge `bibliotheque-jeux.json` puis enregistre la bibliothèque dans le stockage local du navigateur. Les ouvertures suivantes privilégient cette copie locale. Pour Home Assistant, copier les fichiers de l'application dans un sous-dossier de `www` puis ouvrir le chemin statique correspondant. L'accès au fichier JSON nécessite que le navigateur puisse le charger depuis la même origine (par exemple via Home Assistant, plutôt qu'en ouvrant directement le fichier HTML).

Les données sont enregistrées dans le `LocalStorage` du navigateur. Utilisez « Charger le JSON d'origine » pour remplacer la bibliothèque locale par le contenu actuel de `bibliotheque-jeux.json` (une confirmation est demandée). Les sauvegardes JSON permettent de déplacer ou restaurer les données. Pensez à exporter régulièrement une copie : vider les données du navigateur efface également la bibliothèque locale.

Le fichier `bibliotheque-jeux.json` contient la bibliothèque préremplie. Les âges maximum à 99 ans signifient qu'aucune limite supérieure n'est indiquée; les fourchettes de durée sont des estimations usuelles et peuvent varier selon l'édition. Les noms « Anabi », « Carcasse », « Cold Express » et « Duel » ont été interprétés comme Hanabi, Carcassonne, Colt Express et 7 Wonders Duel.

Les catégories dans les filtres et dans les formulaires d'ajout/modification sont des menus déroulants à cases : cliquez sur les choix pour les activer ou les désactiver, sans touche Ctrl. Chaque menu propose aussi « Tout sélectionner » et « Tout désélectionner ».

## Fichiers

- `index.html` : structure et formulaires.
- `style.css` : thème sombre, responsive et animations.
- `app.js` : bibliothèque, filtres, catégories, import/export et persistance.
- `data.js` : configuration du stockage, version du format et catégories initiales.

## Sauvegarde JSON

Le format d'export utilise `version: 1`, une liste `games` et les trois référentiels sous `categories` (`genres`, `mechanics`, `themes`). Les champs numériques inconnus sont représentés par `null`. L'import valide l'ensemble du fichier avant de modifier les données et propose le remplacement ou la fusion par identifiant.
