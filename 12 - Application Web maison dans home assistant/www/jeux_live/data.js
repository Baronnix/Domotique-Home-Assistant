const API_BASE = "http://192.168.1.50:1880/endpoint/api";
const NOM_APPLICATION = "jeux";

/* Configuration de l'API et constantes du modèle. */
window.LudothequeData = {
  apiUrl: API_BASE.replace(/\/$/, "") + "/" + encodeURIComponent(NOM_APPLICATION),
  formatVersion: 1,
  emptyLibrary: function () {
    return {
      games: [],
      categories: {
        genres: ["Stratégie", "Coopératif", "Ambiance", "Famille"],
        mechanics: ["Gestion de ressources", "Déduction", "Placement d'ouvriers"],
        themes: ["Fantasy", "Science-fiction", "Historique"]
      }
    };
  }
};
