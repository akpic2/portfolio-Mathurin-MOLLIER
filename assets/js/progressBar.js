(function() {
    const progressBar = document.getElementById("scrollProgress");
    const instructionText = document.getElementById("instructionText");
    const instructionIcon = document.querySelector(".instruction-icon svg");
    const instructionsContainer = document.getElementById("instructions");
    const scrollInfo = document.getElementById("scrollInfo");
    const footer = document.getElementById("footer");

    let isScrambling = false;

    /**
     * EFFET SCRAMBLE NUMÉRIQUE
     * Transforme le nombre restant avec un effet de décodage lors du clic
     */
    function triggerScramble() {
        if (!scrollInfo || !window.ScrollLock) return;
        
        isScrambling = true;
        const glyphs = "0123456789";
        
        // Au clic, on affiche "6 faces remaining"
        const finalString = "6";
        const suffix = " faces remaining";
        
        let iteration = 0;
        if (window.scrambleInterval) clearInterval(window.scrambleInterval);

        window.scrambleInterval = setInterval(() => {
            const scrambledNum = finalString
                .split("")
                .map((char, index) => {
                    if (index < iteration) return finalString[index];
                    return glyphs[Math.floor(Math.random() * glyphs.length)];
                })
                .join("");

            scrollInfo.innerText = `${scrambledNum}${suffix}`;
            iteration += 1 / 2;

            if (iteration >= finalString.length) {
                clearInterval(window.scrambleInterval);
                isScrambling = false;
                // Forcer une mise à jour immédiate après le scramble
                updateUI();
            }
        }, 30);
    }

    /**
     * MISE À JOUR DE L'INTERFACE (UI)
     * Gère la barre de progression, le compteur et les textes contextuels
     */
    function updateUI() {
        if (!window.ScrollLock) return;
        
        const state = window.ScrollLock.getState();
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;

        // 1. BARRE DE PROGRESSION (Toujours fluide)
        if (progressBar) {
            const docHeight = document.documentElement.scrollHeight - windowHeight;
            const totalLogicalHeight = docHeight + state.MAX_VIRTUAL_SCROLL;
            
            let currentLogicalPos = scrollY;

            if (state.isLocked) {
                currentLogicalPos = state.lockY + state.virtualScroll;
            } else if (state.hasUnlockedOnce) {
                currentLogicalPos = scrollY + state.MAX_VIRTUAL_SCROLL;
            }

            const progress = (currentLogicalPos / totalLogicalHeight) * 100;
            progressBar.style.height = `${Math.max(0, Math.min(progress, 100))}%`;
        }

        // 2. COMPTEUR DYNAMIQUE (Pixels ou Faces selon le contexte)
        if (scrollInfo) {
            if (state.isLocked) {
                scrollInfo.style.opacity = "1";
                if (!isScrambling) {
                    const remainingPixels = Math.max(0, state.MAX_VIRTUAL_SCROLL - state.virtualScroll);
                    
                    // Mode 1 : AVANT clic sur cube (pas en animation)
                    if (!window.isCubeAnimating && !state.hasClickedCube) {
                        scrollInfo.textContent = `${Math.round(remainingPixels)}px remaining`;
                    }
                    // Mode 2 : PENDANT animation (cube actif)
                    else if (window.isCubeAnimating) {
                        // 🔧 CALCUL CORRIGÉ : zoomDistance (2200) + dezoomDistance (2200) + postAnimationBuffer (300) = 4700px par face
                        const pixelsPerFace = 4700;
                        // Calculer combien de faces ont été COMPLÉTÉES (Math.floor pour ne compter que les faces finies)
                        const facesCompleted = Math.floor(state.virtualScroll / pixelsPerFace);
                        // Faces restantes = 6 total - faces complétées
                        const facesRemaining = Math.max(0, 6 - facesCompleted);
                        
                        const faceText = facesRemaining === 1 ? "face" : "faces";
                        scrollInfo.textContent = `${facesRemaining} ${faceText} remaining`;
                    }
                    // Mode 3 : APRÈS animation (1500px finaux)
                    else if (state.hasClickedCube && !window.isCubeAnimating) {
                        scrollInfo.textContent = `${Math.round(remainingPixels)}px remaining`;
                    }
                }
            } else {
                scrollInfo.style.opacity = "0";
            }
        }

        // 3. LOGIQUE DES INSTRUCTIONS & VISIBILITÉ
        if (instructionText && instructionsContainer) {
            const cubeSection = document.getElementById("cubeSection");
            const rect = cubeSection?.getBoundingClientRect();
            
            // On considère qu'on a quitté la zone si la section est sortie par le haut 
            // ET que le scroll est déverrouillé.
            const hasExitedZone = state.hasUnlockedOnce && rect && rect.bottom < windowHeight * 0.4;
            const isAtFooter = footer && (scrollY + windowHeight >= footer.offsetTop + 10);

            if (hasExitedZone || isAtFooter) {
                // Masquage total en fin de parcours
                instructionsContainer.style.opacity = "0";
                instructionsContainer.style.pointerEvents = "none";
            } else {
                // Affichage normal
                instructionsContainer.style.opacity = "0.7";
                instructionsContainer.style.pointerEvents = "auto";

                if (window.isCubeAnimating) {
                    // Projet actif
                    instructionText.textContent = "Scroll to explore the project";
                    if (instructionIcon) instructionIcon.innerHTML = '<path d="M7 13l5 5 5-5M7 6l5 5 5-5" />';
                } else if (rect && rect.top < windowHeight * 0.8 && rect.bottom > windowHeight * 0.2) {
                    // Dans la section cubes (avant clic)
                    instructionText.textContent = "Click on a cube to explore";
                    if (instructionIcon) instructionIcon.innerHTML = '<path d="M15 15l5 5m-5-5l5-5m-5 5H3" />';
                } else if (scrollY < windowHeight * 0.5) {
                    // Hero section
                    instructionText.textContent = "Erase to discover";
                    if (instructionIcon) instructionIcon.innerHTML = '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />';
                } else {
                    // Transitions
                    instructionText.textContent = "Continue scrolling";
                    if (instructionIcon) instructionIcon.innerHTML = '<path d="M12 19V5M5 12l7-7 7 7"/>';
                }
            }
        }
    }

    // --- ÉCOUTEURS ---

    // Scroll et Mousemove pour la réactivité
    window.addEventListener('scroll', updateUI);
    window.addEventListener('mousemove', updateUI);
    
    // Notification de ton script scrollStop.js
    document.addEventListener('scrollLock:change', updateUI);

    // Déclencheur du scramble au clic (via Three.js)
    document.addEventListener('cubeStatusChange', () => {
        if (window.isCubeAnimating && window.ScrollLock) {
            triggerScramble();
        }
        updateUI();
    });

    // Lancement initial
    updateUI();
})();