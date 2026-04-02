(function () {
    const shapes = Array.from(document.querySelectorAll(".geometric-background .shape"));
    const cubeSection = document.getElementById("cubeSection");
    if (!shapes.length || !cubeSection) return;

    const shapeData = shapes.map((el, index) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const vx = cx - window.innerWidth / 2;
        const vy = cy - window.innerHeight / 2;
        const len = Math.hypot(vx, vy) || 1;
        const dirX = vx / len;
        const dirY = vy / len;
        const spread = 320 + (index * 55);
        el.style.willChange = "translate";
        return { el, dirX, dirY, spread };
    });

    let rafId = 0;
    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function update() {
        rafId = 0;
        const rect = cubeSection.getBoundingClientRect();
        const start = window.innerHeight * 0.85;
        const end = window.innerHeight * 0.15;
        const progress = clamp((start - rect.top) / (start - end), 0, 1);
        const eased = easeOutCubic(progress);

        shapeData.forEach(({ el, dirX, dirY, spread }) => {
            const dist = eased * spread;
            el.style.translate = `${dirX * dist}px ${dirY * dist}px`;
        });
    }

    function requestUpdate() {
        if (rafId) return;
        rafId = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    requestUpdate();
})();
