(function () {
    const root = (window.ThreePortfolio = window.ThreePortfolio || {});

    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function lerpAngle(current, target, factor) {
        let delta = ((target - current + Math.PI) % (2 * Math.PI)) - Math.PI;
        return current + delta * factor;
    }

    function normalizeAngle(angle) {
        return ((angle + Math.PI) % (2 * Math.PI)) - Math.PI;
    }

    root.utils = {
        shuffleArray,
        lerpAngle,
        normalizeAngle
    };
})();
