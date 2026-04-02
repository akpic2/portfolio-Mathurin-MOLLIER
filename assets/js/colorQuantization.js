// ============ COLORQUANTIZATION.JS - Algorithme de quantification couleur ============

window.Flagle.quantizeColor = function(r, g, b, a) {
    if (a < 128) return null;
    
    const brightness = (r + g + b) / 3;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    
    let hueCategory;
    if (delta < 30) {
        if (brightness < 85) hueCategory = 'black';
        else if (brightness < 170) hueCategory = 'gray';
        else hueCategory = 'white';
    } else {
        let hue;
        if (max === r) hue = ((g - b) / delta) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        
        hue = hue * 60;
        if (hue < 0) hue += 360;
        
        if (hue < 30 || hue >= 330) hueCategory = 'red';
        else if (hue < 60) hueCategory = 'orange';
        else if (hue < 90) hueCategory = 'yellow';
        else if (hue < 150) hueCategory = 'cyan';
        else if (hue < 210) hueCategory = brightness < 100 ? 'blue-dark' : 'blue-light';
        else if (hue < 270) hueCategory = brightness < 100 ? 'green-dark' : 'green-light';
        else if (hue < 300) hueCategory = 'purple';
        else hueCategory = 'pink';
    }
    
    return hueCategory;
};
