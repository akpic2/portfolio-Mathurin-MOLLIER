/*
============================================
PORTFOLIO — ERASING EFFECT + SCROLL LOCK
Version Finale — Optimisée Anti-Glitch
============================================
 */

/* ================================
    PARTIE 1: CANVAS ERASING EFFECT
================================ */

const canvas = document.getElementById("eraseCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

let width, height;
let lastX = 0;
let lastY = 0;
let isFirstMove = true;

const ERASE_BACKGROUND = { brushSize: 130, smoothness: 4 };
const ERASE_TITLE = { brushSize: 42, smoothness: 30 };

function initCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    drawNoise();
}

function drawNoise() {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 20;
        data[i] -= noise;
        data[i + 1] -= noise;
        data[i + 2] -= noise;
    }
    ctx.putImageData(imageData, 0, 0);
}

initCanvas();
window.addEventListener("resize", initCanvas);

function erase(x, y, settings, isTitle = false) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = isTitle ? 1 : 0.35;
    ctx.beginPath();
    ctx.arc(x, y, settings.brushSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
}

function smoothErase(x, y, settings, isTitle = false) {
    if (isFirstMove) {
        lastX = x; lastY = y;
        isFirstMove = false;
    }
    const dx = x - lastX;
    const dy = y - lastY;
    const distance = Math.hypot(dx, dy);
    const steps = Math.ceil(distance / settings.smoothness);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        erase(lastX + dx * t, lastY + dy * t, settings, isTitle);
    }
    lastX = x; lastY = y;
}

function handlePointer(x, y) {
    const title = document.querySelector(".title-container");
    if (!title) return;
    const rect = title.getBoundingClientRect();
    const onTitle = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    if (onTitle) {
        smoothErase(x, y, ERASE_TITLE, true);
        canvas.style.cursor = "cell";
    } else {
        smoothErase(x, y, ERASE_BACKGROUND, false);
        canvas.style.cursor = "crosshair";
    }
}

window.addEventListener("mousemove", e => handlePointer(e.clientX, e.clientY));
window.addEventListener("touchmove", e => {
    const t = e.touches[0];
    handlePointer(t.clientX, t.clientY);
    e.preventDefault();
}, { passive: false });

/* ================================
   PARTIE 2: SCROLL LOCK & PROGRESS
================================ */

const cubeSection = document.getElementById("cubeSection");
const scrollInfo = document.getElementById("scrollInfo");
const progressBar = document.getElementById("scrollProgress");

let isLocked = false;
let hasUnlockedOnce = false;
let lockY = 0;
let virtualScroll = 0;

const MAX_VIRTUAL_SCROLL = 1000;

function updateProgressBar() {
    if (!progressBar) return;

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const totalLogicalHeight = docHeight + MAX_VIRTUAL_SCROLL;

    let currentLogicalPos = window.scrollY;

    if (isLocked) {
        currentLogicalPos = lockY + virtualScroll;
    } else if (hasUnlockedOnce && window.scrollY >= lockY) {
        currentLogicalPos = window.scrollY + MAX_VIRTUAL_SCROLL;
    }

    const progress = (currentLogicalPos / totalLogicalHeight) * 100;
    progressBar.style.height = `${Math.max(0, Math.min(progress, 100))}%`;
}

window.addEventListener("wheel", (e) => {
    if (!cubeSection) return;

    const sectionTop = cubeSection.offsetTop;
    const scrollY = window.scrollY;

    // Déclenchement du lock
    if (!isLocked && !hasUnlockedOnce && scrollY >= sectionTop) {
        isLocked = true;
        lockY = sectionTop;
        virtualScroll = 0;
    }

    if (isLocked) {
        e.preventDefault(); 
        virtualScroll += Math.abs(e.deltaY);

        if (virtualScroll >= MAX_VIRTUAL_SCROLL) {
            isLocked = false;
            hasUnlockedOnce = true;
            virtualScroll = MAX_VIRTUAL_SCROLL;
        }

        if (scrollInfo) {
            scrollInfo.textContent = `Scroll LOCK: ${Math.round(virtualScroll)} / ${MAX_VIRTUAL_SCROLL}px`;
        }

        // FORCE BRUTE : behavior 'instant' empêche le navigateur de créer du lag/glitch
        window.scrollTo({
            top: lockY,
            behavior: 'instant'
        });
        
        updateProgressBar();
    }
}, { passive: false });

window.addEventListener("scroll", () => {
    if (!cubeSection) return;

    const sectionTop = cubeSection.offsetTop;
    const scrollY = window.scrollY;

    if (scrollY < sectionTop - 50) {
        hasUnlockedOnce = false;
        virtualScroll = 0;
    }

    if (isLocked) {
        // Bloque toute tentative de scroll parasite pendant le lock
        if (scrollY !== lockY) {
            window.scrollTo({
                top: lockY,
                behavior: 'instant'
            });
        }
    } else if (scrollInfo) {
        scrollInfo.textContent = `Scroll position: ${Math.round(scrollY)}px`;
    }

    updateProgressBar();
});

// Initialisation
updateProgressBar();
/* ================================
   PARTIE 3: INSTRUCTIONS DYNAMIQUES
================================ */

const instructionText = document.getElementById("instructionText");
const instructionIcon = document.querySelector(".instruction-icon svg");
const instructionsContainer = document.getElementById("instructions");

function updateInstructions() {
	const scrollY = window.scrollY;
	const heroHeight = document.querySelector(".hero")?.offsetHeight || 0;
	const footer = document.getElementById("footer");
	const windowHeight = window.innerHeight;
	
	// Cacher les instructions seulement si on a passé le scroll lock ET que le footer est visible
	if (footer && cubeSection) {
		const footerTop = footer.offsetTop;
		const cubeSectionBottom = cubeSection.offsetTop + cubeSection.offsetHeight;
		const footerVisible = scrollY + windowHeight >= footerTop;
		
		if (instructionsContainer) {
			// Cacher uniquement si on a débloqué le scroll ET que le footer est visible
			if (hasUnlockedOnce && footerVisible) {
				instructionsContainer.style.opacity = "0";
				instructionsContainer.style.pointerEvents = "none";
			} else {
				instructionsContainer.style.opacity = "0.7";
				instructionsContainer.style.pointerEvents = "none";
			}
		}
	}
	
	if (scrollY < heroHeight * 0.8) {
		// Sur la page hero : afficher "Effacez pour découvrir"
		if (instructionText) {
			instructionText.textContent = "Effacez pour découvrir";
		}
		if (instructionIcon) {
			instructionIcon.innerHTML = '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />';
		}
	} else {
		// Après le hero : afficher "Scrollez pour continuer"
		if (instructionText) {
			instructionText.textContent = "Scrollez pour continuer";
		}
		if (instructionIcon) {
			instructionIcon.innerHTML = '<path d="M12 19V5M5 12l7-7 7 7"/>';
		}
	}
}

// Mettre à jour les instructions au scroll et au mouvement de souris
window.addEventListener("scroll", updateInstructions);
window.addEventListener("mousemove", updateInstructions);

// Initialiser
updateInstructions();