// ============ GAMELOGIC.JS - Logique principale du jeu ============

window.Flagle.animatePercentage = function(element, targetValue, duration = 600) {
    let currentValue = 0;
    const startTime = Date.now();
    
    function updateValue() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        currentValue = Math.floor(targetValue * progress);
        element.textContent = currentValue + "%";
        
        if (progress < 1) {
            requestAnimationFrame(updateValue);
        } else {
            element.textContent = targetValue + "%";
        }
    }
    
    updateValue();
};

window.Flagle.startNewGame = function() {
    let newCountry;
    let attempts = 0;
    
    // Essayer jusqu'à 10 fois de trouver un pays qui n'a pas été joué récemment
    do {
        newCountry = window.Flagle.availableCountries[Math.floor(Math.random() * window.Flagle.availableCountries.length)];
        attempts++;
    } while (
        attempts < 10 && 
        window.Flagle.lastCountries.some(c => c.name.common === newCountry.name.common)
    );
    
    window.Flagle.countryToGuess = newCountry;
    
    // Ajouter à l'historique et garder seulement les 5 derniers
    window.Flagle.lastCountries.push(newCountry);
    if (window.Flagle.lastCountries.length > 5) {
        window.Flagle.lastCountries.shift();
    }
    
    window.Flagle.guessCount = 0;
    document.getElementById("remaining-guesses").textContent = window.Flagle.MAX_GUESSES;
    document.getElementById("restart-btn").style.display = "none";
    console.log("Pays à deviner :", window.Flagle.getCountryName(window.Flagle.countryToGuess));
    window.Flagle.displayHiddenFlag();
};

window.Flagle.displayHiddenFlag = function() {
    const gameBox = document.getElementById("game-box");
    gameBox.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = 1018;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    gameBox.appendChild(canvas);
    gameBox.revealCanvas = canvas;
    
    const targetImg = new Image();
    targetImg.crossOrigin = "anonymous";
    targetImg.onload = () => {
        ctx.drawImage(targetImg, 0, 0, 1018, 400);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, 0, 1018, 400);
    };
    targetImg.src = window.Flagle.countryToGuess.flags.svg;
};

window.Flagle.addGuessToTable = function(country) {
    window.Flagle.guessCount++;
    document.getElementById("remaining-guesses").textContent = window.Flagle.MAX_GUESSES - window.Flagle.guessCount;
    
    const row = document.createElement("tr");
    
    const nameCell = document.createElement("td");
    nameCell.textContent = window.Flagle.getCountryName(country);
    row.appendChild(nameCell);
    
    window.Flagle.revealPixelsFromGuess(document.getElementById("game-box"), window.Flagle.countryToGuess, country);
    
    setTimeout(() => {
        const percentCell = document.createElement("td");
        const percentage = country.revealPercentage || 0;
        percentCell.textContent = "0%";
        row.appendChild(percentCell);
        
        // Animer le pourcentage de 0 à la valeur finale
        window.Flagle.animatePercentage(percentCell, percentage, 600);
        
        const flagCell = document.createElement("td");
        const flagImg = document.createElement("img");
        flagImg.src = country.flags.svg;
        flagImg.alt = `Drapeau de ${window.Flagle.getCountryName(country)}`;
        flagImg.style.opacity = "1";
        flagImg.style.transition = "opacity 0.6s ease-in-out";
        
        flagCell.appendChild(flagImg);
        row.appendChild(flagCell);
        
        document.getElementById("guesses-body").appendChild(row);
        
        window.Flagle.createRevealedFlagCanvas(window.Flagle.countryToGuess, country).then((revealedFlagDataUrl) => {
            let isShowingOriginal = true;
            
            function toggleFlagImage() {
                flagImg.style.opacity = "0";
                
                setTimeout(() => {
                    isShowingOriginal = !isShowingOriginal;
                    flagImg.src = isShowingOriginal ? country.flags.svg : revealedFlagDataUrl;
                    flagImg.style.opacity = "1";
                }, 300);
            }
            
            const now = Date.now();
            const timeInCycle = now % 3000;
            const timeUntilNextToggle = 3000 - timeInCycle;
            
            setTimeout(() => {
                toggleFlagImage();
                setInterval(toggleFlagImage, 3000);
            }, timeUntilNextToggle);
        });
        
        if (country.name.common === window.Flagle.countryToGuess.name.common) {
            window.Flagle.gameOver = true;
            window.Flagle.revealCompleteFlag(document.getElementById("game-box"), window.Flagle.countryToGuess);
            window.Flagle.createConfetti();

            setTimeout(() => {
                document.getElementById("restart-btn").style.display = "block";
                document.getElementById("country-search").disabled = true;
                document.getElementById("confirm-btn").disabled = true;
            }, 500);

        } else if (window.Flagle.guessCount >= window.Flagle.MAX_GUESSES) {
            window.Flagle.gameOver = true;
            window.Flagle.revealCompleteFlag(document.getElementById("game-box"), window.Flagle.countryToGuess);

            setTimeout(() => {
                document.getElementById("restart-btn").style.display = "block";
                document.getElementById("country-search").disabled = true;
                document.getElementById("confirm-btn").disabled = true;
                alert("Dommage ! Le pays était " + window.Flagle.getCountryName(window.Flagle.countryToGuess));
            }, 500);
        }
    }, 100);
};

window.Flagle.selectDifficulty = function(difficulty) {
    window.Flagle.currentDifficulty = difficulty;
    document.getElementById("difficulty-modal").style.display = "none";
    
    if (difficulty === "easy") {
        window.Flagle.availableCountries = window.Flagle.countries.filter(c => window.Flagle.easyCountries.includes(c.name.common));
    } else if (difficulty === "medium") {
        window.Flagle.availableCountries = window.Flagle.countries.filter(c => window.Flagle.mediumCountries.includes(c.name.common));
    } else if (difficulty === "hard") {
        window.Flagle.availableCountries = window.Flagle.countries.filter(c => window.Flagle.hardCountries.includes(c.name.common));
    } else {
        window.Flagle.availableCountries = window.Flagle.countries;
    }
    
    console.log("Difficulté :", difficulty, "(" + window.Flagle.availableCountries.length + " pays)");
    document.getElementById("guesses-body").innerHTML = '';
    document.getElementById("country-search").disabled = false;
    document.getElementById("confirm-btn").disabled = false;
    window.Flagle.resetHints();
    window.Flagle.startNewGame();
};

window.Flagle.restartGame = function() {
    window.Flagle.gameOver = false;
    document.getElementById("guesses-body").innerHTML = '';
    document.getElementById("country-search").disabled = false;
    document.getElementById("confirm-btn").disabled = false;
    window.Flagle.resetHints();
    window.Flagle.startNewGame();
    document.getElementById("country-search").focus();
};
