// ============ GAMESTATE.JS - État du jeu + utilitaires ============

window.Flagle.showFlags = false;
window.Flagle.currentLanguage = "fr";
window.Flagle.countryToGuess = null;
window.Flagle.guessCount = 0;
window.Flagle.MAX_GUESSES = 5;
window.Flagle.currentDifficulty = "easy";
window.Flagle.availableCountries = [];
window.Flagle.gameOver = false;
window.Flagle.currentSearchResults = [];
window.Flagle.lastCountries = []; // Historique des 5 derniers pays
window.Flagle.firstLetterHint = null; // La première lettre forcée
window.Flagle.hintsUsed = 0; // Nombre d'indices utilisés

window.Flagle.getCountryName = function(country) {
    if (window.Flagle.currentLanguage === "fr") {
        if (window.Flagle.frenchTranslations[country.name.common]) {
            return window.Flagle.frenchTranslations[country.name.common];
        }
        if (country.translations && country.translations.fra) {
            return country.translations.fra.common;
        }
    }
    return country.name.common;
};

window.Flagle.removeAccents = function(str) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};
