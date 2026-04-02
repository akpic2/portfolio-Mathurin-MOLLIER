(function () {
    const root = (window.ThreePortfolio = window.ThreePortfolio || {});
    const { CONFIG, ORBIT_GROUPS, easing } = root;
    const { shuffleArray, lerpAngle, normalizeAngle } = root.utils || {};
    const { createFaceTexture, scrambleCubeFaceText } = root.textures || {};

    function getGroupCount(groupId) {
        const cubes = root.state?.cubes || [];
        return cubes.filter(c => c.groupId === groupId).length || 1;
    }

    function toLogicalFaceFromMaterial(materialFaceIndex) {
        const materialToLogical = [1, 3, 4, 5, 0, 2];
        return materialToLogical[materialFaceIndex] ?? 0;
    }

    function setCubeHover(cube, isHovered, materialFaceIndex = null) {
        if (!cube || cube.isGhost) return;
        cube.isHovered = isHovered;
        cube.mesh.material.forEach((mat) => {
            const base = mat.userData?.baseEmissiveIntensity ?? 0.18;
            mat.emissiveIntensity = isHovered ? Math.min(0.55, base + 0.2) : base;
        });

        if (isHovered && window.ScrollLock?.hasClickedCube && typeof scrambleCubeFaceText === 'function') {
            let logicalFace = materialFaceIndex != null
                ? toLogicalFaceFromMaterial(materialFaceIndex)
                : 0;
            scrambleCubeFaceText(cube, logicalFace);
        }
    }

    function createExploredMarker() {
        // Keep an empty placeholder so legacy calls remain safe.
        // Visual explored state now relies only on the back glow.
        const marker = new THREE.Object3D();
        marker.visible = false;
        return marker;
    }

    function createExploredGlowTexture() {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        g.addColorStop(0, 'rgba(2, 211, 213, 0.50)');
        g.addColorStop(0.35, 'rgba(2, 211, 213, 0.22)');
        g.addColorStop(1, 'rgba(2, 211, 213, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    }

    const exploredGlowTexture = createExploredGlowTexture();

    function createExploredBackGlow() {
        const mat = new THREE.SpriteMaterial({
            map: exploredGlowTexture,
            color: 0x8ffbff,
            transparent: true,
            opacity: 0.0,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending
        });
        const glow = new THREE.Sprite(mat);
        glow.visible = false;
        glow.renderOrder = 80;
        return glow;
    }

    function buildFaceOrder() {
        // 0 is always first (title face).
        // Then pick next faces with maximum angular distance
        // so transitions don't feel like tiny adjacent shifts.
        const normals = {
            0: new THREE.Vector3(0, 0, 1),   // front
            1: new THREE.Vector3(1, 0, 0),   // right
            2: new THREE.Vector3(0, 0, -1),  // back
            3: new THREE.Vector3(-1, 0, 0),  // left
            4: new THREE.Vector3(0, 1, 0),   // top
            5: new THREE.Vector3(0, -1, 0)   // bottom
        };

        const order = [0];
        let remaining = shuffleArray([1, 2, 3, 4, 5]);
        let prev = 0;

        while (remaining.length) {
            let bestIdx = 0;
            let bestScore = -Infinity;

            for (let i = 0; i < remaining.length; i++) {
                const candidate = remaining[i];
                const score = 1 - normals[prev].dot(normals[candidate]);
                if (score > bestScore) {
                    bestScore = score;
                    bestIdx = i;
                }
            }

            const next = remaining.splice(bestIdx, 1)[0];
            order.push(next);
            prev = next;
        }

        return order;
    }

    class ProjectCube {
        constructor(index, projectsForCube, orbitGroup, options = {}) {
            this.index = index;
            this.isGhost = !!options.isGhost;
            if (Array.isArray(projectsForCube)) {
                this.projects = projectsForCube.length ? [projectsForCube[0]] : [];
            } else if (projectsForCube) {
                this.projects = [projectsForCube];
            } else {
                this.projects = [];
            }
            const baseProject = this.projects[0] || null;
            while (this.projects.length < 6) {
                this.projects.push(baseProject);
            }

            const materials = this.isGhost
                ? Array.from({ length: 6 }, () => {
                    const mat = new THREE.MeshStandardMaterial({
                        color: 0xffffff,
                        emissive: new THREE.Color(0xffffff),
                        emissiveIntensity: 0.05,
                        roughness: 0.32,
                        metalness: 0.06,
                        transparent: true,
                        opacity: 0.85
                    });
                    mat.userData.baseEmissiveIntensity = 0.05;
                    return mat;
                })
                : this.projects.map((project, faceIndex) =>
                    createFaceTexture(project, faceIndex)
                );

            const cubeSize = this.isGhost ? 1.2 : 1.5;
            this.mesh = new THREE.Mesh(new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize), materials);
            this.personalSpeed = 0.8 + Math.random() * 0.4;
            this.rotDir = Math.random() > 0.5 ? 1 : -1;
            this.personalOrbitAngle = 0;
            this.state = 'intro';
            this.isHovered = false;
            this.groupId = orbitGroup?.id || 'primary';
            this.orbitGroup = orbitGroup || ORBIT_GROUPS.primary;
            this.groupIndex = index;

            this.introState = 'waiting';

            const cfg = CONFIG.introAnimation;
            this.spawnPos = new THREE.Vector3(
                Math.random() * (cfg.spawnRangeX[1] - cfg.spawnRangeX[0]) + cfg.spawnRangeX[0],
                Math.random() * (cfg.spawnRangeY[1] - cfg.spawnRangeY[0]) + cfg.spawnRangeY[0],
                Math.random() * (cfg.spawnRangeZ[1] - cfg.spawnRangeZ[0]) + cfg.spawnRangeZ[0]
            );

            const angle = (Math.PI * 2 * this.groupIndex) / Math.max(getGroupCount(this.groupId), 1);
            this.orbitTargetPos = new THREE.Vector3(
                Math.cos(angle) * CONFIG.orbitRadius,
                Math.sin(angle) * CONFIG.orbitRadius,
                0
            );

            this.vortexAngle = Math.atan2(this.spawnPos.y, this.spawnPos.x);
            this.vortexRadius = this.spawnPos.length();

            this.spinRotationSpeed = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            );

            this.mesh.position.copy(this.spawnPos);
            this.mesh.scale.set(1.0, 1.0, 1.0);
            this.mesh.visible = false;
            this.isExplored = false;
            this.exploredMarker = createExploredMarker();
            this.mesh.add(this.exploredMarker);
            this.exploredGlow = createExploredBackGlow();
            if (root.scene) root.scene.add(this.exploredGlow);

            this.reset();
            if (root.scene) root.scene.add(this.mesh);
        }

        prepareIntro() {
            const cfg = CONFIG.introAnimation;
            this.state = 'intro';
            this.introState = 'waiting';
            this.mesh.visible = false;
            this.spinRotationSpeed.set(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            );
            this.spawnPos.set(
                Math.random() * (cfg.spawnRangeX[1] - cfg.spawnRangeX[0]) + cfg.spawnRangeX[0],
                Math.random() * (cfg.spawnRangeY[1] - cfg.spawnRangeY[0]) + cfg.spawnRangeY[0],
                Math.random() * (cfg.spawnRangeZ[1] - cfg.spawnRangeZ[0]) + cfg.spawnRangeZ[0]
            );
            this.vortexAngle = Math.atan2(this.spawnPos.y, this.spawnPos.x);
            this.vortexRadius = this.spawnPos.length();
            this.mesh.position.copy(this.spawnPos);
            this.mesh.rotation.set(
                (Math.random() - 0.5) * Math.PI,
                (Math.random() - 0.5) * Math.PI,
                (Math.random() - 0.5) * Math.PI
            );
            this.currentZ = 0;
        }

        reset() {
            this.facesShown = 0;
            this.zoomStartVirtualScroll = null;
            this.rotationLocked = false;
            this.targetRotation = null;
            this.targetScale = CONFIG.baseScale;
            this.currentZ = 0;
            this.isHovered = false;
            this.facesOrder = buildFaceOrder();
            console.log(`ðŸ”„ Cube ${this.index} reset - Ordre des faces : [${this.facesOrder.join(', ')}]`);
            this.totalFacesToShow = 6;
            this.isInDetailView = false;
            this.currentFaceIndex = null;
            this.faceCountUpdated = false;
            this.returnScrollStart = null;
            this.isWaitingForScrollStop = false;
            this.returnWaitTime = 0;
            this.updateExploredMarker();
        }

        setExplored(value = true) {
            this.isExplored = !!value;
            if (!this.isGhost) {
                this.mesh.material.forEach((mat) => {
                    const base = mat.userData?.baseEmissiveIntensity ?? 0.18;
                    mat.emissiveIntensity = this.isExplored ? Math.max(base, 0.34) : base;
                });
            }
            this.updateExploredMarker();
        }

        updateExploredMarker() {
            if (!this.exploredMarker) return;
            const visibleInState = this.state === 'orbit' || this.state === 'returning';
            this.exploredMarker.visible = !!this.isExplored && visibleInState;
            if (this.exploredGlow) {
                this.exploredGlow.visible = !!this.isExplored && visibleInState && this.mesh.visible;
            }
            if (!this.exploredMarker.visible) return;
            const pulse = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(performance.now() * 0.006));
            if (this.exploredMarker.material) {
                this.exploredMarker.material.opacity = pulse;
            }

            if (this.exploredGlow?.visible && root.camera) {
                const cubePos = new THREE.Vector3();
                const toCamera = new THREE.Vector3();
                this.mesh.getWorldPosition(cubePos);
                toCamera.copy(root.camera.position).sub(cubePos).normalize();
                const behindPos = cubePos.clone().sub(toCamera.multiplyScalar(0.55));
                this.exploredGlow.position.copy(behindPos);

                const baseScale = Math.max(2.6, 3.1 * this.mesh.scale.x);
                this.exploredGlow.scale.set(baseScale, baseScale, 1);
                if (this.exploredGlow.material) {
                    this.exploredGlow.material.opacity = 0.28 + 0.18 * (0.5 + 0.5 * Math.sin(performance.now() * 0.004));
                }
            }
        }

        activateDetailView() {
            const faceIndex = this.getCurrentVisibleFace();
            const project = this.projects[faceIndex];
            if (!project) return;

            const state = root.state || (root.state = {});
            if (state.hoveredCube) {
                setCubeHover(state.hoveredCube, false);
                state.hoveredCube = null;
            }
            this.state = 'transition-to-detail';
            this.rotationLocked = true;
            this.targetScale = CONFIG.activeScale;
            this.currentFaceIndex = faceIndex;
        }

        getCurrentVisibleFace() {
            if (this.targetRotation) {
                const rots = [
                    { x: 0, y: 0 },
                    { x: 0, y: Math.PI / 2 },
                    { x: 0, y: Math.PI },
                    { x: 0, y: -Math.PI / 2 },
                    { x: Math.PI / 2, y: 0 },
                    { x: -Math.PI / 2, y: 0 }
                ];

                for (let i = 0; i < rots.length; i++) {
                    const rot = rots[i];
                    const normalizedTarget = {
                        x: normalizeAngle(this.targetRotation.x),
                        y: normalizeAngle(this.targetRotation.y)
                    };
                    const normalizedRot = {
                        x: normalizeAngle(rot.x),
                        y: normalizeAngle(rot.y)
                    };

                    if (Math.abs(normalizedTarget.x - normalizedRot.x) < 0.3 &&
                        Math.abs(normalizedTarget.y - normalizedRot.y) < 0.3) {
                        return i;
                    }
                }
            }

            return 0;
        }

        updateIntroAnimation(elapsedTime, delta) {
            const cfg = CONFIG.introAnimation;

            if (elapsedTime < cfg.initialDelay) {
                this.introState = 'waiting';
                this.mesh.visible = false;
                return;
            }

            if (!this.mesh.visible) {
                this.mesh.visible = true;
            }

            const adjustedTime = elapsedTime - cfg.initialDelay;

            if (adjustedTime < cfg.vortexDuration) {
                this.introState = 'vortex';
                const vortexProgress = adjustedTime / cfg.vortexDuration;
                this.vortexAngle += cfg.vortexRotationSpeed * delta * (1 + vortexProgress * 0.5);
                this.vortexRadius *= cfg.vortexSpiralTightness;

                const spiralX = Math.cos(this.vortexAngle) * this.vortexRadius;
                const spiralY = Math.sin(this.vortexAngle) * this.vortexRadius;

                const lerpFactor = 0.05 * delta;
                this.mesh.position.x += (spiralX - this.mesh.position.x) * lerpFactor;
                this.mesh.position.y += (spiralY - this.mesh.position.y) * lerpFactor;
                this.mesh.position.z += (0 - this.mesh.position.z) * lerpFactor * 0.5;

                // Déclenche un léger spin plus tôt pendant le rassemblement
                const earlySpinT = Math.max(0, (vortexProgress - 0.25) / 0.75);
                const earlySpin = cfg.spinMaxSpeed * 0.08 * easing.smoothstep(earlySpinT) * delta * 20;
                this.mesh.rotation.x += this.spinRotationSpeed.x * earlySpin;
                this.mesh.rotation.y += this.spinRotationSpeed.y * earlySpin;
                this.mesh.rotation.z += this.spinRotationSpeed.z * earlySpin;

                return;
            }

            if (adjustedTime < cfg.vortexDuration + cfg.centerHoldDuration) {
                this.introState = 'center-hold';
                const holdTime = adjustedTime - cfg.vortexDuration;
                const t = cfg.centerHoldDuration > 0 ? holdTime / cfg.centerHoldDuration : 1;
                const centerEase = easing.smoothstep(Math.min(1, t));

                const toCenter = new THREE.Vector3(0, 0, 0);
                this.mesh.position.lerp(toCenter, (0.06 + 0.1 * centerEase) * delta);

                // Garde un léger spin pour éviter le "stop" visuel
                const holdSpin = cfg.spinMaxSpeed * 0.06 * centerEase * delta * 20;
                this.mesh.rotation.x += this.spinRotationSpeed.x * holdSpin;
                this.mesh.rotation.y += this.spinRotationSpeed.y * holdSpin;
                this.mesh.rotation.z += this.spinRotationSpeed.z * holdSpin;

                return;
            }

            if (adjustedTime < cfg.vortexDuration + cfg.centerHoldDuration + cfg.spinUpDuration) {
                this.introState = 'spin-up';
                const spinTime = adjustedTime - cfg.vortexDuration - cfg.centerHoldDuration;

                this.mesh.position.lerp(new THREE.Vector3(0, 0, 0), 0.12 * delta);

                const delayedT = Math.max(0, (spinTime - cfg.spinStartDelay) / cfg.spinRampDuration);
                const eased = easing.smoothstep(Math.min(1, delayedT));
                const spinSpeed = cfg.spinMaxSpeed * eased * delta * 20;

                this.mesh.rotation.x += this.spinRotationSpeed.x * spinSpeed;
                this.mesh.rotation.y += this.spinRotationSpeed.y * spinSpeed;
                this.mesh.rotation.z += this.spinRotationSpeed.z * spinSpeed;

                return;
            }

            this.introState = 'orbit';
            this.state = 'orbit';
        }

        getTargetOrbitPosition() {
            const groupCount = Math.max(getGroupCount(this.groupId), 1);
            const baseOffset = (Math.PI * 2 * this.groupIndex) / groupCount;
            const angle = this.personalOrbitAngle + baseOffset + (this.orbitGroup.phaseOffset || 0);

            const tx = Math.cos(angle) * (this.orbitGroup.radius || CONFIG.orbitRadius);
            const ty = Math.sin(angle) * (this.orbitGroup.radius || CONFIG.orbitRadius);
            const zPhase = Math.sin(this.personalOrbitAngle * 0.8);
            const t = (zPhase + 1) * 0.5;
            const easedT = t < 0.5
                ? 0.5 * Math.pow(t * 2, 2.6)
                : 1 - 0.5 * Math.pow((1 - t) * 2, 2.6);
            const easedPhase = easedT * 2 - 1;
            const tz = (tx - ty) * 0.5 * easedPhase + (this.orbitGroup.zOffset || 0);

            return new THREE.Vector3(tx, ty, tz);
        }

        updateOrbitAngle(delta) {
            const state = root.state || (root.state = {});
            const oscillationFactor = 1.0 + Math.sin(state.globalOrbitOscillationTime || 0) * (CONFIG.orbitSpeedOscillation / CONFIG.orbitRotationSpeed);
            const dir = this.orbitGroup.rotationMultiplier || 1;
            this.personalOrbitAngle += CONFIG.orbitRotationSpeed * oscillationFactor * dir * delta;
        }

        getTargetOrbitScale(tz) {
            return CONFIG.baseScale + (tz * 0.05);
        }

        updateOrbitPosition(delta) {
            const state = root.state || (root.state = {});
            const targetPos = this.getTargetOrbitPosition();

            this.mesh.position.lerp(targetPos, 0.08 * delta);
            this.targetScale = this.getTargetOrbitScale(targetPos.z);

            // Cursor-relative zoom bias:
            // cubes in the cursor direction become slightly larger,
            // opposite cubes become slightly smaller.
            const cursorX = Math.max(-1, Math.min(1, state.cursorNormX || 0));
            const cursorY = Math.max(-1, Math.min(1, state.cursorNormY || 0));
            const radiusRef = (ORBIT_GROUPS.secondary?.radius || CONFIG.orbitRadius + 2.2) + 1.5;
            const cubeNX = Math.max(-1, Math.min(1, targetPos.x / radiusRef));
            const cubeNY = Math.max(-1, Math.min(1, targetPos.y / radiusRef));
            const directionalMatch = (cubeNX * cursorX + cubeNY * cursorY) * 0.5;
            const cursorScaleBoost = directionalMatch * 0.68;
            this.targetScale += cursorScaleBoost;

            if (this === state.hoveredCube && this.state === 'orbit') {
                this.targetScale += CONFIG.hoverScaleBoost;
            }
            this.targetScale = Math.max(0.72, Math.min(1.42, this.targetScale));
            this.mesh.rotation.y += CONFIG.baseRotationSpeed * this.personalSpeed * this.rotDir * delta;
            this.mesh.rotation.x += CONFIG.baseRotationSpeed * 0.5 * this.personalSpeed * delta;
            if (this.state === 'returning') {
                const distance = this.mesh.position.distanceTo(targetPos);
                const scaleDiff = Math.abs(this.mesh.scale.x - this.targetScale);

                if (distance < 0.15 && scaleDiff < 0.01) {
                    console.log(`âœ… Cube ${this.index} - Retour Ã  l'orbite terminÃ© (distance: ${distance.toFixed(3)}, scale diff: ${scaleDiff.toFixed(3)})`);
                    this.state = 'orbit';
                    this.reset();
                }
            }
            this.updateExploredMarker();
        }
    }

    function handleZoom(cube, vScroll, delta) {
        const state = root.state || (root.state = {});
        cube.updateExploredMarker();
        if (cube.zoomStartVirtualScroll === null) cube.zoomStartVirtualScroll = vScroll;
        if (!cube.isExplored && cube.state === 'zoom-animation') {
            const progressed = vScroll - cube.zoomStartVirtualScroll;
            if (progressed > 24) {
                cube.setExplored(true);
            }
        }


        if (cube.state === 'transition-to-detail') {
            const targetPos = new THREE.Vector3(0, 0, CONFIG.cubeFocusZ);
            const smoothFactor = 0.08 * delta;
            cube.mesh.position.lerp(targetPos, smoothFactor);
            if (cube.targetRotation) {
                cube.mesh.rotation.x = lerpAngle(cube.mesh.rotation.x, cube.targetRotation.x, smoothFactor);
                cube.mesh.rotation.y = lerpAngle(cube.mesh.rotation.y, cube.targetRotation.y, smoothFactor);
            }
            if (cube.mesh.position.distanceTo(targetPos) < 0.05) {
                cube.mesh.position.copy(targetPos);
                cube.state = 'zoom-animation';
                cube.isInDetailView = state.isDetailViewActive = true;
                cube.detailViewStartScroll = vScroll;
            }
            return;
        }

        if (cube.isInDetailView) {
            cube.mesh.position.z = CONFIG.cubeFocusZ;
            const scrolled = vScroll - cube.detailViewStartScroll;
            const remaining = CONFIG.detailScrollMax - scrolled;

            if (window.ScrollLock && window.ScrollLock.updateFaceProgress) {
                window.ScrollLock.updateFaceProgress(cube.facesShown + 1, remaining, true);
            }

            if (scrolled >= CONFIG.detailScrollMax) {
                console.log(`ðŸ“– Cube ${cube.index} - Sortie de la vue dÃ©taillÃ©e (face ${cube.facesShown + 1})`);

                cube.isInDetailView = state.isDetailViewActive = false;
                if (state.leftPanel) {
                    state.leftPanel.style.width = '0px';
                    state.rightPanel.style.width = '0px';
                    setTimeout(() => {
                        state.leftPanel.remove();
                        state.rightPanel.remove();
                        state.leftPanel = null;
                        state.rightPanel = null;
                        state.currentProject = null;
                    }, 1500);
                }
                cube.state = 'zoom-animation';
                cube.rotationLocked = false;
                cube.targetRotation = null;
                cube.faceCountUpdated = false;

                if (cube.facesShown >= cube.totalFacesToShow) {
                    cube.setExplored(true);
                    console.log(`âœ… Cube ${cube.index} - Sortie de la vue dÃ©taillÃ©e, toutes les faces vues ! Attente de ${CONFIG.returnToOrbitScrollDistance} unitÃ©s de scroll...`);
                    cube.isWaitingForScrollStop = true;
                    cube.returnScrollStart = vScroll;
                }
            }
            return;
        }

        if (cube.facesShown >= cube.totalFacesToShow && !cube.isWaitingForScrollStop) {
            cube.setExplored(true);
            cube.isWaitingForScrollStop = true;
            cube.returnScrollStart = vScroll;
        }

        if (cube.isWaitingForScrollStop) {
            const scrollSinceEnd = vScroll - cube.returnScrollStart;
            cube.returnWaitTime += delta;

            cube.mesh.position.x = 0;
            cube.mesh.position.y = 0;
            cube.mesh.position.z = 0;

            cube.mesh.rotation.y += CONFIG.baseRotationSpeed * cube.personalSpeed * cube.rotDir * delta;
            cube.mesh.rotation.x += CONFIG.baseRotationSpeed * 0.5 * cube.personalSpeed * delta;

            const remaining = CONFIG.returnToOrbitScrollDistance - scrollSinceEnd;
            if (window.ScrollLock && window.ScrollLock.updateFaceProgress) {
                window.ScrollLock.updateFaceProgress(cube.totalFacesToShow + 1, remaining, false);
            }

            if (scrollSinceEnd >= CONFIG.returnToOrbitScrollDistance || cube.returnWaitTime > 60) {
                console.log(`ðŸ”„ Cube ${cube.index} - Scroll stop terminÃ©, retour Ã  l'orbite`);
                cube.state = 'returning';
                cube.isWaitingForScrollStop = false;
                cube.returnWaitTime = 0;
                window.isCubeAnimating = false;
                if (root.notifyUI) root.notifyUI();
            }

            return;
        }

        const scrollProgress = vScroll - cube.zoomStartVirtualScroll;
        const currentCycleProgress = scrollProgress - (cube.facesShown * (CONFIG.zoomDistance + CONFIG.dezoomDistance + CONFIG.postAnimationBuffer));
        let targetZ = 0;

        if (!cube.targetRotation && cube.facesShown < cube.totalFacesToShow) {
            const faceIndex = cube.facesOrder[cube.facesShown];
            console.log(`ðŸŽ² Cube ${cube.index} - Face ${cube.facesShown + 1}/6 : montrant la face ${faceIndex}`);
            const rots = [
                { x: 0, y: 0 },
                { x: 0, y: Math.PI / 2 },
                { x: 0, y: Math.PI },
                { x: 0, y: -Math.PI / 2 },
                { x: Math.PI / 2, y: 0 },
                { x: -Math.PI / 2, y: 0 }
            ];
            cube.targetRotation = rots[faceIndex];
        }

        const cycleTotalDistance = CONFIG.zoomDistance + CONFIG.dezoomDistance + CONFIG.postAnimationBuffer;
        const pixelsUntilNextFace = cycleTotalDistance - currentCycleProgress;

        if (window.ScrollLock && window.ScrollLock.updateFaceProgress && cube.facesShown < cube.totalFacesToShow) {
            window.ScrollLock.updateFaceProgress(cube.facesShown + 1, pixelsUntilNextFace, false);
        }

        if (currentCycleProgress < CONFIG.zoomDistance) {
            const t = Math.max(0, currentCycleProgress / CONFIG.zoomDistance);
            cube.rotationLocked = t > 0.12;
            targetZ = CONFIG.cubeFocusZ * easing.easeInOutCubic(t);
        } else if (currentCycleProgress < CONFIG.zoomDistance + CONFIG.dezoomDistance) {
            const t = Math.min(1, (currentCycleProgress - CONFIG.zoomDistance) / CONFIG.dezoomDistance);
            cube.rotationLocked = t < 0.12;
            targetZ = CONFIG.cubeFocusZ * (1 - easing.easeInOutCubic(t));
        } else {
            targetZ = 0;
            cube.rotationLocked = false;

            if (currentCycleProgress >= CONFIG.zoomDistance + CONFIG.dezoomDistance + CONFIG.postAnimationBuffer) {
                cube.facesShown++;
                cube.faceCountUpdated = false;
                cube.targetRotation = null;

                if (cube.facesShown >= cube.totalFacesToShow) {
                    console.log(`âœ… Cube ${cube.index} - Toutes les faces vues ! Attente de ${CONFIG.returnToOrbitScrollDistance} unitÃ©s de scroll...`);
                    cube.isWaitingForScrollStop = true;
                    cube.returnScrollStart = vScroll;
                }
            }
        }

        if (!cube.rotationLocked) {
            cube.mesh.rotation.y += CONFIG.baseRotationSpeed * cube.personalSpeed * cube.rotDir * delta;
            cube.mesh.rotation.x += CONFIG.baseRotationSpeed * 0.5 * cube.personalSpeed * delta;
        } else if (cube.targetRotation) {
            const rotFactor = CONFIG.rotationLerpFactor * delta;
            cube.mesh.rotation.x = lerpAngle(cube.mesh.rotation.x, cube.targetRotation.x, rotFactor);
            cube.mesh.rotation.y = lerpAngle(cube.mesh.rotation.y, cube.targetRotation.y, rotFactor);
        }

        cube.currentZ += (targetZ - cube.currentZ) * CONFIG.zoomLerpFactor * delta;
        cube.mesh.position.z = cube.currentZ;
    }

    root.ProjectCube = ProjectCube;
    root.setCubeHover = setCubeHover;
    root.handleZoom = handleZoom;
})();
