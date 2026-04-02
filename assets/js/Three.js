(function () {
    const container = document.getElementById('cubeSection');
    if (!container) return;

    const root = (window.ThreePortfolio = window.ThreePortfolio || {});
    const { CONFIG, ORBIT_GROUPS, whiteCrossCursor } = root;
    const { normalizeAngle } = root.utils || {};
    const { ProjectCube, setCubeHover, handleZoom } = root;

    root.container = container;
    root.state = root.state || {};
    const state = root.state;

    const loadingScreen = document.getElementById('loadingScreen');
    const loadingNumber = document.getElementById('loadingNumber');
    const LOADING_DURATION_MS = 3500;
    let loadingStartTime = null;
    let loadingDone = false;
    let assetsReady = false;
    let loadingHidden = false;

    const updateLoadingNumber = (time) => {
        if (!loadingNumber) return;
        if (loadingStartTime === null) loadingStartTime = time;
        const progress = Math.min(1, (time - loadingStartTime) / LOADING_DURATION_MS);
        const value = Math.floor(progress * 100);
        loadingNumber.textContent = String(value);
        if (progress >= 1) loadingDone = true;
    };

    const hideLoading = () => {
        if (loadingHidden) return;
        loadingHidden = true;
        if (!loadingScreen) {
            document.body.classList.remove('loading-active');
            return;
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        loadingScreen.classList.add('slide-out');
        setTimeout(() => {
            loadingScreen.classList.add('is-hidden');
            loadingScreen.setAttribute('aria-busy', 'false');
            document.body.classList.remove('loading-active');
        }, 800);
    };

    if (loadingScreen) {
        document.body.classList.add('loading-active');
        setTimeout(() => {
            if (!loadingHidden) hideLoading();
        }, LOADING_DURATION_MS + 1200);
    }

    state.cubes = [];
    state.isDetailViewActive = false;
    state.leftPanel = null;
    state.rightPanel = null;
    state.currentProject = null;
    state.introAnimationActive = false;
    state.introStartTime = null;
    state.pendingIntro = false;
    state.isReady = false;
    state.hoveredCube = null;
    state.isRightDragActive = false;
    state.lastRightDrag = { x: 0, y: 0 };
    state.globalOrbitOscillationTime = 0;
    state.cursorNormX = 0;
    state.cursorNormY = 0;
    state.cursorVisualX = 0;
    state.cursorVisualY = 0;
    state.hoveredFaceMaterialIndex = null;
    state.hasClickedAnyCube = false;
    state.activeCategory = 'all';

    window.isCubeAnimating = false;

    root.notifyUI = function () {
        document.dispatchEvent(new CustomEvent('cubeStatusChange'));
    };

    function createGridWebGLBackground() {
        const MAX_MASS_WELLS = 16;
        const canvas = document.createElement('canvas');
        canvas.className = 'cube-webgl-grid';
        Object.assign(canvas.style, {
            position: 'absolute',
            inset: '-6%',
            width: '112%',
            height: '112%',
            pointerEvents: 'none',
            zIndex: '0'
        });
        container.appendChild(canvas);

        const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
        if (!gl) {
            const fallback = document.createElement('div');
            fallback.className = 'cube-parallax-pattern';
            container.appendChild(fallback);
            return {
                fx: { mx: 0.5, my: 0.5 },
                resize() {},
                render() {
                    const cursorVisualX = state.cursorVisualX || 0;
                    const cursorVisualY = state.cursorVisualY || 0;
                    const inten = Math.min(1, Math.hypot(cursorVisualX, cursorVisualY));
                    fallback.style.setProperty('--bg-shift-x', `${cursorVisualX * 26}px`);
                    fallback.style.setProperty('--bg-shift-y', `${cursorVisualY * -20}px`);
                    fallback.style.setProperty('--bg-scale', `${1 + inten * 0.08}`);
                    fallback.style.setProperty('--bg-origin-x', `${50 + cursorVisualX * 18}%`);
                    fallback.style.setProperty('--bg-origin-y', `${50 - cursorVisualY * 18}%`);
                }
            };
        }
        gl.getExtension('OES_standard_derivatives');

        const VS = `
            attribute vec2 a_pos;
            varying vec2 v_uv;
            void main() {
                v_uv = a_pos * 0.5 + 0.5;
                gl_Position = vec4(a_pos, 0.0, 1.0);
            }
        `;
        const FS = `
            #extension GL_OES_standard_derivatives : enable
            precision highp float;
            varying vec2 v_uv;
            uniform vec2  u_res;
            uniform float u_time;
            uniform vec2  u_cursor;
            uniform float u_energy;
            uniform vec2  u_velocity;
            uniform int   u_massCount;
            uniform vec2  u_massPos[${MAX_MASS_WELLS}];
            uniform float u_massStr[${MAX_MASS_WELLS}];

            vec2 hash2(vec2 p) {
                p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3)));
                return -1.0 + 2.0*fract(sin(p)*43758.5453);
            }
            float snoise(vec2 p) {
                const float K1=0.366025404, K2=0.211324865;
                vec2 i=floor(p+(p.x+p.y)*K1), a=p-i+(i.x+i.y)*K2;
                vec2 o=a.x>a.y?vec2(1,0):vec2(0,1);
                vec2 b=a-o+K2, c=a-1.0+2.0*K2;
                vec3 h=max(0.5-vec3(dot(a,a),dot(b,b),dot(c,c)),0.0);
                vec3 n=h*h*h*h*vec3(dot(a,hash2(i)),dot(b,hash2(i+o)),dot(c,hash2(i+vec2(1))));
                return dot(n,vec3(70.0));
            }
            float gridLine(vec2 px) {
                float sp = 30.0;
                vec2 g  = abs(fract(px/sp + 0.5) - 0.5) * sp;
                vec2 fw = fwidth(px);
                vec2 ln = smoothstep(fw*1.2, vec2(0.0), g - fw*0.5);
                return max(ln.x, ln.y);
            }
            void main() {
                vec2 uv = v_uv;
                vec2 px = uv * u_res;
                vec2 ar = vec2(u_res.x/u_res.y, 1.0);
                vec2 toC = (uv - u_cursor) * ar;
                float dist = length(toC);
                float env  = smoothstep(0.18, 0.0, dist) * u_energy;
                vec2 dPx = px;

                float massEnv = 0.0;
                vec2 massWarp = vec2(0.0);
                for (int i = 0; i < ${MAX_MASS_WELLS}; i++) {
                    if (i >= u_massCount) break;
                    vec2 mto = (uv - u_massPos[i]) * ar;
                    float md = length(mto);
                    float menv = smoothstep(0.30, 0.0, md) * u_massStr[i];
                    massEnv += menv;
                    vec2 mdir = md > 0.001 ? normalize(mto) / ar : vec2(0.0);
                    massWarp += (-mdir) * menv;
                }
                massEnv = clamp(massEnv, 0.0, 1.0);
                if (massEnv > 0.001) {
                    dPx += massWarp * 34.0;
                    float bend = sin((uv.x + uv.y + u_time * 0.15) * 28.0);
                    dPx += massWarp.yx * vec2(1.0, -1.0) * bend * massEnv * 8.0;
                }

                if (env > 0.001) {
                    float wave  = sin(dist * 42.0 - u_time * 5.8);
                    vec2 radDir = dist > 0.001 ? normalize(toC)/ar : vec2(0.0);
                    dPx += radDir * wave * env * 16.0;
                    float nx = snoise(uv*4.0 + vec2(u_time*0.5, 0.0));
                    float ny = snoise(uv*4.0 + vec2(0.0, u_time*0.5) + vec2(3.7,1.9));
                    float nx2= snoise(uv*9.0 - vec2(u_time*0.3, 0.0));
                    float ny2= snoise(uv*9.0 - vec2(0.0, u_time*0.3) + vec2(2.1,5.1));
                    dPx.x += (nx*0.6 + nx2*0.4) * env * 21.0;
                    dPx.y += (ny*0.6 + ny2*0.4) * env * 21.0;
                    float velMag = clamp(length(u_velocity)*12.0, 0.0, 1.0);
                    vec2 velN = length(u_velocity)>0.001 ? normalize(u_velocity) : vec2(0.0);
                    float stream = snoise(uv*6.0 - velN*u_time*2.5);
                    dPx += velN * stream * env * velMag * 16.0;
                }
                float g = gridLine(dPx);
                vec3 col = vec3(0.15, 0.18, 0.27);
                float glow1 = smoothstep(0.38, 0.0, length((uv - vec2(0.20, 0.70))*ar));
                float glow2 = smoothstep(0.44, 0.0, length((uv - vec2(0.80, 0.30))*ar));
                col = mix(col, vec3(0.40, 0.57, 0.94), glow1 * 0.24);
                if (massEnv > 0.001) {
                    vec3 gravTint = vec3(0.65, 0.38, 0.94);
                    col = mix(col, gravTint, massEnv * 0.12);
                }
                if (env > 0.001) {
                    float h = snoise(uv*7.0 + u_time*0.85)*0.5+0.5;
                    vec3 c0 = vec3(0.40, 0.66, 0.94);
                    vec3 c1 = vec3(0.40, 0.49, 0.94);
                    vec3 c2 = vec3(0.65, 0.38, 0.94);
                    vec3 iris = h < 0.5 ? mix(c0,c1,h*2.0) : mix(c1,c2,(h-0.5)*2.0);
                    col = mix(col, iris, env * 0.34);
                }
                float base = 0.035 + glow1*0.05 + glow2*0.03;
                float withEffect = base + env * 0.26 + massEnv * 0.12;
                float lineAlpha = clamp(g * withEffect, 0.0, 1.0);
                gl_FragColor = vec4(col * lineAlpha, lineAlpha);
            }
        `;

        function mkShader(type, src) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                console.error(gl.getShaderInfoLog(s));
            }
            return s;
        }
        const prog = gl.createProgram();
        gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VS));
        gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const vbuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,-1, 1,1, -1,1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(prog, 'a_pos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        const uRes = gl.getUniformLocation(prog, 'u_res');
        const uTime = gl.getUniformLocation(prog, 'u_time');
        const uCursor = gl.getUniformLocation(prog, 'u_cursor');
        const uEnergy = gl.getUniformLocation(prog, 'u_energy');
        const uVelocity = gl.getUniformLocation(prog, 'u_velocity');
        const uMassCount = gl.getUniformLocation(prog, 'u_massCount');
        const uMassPos = gl.getUniformLocation(prog, 'u_massPos');
        const uMassStr = gl.getUniformLocation(prog, 'u_massStr');

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const fx = {
            w: 1, h: 1,
            mx: 0.5, my: 0.5,
            lcx: 0.5, lcy: 0.5,
            lvx: 0, lvy: 0,
            lpx: 0.5, lpy: 0.5,
            energy: 0,
            t0: performance.now()
        };

        function resize() {
            fx.w = container.clientWidth || window.innerWidth;
            fx.h = container.clientHeight || window.innerHeight;
            canvas.width = fx.w;
            canvas.height = fx.h;
            gl.viewport(0, 0, fx.w, fx.h);
        }

        function render(massWells = []) {
            const t = (performance.now() - fx.t0) / 1000;
            canvas.style.transformOrigin = `50% 50%`;
            canvas.style.transform = `translate3d(0px, 0px, 0) scale(1)`;

            fx.lcx = fx.mx;
            fx.lcy = fx.my;
            fx.lvx = fx.lcx - fx.lpx;
            fx.lvy = fx.lcy - fx.lpy;
            fx.lpx = fx.lcx; fx.lpy = fx.lcy;
            const speed = Math.hypot(fx.lvx, fx.lvy);
            const target = Math.min(1.0, speed * 28.0);
            fx.energy = target;

            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform2f(uRes, fx.w, fx.h);
            gl.uniform1f(uTime, t);
            gl.uniform2f(uCursor, fx.lcx, fx.lcy);
            gl.uniform1f(uEnergy, fx.energy);
            gl.uniform2f(uVelocity, fx.lvx, fx.lvy);
            const count = Math.min(massWells.length, MAX_MASS_WELLS);
            const posData = new Float32Array(MAX_MASS_WELLS * 2);
            const strData = new Float32Array(MAX_MASS_WELLS);
            for (let i = 0; i < count; i++) {
                const w = massWells[i];
                posData[i * 2] = w.x;
                posData[i * 2 + 1] = w.y;
                strData[i] = w.s;
            }
            gl.uniform1i(uMassCount, count);
            gl.uniform2fv(uMassPos, posData);
            gl.uniform1fv(uMassStr, strData);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }

        return { fx, resize, render };
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = CONFIG.cameraZ;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if (renderer.outputColorSpace !== undefined && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
    } else {
        renderer.outputEncoding = THREE.sRGBEncoding;
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    container.appendChild(renderer.domElement);

    Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', zIndex: '1', cursor: 'crosshair' });
    const setCanvasCursor = (isHover) => {
        renderer.domElement.style.cursor = isHover ? whiteCrossCursor : 'crosshair';
    };

    scene.fog = new THREE.Fog(0x1a1a1a, 8, 24);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.92);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2a2a2a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.18);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.62);
    rimLight.position.set(-6, 2, -5);
    scene.add(rimLight);

    const camLight = new THREE.PointLight(0xffffff, 0.55);
    camera.add(camLight);
    scene.add(camera);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let composer = null;
    let bloomPass = null;
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
        composer = new THREE.EffectComposer(renderer);
        composer.addPass(new THREE.RenderPass(scene, camera));
        bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(container.clientWidth, container.clientHeight),
            CONFIG.bloom.strength,
            CONFIG.bloom.radius,
            CONFIG.bloom.threshold
        );
        composer.addPass(bloomPass);
    }

    root.scene = scene;
    root.camera = camera;
    root.renderer = renderer;
    root.raycaster = raycaster;
    root.mouse = mouse;
    root.composer = composer;
    root.bloomPass = bloomPass;
    const gridFx = createGridWebGLBackground();
    gridFx.resize();

    function closePanels() {
        if (!state.leftPanel || !state.rightPanel) return;
        state.leftPanel.style.width = '0px';
        state.rightPanel.style.width = '0px';
        setTimeout(() => {
            if (state.leftPanel) state.leftPanel.remove();
            if (state.rightPanel) state.rightPanel.remove();
            state.leftPanel = null;
            state.rightPanel = null;
            state.currentProject = null;
        }, 280);
    }

    function getActiveCube() {
        return state.cubes.find(c =>
            c.state === 'moving-to-center' ||
            c.state === 'zoom-animation' ||
            c.state === 'transition-to-detail' ||
            c.isInDetailView ||
            c.isWaitingForScrollStop
        ) || null;
    }

    function getCubeProject(cube) {
        if (!cube || !Array.isArray(cube.projects) || cube.projects.length === 0) return null;
        const faceIdx = typeof cube.getCurrentVisibleFace === 'function'
            ? cube.getCurrentVisibleFace()
            : 0;
        return cube.projects[faceIdx] || cube.projects[0] || null;
    }

    function getProjectCategories(project) {
        const raw = project?.metadata?.category;
        const list = Array.isArray(raw) ? raw : [raw];
        const normalized = list
            .map((value) => String(value || '').toLowerCase())
            .filter(Boolean)
            .map((value) => (value.includes('design') ? 'design' : 'dev'));
        return normalized.length ? Array.from(new Set(normalized)) : ['dev'];
    }

    function isCubeAllowedByFilter(cube) {
        if (!cube) return false;
        if (state.activeCategory === 'all') return true;
        const categories = Array.isArray(cube.projectCategories)
            ? cube.projectCategories
            : (cube.projectCategory ? [cube.projectCategory] : []);
        return categories.includes(state.activeCategory);
    }

    function applyCategoryFilter(category) {
        state.activeCategory = category || 'all';

        state.cubes.forEach((cube) => {
            const isAllowed = isCubeAllowedByFilter(cube);
            cube.isFilteredOut = !isAllowed;
            if (cube.isFilteredOut) {
                cube.mesh.visible = false;
                if (cube.exploredGlow) cube.exploredGlow.visible = false;
            } else if (!state.introAnimationActive || cube.state !== 'intro') {
                cube.mesh.visible = true;
                if (typeof cube.updateExploredMarker === 'function') cube.updateExploredMarker();
            }
        });

        if (state.hoveredCube && state.hoveredCube.isFilteredOut) {
            setCubeHover(state.hoveredCube, false);
            state.hoveredCube = null;
            state.hoveredFaceMaterialIndex = null;
            hideHoverHint();
            setCanvasCursor(false);
        }

        const active = getActiveCube();
        if (active && active.isFilteredOut) {
            skipActiveCube();
        }
    }

    function initCategoryFilterUi() {
        const wrapper = document.getElementById('cubeCategoryFilter');
        if (!wrapper) return;
        const buttons = Array.from(wrapper.querySelectorAll('.cube-filter-btn'));
        if (!buttons.length) return;

        const syncActiveButton = (category) => {
            buttons.forEach((button) => {
                button.classList.toggle('is-active', button.dataset.category === category);
            });
        };

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const nextCategory = button.dataset.category || 'all';
                syncActiveButton(nextCategory);
                applyCategoryFilter(nextCategory);
            });
        });

        syncActiveButton(state.activeCategory);
    }

    function skipActiveCube() {
        const active = getActiveCube();
        if (!active) return;
        closePanels();
        active.isInDetailView = false;
        active.isWaitingForScrollStop = false;
        active.returnWaitTime = 0;
        active.rotationLocked = false;
        active.targetRotation = null;
        active.targetScale = CONFIG.baseScale;
        active.state = 'returning';
        state.isDetailViewActive = false;
        window.isCubeAnimating = false;
        if (window.ScrollLock && window.ScrollLock.resetForNewEntry) {
            window.ScrollLock.resetForNewEntry();
        }
        root.notifyUI();
    }

    function createActionUi() {
        const wrapper = document.createElement('div');
        wrapper.className = 'cube-action-ui';

        const title = document.createElement('a');
        title.className = 'cube-result-title is-disabled';
        title.textContent = 'PROJECT';
        title.target = '_blank';
        title.rel = 'noopener noreferrer';
        wrapper.appendChild(title);

        const skip = document.createElement('button');
        skip.type = 'button';
        skip.className = 'cube-skip-button';
        skip.textContent = 'Skip';
        skip.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            skipActiveCube();
        });

        container.appendChild(wrapper);
        container.appendChild(skip);
        state.actionUi = { wrapper, title, skip };
    }

    function createHoverHintUi() {
        const hint = document.createElement('div');
        hint.className = 'cube-hover-hint';
        hint.textContent = 'Click';
        container.appendChild(hint);
        state.hoverHint = {
            el: hint,
            hideTimer: null,
            visible: false
        };
    }

    function placeHoverHint(clientX, clientY) {
        const ui = state.hoverHint;
        if (!ui?.el) return;
        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left + 14;
        const y = clientY - rect.top - 30;
        const maxX = rect.width - 12;
        const maxY = rect.height - 12;
        ui.el.style.transform = `translate3d(${Math.max(8, Math.min(maxX, x))}px, ${Math.max(8, Math.min(maxY, y))}px, 0)`;
    }

    function showHoverHint() {
        const ui = state.hoverHint;
        if (!ui?.el) return;
        if (ui.hideTimer) {
            clearTimeout(ui.hideTimer);
            ui.hideTimer = null;
        }
        ui.visible = true;
        ui.el.classList.add('is-visible');
    }

    function hideHoverHint() {
        const ui = state.hoverHint;
        if (!ui?.el) return;
        if (ui.hideTimer) {
            clearTimeout(ui.hideTimer);
            ui.hideTimer = null;
        }
        ui.visible = false;
        ui.el.classList.remove('is-visible');
        ui.el.textContent = 'Click';
    }

    function updateActionUi() {
        const ui = state.actionUi;
        if (!ui) return;
        const active = getActiveCube();
        const isVisible = !!active && !state.introAnimationActive;
        ui.wrapper.classList.toggle('is-visible', isVisible);
        ui.skip.classList.toggle('is-visible', isVisible);
        if (!isVisible) return;

        const project = getCubeProject(active);
        const titleText = project?.title ? `Explorer ${project.title}` : 'Explorer PROJECT';
        if (ui.title.textContent !== titleText) {
            ui.title.textContent = titleText;
        }
        if (project?.links?.live) {
            if (ui.title.getAttribute('href') !== project.links.live) {
                ui.title.href = project.links.live;
            }
            const isDownloadFile = /\.pdf($|\?)/i.test(project.links.live);
            if (isDownloadFile) {
                ui.title.setAttribute('download', project.links.downloadName || 'document.pdf');
                ui.title.target = '_self';
            } else {
                if (ui.title.hasAttribute('download')) ui.title.removeAttribute('download');
                ui.title.target = '_blank';
            }
            ui.title.classList.remove('is-disabled');
        } else {
            if (ui.title.hasAttribute('href')) {
                ui.title.removeAttribute('href');
            }
            if (ui.title.hasAttribute('download')) {
                ui.title.removeAttribute('download');
            }
            ui.title.target = '_blank';
            ui.title.classList.add('is-disabled');
        }
    }

    initCategoryFilterUi();
    createActionUi();
    createHoverHintUi();

    function startIntroAnimation() {
        if (state.introAnimationActive || !state.isReady) return;
        if (state.readyAt && (performance.now() - state.readyAt) < 200) {
            setTimeout(startIntroAnimation, 60);
            return;
        }
        if (state.introDelayTimer) return;
        state.introDelayTimer = setTimeout(() => {
            state.introDelayTimer = null;
            if (state.introAnimationActive || !state.isReady || !state.pendingIntro) return;
            console.log('Animation spatiale declenchee');
            state.cubes.forEach(cube => {
                cube.mesh.visible = false;
                cube.prepareIntro();
            });
            state.introAnimationActive = true;
            state.introStartTime = performance.now();
        }, 200);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                state.pendingIntro = true;
                if (!state.introAnimationActive) {
                    state.cubes.forEach(cube => {
                        cube.state = 'intro';
                        cube.mesh.visible = false;
                    });
                }
                startIntroAnimation();
            } else {
                state.pendingIntro = false;
                state.cubes.forEach(cube => {
                    if (cube.state !== 'intro' && cube.state !== 'orbit') {
                        cube.state = 'orbit';
                        cube.reset();
                        window.isCubeAnimating = false;
                        root.notifyUI();
                    }
                    cube.mesh.visible = false;
                });

                if (state.hoveredCube) {
                    setCubeHover(state.hoveredCube, false);
                    state.hoveredCube = null;
                    state.hoveredFaceMaterialIndex = null;
                    hideHoverHint();
                }

                if (state.leftPanel) {
                    closePanels();
                }
                state.isDetailViewActive = false;
            }
        });
    }, { threshold: 0.1 });

    observer.observe(container);

    function renderFrame() {
        if (composer) {
            composer.render();
        } else {
            renderer.render(scene, camera);
        }
    }

    function animate(time) {
        requestAnimationFrame(animate);
        const delta = Math.min((time - (animate.last || time)) / 16.67, 2);
        animate.last = time;

        if (!loadingDone) updateLoadingNumber(time);

        const vScroll = window.ScrollLock?.virtualScroll ?? 0;

        if (state.introAnimationActive) {
            const elapsedTime = time - state.introStartTime;
            const totalIntroDuration =
                CONFIG.introAnimation.initialDelay +
                CONFIG.introAnimation.vortexDuration +
                CONFIG.introAnimation.centerHoldDuration +
                CONFIG.introAnimation.spinUpDuration;

            if (elapsedTime < totalIntroDuration) {
                state.cubes.forEach(cube => {
                    if (cube.isFilteredOut) {
                        cube.mesh.visible = false;
                        return;
                    }
                    if (cube.state === 'intro') {
                        cube.updateIntroAnimation(elapsedTime, delta);
                    }
                });

                renderFrame();
                return;
            } else {
                state.introAnimationActive = false;
                console.log('Animation spatiale terminee - Passage a l orbite');

                state.cubes.forEach(cube => {
                    if (cube.state === 'intro') {
                        cube.state = 'orbit';
                        cube.mesh.rotation.x = normalizeAngle(cube.mesh.rotation.x);
                        cube.mesh.rotation.y = normalizeAngle(cube.mesh.rotation.y);
                        cube.mesh.rotation.z = normalizeAngle(cube.mesh.rotation.z);
                    }
                });
            }
        }

        state.globalOrbitOscillationTime += CONFIG.orbitSpeedOscillationFrequency * delta;

        state.cubes.forEach(cube => {
            if (cube.isFilteredOut) {
                cube.mesh.visible = false;
                if (cube.exploredGlow) cube.exploredGlow.visible = false;
                return;
            }
            const s = cube.mesh.scale.x + (cube.targetScale - cube.mesh.scale.x) * 0.1 * delta;
            cube.mesh.scale.set(s, s, s);

            if (cube.state !== 'intro') {
                cube.updateOrbitAngle(delta);
            }

            if (cube.state === 'orbit' || cube.state === 'returning') {
                cube.updateOrbitPosition(delta);
            } else if (cube.state === 'moving-to-center') {
                const target = new THREE.Vector3(0, 0, cube.currentZ);
                cube.mesh.position.lerp(target, 0.065 * delta);
                if (cube.mesh.position.distanceTo(target) < 0.1) cube.state = 'zoom-animation';
            } else if (cube.state === 'zoom-animation' || cube.state === 'transition-to-detail') {
                handleZoom(cube, vScroll, delta);
            }
        });

        state.cursorVisualX = state.cursorNormX;
        state.cursorVisualY = state.cursorNormY;

        const massWells = [];
        for (let i = 0; i < state.cubes.length; i++) {
            const cube = state.cubes[i];
            if (!cube?.mesh?.visible) continue;
            const p = cube.mesh.position.clone().project(camera);
            if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.z < -1.0 || p.z > 1.0) continue;
            const uvx = p.x * 0.5 + 0.5;
            const uvy = p.y * 0.5 + 0.5;
            if (uvx < -0.2 || uvx > 1.2 || uvy < -0.2 || uvy > 1.2) continue;
            const depthBoost = 1.0 - Math.min(1, Math.max(0, (p.z + 1.0) * 0.5));
            const scaleBoost = Math.max(0.8, cube.mesh.scale.x);
            const strength = Math.min(1.0, 0.30 + depthBoost * 0.48 + (scaleBoost - 1.0) * 0.42);
            massWells.push({ x: uvx, y: uvy, s: strength });
        }
        gridFx.render(massWells);
        updateActionUi();

        renderFrame();

        if (loadingDone) {
            hideLoading();
        }
    }

    renderer.domElement.addEventListener('mousemove', (e) => {
        state.cursorClientX = e.clientX;
        state.cursorClientY = e.clientY;
        if (state.hoverHint?.visible) {
            placeHoverHint(e.clientX, e.clientY);
        }
        const rect = container.getBoundingClientRect();
        state.cursorNormX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        state.cursorNormY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        gridFx.fx.mx = (e.clientX - rect.left) / rect.width;
        gridFx.fx.my = 1 - (e.clientY - rect.top) / rect.height;
        if (state.introAnimationActive) return;
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const hoverableCubes = state.cubes.filter((c) =>
            c.mesh?.visible &&
            !c.isGhost &&
            !c.isFilteredOut &&
            (
                c.state === 'orbit' ||
                c.state === 'moving-to-center' ||
                c.state === 'zoom-animation' ||
                c.state === 'transition-to-detail' ||
                c.state === 'returning'
            )
        );
        const hits = raycaster.intersectObjects(
            hoverableCubes.map(c => c.mesh),
            false
        );
        const nextHover = hits.length > 0 ? state.cubes.find(c => c.mesh === hits[0].object) : null;
        const nextHoverFaceMaterialIndex = hits.length > 0 ? (hits[0].face?.materialIndex ?? null) : null;
        const hasHoverChanged =
            nextHover !== state.hoveredCube ||
            nextHoverFaceMaterialIndex !== state.hoveredFaceMaterialIndex;

            if (hasHoverChanged) {
                if (state.hoveredCube) setCubeHover(state.hoveredCube, false);
                state.hoveredCube = nextHover;
                state.hoveredFaceMaterialIndex = nextHoverFaceMaterialIndex;
                if (state.hoveredCube) {
                    const hoveredProject = getCubeProject(state.hoveredCube);
                    if (state.hoverHint?.el) {
                        state.hoverHint.el.textContent = hoveredProject?.title
                            ? `Click ${hoveredProject.title}`
                            : 'Click';
                    }
                    setCubeHover(state.hoveredCube, true, state.hoveredFaceMaterialIndex);
                    if (!state.hasClickedAnyCube) {
                        placeHoverHint(e.clientX, e.clientY);
                        showHoverHint();
                    } else {
                        hideHoverHint();
                    }
                } else {
                    hideHoverHint();
                }
                setCanvasCursor(!!state.hoveredCube);
            }
    });

    renderer.domElement.addEventListener('mouseleave', () => {
        if (state.hoveredCube) setCubeHover(state.hoveredCube, false);
        state.hoveredCube = null;
        state.hoveredFaceMaterialIndex = null;
        state.cursorNormX = 0;
        state.cursorNormY = 0;
        gridFx.fx.mx = 0.5;
        gridFx.fx.my = 0.5;
        hideHoverHint();
        setCanvasCursor(false);
    });

    renderer.domElement.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });

    renderer.domElement.addEventListener('mousedown', (e) => {
        if (e.button !== 2) return;
        if (state.introAnimationActive || state.isDetailViewActive) return;
        const active = state.cubes.find(c => c.state === 'zoom-animation' || c.state === 'moving-to-center');
        if (!active) return;
        state.isRightDragActive = true;
        state.lastRightDrag.x = e.clientX;
        state.lastRightDrag.y = e.clientY;
        e.preventDefault();
    });

    renderer.domElement.addEventListener('mousemove', (e) => {
        if (!state.isRightDragActive) return;
        const active = state.cubes.find(c => c.state === 'zoom-animation' || c.state === 'moving-to-center');
        if (!active) return;
        const dx = e.clientX - state.lastRightDrag.x;
        const dy = e.clientY - state.lastRightDrag.y;
        state.lastRightDrag.x = e.clientX;
        state.lastRightDrag.y = e.clientY;
        const rotSpeed = 0.006;
        active.mesh.rotation.y += dx * rotSpeed;
        active.mesh.rotation.x += dy * rotSpeed;
        e.preventDefault();
    });

    window.addEventListener('mouseup', (e) => {
        if (e.button !== 2) return;
        state.isRightDragActive = false;
    });

    renderer.domElement.addEventListener('click', (e) => {
        if (state.introAnimationActive) return;

        const rect = container.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        if (window.isCubeAnimating && !state.isDetailViewActive) {
            const active = state.cubes.find(c => c.state === 'zoom-animation' || c.state === 'moving-to-center');
            if (active) {
                const hit = raycaster.intersectObject(active.mesh, false)[0];
                if (hit) {
                    let isBadgeZone = true;
                    if (hit.uv) {
                        const u = hit.uv.x, v = hit.uv.y;
                        isBadgeZone = u > 0.5 && (v < 0.35 || v > 0.65);
                    }
                    if (isBadgeZone) {
                        // no click action; scroll remains the only way to change faces
                    }
                }
            }
        } else if (!state.isDetailViewActive) {
            const hits = raycaster.intersectObjects(
                state.cubes.filter(c => c.state === 'orbit' && !c.isFilteredOut).map(c => c.mesh),
                false
            );
            if (hits.length > 0) {
                const cube = state.cubes.find(c => c.mesh === hits[0].object);
                state.hasClickedAnyCube = true;
                hideHoverHint();
                cube.reset();
                cube.mesh.rotation.set(0, 0, 0);
                cube.state = 'moving-to-center';
                cube.targetScale = CONFIG.activeScale;
                window.isCubeAnimating = true;
                root.notifyUI();
                if (window.ScrollLock) {
                    window.ScrollLock.virtualScroll = 0;
                    window.ScrollLock.activateAnimationMode();
                }
            }
        }
    });

    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
        if (composer) {
            composer.setSize(container.clientWidth, container.clientHeight);
        }
        if (bloomPass && bloomPass.setSize) {
            bloomPass.setSize(container.clientWidth, container.clientHeight);
        }
        gridFx.resize();
    });

    const projects = window.PROJECTS || [];
    const totalCount = Math.max(projects.length, 1);
    const PRIMARY_COUNT = Math.ceil(totalCount / 2);
    const SECONDARY_COUNT = totalCount - PRIMARY_COUNT;

    const creationQueue = [];

    for (let i = 0; i < PRIMARY_COUNT; i++) {
        creationQueue.push({ group: ORBIT_GROUPS.primary, index: i, offset: i });
    }
    for (let i = 0; i < SECONDARY_COUNT; i++) {
        creationQueue.push({ group: ORBIT_GROUPS.secondary, index: i, offset: PRIMARY_COUNT + i });
    }

    function createCubeForEntry(entry) {
        let project = null;
        if (projects.length > 0) {
            project = projects[entry.offset % projects.length];
        }
        const cube = new ProjectCube(entry.index, project, entry.group);
        cube.projectCategories = getProjectCategories(project);
        cube.projectCategory = cube.projectCategories[0] || 'dev';
        cube.isFilteredOut = false;
        return cube;
    }

    function processQueueSlice(budgetMs) {
        const start = performance.now();
        while (creationQueue.length > 0 && (performance.now() - start) < budgetMs) {
            const entry = creationQueue.shift();
            const cube = createCubeForEntry(entry);
            state.cubes.push(cube);
            if (!isCubeAllowedByFilter(cube)) {
                cube.isFilteredOut = true;
                cube.mesh.visible = false;
                if (cube.exploredGlow) cube.exploredGlow.visible = false;
            }
        }
        return creationQueue.length === 0;
    }

    function processQueue() {
        const done = processQueueSlice(4);
        if (!done) {
            if ('requestIdleCallback' in window) {
                requestIdleCallback(processQueue, { timeout: 50 });
            } else {
                setTimeout(processQueue, 0);
            }
        } else {
            state.isReady = true;
            state.readyAt = performance.now();
            assetsReady = true;
            applyCategoryFilter(state.activeCategory);
            if (state.pendingIntro) {
                setTimeout(startIntroAnimation, 60);
            }
        }
    }

    processQueue();

    animate(0);
})();

