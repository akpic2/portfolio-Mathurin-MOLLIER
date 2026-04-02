// ============ EVENTHANDLERS.JS - Event listeners ============

window.Flagle.setupEventHandlers = function() {
    const searchInput = document.getElementById("country-search");
    const confirmBtn = document.getElementById("confirm-btn");
    const restartBtn = document.getElementById("restart-btn");
    const toggleFlagsBtn = document.getElementById("toggle-flags");
    const toggleLanguageBtn = document.getElementById("toggle-language");
    const difficultyBtns = document.querySelectorAll('#difficulty-easy, #difficulty-medium, #difficulty-hard, #difficulty-all');
    const difficultyBtn = document.getElementById("difficulty-btn");
    const hintsBtn = document.getElementById("hints-btn");
    const firstLetterBtn = document.getElementById("first-letter-hint");
    const revealAnswerBtn = document.getElementById("reveal-answer-hint");
    const hintsModal = document.getElementById("hints-modal");

    searchInput.addEventListener("input", () => {
        window.Flagle.displaySearchResults(searchInput.value);
    });

    searchInput.addEventListener("focus", () => {
        window.Flagle.displaySearchResults(searchInput.value);
    });

    searchInput.addEventListener("blur", () => {
        setTimeout(() => {
            document.getElementById("search-results").style.display = "none";
        }, 150);
    });

    searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            window.Flagle.confirmGuess();
        }
    });

    confirmBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.Flagle.confirmGuess();
    });

    restartBtn.addEventListener("click", () => {
        window.Flagle.restartGame();
    });

    toggleFlagsBtn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        window.Flagle.showFlags = !window.Flagle.showFlags;
        toggleFlagsBtn.classList.toggle("active", window.Flagle.showFlags);
        searchInput.dispatchEvent(new Event("input"));
    });

    toggleLanguageBtn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        window.Flagle.currentLanguage = window.Flagle.currentLanguage === "eng" ? "fr" : "eng";
        toggleLanguageBtn.textContent = window.Flagle.currentLanguage;
        window.Flagle.countries.sort((a, b) => window.Flagle.getCountryName(a).localeCompare(window.Flagle.getCountryName(b)));
        searchInput.dispatchEvent(new Event("input"));
    });

    difficultyBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const difficulty = btn.id.replace("difficulty-", "");
            window.Flagle.selectDifficulty(difficulty);
        });
    });

    difficultyBtn.addEventListener("click", () => {
        document.getElementById("difficulty-modal").style.display = "flex";
    });

    hintsBtn.addEventListener("click", () => {
        window.Flagle.showHintsMenu();
    });

    firstLetterBtn.addEventListener("click", () => {
        window.Flagle.useFirstLetterHint();
    });

    revealAnswerBtn.addEventListener("click", () => {
        window.Flagle.revealAnswerHint();
    });

    hintsModal.addEventListener("click", (e) => {
        if (e.target === hintsModal) {
            window.Flagle.closeHintsMenu();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && window.Flagle.gameOver) {
            e.preventDefault();
            window.Flagle.restartGame();
        }
    });
};
