// ============ HINTS.JS - Système d'indices ============

window.Flagle.showHintsMenu = function() {
    const modal = document.getElementById("hints-modal");
    modal.style.display = "flex";
};

window.Flagle.closeHintsMenu = function() {
    document.getElementById("hints-modal").style.display = "none";
};

window.Flagle.useFirstLetterHint = function() {
    if (window.Flagle.gameOver) return;
    if (window.Flagle.hintsUsed > 0) {
        alert("Vous avez déjà utilisé un indice !");
        return;
    }
    
    const firstLetter = window.Flagle.getCountryName(window.Flagle.countryToGuess)[0].toUpperCase();
    window.Flagle.firstLetterHint = firstLetter;
    window.Flagle.hintsUsed++;
    
    const searchInput = document.getElementById("country-search");
    searchInput.value = firstLetter;
    searchInput.placeholder = "Commence par " + firstLetter + "...";
    searchInput.focus();
    
    window.Flagle.displaySearchResults(firstLetter);
    window.Flagle.closeHintsMenu();
    
    console.log("Indice activé: le pays commence par", firstLetter);
};

window.Flagle.revealAnswerHint = function() {
    if (window.Flagle.gameOver) return;
    if (window.Flagle.hintsUsed > 0) {
        alert("Vous avez déjà utilisé un indice !");
        return;
    }
    
    window.Flagle.hintsUsed++;
    window.Flagle.gameOver = true;
    
    // Révéler le drapeau complet
    window.Flagle.revealCompleteFlag(document.getElementById("game-box"), window.Flagle.countryToGuess);
    
    // Afficher le message
    const countryName = window.Flagle.getCountryName(window.Flagle.countryToGuess);
    setTimeout(() => {
        alert("Dommage ! La réponse était: " + countryName);
        document.getElementById("restart-btn").style.display = "block";
        document.getElementById("country-search").disabled = true;
        document.getElementById("confirm-btn").disabled = true;
    }, 500);
    
    window.Flagle.closeHintsMenu();
    
    console.log("Indice révélation utilisé");
};

window.Flagle.resetHints = function() {
    window.Flagle.firstLetterHint = null;
    window.Flagle.hintsUsed = 0;
    document.getElementById("country-search").placeholder = "Entrez votre pays";
};
