// stats.js — stay length widget
function initStats(target) {
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;

    // Track session start (once per tab)
    if (!safeStorage.getItem('visitStart')) {
        safeStorage.setItem('visitStart', Date.now());
    }

    // Styling + nowrap
    el.style.fontFamily = 'Courier New, monospace';
    el.style.fontSize = '0.85em';
    el.style.whiteSpace = 'nowrap';
    el.style.display = 'inline-block';

    el.innerHTML = '<span>stay: 0s</span>';
    const stayEl = el.children[0];
    //const scoreEl = el.children[1];

    function updateStay() {
        if (!stayEl) return;
    
        var start = Number.parseInt(safeStorage.getItem('visitStart'), 10);
        if (!Number.isFinite(start)) {
            stayEl.textContent = 'stay: 0s';
            return;
        }
    
        var elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
        var h = Math.floor(elapsed / 3600);
        var m = Math.floor((elapsed % 3600) / 60);
        var s = elapsed % 60;
    
        var parts = [];
        if (h > 0) parts.push(h + 'h');
        if (m > 0) parts.push(m + 'm');
        parts.push(s + 's');
    
        stayEl.textContent = 'stay: ' + parts.join(' ');
    }

    /* --- Score (live counter) ---
    function updateScore() {
        if (scoreEl && typeof totalCoins !== 'undefined') {
            scoreEl.textContent = `| score: ${formatNumber(totalCoins)}`;
        }
    }
    */

    updateStay();
    //updateScore();
    setInterval(() => {
        updateStay();
        //updateScore();
    }, 1000);
}
