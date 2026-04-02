// ============ INIT.JS - Point d'entrée (très court) ============

window.Flagle.loadCountries()
    .then(() => {
        window.Flagle.setupEventHandlers();
        window.Flagle.selectDifficulty("easy");
    })
    .catch(error => console.error("Erreur d'initialisation :", error));
