(function () {
    const root = (window.ThreePortfolio = window.ThreePortfolio || {});

    const getCssVar = (name, fallback) => {
        const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return value || fallback;
    };

    const THEME = {
        accent: getCssVar('--color-accent', '#3151f5'),
        accentSoft: getCssVar('--color-accent-soft', 'rgba(49, 81, 245, 0.32)'),
        surface: getCssVar('--color-surface', '#dce7f8'),
        surface2: getCssVar('--color-surface-2', '#cfdcf4'),
        text: getCssVar('--color-text', 'rgba(41,52,72,0.92)'),
        textMuted: getCssVar('--color-text-muted', 'rgba(41,52,72,0.68)')
    };

    const CONFIG = {
        orbitRadius: 6,
        orbitRotationSpeed: 0.002,
        orbitSpeedOscillation: 0.0008,
        orbitSpeedOscillationFrequency: 0.0003,
        cameraZ: 8,
        cubeFocusZ: 5.5,
        baseRotationSpeed: 0.005,
        zoomDistance: 2200,
        dezoomDistance: 2200,
        postAnimationBuffer: 300,
        returnToOrbitScrollDistance: 1500,
        activeScale: 1.5,
        baseScale: 1.0,
        hoverScaleBoost: 0.12,
        detailScrollMax: 2000,
        zoomLerpFactor: 0.055,
        rotationLerpFactor: 0.06,
        bloom: {
            strength: 0.55,
            radius: 0.2,
            threshold: 0.2
        },
        introAnimation: {
            initialDelay: 350,
            vortexDuration: 1700,
            centerHoldDuration: 140,
            spinUpDuration: 900,
            vortexToSpinBlend: 600,
            spinStartDelay: 0,
            spinRampDuration: 900,
            spinMaxSpeed: 0.18,
            spawnRangeX: [-60, 60],
            spawnRangeY: [-40, 40],
            spawnRangeZ: [-30, 30],
            vortexRotationSpeed: 0.08,
            vortexSpiralTightness: 0.98
        }
    };

    const ORBIT_GROUPS = {
        primary: {
            id: 'primary',
            radius: CONFIG.orbitRadius,
            zOffset: 0,
            phaseOffset: 0,
            rotationMultiplier: 1
        },
        secondary: {
            id: 'secondary',
            radius: CONFIG.orbitRadius + 2.2,
            zOffset: -2.0,
            phaseOffset: Math.PI / 6,
            rotationMultiplier: -1
        }
    };

    const FACE_CONFIG = {
        canvasSize: 1024,
        padding: 56,
        borderWidth: 3,
        borderColor: 'rgba(255, 255, 255, 0.22)',
        innerBorderColor: 'rgba(255, 255, 255, 0.08)',
        bgColor: '#22252d',
        badgePadding: 20,
        badgeRadius: 12
    };

    const easing = {
        simple: (t) => t * (2 - t),
        easeInOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        smoothstep: (t) => t * t * (3 - 2 * t)
    };

    const whiteCrossCursor = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 10V22M10 16H22" stroke="white" stroke-width="4" stroke-linecap="square"/></svg>') 16 16, cell`;

    root.getCssVar = getCssVar;
    root.THEME = THEME;
    root.CONFIG = CONFIG;
    root.ORBIT_GROUPS = ORBIT_GROUPS;
    root.FACE_CONFIG = FACE_CONFIG;
    root.easing = easing;
    root.whiteCrossCursor = whiteCrossCursor;
})();
