(function () {
  "use strict";

  const config = window.LudothequeData;
  const families = [
    { key: "genres", label: "Genres", tagClass: "tag-genres" },
    { key: "mechanics", label: "Mécaniques", tagClass: "tag-mechanics" },
    { key: "themes", label: "Thématiques", tagClass: "tag-themes" }
  ];
  const accents = ["#d3ff63", "#a68aff", "#66e4df", "#ff76b7", "#ffc56e"];
  let library = config.emptyLibrary();
  const selectedCategories = { genres: [], mechanics: [], themes: [] };
  let editingId = null;
  let pendingImport = null;

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
  const normalize = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
  const categoryLabel = (key) => families.find((family) => family.key === key).label;

  function showToast(message, isError) {
    const toast = document.createElement("div");
    toast.className = "toast" + (isError ? " error" : "");
    toast.textContent = message;
    $("#toast-region").appendChild(toast);
    window.setTimeout(() => toast.remove(), 3800);
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "game-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  }

  function saveLibrary(nextLibrary) {
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(nextLibrary));
      library = nextLibrary;
      return true;
    } catch (error) {
      showToast("Impossible d'enregistrer les changements dans ce navigateur : " + error.message, true);
      return false;
    }
  }

  async function loadLibrary() {
    let raw;
    try {
      raw = localStorage.getItem(config.storageKey);
    } catch (error) {
      showToast("La bibliothèque locale est inaccessible : " + error.message, true);
      return;
    }
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        const valid = validateLibrary(parsed, false);
        if (!valid.ok) throw new Error(valid.error);
        library = valid.library;
      } catch (error) {
        showToast("Les données enregistrées n'ont pas pu être lues. Elles n'ont pas été remplacées : " + error.message, true);
      }
      return;
    }
    return loadBundledLibrary().then((bundledLibrary) => {
      library = bundledLibrary;
      saveLibrary(bundledLibrary);
    }).catch((error) => {
      showToast("La bibliothèque locale est vide et le fichier JSON n'a pas pu être chargé : " + error.message, true);
    });
  }

  async function loadBundledLibrary() {
    const response = await fetch("./bibliotheque-jeux.json", { cache: "no-store" });
    if (!response.ok) throw new Error("réponse HTTP " + response.status);
    const parsed = await response.json();
    const valid = validateLibrary(parsed, true);
    if (!valid.ok) throw new Error(valid.error);
    return valid.library;
  }

  async function reloadBundledLibrary() {
    if (!window.confirm("Remplacer votre bibliothèque actuelle par les jeux du fichier JSON ? Cette action écrasera les données locales.")) return;
    try {
      const bundledLibrary = await loadBundledLibrary();
      if (!saveLibrary(bundledLibrary)) return;
      renderCategoryFilters();
      renderLibrary();
      showToast(bundledLibrary.games.length + " jeu(x) chargé(s) depuis le fichier JSON et enregistré(s) localement.");
    } catch (error) {
      showToast("Le chargement du fichier JSON a échoué : " + error.message, true);
    }
  }

  function numericField(game, name) {
    return Object.prototype.hasOwnProperty.call(game, name) ? game[name] : null;
  }

  function renderCategoryFilters() {
    families.forEach((family) => {
      selectedCategories[family.key] = selectedCategories[family.key].filter((value) =>
        library.categories[family.key].includes(value)
      );
    });
    $("#category-filters").innerHTML = families.map((family) => {
      const selected = selectedCategories[family.key];
      const selectionLabel = selected.length
        ? selected.length + " sélectionné" + (selected.length > 1 ? "s" : "")
        : "Toutes les catégories";
      const options = library.categories[family.key].map((item) =>
        '<label class="dropdown-option"><input type="checkbox" data-filter-category-option="' + family.key +
        '" value="' + escapeHtml(item) + '"' + (selected.includes(item) ? " checked" : "") +
        '><span class="dropdown-checkbox" aria-hidden="true"></span><span>' + escapeHtml(item) + "</span></label>"
      ).join("");
      return '<div class="category-filter"><span class="category-filter-title">' + family.label +
        '</span><div class="category-dropdown" data-category-dropdown="' + family.key + '">' +
        '<button class="category-dropdown-trigger" type="button" aria-expanded="false" aria-haspopup="true" aria-label="Filtrer par ' +
        family.label.toLocaleLowerCase("fr") + '"><span data-category-summary="' + family.key + '">' +
        selectionLabel + '</span><span class="dropdown-chevron" aria-hidden="true">⌄</span></button>' +
        '<div class="category-dropdown-menu" data-category-menu="' + family.key + '" hidden>' +
        '<div class="dropdown-actions"><button type="button" data-select-all="' + family.key + '">Tout sélectionner</button>' +
        '<button type="button" data-clear-all="' + family.key + '">Tout désélectionner</button></div>' +
        (options || '<p class="dropdown-empty">Aucune catégorie enregistrée.</p>') + "</div></div></div>";
    }).join("");
  }

  function selectedFilterCategories(key) {
    return selectedCategories[key];
  }

  function updateCategorySummary(key) {
    const summary = $('[data-category-summary="' + key + '"]');
    if (!summary) return;
    const count = selectedCategories[key].length;
    summary.textContent = count
      ? count + " sélectionné" + (count > 1 ? "s" : "")
      : "Toutes les catégories";
  }

  function setCategorySelection(key, values) {
    selectedCategories[key] = values.filter((value) => library.categories[key].includes(value));
    const menu = $('[data-category-menu="' + key + '"]');
    if (menu) {
      $$('[data-filter-category-option="' + key + '"]', menu).forEach((checkbox) => {
        checkbox.checked = selectedCategories[key].includes(checkbox.value);
      });
    }
    updateCategorySummary(key);
    renderLibrary();
  }

  function readNumber(id) {
    const value = $(id).value.trim();
    return value === "" ? null : Number(value);
  }

  function numericMatch(gameValue, requestedMin, requestedMax, strict) {
    if (requestedMin === null && requestedMax === null) return true;
    if (gameValue.min === null || gameValue.max === null) {
      if (strict && ((requestedMin !== null && gameValue.max === null) || (requestedMax !== null && gameValue.min === null))) return false;
    }
    if (requestedMin !== null && gameValue.max !== null && gameValue.max < requestedMin) return false;
    if (requestedMax !== null && gameValue.min !== null && gameValue.min > requestedMax) return false;
    return true;
  }

  function gameMatches(game) {
    const nameQuery = normalize($("#filter-name").value.trim());
    const descriptionQuery = normalize($("#filter-description").value.trim());
    if (nameQuery && !normalize(game.name).includes(nameQuery)) return false;
    if (descriptionQuery && !normalize(game.description).includes(descriptionQuery)) return false;

    const strict = $("#strict-filter").checked;
    const playersMin = readNumber("#filter-players-min");
    const playersMax = readNumber("#filter-players-max");
    const durationMin = readNumber("#filter-duration-min");
    const durationMax = readNumber("#filter-duration-max");
    const ageMin = readNumber("#filter-age-min");
    const ageMax = readNumber("#filter-age-max");
    if (!numericMatch({ min: numericField(game, "playersMin"), max: numericField(game, "playersMax") }, playersMin, playersMax, strict)) return false;
    if (!numericMatch({ min: numericField(game, "durationMin"), max: numericField(game, "durationMax") }, durationMin, durationMax, strict)) return false;
    if (!numericMatch({ min: numericField(game, "ageMin"), max: numericField(game, "ageMax") }, ageMin, ageMax, strict)) return false;

    for (const family of families) {
      const selected = selectedFilterCategories(family.key);
      if (selected.length && !selected.some((category) => (game[family.key] || []).includes(category))) return false;
    }
    return true;
  }

  function compareUnknownLast(left, right, direction) {
    if (left === null && right === null) return 0;
    if (left === null) return 1;
    if (right === null) return -1;
    return (left - right) * direction;
  }

  function sortGames(games) {
    const sort = $("#sort-games").value;
    return games.sort((a, b) => {
      if (sort === "name-asc" || sort === "name-desc") {
        const order = a.name.localeCompare(b.name, "fr", { sensitivity: "base" });
        return sort === "name-asc" ? order : -order;
      }
      if (sort.startsWith("duration")) {
        return compareUnknownLast(numericField(a, "durationMin"), numericField(b, "durationMin"), sort.endsWith("asc") ? 1 : -1);
      }
      return compareUnknownLast(numericField(a, "playersMin"), numericField(b, "playersMin"), sort.endsWith("asc") ? 1 : -1);
    });
  }

  function formatRange(min, max, suffix) {
    if (min === null && max === null) return null;
    if (min !== null && max !== null) return min + "–" + max + suffix;
    if (min !== null) return "Dès " + min + suffix;
    return "Jusqu'à " + max + suffix;
  }

  function renderTags(game) {
    return families.map((family) => {
      const values = game[family.key] || [];
      if (!values.length) return "";
      return '<span class="tag-label">' + family.label + " :</span>" + values.map((value) =>
        '<span class="tag ' + family.tagClass + '">' + escapeHtml(value) + "</span>"
      ).join("");
    }).join("");
  }

  function renderGameCard(game, index) {
    const duration = formatRange(numericField(game, "durationMin"), numericField(game, "durationMax"), " min");
    const players = formatRange(numericField(game, "playersMin"), numericField(game, "playersMax"), "");
    const age = formatRange(numericField(game, "ageMin"), numericField(game, "ageMax"), " ans");
    const hasMissingNumber = ["durationMin", "durationMax", "playersMin", "playersMax", "ageMin", "ageMax"]
      .some((field) => numericField(game, field) === null);
    const description = game.description
      ? '<p class="game-description">' + escapeHtml(game.description) + "</p>"
      : '<p class="game-description is-empty">Aucune description</p>';
    return '<article class="game-card" style="--card-accent:' + accents[index % accents.length] + '">' +
      '<div class="card-top"><h3 class="game-title">' + escapeHtml(game.name) + '</h3><div class="card-actions">' +
      '<button class="icon-button" type="button" data-edit="' + escapeHtml(game.id) + '" aria-label="Modifier ' + escapeHtml(game.name) + '" title="Modifier">✎</button>' +
      '<button class="icon-button delete" type="button" data-delete="' + escapeHtml(game.id) + '" aria-label="Supprimer ' + escapeHtml(game.name) + '" title="Supprimer">×</button></div></div>' +
      description + '<div class="quick-facts">' +
      '<span class="fact"><span class="fact-icon" aria-hidden="true">◷</span>' + (duration ? escapeHtml(duration) : "Durée inconnue") + "</span>" +
      '<span class="fact"><span class="fact-icon" aria-hidden="true">♟</span>' + (players ? escapeHtml(players) + " joueurs" : "Joueurs inconnus") + "</span>" +
      '<span class="fact"><span class="fact-icon" aria-hidden="true">⌂</span>' + (age || "Âge inconnu") + "</span></div>" +
      (hasMissingNumber ? '<p class="unknown-note">Certaines informations ne sont pas renseignées</p>' : "") +
      '<div class="card-tags">' + renderTags(game) + "</div></article>";
  }

  function renderLibrary() {
    const matches = sortGames(library.games.filter(gameMatches));
    $("#game-list").innerHTML = matches.map(renderGameCard).join("");
    $("#result-count").innerHTML = '<strong>' + matches.length + "</strong> " +
      (matches.length === 1 ? "jeu correspond" : "jeux correspondent") +
      " à votre recherche sur " + library.games.length;
    const noGames = library.games.length === 0;
    $("#empty-state").hidden = matches.length > 0;
    $("#game-list").hidden = matches.length === 0;
    $("#empty-title").textContent = noGames ? "Votre étagère attend son premier jeu" : "Aucun jeu ne correspond à ces filtres";
    $("#empty-copy").textContent = noGames
      ? "Ajoutez vos jeux pour commencer à organiser vos prochaines parties."
      : "Essayez d'assouplir les critères ou de réinitialiser les filtres.";
    $("#empty-add").hidden = !noGames;
  }

  function renderFormCategories(selectedValues) {
    const selected = selectedValues || {};
    $("#game-category-fields").innerHTML = families.map((family) => {
      const selectedValuesForFamily = selected[family.key] || [];
      const selectionLabel = selectedValuesForFamily.length
        ? selectedValuesForFamily.length + " sélectionné" + (selectedValuesForFamily.length > 1 ? "s" : "")
        : "Aucune sélection";
      const options = library.categories[family.key].map((item) =>
        '<label class="dropdown-option"><input type="checkbox" data-form-category-option="' + family.key +
        '" value="' + escapeHtml(item) + '"' + (selectedValuesForFamily.includes(item) ? " checked" : "") +
        '><span class="dropdown-checkbox" aria-hidden="true"></span><span>' + escapeHtml(item) + "</span></label>"
      ).join("");
      return '<fieldset class="category-filter"><legend class="category-filter-title">' + family.label +
        '</legend>' + (library.categories[family.key].length
          ? '<div class="category-dropdown" data-form-dropdown="' + family.key + '">' +
            '<button class="category-dropdown-trigger" type="button" aria-expanded="false" aria-haspopup="true" aria-label="Choisir les ' +
            family.label.toLocaleLowerCase("fr") + '"><span data-form-category-summary="' + family.key + '">' +
            selectionLabel + '</span><span class="dropdown-chevron" aria-hidden="true">⌄</span></button>' +
            '<div class="category-dropdown-menu" data-form-category-menu="' + family.key + '" hidden>' +
            '<div class="dropdown-actions"><button type="button" data-form-select-all="' + family.key + '">Tout sélectionner</button>' +
            '<button type="button" data-form-clear-all="' + family.key + '">Tout désélectionner</button></div>' + options + "</div></div>"
          : '<p class="unknown-note">Aucune catégorie. <button class="text-button" type="button" data-open-categories>En ajouter</button></p>') +
        "</fieldset>";
    }).join("");
  }

  function openGameDialog(game) {
    editingId = game ? game.id : null;
    const form = $("#game-form");
    form.reset();
    $("#game-form-error").hidden = true;
    $("#game-dialog-title").textContent = game ? "Modifier le jeu" : "Ajouter un jeu";
    const fields = ["name", "description", "durationMin", "durationMax", "playersMin", "playersMax", "ageMin", "ageMax"];
    fields.forEach((field) => {
      const input = form.elements.namedItem(field);
      if (game) input.value = game[field] === null || game[field] === undefined ? "" : game[field];
      else input.value = "";
    });
    renderFormCategories(game || {});
    $("#game-dialog").showModal();
    form.elements.namedItem("name").focus();
  }

  function parseFormNumber(form, name) {
    const value = form.elements.namedItem(name).value.trim();
    if (value === "") return null;
    const number = Number(value);
    const min = name.startsWith("players") ? 1 : 0;
    if (!Number.isInteger(number) || number < min) throw new Error("Vérifiez les valeurs numériques du formulaire.");
    return number;
  }

  function onGameSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = $("#game-form-error");
    error.hidden = true;
    try {
      const name = form.elements.namedItem("name").value.trim();
      if (!name) throw new Error("Le nom du jeu est obligatoire.");
      const game = {
        id: editingId || makeId(),
        name,
        description: form.elements.namedItem("description").value.trim(),
        durationMin: parseFormNumber(form, "durationMin"),
        durationMax: parseFormNumber(form, "durationMax"),
        playersMin: parseFormNumber(form, "playersMin"),
        playersMax: parseFormNumber(form, "playersMax"),
        ageMin: parseFormNumber(form, "ageMin"),
        ageMax: parseFormNumber(form, "ageMax")
      };
      for (const [minName, maxName, label] of [
        ["durationMin", "durationMax", "La durée maximale"],
        ["playersMin", "playersMax", "Le nombre maximum de joueurs"],
        ["ageMin", "ageMax", "L'âge maximum"]
      ]) {
        if (game[minName] !== null && game[maxName] !== null && game[maxName] < game[minName]) {
          throw new Error(label + " ne peut pas être inférieur à la valeur minimale.");
        }
      }
      families.forEach((family) => {
        game[family.key] = Array.from(
          $$('[data-form-category-option="' + family.key + '"]:checked', form),
          (checkbox) => checkbox.value
        );
      });
      const next = {
        games: library.games.slice(),
        categories: library.categories
      };
      const index = next.games.findIndex((item) => item.id === game.id);
      if (index >= 0) next.games[index] = game;
      else next.games.push(game);
      if (!saveLibrary(next)) return;
      $("#game-dialog").close();
      renderLibrary();
      showToast(index >= 0 ? "Jeu modifié avec succès." : "Jeu ajouté à votre bibliothèque.");
    } catch (errorValue) {
      error.textContent = errorValue.message;
      error.hidden = false;
    }
  }

  function deleteGame(id) {
    const game = library.games.find((item) => item.id === id);
    if (!game || !window.confirm('Supprimer définitivement « ' + game.name + ' » ?')) return;
    const next = { games: library.games.filter((item) => item.id !== id), categories: library.categories };
    if (saveLibrary(next)) {
      renderLibrary();
      showToast("Jeu supprimé.");
    }
  }

  function renderCategoryManager() {
    $("#category-manager").innerHTML = families.map((family) =>
      '<section class="manage-family"><h3>' + family.label + '</h3><form class="category-add" data-add-category="' + family.key + '">' +
      '<input name="category" aria-label="Nouvelle catégorie pour ' + family.label + '" placeholder="Nouvelle catégorie" maxlength="60" required>' +
      '<button type="submit" aria-label="Ajouter une catégorie">＋</button></form><div class="category-lines">' +
      library.categories[family.key].map((item, index) =>
        '<div class="category-line"><span>' + escapeHtml(item) + '</span><span class="category-line-actions">' +
        '<button type="button" data-rename-category="' + family.key + '" data-category-index="' + index + '" aria-label="Renommer ' + escapeHtml(item) + '" title="Renommer">✎</button>' +
        '<button type="button" data-remove-category="' + family.key + '" data-category-index="' + index + '" aria-label="Supprimer ' + escapeHtml(item) + '" title="Supprimer">×</button>' +
        "</span></div>"
      ).join("") + "</div></section>"
    ).join("");
  }

  function sameCategory(left, right) {
    return normalize(left.trim()) === normalize(right.trim());
  }

  function categoryIsUsed(key, category) {
    return library.games.filter((game) => (game[key] || []).includes(category)).length;
  }

  function saveCategoryChange(next, successMessage) {
    if (!saveLibrary(next)) return false;
    renderCategoryManager();
    renderCategoryFilters();
    renderLibrary();
    showToast(successMessage);
    return true;
  }

  function onCategoryAdd(event) {
    event.preventDefault();
    const form = event.target;
    const key = form.dataset.addCategory;
    const input = form.elements.namedItem("category");
    const value = input.value.trim();
    if (!value) return;
    if (library.categories[key].some((item) => sameCategory(item, value))) {
      $("#category-error").textContent = "Cette catégorie existe déjà.";
      $("#category-error").hidden = false;
      return;
    }
    const categories = Object.assign({}, library.categories, { [key]: library.categories[key].concat(value) });
    if (saveCategoryChange({ games: library.games, categories }, "Catégorie ajoutée.")) {
      $("#category-error").hidden = true;
      const nextInput = $('[data-add-category="' + key + '"] input');
      if (nextInput) nextInput.focus();
    }
  }

  function onCategoryAction(event) {
    const renameButton = event.target.closest("[data-rename-category]");
    const removeButton = event.target.closest("[data-remove-category]");
    const button = renameButton || removeButton;
    if (!button) return;
    const key = button.dataset.renameCategory || button.dataset.removeCategory;
    const index = Number(button.dataset.categoryIndex);
    const oldValue = library.categories[key][index];
    if (renameButton) {
      const newValue = window.prompt("Renommer cette catégorie :", oldValue);
      if (newValue === null) return;
      const trimmed = newValue.trim();
      if (!trimmed) {
        showToast("Le nom de catégorie ne peut pas être vide.", true);
        return;
      }
      if (library.categories[key].some((item, itemIndex) => itemIndex !== index && sameCategory(item, trimmed))) {
        showToast("Cette catégorie existe déjà.", true);
        return;
      }
      const list = library.categories[key].slice();
      list[index] = trimmed;
      const categories = Object.assign({}, library.categories, { [key]: list });
      const games = library.games.map((game) => Object.assign({}, game, {
        [key]: (game[key] || []).map((item) => item === oldValue ? trimmed : item)
      }));
      saveCategoryChange({ games, categories }, "Catégorie renommée.");
      return;
    }
    const affected = categoryIsUsed(key, oldValue);
    const prompt = affected
      ? '« ' + oldValue + ' » est utilisée par ' + affected + ' jeu(x). La supprimer retirera aussi cette association. Continuer ?'
      : 'Supprimer la catégorie « ' + oldValue + ' » ?';
    if (!window.confirm(prompt)) return;
    const categories = Object.assign({}, library.categories, {
      [key]: library.categories[key].filter((item) => item !== oldValue)
    });
    const games = library.games.map((game) => Object.assign({}, game, {
      [key]: (game[key] || []).filter((item) => item !== oldValue)
    }));
    saveCategoryChange({ games, categories }, affected
      ? "Catégorie supprimée et associations retirées."
      : "Catégorie supprimée.");
  }

  function validateLibrary(data, requireVersion) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false, error: "Le fichier doit contenir un objet JSON." };
    if (requireVersion && data.version !== config.formatVersion) {
      return { ok: false, error: "Version de format non prise en charge (version attendue : " + config.formatVersion + ")." };
    }
    if (!Array.isArray(data.games)) return { ok: false, error: "La liste « games » est absente ou invalide." };
    if (!data.categories || typeof data.categories !== "object" || Array.isArray(data.categories)) {
      return { ok: false, error: "Les catégories sont absentes ou invalides." };
    }
    const categories = {};
    for (const family of families) {
      if (!Array.isArray(data.categories[family.key])) return { ok: false, error: 'La liste de catégories « ' + family.key + ' » est absente ou invalide.' };
      const values = [];
      for (const value of data.categories[family.key]) {
        if (typeof value !== "string" || !value.trim()) return { ok: false, error: "Une catégorie contient un nom vide ou invalide." };
        if (values.some((item) => sameCategory(item, value))) return { ok: false, error: "Le fichier contient des catégories en double." };
        values.push(value.trim());
      }
      categories[family.key] = values;
    }
    const ids = new Set();
    const games = [];
    const numericFields = [
      ["durationMin", 0], ["durationMax", 0], ["playersMin", 1],
      ["playersMax", 1], ["ageMin", 0], ["ageMax", 0]
    ];
    for (let index = 0; index < data.games.length; index += 1) {
      const game = data.games[index];
      const row = index + 1;
      if (!game || typeof game !== "object" || Array.isArray(game)) return { ok: false, error: "Le jeu numéro " + row + " est invalide." };
      if (typeof game.id !== "string" || !game.id.trim()) return { ok: false, error: "Le jeu numéro " + row + " n'a pas d'identifiant valide." };
      if (ids.has(game.id)) return { ok: false, error: "Identifiant de jeu en double : " + game.id };
      ids.add(game.id);
      if (typeof game.name !== "string" || !game.name.trim()) return { ok: false, error: "Le nom du jeu numéro " + row + " est obligatoire." };
      if (game.description !== undefined && typeof game.description !== "string") {
        return { ok: false, error: "Description invalide pour le jeu numéro " + row + "." };
      }
      const normalizedGame = {
        id: game.id,
        name: game.name.trim(),
        description: typeof game.description === "string" ? game.description : ""
      };
      for (const [field, minimum] of numericFields) {
        const value = game[field] === undefined ? null : game[field];
        if (value !== null && (!Number.isInteger(value) || value < minimum)) {
          return { ok: false, error: "Valeur numérique invalide pour « " + field + " » dans le jeu « " + normalizedGame.name + " »." };
        }
        normalizedGame[field] = value;
      }
      for (const [minField, maxField, label] of [
        ["durationMin", "durationMax", "durée"],
        ["playersMin", "playersMax", "nombre de joueurs"],
        ["ageMin", "ageMax", "âge"]
      ]) {
        if (normalizedGame[minField] !== null && normalizedGame[maxField] !== null &&
          normalizedGame[maxField] < normalizedGame[minField]) {
          return { ok: false, error: "Plage de " + label + " incohérente pour « " + normalizedGame.name + " »." };
        }
      }
      for (const family of families) {
        const values = game[family.key] === undefined ? [] : game[family.key];
        if (!Array.isArray(values) || values.some((value) => typeof value !== "string")) {
          return { ok: false, error: "Catégories invalides pour « " + normalizedGame.name + " »." };
        }
        if (values.some((value) => !categories[family.key].includes(value))) {
          return { ok: false, error: "Une catégorie utilisée par « " + normalizedGame.name + " » manque au référentiel « " + categoryLabel(family.key) + " »." };
        }
        normalizedGame[family.key] = Array.from(new Set(values));
      }
      games.push(normalizedGame);
    }
    return { ok: true, library: { games, categories } };
  }

  function exportLibrary() {
    const output = {
      version: config.formatVersion,
      exportedAt: new Date().toISOString(),
      games: library.games,
      categories: library.categories
    };
    try {
      const blob = new Blob([JSON.stringify(output, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const date = new Date();
      const dateString = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
      link.href = url;
      link.download = "bibliotheque-jeux-" + dateString + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Sauvegarde JSON téléchargée.");
    } catch (error) {
      showToast("L'export a échoué : " + error.message, true);
    }
  }

  function combineLibraries(imported, mode, conflict) {
    if (mode === "replace") return imported;
    const categories = {};
    for (const family of families) {
      categories[family.key] = library.categories[family.key].slice();
      imported.categories[family.key].forEach((value) => {
        if (!categories[family.key].some((item) => sameCategory(item, value))) categories[family.key].push(value);
      });
    }
    const games = library.games.slice();
    const existing = new Map(games.map((game, index) => [game.id, index]));
    let added = 0;
    let replaced = 0;
    imported.games.forEach((game) => {
      if (existing.has(game.id)) {
        if (conflict === "replace") {
          games[existing.get(game.id)] = game;
          replaced += 1;
        }
      } else {
        existing.set(game.id, games.length);
        games.push(game);
        added += 1;
      }
    });
    return { games, categories, added, replaced };
  }

  async function onFileSelected(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const result = validateLibrary(parsed, true);
      if (!result.ok) throw new Error(result.error);
      pendingImport = result.library;
      $("#import-summary").textContent = file.name + " contient " + result.library.games.length + " jeu(x).";
      $("#import-error").hidden = true;
      $("#import-form").reset();
      $("#import-dialog").showModal();
      updateConflictOption();
    } catch (error) {
      showToast("Import impossible : " + error.message, true);
    }
  }

  function updateConflictOption() {
    $("#conflict-option").hidden = $('input[name="import-mode"]:checked', $("#import-form")).value !== "merge";
  }

  function onImportSubmit(event) {
    event.preventDefault();
    if (!pendingImport) {
      $("#import-error").textContent = "Aucun fichier valide n'est prêt à être importé.";
      $("#import-error").hidden = false;
      return;
    }
    const form = event.currentTarget;
    const mode = form.elements.namedItem("import-mode").value;
    const conflict = form.elements.namedItem("conflict").value;
    const question = mode === "replace"
      ? "Remplacer toute votre bibliothèque par les données du fichier ? Cette action est irréversible."
      : "Fusionner le fichier avec votre bibliothèque ? Les jeux ayant le même identifiant seront " +
        (conflict === "keep" ? "conservés tels quels." : "remplacés par les données importées.");
    if (!window.confirm(question)) return;
    const result = combineLibraries(pendingImport, mode, conflict);
    const next = { games: result.games, categories: result.categories };
    if (!saveLibrary(next)) return;
    const counts = mode === "replace"
      ? result.games.length + " jeu(x) importé(s)."
      : result.added + " jeu(x) ajouté(s), " + result.replaced + " remplacé(s).";
    pendingImport = null;
    $("#import-dialog").close();
    renderCategoryFilters();
    renderLibrary();
    showToast("Import réussi : " + counts);
  }

  function resetFilters() {
    ["#filter-name", "#filter-description", "#filter-players-min", "#filter-players-max",
      "#filter-duration-min", "#filter-duration-max", "#filter-age-min", "#filter-age-max"].forEach((selector) => {
      $(selector).value = "";
    });
    $("#strict-filter").checked = false;
    $("#sort-games").value = "name-asc";
    families.forEach((family) => setCategorySelection(family.key, []));
    renderLibrary();
  }

  function bindEvents() {
    $("#add-game").addEventListener("click", () => openGameDialog(null));
    $("#empty-add").addEventListener("click", () => openGameDialog(null));
    $("#game-form").addEventListener("submit", onGameSubmit);
    $("#game-list").addEventListener("click", (event) => {
      const edit = event.target.closest("[data-edit]");
      const remove = event.target.closest("[data-delete]");
      if (edit) openGameDialog(library.games.find((game) => game.id === edit.dataset.edit));
      if (remove) deleteGame(remove.dataset.delete);
    });
    $("#manage-categories").addEventListener("click", () => {
      $("#category-error").hidden = true;
      renderCategoryManager();
      $("#categories-dialog").showModal();
    });
    $("#category-manager").addEventListener("submit", onCategoryAdd);
    $("#category-manager").addEventListener("click", onCategoryAction);
    $("#category-filters").addEventListener("click", (event) => {
      const trigger = event.target.closest(".category-dropdown-trigger");
      const selectAll = event.target.closest("[data-select-all]");
      const clearAll = event.target.closest("[data-clear-all]");
      if (selectAll) {
        const key = selectAll.dataset.selectAll;
        setCategorySelection(key, library.categories[key].slice());
        return;
      }
      if (clearAll) {
        setCategorySelection(clearAll.dataset.clearAll, []);
        return;
      }
      if (trigger) {
        const dropdown = trigger.closest(".category-dropdown");
        const menu = $(".category-dropdown-menu", dropdown);
        const shouldOpen = menu.hidden;
        $$(".category-dropdown-menu", $("#category-filters")).forEach((item) => { item.hidden = true; });
        $$(".category-dropdown-trigger", $("#category-filters")).forEach((item) => item.setAttribute("aria-expanded", "false"));
        menu.hidden = !shouldOpen;
        trigger.setAttribute("aria-expanded", String(shouldOpen));
      }
    });
    $("#category-filters").addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-filter-category-option]");
      if (!checkbox) return;
      const key = checkbox.dataset.filterCategoryOption;
      const values = Array.from($$('[data-filter-category-option="' + key + '"]:checked'), (item) => item.value);
      setCategorySelection(key, values);
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest("#category-filters, #game-category-fields")) return;
      ["#category-filters", "#game-category-fields"].forEach((selector) => {
        $$(".category-dropdown-menu", $(selector)).forEach((menu) => { menu.hidden = true; });
        $$(".category-dropdown-trigger", $(selector)).forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      ["#category-filters", "#game-category-fields"].forEach((selector) => {
        $$(".category-dropdown-menu", $(selector)).forEach((menu) => { menu.hidden = true; });
        $$(".category-dropdown-trigger", $(selector)).forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
      });
    });
    $("#game-category-fields").addEventListener("click", (event) => {
      const selectAll = event.target.closest("[data-form-select-all]");
      const clearAll = event.target.closest("[data-form-clear-all]");
      const trigger = event.target.closest(".category-dropdown-trigger");
      if (selectAll || clearAll) {
        const key = selectAll ? selectAll.dataset.formSelectAll : clearAll.dataset.formClearAll;
        const selected = Boolean(selectAll);
        $$('[data-form-category-option="' + key + '"]', $("#game-category-fields"))
          .forEach((checkbox) => { checkbox.checked = selected; });
        const summary = $('[data-form-category-summary="' + key + '"]', $("#game-category-fields"));
        summary.textContent = selected
          ? library.categories[key].length + " sélectionné" + (library.categories[key].length > 1 ? "s" : "")
          : "Aucune sélection";
        return;
      }
      if (trigger) {
        const dropdown = trigger.closest(".category-dropdown");
        const menu = $(".category-dropdown-menu", dropdown);
        const shouldOpen = menu.hidden;
        ["#category-filters", "#game-category-fields"].forEach((selector) => {
          $$(".category-dropdown-menu", $(selector)).forEach((item) => { item.hidden = true; });
          $$(".category-dropdown-trigger", $(selector)).forEach((item) => item.setAttribute("aria-expanded", "false"));
        });
        menu.hidden = !shouldOpen;
        trigger.setAttribute("aria-expanded", String(shouldOpen));
        return;
      }
      if (event.target.closest("[data-open-categories]")) {
        $("#game-dialog").close();
        $("#manage-categories").click();
      }
    });
    $("#game-category-fields").addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-form-category-option]");
      if (!checkbox) return;
      const key = checkbox.dataset.formCategoryOption;
      const count = $$('[data-form-category-option="' + key + '"]:checked', $("#game-category-fields")).length;
      const summary = $('[data-form-category-summary="' + key + '"]', $("#game-category-fields"));
      summary.textContent = count
        ? count + " sélectionné" + (count > 1 ? "s" : "")
        : "Aucune sélection";
    });
    ["#filter-name", "#filter-description", "#filter-players-min", "#filter-players-max",
      "#filter-duration-min", "#filter-duration-max", "#filter-age-min", "#filter-age-max", "#strict-filter", "#sort-games"]
      .forEach((selector) => $(selector).addEventListener("input", renderLibrary));
    $("#sort-games").addEventListener("change", renderLibrary);
    $("#reset-filters").addEventListener("click", resetFilters);
    $("#toggle-filters").addEventListener("click", (event) => {
      const button = event.currentTarget;
      const expanded = button.getAttribute("aria-expanded") === "true";
      $("#filters-content").hidden = expanded;
      button.setAttribute("aria-expanded", String(!expanded));
      button.innerHTML = expanded ? 'Déplier <span aria-hidden="true">⌄</span>' : 'Réduire <span aria-hidden="true">⌃</span>';
    });
    $("#export-json").addEventListener("click", exportLibrary);
    $("#reload-default-json").addEventListener("click", reloadBundledLibrary);
    $("#import-json").addEventListener("click", () => $("#import-file").click());
    $("#import-file").addEventListener("change", onFileSelected);
    $("#import-form").addEventListener("change", updateConflictOption);
    $("#import-form").addEventListener("submit", onImportSubmit);
    $$("[data-close]").forEach((button) => button.addEventListener("click", () => {
      const dialog = $("#" + button.dataset.close);
      if (dialog) dialog.close();
      if (button.dataset.close === "import-dialog") pendingImport = null;
    }));
    ["game-dialog", "categories-dialog", "import-dialog"].forEach((id) => {
      $("#" + id).addEventListener("click", (event) => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close();
          if (id === "import-dialog") pendingImport = null;
        }
      });
    });
    $("#import-dialog").addEventListener("close", () => { pendingImport = null; });
  }

  loadLibrary().then(() => {
    renderCategoryFilters();
    bindEvents();
    renderLibrary();
  });
}());
