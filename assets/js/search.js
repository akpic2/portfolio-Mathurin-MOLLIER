// ============ SEARCH.JS - Recherche et autocomplete ============

window.Flagle.displaySearchResults = function(query) {
    const q = window.Flagle.removeAccents(query.toLowerCase());
    const searchResults = document.getElementById("search-results");
    searchResults.innerHTML = "";

    let results = q === ""
        ? window.Flagle.availableCountries
        : window.Flagle.availableCountries.filter(c =>
            window.Flagle.removeAccents(window.Flagle.getCountryName(c).toLowerCase()).includes(q)
        );
    
    // Si indice première lettre activé, filtrer par première lettre
    if (window.Flagle.firstLetterHint) {
        results = results.filter(c => 
            window.Flagle.getCountryName(c).toUpperCase()[0] === window.Flagle.firstLetterHint
        );
    }

    window.Flagle.currentSearchResults = results;

    window.Flagle.currentSearchResults.forEach((c) => {
        const li = document.createElement("li");

        if (window.Flagle.showFlags) {
            const img = document.createElement("img");
            img.src = c.flags.svg;
            img.alt = `Drapeau de ${window.Flagle.getCountryName(c)}`;
            li.appendChild(img);
        }

        const text = document.createElement("span");
        text.textContent = window.Flagle.getCountryName(c);
        li.appendChild(text);

        li.addEventListener("click", () => {
            window.Flagle.validateSearchSelection(c);
        });

        searchResults.appendChild(li);
    });

    searchResults.style.display = window.Flagle.currentSearchResults.length ? "block" : "none";
};

window.Flagle.validateSearchSelection = function(country) {
    window.Flagle.addGuessToTable(country);
    document.getElementById("country-search").value = "";
    document.getElementById("search-results").style.display = "none";
};

window.Flagle.confirmGuess = function() {
    const searchInput = document.getElementById("country-search");
    const guessText = searchInput.value.trim();
    
    if (!guessText) return;

    const guessNormalized = window.Flagle.removeAccents(guessText.toLowerCase());
    let guessedCountry = null;

    for (let country of window.Flagle.countries) {
        if (window.Flagle.removeAccents(window.Flagle.getCountryName(country).toLowerCase()) === guessNormalized) {
            guessedCountry = country;
            break;
        }
    }

    if (!guessedCountry) return;

    window.Flagle.addGuessToTable(guessedCountry);
    
    searchInput.value = "";
    document.getElementById("search-results").style.display = "none";
};
