// ============ FLAGREVEAL.JS - Révélation progressive des drapeaux ============

window.Flagle.createRevealedFlagCanvas = function(targetCountry, guessedCountry) {
    const targetImg = new Image();
    const guessImg = new Image();
    
    return new Promise((resolve) => {
        let loadedCount = 0;
        
        const onLoad = () => {
            loadedCount++;
            if (loadedCount === 2) {
                const w = 1018, h = 400;
                
                const tempCanvas1 = document.createElement('canvas');
                tempCanvas1.width = w;
                tempCanvas1.height = h;
                const tempCtx1 = tempCanvas1.getContext('2d');
                tempCtx1.drawImage(targetImg, 0, 0, w, h);
                const targetData = tempCtx1.getImageData(0, 0, w, h).data;
                
                const tempCanvas2 = document.createElement('canvas');
                tempCanvas2.width = w;
                tempCanvas2.height = h;
                const tempCtx2 = tempCanvas2.getContext('2d');
                tempCtx2.drawImage(guessImg, 0, 0, w, h);
                const guessData = tempCtx2.getImageData(0, 0, w, h).data;
                
                const displayCanvas = document.createElement('canvas');
                displayCanvas.width = 50;
                displayCanvas.height = 50;
                const displayCtx = displayCanvas.getContext('2d');
                
                displayCtx.fillStyle = '#2a2a2a';
                displayCtx.fillRect(0, 0, 50, 50);
                
                const tempCanvasSmall = document.createElement('canvas');
                tempCanvasSmall.width = 50;
                tempCanvasSmall.height = 50;
                const tempCtxSmall = tempCanvasSmall.getContext('2d');
                tempCtxSmall.drawImage(targetImg, 0, 0, 50, 50);
                const smallTargetPixels = tempCtxSmall.getImageData(0, 0, 50, 50).data;
                
                const tempCanvasSmall2 = document.createElement('canvas');
                tempCanvasSmall2.width = 50;
                tempCanvasSmall2.height = 50;
                const tempCtxSmall2 = tempCanvasSmall2.getContext('2d');
                tempCtxSmall2.drawImage(guessImg, 0, 0, 50, 50);
                const smallGuessPixels = tempCtxSmall2.getImageData(0, 0, 50, 50).data;
                
                const displayData = displayCtx.getImageData(0, 0, 50, 50);
                const displayPixels = displayData.data;
                
                for (let i = 0; i < smallTargetPixels.length; i += 4) {
                    const targetQ = window.Flagle.quantizeColor(smallTargetPixels[i], smallTargetPixels[i+1], smallTargetPixels[i+2], smallTargetPixels[i+3]);
                    const guessQ = window.Flagle.quantizeColor(smallGuessPixels[i], smallGuessPixels[i+1], smallGuessPixels[i+2], smallGuessPixels[i+3]);
                    
                    if (targetQ && guessQ && targetQ === guessQ) {
                        displayPixels[i] = smallTargetPixels[i];
                        displayPixels[i+1] = smallTargetPixels[i+1];
                        displayPixels[i+2] = smallTargetPixels[i+2];
                        displayPixels[i+3] = 255;
                    }
                }
                
                displayCtx.putImageData(displayData, 0, 0);
                resolve(displayCanvas.toDataURL());
            }
        };
        
        targetImg.crossOrigin = "anonymous";
        guessImg.crossOrigin = "anonymous";
        targetImg.onload = onLoad;
        guessImg.onload = onLoad;
        targetImg.src = targetCountry.flags.svg;
        guessImg.src = guessedCountry.flags.svg;
    });
};

window.Flagle.revealPixelsFromGuess = function(gameBox, countryToGuess, guessedCountry) {
    const canvas = gameBox.revealCanvas;
    if (!canvas) return new Set();
    
    const ctx = canvas.getContext('2d');
    const w = 1018, h = 400;
    
    const targetImg = new Image();
    const guessImg = new Image();
    
    let loadedCount = 0;
    const revealedPixelsSet = new Set();
    
    const onLoad = () => {
        loadedCount++;
        if (loadedCount === 2) {
            const tempCanvas1 = document.createElement('canvas');
            tempCanvas1.width = w;
            tempCanvas1.height = h;
            const tempCtx1 = tempCanvas1.getContext('2d');
            tempCtx1.drawImage(targetImg, 0, 0, w, h);
            const targetPixels = tempCtx1.getImageData(0, 0, w, h).data;
            
            const tempCanvas2 = document.createElement('canvas');
            tempCanvas2.width = w;
            tempCanvas2.height = h;
            const tempCtx2 = tempCanvas2.getContext('2d');
            tempCtx2.drawImage(guessImg, 0, 0, w, h);
            const guessPixels = tempCtx2.getImageData(0, 0, w, h).data;
            
            const revealData = ctx.getImageData(0, 0, w, h);
            const revealPixels = revealData.data;
            
            let totalPixels = 0, revealedPixels = 0;
            
            for (let i = 0; i < targetPixels.length; i += 4) {
                const targetQ = window.Flagle.quantizeColor(targetPixels[i], targetPixels[i+1], targetPixels[i+2], targetPixels[i+3]);
                
                if (targetQ) {
                    totalPixels++;
                    const guessQ = window.Flagle.quantizeColor(guessPixels[i], guessPixels[i+1], guessPixels[i+2], guessPixels[i+3]);
                    
                    if (targetQ && guessQ && targetQ === guessQ) {
                        revealedPixels++;
                        revealedPixelsSet.add(i);
                        revealPixels[i] = targetPixels[i];
                        revealPixels[i+1] = targetPixels[i+1];
                        revealPixels[i+2] = targetPixels[i+2];
                        revealPixels[i+3] = 255;
                    }
                }
            }
            
            ctx.putImageData(revealData, 0, 0);
            
            let percentage = totalPixels > 0 ? Math.round((revealedPixels / totalPixels) * 100) : 0;
            
            if (percentage === 100 && guessedCountry.name.common !== countryToGuess.name.common) {
                const identicalFlags = [
                    ["Norway", "Bouvet Island"],
                    ["United States", "United States Minor Outlying Islands"],
                    ["Poland", "Monaco"],
                    ["Indonesia", "Japan"]
                ];
                
                const isIdentical = identicalFlags.some(pair => 
                    (guessedCountry.name.common === pair[0] && countryToGuess.name.common === pair[1]) ||
                    (guessedCountry.name.common === pair[1] && countryToGuess.name.common === pair[0])
                );
                
                if (isIdentical) percentage = 99.9;
            }
            
            guessedCountry.revealPercentage = percentage;
            guessedCountry.revealedPixels = revealedPixelsSet;
        }
    };
    
    targetImg.crossOrigin = "anonymous";
    guessImg.crossOrigin = "anonymous";
    targetImg.onload = onLoad;
    guessImg.onload = onLoad;
    targetImg.src = countryToGuess.flags.svg;
    guessImg.src = guessedCountry.flags.svg;
    
    return revealedPixelsSet;
};

window.Flagle.revealCompleteFlag = function(gameBox, countryToGuess) {
    const canvas = gameBox.revealCanvas;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const targetImg = new Image();
    
    targetImg.crossOrigin = "anonymous";
    targetImg.onload = () => {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 1018;
        tempCanvas.height = 400;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(targetImg, 0, 0, 1018, 400);
        const targetData = tempCtx.getImageData(0, 0, 1018, 400);
        
        ctx.putImageData(targetData, 0, 0);
    };
    targetImg.src = countryToGuess.flags.svg;
};
