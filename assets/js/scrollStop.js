(function(){
    // SCROLL LOCK (scroll stop) — version optimisée avec RAF et affichage amélioré
    const cubeSection = document.getElementById("cubeSection");
    const scrollInfo = document.getElementById("scrollInfo");

    // Public state object
    window.ScrollLock = {
        isLocked: false,
        hasUnlockedOnce: false,
        lockY: 0,
        virtualScroll: 0,
        MAX_VIRTUAL_SCROLL: 1500,
        BASE_SCROLL: 1500,
        ANIMATION_SCROLL: 30000,
        MARGIN_AFTER_ANIMATION: 1500,
        hasClickedCube: false,
        currentFaceNumber: 0,
        totalFaces: 6,
        pixelsUntilNextFace: 0,
        isInDetailView: false,
        getState() {
            return {
                isLocked: this.isLocked,
                hasUnlockedOnce: this.hasUnlockedOnce,
                lockY: this.lockY,
                virtualScroll: this.virtualScroll,
                MAX_VIRTUAL_SCROLL: this.MAX_VIRTUAL_SCROLL,
                hasClickedCube: this.hasClickedCube,
                currentFaceNumber: this.currentFaceNumber,
                totalFaces: this.totalFaces,
                pixelsUntilNextFace: this.pixelsUntilNextFace,
                isInDetailView: this.isInDetailView
            };
        },
        notify() {
            document.dispatchEvent(new CustomEvent('scrollLock:change', { detail: this.getState() }));
        },
        setMaxFromAnimation(currentScroll, customMargin) {
            const margin = customMargin !== undefined ? customMargin : this.MARGIN_AFTER_ANIMATION;
            this.MAX_VIRTUAL_SCROLL = currentScroll + margin;
            console.log(`📏 MAX_VIRTUAL_SCROLL ajusté à ${this.MAX_VIRTUAL_SCROLL}px (${currentScroll} + ${margin}px de marge)`);
            this.notify();
        },
        activateAnimationMode() {
            this.hasClickedCube = true;
            this.MAX_VIRTUAL_SCROLL = this.ANIMATION_SCROLL + this.MARGIN_AFTER_ANIMATION;
            console.log(`🎬 Mode animation activé - MAX = ${this.MAX_VIRTUAL_SCROLL}px (animation: ${this.ANIMATION_SCROLL}px + marge: ${this.MARGIN_AFTER_ANIMATION}px)`);
            this.notify();
        },
        resetForNewEntry() {
            this.hasClickedCube = false;
            this.MAX_VIRTUAL_SCROLL = this.BASE_SCROLL;
            this.currentFaceNumber = 0;
            this.pixelsUntilNextFace = 0;
            this.isInDetailView = false;
            console.log(`🔄 Reset ScrollLock - MAX = ${this.MAX_VIRTUAL_SCROLL}px`);
            this.notify();
        },
        updateFaceProgress(faceNumber, pixelsRemaining, isDetailView = false) {
            this.currentFaceNumber = faceNumber;
            this.pixelsUntilNextFace = Math.max(0, Math.round(pixelsRemaining));
            this.isInDetailView = isDetailView;
            this.notify();
        }
    };

    // Variables pour smooth scrolling
    let isScrolling = false;
    let scrollVelocity = 0;
    const SMOOTHING_FACTOR = 0.15;

    function handleWheel(e) {
        if (!cubeSection) return;

        const sectionTop = cubeSection.offsetTop;
        const scrollY = window.scrollY;

        if (!window.ScrollLock.isLocked && !window.ScrollLock.hasUnlockedOnce && scrollY >= sectionTop) {
            window.ScrollLock.isLocked = true;
            window.ScrollLock.lockY = sectionTop;
            window.ScrollLock.virtualScroll = 0;
            scrollVelocity = 0;
        }

        if (window.ScrollLock.isLocked) {
            e.preventDefault();
            
            const wheelDelta = Math.abs(e.deltaY);
            scrollVelocity += wheelDelta * SMOOTHING_FACTOR;
            
            window.ScrollLock.virtualScroll += scrollVelocity;
            scrollVelocity *= 0.85;

            if (window.ScrollLock.virtualScroll >= window.ScrollLock.MAX_VIRTUAL_SCROLL) {
                window.ScrollLock.isLocked = false;
                window.ScrollLock.hasUnlockedOnce = true;
                window.ScrollLock.virtualScroll = window.ScrollLock.MAX_VIRTUAL_SCROLL;
                scrollVelocity = 0;
                console.log(`✅ Scroll lock terminé à ${window.ScrollLock.virtualScroll}px`);
            }

            // ✅ AFFICHAGE AMÉLIORÉ DU COMPTEUR
            if (scrollInfo) {
                if (window.ScrollLock.hasClickedCube && window.ScrollLock.currentFaceNumber > 0) {
                    if (window.ScrollLock.isInDetailView) {
                        // 📖 Mode détail (après clic sur "Voir le projet")
                        scrollInfo.innerHTML = `
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                                <div style="font-size: 24px; font-weight: bold;">📖 Vue détaillée</div>
                                <div style="font-size: 18px; color: rgba(255,255,255,0.8);">
                                    Scrollez <span style="color: #02D3D5; font-weight: bold;">${window.ScrollLock.pixelsUntilNextFace}px</span> pour continuer
                                </div>
                            </div>
                        `;
                    } else if (window.ScrollLock.currentFaceNumber > window.ScrollLock.totalFaces) {
                        // Après avoir vu toutes les faces : ne rien afficher
                        scrollInfo.innerHTML = "";
                    } else {
                        // 🎲 En cours d'exploration des faces (mode normal)
                        scrollInfo.innerHTML = `
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                                <div style="font-size: 24px; font-weight: bold;">
                                    🎲 Face ${window.ScrollLock.currentFaceNumber}/${window.ScrollLock.totalFaces}
                                </div>
                                <div style="font-size: 18px; color: rgba(255,255,255,0.8);">
                                    <span style="color: #02D3D5; font-weight: bold;">${window.ScrollLock.pixelsUntilNextFace}px</span> jusqu'à la prochaine
                                </div>
                            </div>
                        `;
                    }
                } else {
                    // Affichage par défaut (pas de cube cliqué)
                    scrollInfo.textContent = "";
                }
            }

            if (!isScrolling) {
                isScrolling = true;
                requestAnimationFrame(() => {
                    window.scrollTo({ top: window.ScrollLock.lockY, behavior: 'instant' });
                    isScrolling = false;
                });
            }

            window.ScrollLock.notify();
        }
    }

    let scrollTimeout;
    function handleScroll() {
        if (!cubeSection) return;

        const sectionTop = cubeSection.offsetTop;
        const scrollY = window.scrollY;

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (scrollY < sectionTop - 50) {
                window.ScrollLock.hasUnlockedOnce = false;
                window.ScrollLock.virtualScroll = 0;
                scrollVelocity = 0;
                window.ScrollLock.resetForNewEntry();
                window.ScrollLock.notify();
            }
        }, 50);

        window.ScrollLock.notify();
    }

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('scroll', handleScroll, { passive: true });

    window.ScrollLock.notify();
})();

