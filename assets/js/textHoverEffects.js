(function () {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const scrambleIntervals = new WeakMap();
    const waveTimers = new WeakMap();
    const canRunTextHoverEffects = () => !!window.ScrollLock?.hasClickedCube;

    function runScramble(el) {
        const originalText = (el.dataset.scrambleText || el.textContent || "").trim();
        if (!originalText) return;
        el.dataset.scrambleText = originalText;

        const active = scrambleIntervals.get(el);
        if (active) clearInterval(active);

        let iteration = 0;
        const interval = setInterval(() => {
            const scrambled = originalText
                .split("")
                .map((char, index) => {
                    if (char === " ") return " ";
                    if (index < iteration) return originalText[index];
                    return letters[Math.floor(Math.random() * letters.length)];
                })
                .join("");

            el.textContent = scrambled;
            iteration += 1;

            if (iteration >= originalText.length) {
                clearInterval(interval);
                scrambleIntervals.delete(el);
                el.textContent = originalText;
            }
        }, 38);

        scrambleIntervals.set(el, interval);
    }

    function prepareWave(el) {
        if (el.dataset.waveReady === "1") return;
        const text = (el.textContent || "").trim();
        if (!text) return;

        el.dataset.waveReady = "1";
        el.dataset.waveText = text;
        el.classList.add("text-wave");
        el.innerHTML = "";

        text.split("").forEach((char, index) => {
            const span = document.createElement("span");
            span.textContent = char === " " ? "\u00A0" : char;
            span.style.transitionDelay = `${index * 28}ms`;
            el.appendChild(span);
        });
    }

    function runWave(el) {
        prepareWave(el);
        if (el.dataset.waveReady !== "1") return;

        el.classList.remove("is-waving");
        void el.offsetWidth;
        el.classList.add("is-waving");

        const oldTimer = waveTimers.get(el);
        if (oldTimer) clearTimeout(oldTimer);
        const timer = setTimeout(() => {
            el.classList.remove("is-waving");
            waveTimers.delete(el);
        }, 900);
        waveTimers.set(el, timer);
    }

    document.addEventListener("mouseenter", (event) => {
        if (!canRunTextHoverEffects()) return;

        const title = event.target.closest(".cube-result-title:not(.is-disabled)");
        if (title) {
            runScramble(title);
            return;
        }

        const skipButton = event.target.closest(".cube-skip-button.is-visible");
        if (skipButton) {
            runScramble(skipButton);
            return;
        }

        const projectLink = event.target.closest(".project-link");
        if (projectLink) {
            runScramble(projectLink);
        }
    }, true);
})();
