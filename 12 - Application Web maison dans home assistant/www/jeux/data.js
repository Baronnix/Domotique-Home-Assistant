/* Données initiales et constantes du modèle. La bibliothèque est enregistrée dans LocalStorage. */
window.LudothequeData = {
  storageKey: "la-ludotheque.library.v1",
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
