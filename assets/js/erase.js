(function () {
    // ERASING EFFECT - independant
    const canvas = document.getElementById("eraseCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    let width;
    let height;
    let lastX = 0;
    let lastY = 0;
    let isFirstMove = true;
    let lastTitleX = 0;
    let lastTitleY = 0;
    let isFirstTitleMove = true;
    const heroSection = document.querySelector(".hero");
    let moveHint = null;
    let hasUserMoved = false;

    const ERASE_BACKGROUND = { brushSize: 120, smoothness: 10 };
    const ERASE_TITLE = { brushSize: 44, smoothness: 35 };

    const whiteCrossCursor = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 10V22M10 16H22" stroke="white" stroke-width="4" stroke-linecap="square"/></svg>') 16 16, cell`;

    function createMoveHint() {
        if (!heroSection) return;
        const hint = document.createElement("div");
        hint.className = "cube-hover-hint is-visible";
        hint.textContent = "Move";
        heroSection.appendChild(hint);
        moveHint = hint;
        const rect = heroSection.getBoundingClientRect();
        moveHint.style.transform = `translate3d(${Math.max(8, rect.width * 0.5)}px, ${Math.max(8, rect.height * 0.5)}px, 0)`;
    }

    function placeMoveHint(clientX, clientY) {
        if (!moveHint || !heroSection) return;
        const rect = heroSection.getBoundingClientRect();
        const insideHero =
            clientX >= rect.left &&
            clientX <= rect.right &&
            clientY >= rect.top &&
            clientY <= rect.bottom;

        if (!insideHero) {
            moveHint.classList.remove("is-visible");
            return;
        }

        const x = clientX - rect.left + 14;
        const y = clientY - rect.top - 30;
        const maxX = rect.width - 12;
        const maxY = rect.height - 12;
        moveHint.style.transform = `translate3d(${Math.max(8, Math.min(maxX, x))}px, ${Math.max(8, Math.min(maxY, y))}px, 0)`;
        moveHint.classList.add("is-visible");
    }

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

    function erase(x, y, settings) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(x, y, settings.brushSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function smoothErase(x, y, settings) {
        if (isFirstMove) {
            lastX = x;
            lastY = y;
            isFirstMove = false;
        }
        const dx = x - lastX;
        const dy = y - lastY;
        const distance = Math.hypot(dx, dy);
        const steps = Math.ceil(distance / settings.smoothness);
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            erase(lastX + dx * t, lastY + dy * t, settings);
        }
        lastX = x;
        lastY = y;
    }

    function strokeEraseTitle(x, y, settings) {
        if (isFirstTitleMove) {
            lastTitleX = x;
            lastTitleY = y;
            isFirstTitleMove = false;
        }
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = settings.brushSize * 2;
        ctx.beginPath();
        ctx.moveTo(lastTitleX, lastTitleY);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.restore();
        lastTitleX = x;
        lastTitleY = y;
    }

    function handlePointer(x, y) {
        if (!hasUserMoved) {
            hasUserMoved = true;
            if (moveHint) {
                moveHint.remove();
                moveHint = null;
            }
        }
        placeMoveHint(x, y);
        const title = document.querySelector(".title-container");
        let onTitle = false;
        if (title) {
            const rect = title.getBoundingClientRect();
            onTitle = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        }

        if (onTitle) {
            strokeEraseTitle(x, y, ERASE_TITLE);
            canvas.style.cursor = whiteCrossCursor;
            return;
        }

        smoothErase(x, y, ERASE_BACKGROUND);
        canvas.style.cursor = "crosshair";
    }

    initCanvas();
    createMoveHint();
    window.addEventListener("resize", initCanvas);
    window.addEventListener("scroll", () => {
        if (!hasUserMoved) {
            hasUserMoved = true;
            if (moveHint) {
                moveHint.remove();
                moveHint = null;
            }
        }
    }, { passive: true });

    window.addEventListener("mousemove", (e) => handlePointer(e.clientX, e.clientY));
    window.addEventListener(
        "touchmove",
        (e) => {
            const t = e.touches[0];
            handlePointer(t.clientX, t.clientY);
            e.preventDefault();
        },
        { passive: false }
    );
})();
