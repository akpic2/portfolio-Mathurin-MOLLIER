// ============ UI.JS - Confetti et toggles ============

window.Flagle.createConfetti = function() {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
    
    for (let i = 0; i < 1000; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = Math.random() * window.innerHeight - 50 + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        const delay = (Math.random() * 0.5) - 0.3;
        confetti.style.animationDelay = delay + 's';
        
        document.body.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 2500);
    }
};
