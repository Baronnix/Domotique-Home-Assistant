# Héberger ses applications HTML sur Home Assistant OS

## Introduction

Home Assistant OS peut héberger plusieurs applications Web statiques développées en HTML, CSS et JavaScript, sans installer de serveur Web supplémentaire. Les fichiers placés dans `/config/www/` sont servis par Home Assistant via l’URL `/local/`.

Ce tutoriel montre comment développer les applications sur un ordinateur, les transférer vers Home Assistant, les ouvrir depuis un navigateur ou les intégrer dans un tableau de bord, et créer une page d’accueil qui référence les différents sites.

Exemples : suivi des consommations, inventaire de jeux de société, gestion de budget ou contrôleur MIDI.

## 📺 Vidéo

Lien Youtube: [https://www.youtube.com/watch?v=QdKs0i8QT4k](https://www.youtube.com/watch?v=QdKs0i8QT4k)

## 1. Objectifs

- Héberger plusieurs applications HTML indépendantes.
- Développer sur un PC avec Visual Studio Code.
- Transférer les fichiers avec Samba Share.
- Créer une page d’accueil qui donne accès aux applications.
- Ajouter des liens ou intégrer les applications dans Home Assistant.
- Comprendre les différences entre stockage local et données partagées.
- Appliquer les précautions de sécurité nécessaires.

## 2. Matériel requis

- Une installation Home Assistant OS fonctionnelle.
- Avoir installer Studio Code Server sur Home Assistant 
- Un ordinateur (Windows dans les exemples).
- Un accès au même réseau local que Home Assistant.
- Un navigateur Web.
- Visual Studio Code ou un éditeur équivalent.

## 3. Prérequis

- Connaître l’adresse IP ou le nom d’hôte de Home Assistant (IP recommandée pour éviter les problèmes de résolution DNS)
- Avoir une IP local fixe pour l’hôte de Home Assistant
- Disposer d’un compte administrateur Home Assistant.
- Avoir une première application HTML/CSS/JavaScript à héberger.

## 4. Préparer Home Assistant

### 4.1. Comprendre le dossier `www`

Le dossier d’hébergement est :

```text
/config/www/
```

La correspondance entre les fichiers et leurs URL est la suivante :

| Fichier | URL |
|---|---|
| `/config/www/index.html` | `/local/index.html` |
| `/config/www/jeux/index.html` | `/local/jeux/index.html` |

Si le dossier `www` vient d’être créé, redémarrer Home Assistant si nécessaire pour que le dossier soit pris en compte.

Documentation : https://www.home-assistant.io/integrations/http/#hosting-files

### 4.2. Installer Samba Share

Samba Share est un module complémentaire de Home Assistant qui permet d'accéder aux fichiers de Home Assistant directement depuis un ordinateur Windows, comme s'il s'agissait d'un dossier partagé sur le réseau local.

1. Dans Home Assistant, ouvrir **Paramètres > Applications**.
2. Ouvrir la boutique d’applications et rechercher **Samba Share**.
3. Installer l’application officielle.
4. Configurer un nom d’utilisateur et un mot de passe Samba robustes.
5. Démarrer l’application et vérifier son état.

Les paramètres exacts de configuration peuvent varier selon la version de l’application. Les identifiants Samba sont distincts des identifiants Home Assistant.

Documentation : https://www.home-assistant.io/common-tasks/os/#installing-and-using-the-samba-share-app

## 5. Organiser les applications

Nous allons utiliser un dossier par application, directement sous `www` :

```text
/config/www/
├── index.html
├── sites.json
├── budget/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── images/
└── jeux/
    ├── index.html
    ├── style.css
    ├── script.js
    └── images/
```

La règle retenue est : **un dossier directement sous `www` correspond à un site**. La page d’accueil et son fichier `sites.json` sont des fichiers à la racine, pas des sites supplémentaires.

## 6. Créer une page d’accueil qui répertorie les sites

### 6.1. Pourquoi utiliser un fichier `sites.json` ?

Une page HTML statique exécutée dans un navigateur ne peut pas parcourir librement le contenu du dossier du serveur pour découvrir automatiquement les sous-dossiers. Le serveur Home Assistant ne fournit pas, par défaut, un index de répertoire exploitable par JavaScript.

Pour garder une solution simple, la page d’accueil lit donc un fichier `sites.json` qui répertorie les dossiers des applications. Lorsqu’un nouveau site est ajouté, il suffit d’ajouter une entrée dans ce fichier.

### 6.2. Créer `index.html`

Créer le fichier suivant à la racine de `/config/www/` :

```text
/config/www/index.html
```

Utiliser le fichier `index.html` fourni avec ce tutoriel. Il affiche les applications sous forme de cartes et construit leurs liens à partir du fichier `sites.json`.

L’adresse de la page d’accueil sera :

```text
http://IP_HOME_ASSISTANT:8123/local/index.html
```

### 6.3. Créer `sites.json`

Créer à côté de `index.html` le fichier :

```text
/config/www/sites.json
```

Exemple de contenu :

```json
[
  {
    "folder": "budget",
    "name": "Gestion du budget",
    "description": "Suivre les recettes et les dépenses."
  }
]
```

- `folder` : nom exact du dossier situé sous `www`.
- `name` : titre affiché sur la carte.
- `description` : courte description affichée sous le titre.

Le nom du dossier doit contenir uniquement des lettres, des chiffres, des tirets ou des tirets bas. Chaque dossier doit contenir une page `index.html`.

### 6.4. Ajouter un nouveau site

Pour ajouter une application nommée `jeux` :

1. Créer `/config/www/jeux/`.
2. Copier les fichiers de l’application dans ce dossier.
3. Vérifier que le dossier contient `index.html`.
4. Ajouter une entrée dans `sites.json` :

```json
[
  {
    "folder": "jeux",
    "name": "Jeux de société",
    "description": "Consulter et gérer l’inventaire de vos jeux de société."
  },
  {
    "folder": "budget",
    "name": "Gestion du budget",
    "description": "Suivre les recettes et les dépenses."
  }
]
```

Veiller à respecter la syntaxe JSON : virgules entre les éléments, guillemets doubles et aucune virgule après le dernier élément.

La nouvelle carte apparaîtra sur la page d’accueil après actualisation du navigateur.

> Important : la liste n’est pas détectée automatiquement à partir des dossiers. `sites.json` est le registre à maintenir lors de l’ajout ou de la suppression d’une application.

## 7. Développer sur l’ordinateur

Nous repartirons des sites créés dans le tutoriel "
Créez VOS propres applications avec l'IA 🤯 (Sans savoir programmer !)":
* [Github](https://github.com/Baronnix/Trucs-et-Astuces/tree/main/Cr%C3%A9er%20ses%20propres%20applications%20avec%20des%20prompts)
* [Youtube](https://www.youtube.com/watch?v=U4-cdFvNEOE)

Créer un dossier de travail local, par exemple :

```text
D:\MesApplications\
├── budget\
│   ├── index.html
│   ├── style.css
│   └── script.js
└── jeux\
    ├── index.html
    ├── style.css
    └── script.js
```

Dans Visual Studio Code :

1. Ouvrir le dossier du projet.
2. Modifier les fichiers HTML, CSS et JavaScript.
3. Tester l’application dans un navigateur.

Pour une application simple, ouvrir `index.html` peut suffire. Si l’application charge des fichiers avec `fetch()` ou utilise des modules JavaScript, utiliser un serveur local de développement, par exemple l’extension Live Server de Visual Studio Code.

## 8. Transférer les fichiers avec Windows

1. Ouvrir l’Explorateur de fichiers Windows.
2. Saisir `\\IP_HOME_ASSISTANT` dans la barre d’adresse, par exemple `\\192.168.1.50`.
3. S’authentifier avec les identifiants Samba.
4. Ouvrir `config`, puis `www`.
5. Copier le contenu du dossier de projet dans le dossier correspondant sur Home Assistant.

Exemple :

```text
PC :             D:\MesApplications\Consommations\
Home Assistant : \\192.168.1.50\config\www\consommations\
```

Pour publier une mise à jour, recopier les fichiers modifiés et remplacer les anciens. Il n’est généralement pas nécessaire de redémarrer Home Assistant après une modification de fichiers statiques. Si l’ancienne version reste affichée, effectuer un rechargement forcé (`Ctrl + F5`) ou vider le cache du navigateur.

Ne pas remplacer par erreur les fichiers d’une autre application. Conserver une copie de travail et une sauvegarde.

## 9. Accéder aux applications

Exemples avec l’adresse IP `192.168.1.50` :

| Application | URL |
|---|---|
| Page d’accueil | `http://192.168.1.50:8123/local/index.html` |
| Jeux de société | `http://192.168.1.50:8123/local/jeux/index.html` |

La page d’accueil utilise les entrées de `sites.json` pour afficher les liens des applications.

## 10. Ajouter les applications dans Home Assistant

### 10.1. Ajouter un bouton qui ouvre une application

Dans le tableau de bord, ajouter une carte Bouton et utiliser par exemple :

```yaml
type: button
name: Mes applications
icon: mdi:apps
tap_action:
  action: url
  url_path: /local/index.html
```

Cela ouvrira la page d’accueil.

### 10.2. Intégrer une application dans une vue

Ajouter une carte de type iframe :

```yaml
type: iframe
url: /local/jeux/index.html
aspect_ratio: 75%
```

L’application s’affiche directement dans le tableau de bord. Adapter `aspect_ratio` selon le contenu. Sur smartphone, tester le défilement et la taille de la carte.

Documentation : https://www.home-assistant.io/dashboards/iframe/

## 11. Stockage et partage des données

Héberger les fichiers d’une application sur Home Assistant ne centralise pas automatiquement ses données. Il faut distinguer les fichiers de l’application et les données qu’elle manipule.

### 11.1. `localStorage`

Si l’application utilise `localStorage`, les données sont enregistrées dans le navigateur de l’appareil qui l’utilise.

```javascript
localStorage.setItem("jeux", JSON.stringify(mesDonnees));

const mesDonnees = JSON.parse(
  localStorage.getItem("jeux") || "[]"
);
```

Avantages :
- Simple et sans serveur applicatif.
- Les données persistent dans le navigateur.
- Fonctionne bien pour une utilisation individuelle.

Limites :
- Chaque navigateur et chaque appareil possède son propre stockage.
- Les données ne sont pas synchronisées entre ordinateur, tablette et smartphone.
- Un effacement des données du navigateur peut supprimer les données de l’application.

C'est le cas des sites créés dans le tutoriel [
Créez VOS propres applications avec l'IA 🤯 (Sans savoir programmer !)](https://www.youtube.com/watch?v=U4-cdFvNEOE).

### 11.2. Export et import JSON

Pour déplacer les données entre appareils, conserver des fonctions d’export et d’import JSON dans l’application.

Exemple de structure :

```json
{
  "version": 1,
  "application": "jeux",
  "data": [
    {
      "name": "Concept",
      "description": "Faites deviner un mot en plaçant des icônes sur un plateau.",
      "ageMin": 10
    }
  ]
}
```

Prévoir une validation du fichier importé, une version de format et une sauvegarde avant de remplacer les données existantes.

L’export/import est un transfert manuel : il ne fusionne pas automatiquement les modifications faites sur plusieurs appareils.

C'est le cas des sites créés dans le tutoriel [
Créez VOS propres applications avec l'IA 🤯 (Sans savoir programmer !)](https://www.youtube.com/watch?v=U4-cdFvNEOE).


### 11.3. Données statiques dans un fichier JSON centralisé et localStorage

L'application utilise deux niveaux de stockage :

- **Home Assistant** héberge un fichier JSON contenant les données de référence, accessible depuis tous les appareils du réseau.
- **Local Storage** conserve une copie des données sur chaque navigateur. Les modifications effectuées restent propres à l'appareil utilisé.

**Au démarrage de l'application :**
1. L'application vérifie si des données existent dans le Local Storage.
2. Si elles existent, elles sont chargées directement.
3. Si elles n'existent pas, l'application télécharge automatiquement le fichier JSON depuis Home Assistant et enregistre son contenu dans le Local Storage.

**Lors des modifications :**

Toute création, modification ou suppression de données est enregistrée uniquement dans le Local Storage de l'appareil. Aucune modification n'est envoyée automatiquement à Home Assistant ni aux autres appareils.

**Dans la rubrique Configuration, trois actions sont disponibles :**

- **Exporter les données :** télécharger un fichier JSON contenant les données locales afin de pouvoir les publier manuellement.
- **Importer des données :** charger un fichier JSON depuis l'ordinateur pour remplacer les données locales.
- **Recharger depuis Home Assistant :** supprimer les données locales et télécharger à nouveau le fichier JSON centralisé. Une confirmation est demandée avant cette opération, car les modifications locales non exportées seront perdues.

**Publication des modifications :**

Pour partager les changements avec les autres appareils, l'utilisateur exporte ses données, puis remplace manuellement le fichier JSON correspondant dans `/config/www/jeux/` de Home Assistant, par exemple avec Samba Share.

Les autres appareils pourront alors récupérer cette nouvelle version en utilisant la fonction de rechargement.

Ce fonctionnement ne nécessite ni base de données ni API d'écriture et ne réalise aucune synchronisation automatique.

Il faudra modifer l'application du tutoriel [
Créez VOS propres applications avec l'IA 🤯 (Sans savoir programmer !)](https://www.youtube.com/watch?v=U4-cdFvNEOE) en utilisant le prompt suivant par example:

```text
peux tu modifier le code pour que par default à l'ouverture de la page, les jeux soient chargés depuis le local storage et si il n'y a rien dans local storage alors ca charge depuis le fichier json dans le meme dossier que index.html. Peux tu aussi rajouter un bouton permettant de charger les jeux depuis le fichier json et de mettre cela en cache local storage? un pop-up de confirmation est nécessaire.
```

Vous retrouvez la version modifiée de l'application jeux dans le dossier `/www/jeux/` du GitHub de ce tutoriel.

### 11.4. Enregistrer automatiquement les données dans un fichier JSON centralisé

Si l'objectif est de retrouver les mêmes données depuis un ordinateur, une tablette ou un smartphone, les données doivent être enregistrées sur Home Assistant et non uniquement dans le `localStorage` de chaque navigateur.

Le fonctionnement souhaité est le suivant :

```text
Navigateur PC ─────────┐
Navigateur smartphone ─┼── API sur Home Assistant ── fichier JSON
Navigateur tablette ───┘
```

Chaque appareil utilise la même application HTML. Lorsqu'un utilisateur ajoute, modifie ou supprime une donnée, l'application envoie la modification à une petite API hébergée sur Home Assistant. Cette API lit et met à jour le fichier JSON central.

**Point technique important :** le dossier `/config/www/` permet à Home Assistant de distribuer des fichiers statiques, mais il ne permet pas à une page HTML/JavaScript d'écrire directement dans un fichier du serveur. Un appel `fetch()` vers `/local/mes-donnees.json` peut lire le fichier, mais ne peut pas le modifier. Il faut donc un service intermédiaire qui possède les droits d'écriture sur le système de fichiers.

### 11.5. Emplacement du fichier de données

Pour suivre le fonctionnement demandé, le fichier peut être placé sous `www`, par exemple :

```text
/config/www/
├── index.html
├── sites.json
├── consommations/
│   └── index.html
├── jeux/
│   └── index.html
└── data/
    ├── consommations.json
    └── jeux.json
```

Chaque application utilise son propre fichier JSON :
- `data/consommations.json` pour les relevés de consommation.
- `data/jeux.json` pour l'inventaire des jeux de société.

L'API devra être configurée pour lire et écrire ces fichiers. Les applications ne doivent pas tenter de les modifier directement depuis le navigateur.

**Attention :** tout fichier placé dans `www` est servi publiquement, sans authentification Home Assistant. Les fichiers JSON placés dans `www/data/` pourront donc être lus par toute personne qui peut atteindre leur URL. Cette organisation convient uniquement si tu acceptes que ces données soient visibles sur le réseau et, le cas échéant, depuis Internet si Home Assistant est exposé.

Si les données ne doivent pas être publiques, place-les plutôt hors de `www`, par exemple dans `/config/app-data/`, et fais passer toutes les lectures et écritures par l'API.

### 11.6. Installer Node-RED et préparer l'accès aux fichiers

Nous allons utiliser l'application complémentaire **Node-RED** pour créer une petite API HTTP. Les étapes ci-dessous correspondent à l'application Node-RED pour Home Assistant OS. Les libellés peuvent légèrement varier selon la version.

1. Ouvrir **Paramètres > Applications** puis la boutique d'applications.
2. Rechercher **Node-RED**, installer l'application communautaire, puis la démarrer.
Remarque: si le démarrage ne fonctionne pas et que la raison est liée au SSL (visible dans les journaux de l'application ), désactivez le SSL dans la configuration de l'application Node-RED. Vous pourrez accéder à Node-RED via Home Assistant ou via ton réseau local sans HTTPS.
3. Ouvrir son interface avec **Ouvrir l'interface Web**.
4. Dans la configuration de l'application Node-RED, ouvrir la section **Réseau** et exposer le port HTTP direct `1880` (port interne `80/tcp` dans la configuration de l'application). Enregistrer puis redémarrer Node-RED si nécessaire.
5. Vérifier que l'interface directe de Node-RED est accessible sur `http://IP_HOME_ASSISTANT:1880/`.

Les nœuds HTTP de Node-RED ne sont pas accessibles par l'interface Ingress seule : il faut activer l'accès réseau direct. Les routes HTTP définies dans les nœuds sont publiées sous le préfixe `/endpoint/`. Par exemple, une route Node-RED `/data/jeux` sera appelée avec `/endpoint/data/jeux`.

**Accès au dossier de configuration Home Assistant depuis Node-RED :** dans l'application Node-RED communautaire, le dossier de configuration Home Assistant est généralement monté dans le conteneur sous `/homeassistant`. Le chemin du fichier de données sera donc, depuis Node-RED :

```text
/homeassistant/www/data/jeux.json
```

Ce chemin est différent du chemin `/config/www/...` vu depuis Home Assistant lui-même. Si les nœuds File indiquent une erreur de chemin ou de permission, vérifier le montage de dossiers et les droits de l'application Node-RED avant de poursuivre. Ne pas remplacer le chemin par `/config/www/...` sans vérifier : dans le conteneur, `/config` peut désigner le dossier propre à Node-RED.

Si ce n'est pas déjà fait (vous n'avez pas fait les étapes précédentes), créer au préalable le dossier `/config/www/jeux/` depuis Home Assistant (par exemple avec File editor ou Samba Share), puis créer le fichier JSON valide:

`bibliotheque-jeux.json` :

```json
[]
```

### 11.7. Importer le flux Node-RED déjà préparé (méthode simplifiée)

Un fichier `flow_node_red_api_json.json` est fourni avec ce tutoriel. **Ce fichier n'est pas un programme JavaScript autonome** : c'est un export de flux Node-RED au format JSON. C'est le format normal utilisé par Node-RED pour sauvegarder, partager et importer un ensemble de nœuds.

Le fichier contient notamment :
- les nœuds HTTP qui reçoivent les requêtes `GET`, `PUT` et `OPTIONS` ;
- les nœuds `Function`, dans lesquels se trouve le code JavaScript exécuté par Node-RED ;
- les nœuds de lecture, d'écriture et de traitement des fichiers JSON ;
- les connexions entre les nœuds et leurs paramètres.

Il n'est donc pas nécessaire d'ouvrir ce fichier dans un éditeur JavaScript ni de l'exécuter avec Node.js. Il faut l'importer dans l'interface Node-RED.

#### Étapes d'importation

1. Télécharger le fichier `flow_node_red_api_json.json` fourni avec le tutoriel.
2. Ouvrir l'interface Web de Node-RED.
3. Ouvrir le menu en haut à droite, puis choisir **Importer** (*Import*).
4. Sélectionner le fichier JSON téléchargé, ou coller son contenu dans la fenêtre d'importation.
5. Valider l'importation. Le flux et ses nœuds apparaissent dans l'espace de travail.
6. Adapter les noms de fichier
7. Cliquer sur **Déployer** (*Deploy*) pour activer les routes HTTP.

Avant de tester le flux, vérifier que le fichier de données existe et contient chacun un JSON:
- `/homeassistant/www/data/jeux.json`

Le flux fourni utilise les routes Node-RED `/api/:resource`. Avec le préfixe HTTP de l'application Node-RED, l'adresse à appeler sont donc :

```text
http://IP_HOME_ASSISTANT:1880/endpoint/api/jeux
```

Remplacer `IP_HOME_ASSISTANT` par l'adresse IP de Home Assistant. Le port `1880` doit correspondre au port réseau direct configuré pour Node-RED.

**Important : choisir une seule des deux méthodes de création de l'API.** Si tu importes le flux fourni, tu n'as pas besoin de recréer manuellement les nœuds décrits dans la section suivante. Les instructions manuelles restent disponibles pour comprendre le fonctionnement ou construire le flux soi-même. Ne pas importer le flux puis créer une deuxième fois les mêmes routes HTTP, au risque d'obtenir des routes en double.

Le flux fourni est un point de départ : il faut vérifier les chemins de fichiers et l'accès réseau sur ton installation. Son importation ne remplace pas les vérifications de sécurité décrites plus loin. En particulier, il ne faut pas exposer une API d'écriture non authentifiée sur Internet.

Le flux fourni est générique et permet de mettre plusieurs fichiers json.

### 11.8. Créer l'API dans Node-RED à la main (au lieu d'importer le flux)

Nous allons créer deux routes :

| Méthode | Route configurée dans Node-RED | Fonction |
|---|---|---|
| `GET` | `/data/:app` | Lire les données de l'application |
| `PUT` | `/data/:app` | Remplacer le contenu du fichier JSON |

Les noms d'applications autorisés sont volontairement limités à `jeux`. Il ne faut jamais laisser le navigateur fournir librement un chemin de fichier.

#### A. Créer la route GET (lecture)

Dans Node-RED, déposer et relier les nœuds suivants dans cet ordre :

```text
[HTTP In - GET /data/:app]
          |
[Function - Choisir le fichier]
          |
[File in - Lire le fichier]
          |
[Function - Convertir le JSON]
          |
[HTTP Response]
```

Configurer les nœuds :

1. **HTTP In** : méthode `GET`, URL `/data/:app`.
2. **Function – Choisir le fichier** : coller le code suivant :

```javascript
const fichiers = {
    // budget: "/homeassistant/www/budget/budget.json",
    jeux: "/homeassistant/www/jeux/bibliotheque-jeux.json"
};

const nom = msg.req.params.app;

if (!Object.prototype.hasOwnProperty.call(fichiers, nom)) {
    msg.statusCode = 404;
    msg.payload = { erreur: "Application inconnue" };
    return [null, msg];
}

msg.filename = fichiers[nom];
return [msg, null];
```

Dans les paramètres de cette Function, définir **2 sorties**. Relier la première sortie au nœud File in et la deuxième directement au nœud HTTP Response. Cette deuxième sortie renvoie l'erreur 404.

3. **File in** : laisser le champ du nom de fichier vide afin d'utiliser `msg.filename`, choisir une lecture en texte UTF-8 et transmettre le contenu dans `msg.payload`.
4. **Function – Convertir le JSON** :

```javascript
try {
    msg.payload = JSON.parse(msg.payload);
    msg.statusCode = 200;
} catch (e) {
    msg.statusCode = 500;
    msg.payload = { erreur: "Le fichier JSON est invalide" };
}
return msg;
```

5. **HTTP Response** : conserver les paramètres par défaut.

#### B. Créer la route PUT (enregistrement)

Créer un deuxième groupe de nœuds :

```text
[HTTP In - PUT /data/:app]
          |
[Function - Vérifier et préparer]
          |
[File - Écrire le fichier]
          |
[Function - Réponse OK]
          |
[HTTP Response]
```

Configurer les nœuds :

1. **HTTP In** : méthode `PUT`, URL `/data/:app`.
2. **Function – Vérifier et préparer** :

```javascript
const fichiers = {
    // budget: "/homeassistant/www/budget/budget.json",
    jeux: "/homeassistant/www/jeux/bibliotheque-jeux.json"
};

const nom = msg.req.params.app;

if (!Object.prototype.hasOwnProperty.call(fichiers, nom)) {
    msg.statusCode = 404;
    msg.payload = { erreur: "Application inconnue" };
    return [null, msg];
}

if (msg.payload === undefined || msg.payload === null || typeof msg.payload !== "object") {
    msg.statusCode = 400;
    msg.payload = { erreur: "Corps JSON manquant ou invalide" };
    return [null, msg];
}

msg.filename = fichiers[nom];
msg.payload = JSON.stringify(msg.payload, null, 2);
return [msg, null];
```

Définir **2 sorties** sur la Function. Relier la première au nœud File et la deuxième directement au nœud HTTP Response.

3. **File** : utiliser `msg.filename` (champ de nom de fichier vide), choisir l'action **écraser le fichier** (*overwrite file*) et l'encodage UTF-8. Ne pas choisir le mode ajout (*append*).
4. **Function – Réponse OK** :

```javascript
msg.statusCode = 200;
msg.payload = { ok: true };
return msg;
```

5. **HTTP Response** : conserver les paramètres par défaut.

Cliquer sur **Deploy** pour publier les deux routes.

> Selon la version de Node-RED, les intitulés des options File in / File peuvent varier. Le point essentiel est que les nœuds utilisent `msg.filename`, que la lecture renvoie du texte UTF-8 et que l'écriture remplace le fichier complet.

#### C. Autoriser les appels du site web (CORS)

Le site est servi par Home Assistant sur le port `8123`, tandis que l'API Node-RED utilise le port `1880`. Le navigateur considère donc ces adresses comme deux origines différentes. Il faut autoriser les requêtes CORS depuis l'adresse exacte du site.

Dans le fichier `settings.js` de Node-RED, ajouter la propriété suivante dans l'objet `module.exports` (sans créer une deuxième propriété du même nom) :

```javascript
httpNodeCors: {
    origin: "*",
    methods: "GET,PUT,POST,DELETE",
    allowedHeaders: "Content-Type,Authorization"
},
```

1. Ouvre Studio Code Server ou un accès aux fichiers Home Assistant.
2. Affiche le dossier /addon_configs.
    1. Clique sur le menu ☰ en haut à gauche.
    2. Sélectionne File → Open Folder.
    3. Dans le champ du chemin, saisis : /addon_configs
    4. Valide. Tu devrais voir le dossier : a0d7b954_nodered
3. Ouvre a0d7b954_nodered.
4. Ouvre settings.js.
5. Refait l'étape 2 pour revenir dans le dossier home assistant

Remplacer `192.168.1.50` par l'adresse IP réelle de Home Assistant. Redémarrer Node-RED après modification. Si le site est utilisé avec un nom d'hôte ou en HTTPS, adapter l'origine à l'adresse exacte utilisée dans le navigateur. Ne pas utiliser `*` comme origine si l'on peut limiter l'accès à l'adresse du site.

Dans la configuration de l'application Node-RED, les champs `http_node.username` et `http_node.password` peuvent rester vides pour une API sans authentification, mais cela signifie que toute personne pouvant joindre ce port peut appeler les routes. Cette configuration est réservée à un réseau local de confiance. La documentation Node-RED recommande de ne pas désactiver la protection sans raison.

### 11.9. Modifier le JavaScript des applications

L'application doit maintenant charger les données depuis l'API et les enregistrer en lui envoyant le nouvel état. Il faut remplacer les appels à `localStorage` qui concernent les données partagées.

Il faudra modifer l'application du tutoriel [
Créez VOS propres applications avec l'IA 🤯 (Sans savoir programmer !)](https://www.youtube.com/watch?v=U4-cdFvNEOE) en utilisant le prompt suivant par example:

```text
Peux-tu remplacer toutes les méthodes de lecture et d'écriture du fichier JSON dans le dossier www/jeux_live par de nouvelles méthodes, une de lecture et une d'écriture, vers une API dont je te donne les paramètres. Donc il y a URL et application. Donc il faudra que ça soit paramétrisé au début du script data.json. Et je veux que ça appelle ces API en GET pour la lire et que ça écrive en PUT.
const API_BASE = "http://192.168.1.50:1880/endpoint/data";
const NOM_APPLICATION = "consommations";
```

Vous retrouvez la version modifiée de l'application jeux dans le dossier `/www/jeux_live/` du GitHub de ce tutoriel.

Pensez à adapter les variables suivantes dans data.js:
* API_BASE: principalement votre IP
* NOM_APPLICATION: le nom de l'application qui est le nom du dossier de l'application

#### 11.10 Tester et corriger

Vous pouvez maintenant tester la lecture et l'écriture en utilisant le site.

### 11.10. Utilisation sans authentification : limites à connaître

Pour un usage strictement personnel sur un réseau local de confiance, il est techniquement possible de créer une API sans demander une connexion à chaque utilisateur. Cela rend l'utilisation plus simple depuis les différents appareils.

Il faut toutefois comprendre les conséquences :
- Toute personne qui peut joindre l'API peut potentiellement lire ou modifier les données.
- Une API d'écriture accessible sans authentification peut être utilisée par erreur ou par une autre personne du réseau.
- Si Home Assistant ou l'API est rendu accessible depuis Internet, les données et les opérations d'écriture peuvent être exposées.
- Il faut limiter l'API aux seuls fichiers prévus et ne jamais lui permettre d'écrire dans un chemin arbitraire fourni par le navigateur.

Ne pas exposer une API d'écriture non authentifiée sur Internet. Si un accès distant est nécessaire, utiliser une authentification et un accès distant sécurisé. Même sur le réseau local, réserver cette solution à un réseau de confiance.

### 11.11. Sauvegardes et accès simultanés

Comme le fichier JSON devient la source centrale des données, il faut :
- Inclure le dossier de données dans les sauvegardes Home Assistant.
- Vérifier les erreurs de lecture et d'écriture dans l'application.
- Éviter que plusieurs appareils écrivent en même temps sans mécanisme de protection.
- Prévoir une sauvegarde du fichier avant une opération de remplacement ou d'import.
- Valider les données reçues avant de réécrire le JSON.

Pour une petite application utilisée par une seule personne et modifiée sur un seul appareil à la fois, un fichier JSON central peut suffire. Si plusieurs utilisateurs doivent modifier les données simultanément, une véritable base de données est plus adaptée.

## 12. Sécurité

### 12.1. Fichiers dans `www`

Les fichiers du dossier `/config/www/` sont servis sans authentification Home Assistant. Ne pas y placer :
- Mots de passe ou clés API secrètes.
- Données personnelles ou financières.
- Fichiers JSON contenant des informations privées.
- Sauvegardes ou exports de données.

Le code HTML, CSS et JavaScript est également visible et téléchargeable par les visiteurs qui peuvent accéder à l’URL.

### 12.2. Accès depuis Internet

Si Home Assistant est exposé à Internet, les fichiers de `/local/` peuvent eux aussi être accessibles depuis Internet.

- Ne pas ouvrir inutilement le port de Home Assistant sur le routeur.
- Utiliser une méthode d’accès distant sécurisée (par exemple un VPN ou Home Assistant Cloud).
- Maintenir Home Assistant et ses applications à jour.
- Activer l’authentification multifacteur pour les comptes Home Assistant.
- Ne pas considérer HTTPS comme une protection d’accès : HTTPS chiffre la connexion, mais ne rend pas les fichiers de `www` privés.

### 12.3. Samba Share

- Utiliser un mot de passe Samba robuste.
- Ne pas exposer SMB/Samba sur Internet.
- Ne pas rediriger les ports SMB sur le routeur.
- Réserver le partage au réseau local de confiance.
- Arrêter Samba si le partage n’est plus nécessaire.

Documentation sécurité : https://www.home-assistant.io/docs/configuration/securing/

## 13. Limites de cette architecture

| Fonctionnalité | Possible ? |
|---|---|
| Héberger plusieurs sites statiques | Oui |
| HTML, CSS, JavaScript et images | Oui |
| Page d’accueil avec liens vers les sites | Oui, avec `sites.json` à maintenir |
| Détection automatique des dossiers par la page HTML | Non, pas avec le seul hébergement statique |
| Développer sur PC et transférer avec Samba | Oui |
| Ouvrir les sites depuis un navigateur | Oui |
| Intégrer un site dans un tableau de bord | Oui, via iframe |
| Stockage `localStorage` | Oui, mais par navigateur |
| Export/import JSON | Oui |
| Synchronisation automatique entre appareils | Non, pas sans backend |
| API et base de données | Nécessitent un service supplémentaire |

## 14. Conclusion

Le dossier `www` de Home Assistant OS permet d’héberger simplement plusieurs applications HTML statiques. Samba Share facilite leur publication depuis un PC, tandis que Visual Studio Code reste l’environnement de développement.

La page `index.html` à la racine fournit un portail d’accès aux applications. Pour ajouter un site, il suffit de créer son dossier sous `www` et d’ajouter son entrée dans `sites.json`.

Pour partager automatiquement les mêmes données entre plusieurs appareils, les applications doivent utiliser une API qui lit et écrit un fichier JSON centralisé. Le dossier `www` peut héberger ce fichier si l'on accepte qu'il soit publiquement lisible ; pour des données privées, il faut le placer hors de `www` et faire passer les accès par l'API.

