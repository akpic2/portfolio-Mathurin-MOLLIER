(function () {
    const root = (window.ThreePortfolio = window.ThreePortfolio || {});
    const { THEME, FACE_CONFIG } = root;
    const SCRAMBLE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    function wrapLines(ctx, text, maxWidth, font, maxLines = 5) {
        ctx.font = font;
        const words = String(text || '').trim().split(/\s+/).filter(Boolean);
        if (!words.length) return [];

        const lines = [];
        let current = words[0];
        for (let i = 1; i < words.length; i++) {
            const candidate = `${current} ${words[i]}`;
            if (ctx.measureText(candidate).width <= maxWidth) {
                current = candidate;
            } else {
                lines.push(current);
                current = words[i];
                if (lines.length >= maxLines - 1) break;
            }
        }

        if (lines.length < maxLines) {
            const remainingStart = lines.join(' ').split(/\s+/).filter(Boolean).length;
            const remaining = words.slice(remainingStart);
            if (remaining.length) {
                let last = remaining.join(' ');
                while (ctx.measureText(last).width > maxWidth && last.includes(' ')) {
                    last = last.slice(0, last.lastIndexOf(' '));
                }
                lines.push(last);
            }
        }

        return lines.slice(0, maxLines);
    }

    function scrambleText(text, revealCount = 0) {
        const source = String(text || "");
        return source
            .split("")
            .map((char, index) => {
                if (char === " " || char === "-" || char === ":" || char === "/") return char;
                if (index < revealCount) return source[index];
                return SCRAMBLE_LETTERS[Math.floor(Math.random() * SCRAMBLE_LETTERS.length)];
            })
            .join("");
    }

    function revealTextLeftToRight(text, revealCount = 0) {
        const source = String(text || "");
        return source
            .split("")
            .map((char, index) => {
                if (char === " " || char === "-" || char === ":" || char === "/") return char;
                return index < revealCount ? source[index] : " ";
            })
            .join("");
    }

    function drawFrame(ctx, size, bgColor = FACE_CONFIG.bgColor) {
        const p = FACE_CONFIG.padding;
        const bw = FACE_CONFIG.borderWidth;
        const innerSize = size - p * 2;

        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, size, size);

        const topLight = ctx.createLinearGradient(0, 0, 0, size * 0.55);
        topLight.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
        topLight.addColorStop(1, 'rgba(255, 255, 255, 0.00)');
        ctx.fillStyle = topLight;
        ctx.fillRect(0, 0, size, size);

        const bottomShade = ctx.createLinearGradient(0, size * 0.35, 0, size);
        bottomShade.addColorStop(0, 'rgba(0, 0, 0, 0.00)');
        bottomShade.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
        ctx.fillStyle = bottomShade;
        ctx.fillRect(0, 0, size, size);

        ctx.strokeStyle = FACE_CONFIG.borderColor;
        ctx.lineWidth = bw;
        ctx.strokeRect(p + bw / 2, p + bw / 2, innerSize - bw, innerSize - bw);

        ctx.strokeStyle = FACE_CONFIG.innerBorderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(p + bw + 1, p + bw + 1, innerSize - bw * 2 - 2, innerSize - bw * 2 - 2);
    }

    function drawLabeledLines(ctx, size, label, lines, options = {}) {
        drawFrame(ctx, size, options.frameBgColor || FACE_CONFIG.bgColor);
        const maxWidth = size - FACE_CONFIG.padding * 2 - 28;

        const labelSize = options.labelSize || 30;
        const textSize = options.textSize || 44;
        const lineHeight = options.lineHeight || Math.round(textSize * 1.18);
        const gap = options.gap || 24;
        const titleFont = options.titleFont || '"Exo 2", sans-serif';
        const labelFont = options.labelFont || '"Nunito", sans-serif';

        const normalized = (lines || []).filter(Boolean);
        const wrapped = [];
        normalized.forEach((line) => {
            wrapLines(ctx, line, maxWidth, `500 ${textSize}px ${titleFont}`, options.maxLinesPerLine || 2)
                .forEach((w) => wrapped.push(w));
        });

        const blockHeight = labelSize + gap + wrapped.length * lineHeight;
        const startY = (size - blockHeight) / 2;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = THEME.textMuted;
        ctx.font = `700 ${labelSize}px ${labelFont}`;
        ctx.fillText(label, size / 2, startY);

        ctx.fillStyle = THEME.text;
        ctx.font = `500 ${textSize}px ${titleFont}`;
        let y = startY + labelSize + gap;
        for (let i = 0; i < wrapped.length; i++) {
            ctx.fillText(wrapped[i], size / 2, y, maxWidth);
            y += lineHeight;
        }
    }

    function getProjectImageSrc(project, galleryImageIndex = 0) {
        const galleryImages = (project?.gallery || []).filter((item) => item?.type === 'image' && item?.src);
        if (galleryImages.length > galleryImageIndex) return galleryImages[galleryImageIndex].src;
        if (project?.cubeContent?.faceImage) return project.cubeContent.faceImage;
        if (project?.cubeContent?.thumbnail) return project.cubeContent.thumbnail;
        return galleryImages[0]?.src || null;
    }

    function drawProjectImageFace(ctx, size, project, texture, options = {}) {
        const frameBgColor = options.frameBgColor || FACE_CONFIG.bgColor;
        drawFrame(ctx, size, frameBgColor);

        const src = getProjectImageSrc(project, options.galleryImageIndex || 0);
        if (!src) {
            drawLabeledLines(ctx, size, 'IMAGE', ['Aucune image disponible'], {
                labelSize: 30,
                textSize: 40,
                lineHeight: 52,
                maxLinesPerLine: 2,
                frameBgColor
            });
            return;
        }

        const p = FACE_CONFIG.padding + FACE_CONFIG.borderWidth + 8;
        const drawW = size - p * 2;
        const drawH = size - p * 2;

        // Placeholder while image is loading.
        drawLabeledLines(ctx, size, 'IMAGE', ['Chargement...'], {
            labelSize: 30,
            textSize: 40,
            lineHeight: 52,
            maxLinesPerLine: 1,
            frameBgColor
        });

        const image = new Image();
        image.onload = () => {
            drawFrame(ctx, size, frameBgColor);
            const imgRatio = image.width / image.height;
            const boxRatio = drawW / drawH;
            let dw, dh, dx, dy;

            // Fill the face area fully (cover) while clipping to avoid overflow outside the frame.
            if (imgRatio > boxRatio) {
                dh = drawH;
                dw = dh * imgRatio;
                dx = p + (drawW - dw) * 0.5;
                dy = p;
            } else {
                dw = drawW;
                dh = dw / imgRatio;
                dx = p;
                dy = p + (drawH - dh) * 0.5;
            }

            ctx.save();
            ctx.beginPath();
            ctx.rect(p, p, drawW, drawH);
            ctx.clip();
            ctx.drawImage(image, dx, dy, dw, dh);
            ctx.restore();
            if (texture) texture.needsUpdate = true;
        };
        image.onerror = () => {
            drawLabeledLines(ctx, size, 'IMAGE', ['Image indisponible'], {
                labelSize: 30,
                textSize: 40,
                lineHeight: 52,
                maxLinesPerLine: 2,
                frameBgColor
            });
            if (texture) texture.needsUpdate = true;
        };
        image.src = src;
    }

    function projectTech(project) {
        if (project?.cubeInfo?.tech) return project.cubeInfo.tech;
        const names = (project?.technologies || []).map((t) => t.name).filter(Boolean);
        return names.length ? names.join(' / ') : 'HTML / CSS / JS';
    }

    function getCubeInfo(project) {
        return {
            overview: project?.cubeInfo?.overview || project?.shortDescription || 'Projet web concu comme une experience claire et lisible.',
            scope: project?.cubeInfo?.scope || project?.description || 'Conception et integration frontend avec attention portee a la presentation.',
            highlights: Array.isArray(project?.cubeInfo?.highlights) && project.cubeInfo.highlights.length
                ? project.cubeInfo.highlights
                : ['Structure claire', 'Interaction simple', 'Code propre'],
            stack: project?.cubeInfo?.stack || projectTech(project),
            status: project?.metadata?.status || 'Acheve'
        };
    }

    function getLogicalFaceIndex(materialFaceIndex) {
        // Three.js BoxGeometry material order:
        // 0:right, 1:left, 2:top, 3:bottom, 4:front, 5:back
        // Exploration order targets:
        // 0:front, 1:right, 2:back, 3:left, 4:top, 5:bottom
        const materialToLogical = [1, 3, 4, 5, 0, 2];
        return materialToLogical[materialFaceIndex] ?? 0;
    }

    function getMaterialFaceIndexFromLogicalFace(logicalFaceIndex) {
        // logical: 0:front,1:right,2:back,3:left,4:top,5:bottom
        // material order: 0:right,1:left,2:top,3:bottom,4:front,5:back
        const logicalToMaterial = [4, 0, 5, 1, 2, 3];
        return logicalToMaterial[logicalFaceIndex] ?? 4;
    }

    function getFaceDescriptor(project, logicalFace, transformText) {
        const info = getCubeInfo(project);
        const title = project?.title || "Exercice";
        const mutate = typeof transformText === "function" ? transformText : (value) => value;

        if (logicalFace === 0) {
            return {
                type: "text",
                label: mutate("PROJET"),
                lines: [mutate(title), mutate(project?.subtitle || projectTech(project))],
                options: {
                    labelSize: 28,
                    textSize: 58,
                    lineHeight: 70,
                    gap: 20,
                    maxLinesPerLine: 2,
                    titleFont: '"Fahkwang", sans-serif'
                }
            };
        }
        if (logicalFace === 1) {
            return {
                type: "text",
                label: mutate("APERCU"),
                lines: [mutate(info.overview)],
                options: {
                    labelSize: 28,
                    textSize: 42,
                    lineHeight: 52,
                    maxLinesPerLine: 4
                }
            };
        }
        if (logicalFace === 2) {
            return {
                type: "text",
                label: mutate("PERIMETRE"),
                lines: [mutate(info.scope)],
                options: {
                    labelSize: 30,
                    textSize: 42,
                    lineHeight: 52,
                    maxLinesPerLine: 4
                }
            };
        }
        if (logicalFace === 3) {
            return {
                type: "text",
                label: mutate("POINTS CLES"),
                lines: info.highlights.map((f) => mutate(`- ${f}`)),
                options: {
                    labelSize: 30,
                    textSize: 40,
                    lineHeight: 50,
                    maxLinesPerLine: 2
                }
            };
        }
        if (logicalFace === 4) {
            return {
                type: "text",
                label: mutate("STACK"),
                lines: [mutate(info.stack), mutate(`Statut: ${info.status}`)],
                options: {
                    labelSize: 30,
                    textSize: 48,
                    lineHeight: 60,
                    maxLinesPerLine: 2
                }
            };
        }

        if (project?.id === "project-12" && logicalFace === 3) {
            return { type: "image", galleryImageIndex: 1 };
        }

        return { type: "image" };
    }

    function renderFaceContent(ctx, size, texture, project, faceIndex, options = {}) {
        const logicalFace = getLogicalFaceIndex(faceIndex);
        const frameBgColor = options.frameBgColor || FACE_CONFIG.bgColor;
        const descriptor = getFaceDescriptor(project, logicalFace, options.transformText);

        if (descriptor.type === "image") {
            if (!texture) {
                drawLabeledLines(ctx, size, "IMAGE", ["Chargement..."], {
                    labelSize: 30,
                    textSize: 40,
                    lineHeight: 52,
                    maxLinesPerLine: 1,
                    frameBgColor
                });
                return;
            }
            drawProjectImageFace(ctx, size, project, texture, {
                frameBgColor,
                galleryImageIndex: descriptor.galleryImageIndex || 0
            });
            return;
        }

        drawLabeledLines(ctx, size, descriptor.label, descriptor.lines, {
            ...descriptor.options,
            frameBgColor
        });
    }

    function scrambleCubeFaceText(cube, logicalFaceIndex) {
        if (!cube || !Array.isArray(cube.mesh?.material)) return;

        const materialFaceIndex = getMaterialFaceIndexFromLogicalFace(logicalFaceIndex);
        const material = cube.mesh.material[materialFaceIndex];
        const project = cube.projects?.[materialFaceIndex];
        if (!material || !project) return;

        const texture = material.map;
        const canvas = texture?.image;
        if (!texture || !canvas || typeof canvas.getContext !== "function") return;

        const logicalFace = getLogicalFaceIndex(materialFaceIndex);
        const descriptor = getFaceDescriptor(project, logicalFace);
        if (descriptor.type !== "text") return;
        const useRevealEffect = logicalFace === 0 || logicalFace === 4;

        const ctx = canvas.getContext("2d");
        const size = canvas.width || FACE_CONFIG.canvasSize;
        const fullText = `${descriptor.label} ${descriptor.lines.join(" ")}`.replace(/\s+/g, "").length;
        const maxSteps = Math.max(8, fullText);
        let step = 0;

        if (material.userData.faceScrambleTimer) {
            clearInterval(material.userData.faceScrambleTimer);
            material.userData.faceScrambleTimer = null;
        }

        const tick = () => {
            renderFaceContent(ctx, size, texture, project, materialFaceIndex, {
                transformText: (value) =>
                    useRevealEffect
                        ? revealTextLeftToRight(value, step)
                        : scrambleText(value, step)
            });
            texture.needsUpdate = true;
            step += 1;

            if (step > maxSteps) {
                clearInterval(material.userData.faceScrambleTimer);
                material.userData.faceScrambleTimer = null;
                renderFaceContent(ctx, size, texture, project, materialFaceIndex);
                texture.needsUpdate = true;
            }
        };

        tick();
        material.userData.faceScrambleTimer = setInterval(tick, 28);
    }

    function createFaceTexture(project, faceIndex, options = {}) {
        const canvas = document.createElement('canvas');
        const size = FACE_CONFIG.canvasSize;
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        renderFaceContent(ctx, size, null, project, faceIndex, options);
        const texture = new THREE.CanvasTexture(canvas);
        if (texture.colorSpace !== undefined && THREE.SRGBColorSpace) {
            texture.colorSpace = THREE.SRGBColorSpace;
        } else {
            texture.encoding = THREE.sRGBEncoding;
        }
        texture.needsUpdate = true;

        const material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.68,
            metalness: 0.06,
            emissive: new THREE.Color(0x121212),
            emissiveIntensity: 0.10
        });

        renderFaceContent(ctx, size, texture, project, faceIndex, options);

        material.userData.baseEmissiveIntensity = 0.18;
        material.userData.project = project || null;
        material.userData.faceIndex = faceIndex;
        return material;
    }

    root.textures = {
        createFaceTexture,
        scrambleCubeFaceText
    };
})();
