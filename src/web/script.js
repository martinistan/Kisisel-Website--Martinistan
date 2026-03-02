let w, h, fxScale = 1, fxType = 0, windX = 0, targetWindX = 0, mx = 0, my = 0, flash = 0;
let canvasB, ctxB, canvasF, ctxF;
let stars = [], raindrops = [], snowflakes = [], licks = [], universeParts = [], meshParticles = [], matrixDrops = [];
let audio, musicList = [], currentIdx = 0, hasInteracted = false, autoStartMusic = false;
let _shouldAutoplay = true;
let waveContainer, barCount = 100;

function resize() { let vh = window.innerHeight * 0.01; document.documentElement.style.setProperty('--vh', `${vh}px`); w = window.innerWidth; h = window.innerHeight; fxScale = Math.min(1.5, Math.max(0.4, w / 1000)); canvasB.width = w; canvasB.height = h; canvasF.width = w; canvasF.height = h; initFX(); }
window.addEventListener('resize', () => { resize(); fit(); });

function fit() {
    const wrap = document.getElementById('cardWrapper');
    const card = document.getElementById('mainCard');
    if (!wrap || !card) return;
    const vw = window.innerWidth, vh = window.innerHeight;
    let wH = false;
    if (card.style.display === 'none' || window.getComputedStyle(card).display === 'none') {
        wH = true; card.style.visibility = 'hidden'; card.style.display = 'block';
    }
    const cW = card.offsetWidth || 420;
    const cH = card.offsetHeight || 800;
    if (wH) { card.style.display = 'none'; card.style.visibility = 'visible'; }
    let maxW = vw - 60; let maxH = vh - 60;
    if (vw < 500) { maxW = vw - 40; maxH = vh - 80; }
    let scaleW = maxW / cW; let scaleH = maxH / cH;
    let scale = Math.min(scaleW, scaleH);
    if (scale > 1.25) scale = 1.25;
    wrap.style.setProperty('--card-scale', scale);
    wrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

const ro = new ResizeObserver(() => fit());
window.addEventListener('DOMContentLoaded', () => {
    const c = document.getElementById('mainCard'); if (c) ro.observe(c);
});

function checkCollision(px, py) {
    return false;
}

class Star {
    constructor() { this.init(); }
    init() { this.x = Math.random() * w; this.y = Math.random() * h; this.z = Math.random() * w; this.v = Math.random() * 2 + 1; }
    update() { this.z -= this.v; if (this.z <= 0) this.init(); }
    draw(ctx) { let x = (this.x - w / 2) * (w / this.z) + w / 2, y = (this.y - h / 2) * (w / this.z) + h / 2, s = (1 - this.z / w) * 3 * fxScale; ctx.fillStyle = `rgba(255,255,255,${1 - this.z / w})`; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
}

class Rain {
    constructor() { this.init(); }
    init() { this.x = Math.random() * w; this.y = Math.random() * -h; this.s = (Math.random() * 8 + 12) * fxScale; this.l = (Math.random() * 15 + 10) * fxScale; this.v = 0; }
    update() {
        let nextY = this.y + this.s, nextX = this.x + (-windX * 0.3 + this.v);
        this.y = nextY; this.x = nextX;
        let dx = mx - this.x, dy = my - this.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) { this.x -= dx * 0.15; this.y -= dy * 0.15; }
        if (this.y > h || this.y < -h) this.init();
    }
    draw(ctx) { ctx.strokeStyle = 'rgba(124, 93, 250, 0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x - windX * 0.3, this.y + this.l); ctx.stroke(); }
}

class Snow {
    constructor() { this.init(); }
    init() { this.x = Math.random() * w; this.y = Math.random() * -h; this.s = (Math.random() * 2 + 1.5) * fxScale; this.r = (Math.random() * 2 + 1) * fxScale; }
    update() {
        let nextY = this.y + this.s, nextX = this.x + (-windX * 0.15 + Math.sin(this.y * 0.01) * 1.5);
        this.y = nextY; this.x = nextX;
        let dx = mx - this.x, dy = my - this.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) { this.x -= dx * 0.08; this.y -= dy * 0.08; }
        if (this.y > h || this.y < -h) this.init();
    }
    draw(ctx) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fill(); }
}

class Lick {
    constructor() { this.init(); }
    init() { this.x = Math.random() * w; this.y = Math.random() * h; this.vx = (Math.random() - 0.5) * 2; this.vy = (Math.random() - 0.5) * 2; this.c = `rgba(${124 + Math.random() * 30}, ${93 + Math.random() * 30}, 250, 0.5)`; }
    update() {
        let nextX = this.x + this.vx, nextY = this.y + this.vy;
        this.x = nextX; this.y = nextY;
        if (this.x < 0 || this.x > w) this.vx *= -1; if (this.y < 0 || this.y > h) this.vy *= -1;
        let dx = mx - this.x, dy = my - this.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) { this.vx += dx * 0.001; this.vy += dy * 0.001; }
    }
    draw(ctx) { ctx.fillStyle = this.c; ctx.beginPath(); ctx.arc(this.x, this.y, 2 * fxScale, 0, Math.PI * 2); ctx.fill(); }
}

class UniversePart {
    constructor() { this.x = w / 2; this.y = h / 2; let a = Math.random() * Math.PI * 2, s = (Math.random() * 4 + 2) * fxScale; this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s; this.size = (Math.random() * 3 + 1) * fxScale; this.a = 1; this.c = `hsl(${Math.random() * 60 + 240}, 70%, 70%)`; }
    update() { this.x += this.vx; this.y += this.vy; this.a -= 0.01; }
    draw(ctx) { ctx.globalAlpha = this.a; ctx.fillStyle = this.c; ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
}

class MeshParticle {
    constructor() { this.init(); }
    init() { this.x = Math.random() * w; this.y = Math.random() * h; this.vx = (Math.random() - 0.5) * 1.5; this.vy = (Math.random() - 0.5) * 1.5; }
    update() {
        let nextX = this.x + this.vx, nextY = this.y + this.vy;
        this.x = nextX; this.y = nextY;
        if (this.x < 0 || this.x > w) this.vx *= -1; if (this.y < 0 || this.y > h) this.vy *= -1;
    }
}

class Meteor {
    constructor() { this.init(); }
    init() { this.x = Math.random() * (w + 200); this.y = -100; this.size = (Math.random() * 2 + 1) * fxScale; this.speed = (Math.random() * 10 + 15) * fxScale; this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.2; }
    update() { this.x -= Math.cos(this.angle) * this.speed; this.y += Math.sin(this.angle) * this.speed; if (this.y > h + 100 || this.x < -100) this.init(); }
    draw(ctx) {
        ctx.beginPath(); let g = ctx.createLinearGradient(this.x, this.y, this.x + Math.cos(this.angle) * 80, this.y - Math.sin(this.angle) * 80);
        g.addColorStop(0, "rgba(255,255,255,0.8)"); g.addColorStop(1, "rgba(124, 93, 250, 0)");
        let tailX = this.x + Math.cos(this.angle) * 80 * fxScale, tailY = this.y - Math.sin(this.angle) * 80 * fxScale;
        ctx.strokeStyle = g; ctx.lineWidth = this.size; ctx.lineCap = 'round'; ctx.moveTo(this.x, this.y); ctx.lineTo(tailX, tailY); ctx.stroke();
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 1.5, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.fill();
    }
}

let meteors = [], lightning = null, lightningLife = 0, flashOpacity = 0;
function createLightningPath() {
    let path = [], x = Math.random() * w, y = 0; path.push({ x, y });
    while (y < h) { x += (Math.random() - 0.5) * 60; y += Math.random() * 20 + 10; path.push({ x, y }); }
    return path;
}

function anim() {
    ctxB.fillStyle = '#020204'; ctxB.fillRect(0, 0, w, h); ctxF.clearRect(0, 0, w, h);
    if (flash > 0) { ctxB.fillStyle = `rgba(255,255,255,${flash})`; ctxB.fillRect(0, 0, w, h); document.body.classList.add('thunder-shake'); flash -= 0.05; }
    else { document.body.classList.remove('thunder-shake'); }
    stars.forEach(s => { s.update(); s.draw(ctxB); });
    if (fxType === 0) raindrops.forEach(r => { r.update(); r.draw(ctxB); });
    if (fxType === 1) snowflakes.forEach(s => { s.update(); s.draw(ctxB); });
    if (fxType === 2) { ctxB.fillStyle = "rgba(0,0,0,0.15)"; ctxB.fillRect(0, 0, w, h); drawMatrix(); }
    if (fxType === 3) {
        ctxB.fillStyle = "rgba(0,0,0,0.08)"; ctxB.fillRect(0, 0, w, h);
        licks.forEach((p, i) => {
            p.update(); p.draw(ctxB);
            for (let j = i + 1; j < licks.length; j++) {
                let dx = p.x - licks[j].x, dy = p.y - licks[j].y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < 100) { ctxB.beginPath(); ctxB.strokeStyle = p.c; ctxB.globalAlpha = 1 - (d / 100); ctxB.lineWidth = 0.5; ctxB.moveTo(p.x, p.y); ctxB.lineTo(licks[j].x, licks[j].y); ctxB.stroke(); ctxB.globalAlpha = 1; }
            }
        });
    }
    if (fxType === 4) {
        if (!audio.paused && Math.random() < 0.2) { for (let k = 0; k < 5; k++) universeParts.push(new UniversePart()); }
        universeParts = universeParts.filter(p => p.a > 0); universeParts.forEach(p => { p.update(); p.draw(ctxB); });
    }
    if (fxType === 5) {
        meshParticles.forEach((p, i) => {
            p.update(); ctxB.fillStyle = '#0ff'; ctxB.beginPath(); ctxB.arc(p.x, p.y, 2, 0, Math.PI * 2); ctxB.fill();
            for (let j = i + 1; j < meshParticles.length; j++) {
                let dx = p.x - meshParticles[j].x, dy = p.y - meshParticles[j].y, d = Math.sqrt(dx * dx + dy * dy);
                if (d < 120) { ctxB.strokeStyle = '#0ff'; ctxB.globalAlpha = 1 - (d / 120); ctxB.lineWidth = 0.5; ctxB.beginPath(); ctxB.moveTo(p.x, p.y); ctxB.lineTo(meshParticles[j].x, meshParticles[j].y); ctxB.stroke(); ctxB.globalAlpha = 1; }
            }
        });
    }
    if (fxType === 6) {
        if (flashOpacity > 0) { ctxB.fillStyle = `rgba(124, 93, 250, ${flashOpacity})`; ctxB.fillRect(0, 0, w, h); flashOpacity -= 0.02; }
        if (Math.random() < 0.003 && !lightning) { lightning = createLightningPath(); lightningLife = 5; flashOpacity = 0.2; }
        if (lightning) {
            ctxB.save(); ctxB.beginPath(); ctxB.shadowBlur = 30; ctxB.shadowColor = "rgba(124, 93, 250, 1)"; ctxB.strokeStyle = "rgba(200, 200, 255, 0.9)"; ctxB.lineWidth = 2;
            ctxB.moveTo(lightning[0].x, lightning[0].y); lightning.forEach(p => ctxB.lineTo(p.x, p.y)); ctxB.stroke(); ctxB.restore();
            lightningLife--; if (Math.random() > 0.5) lightning = createLightningPath(); if (lightningLife <= 0) lightning = null;
        }
        if (Math.random() < 0.003 && meteors.length < 2) meteors.push(new Meteor());
        meteors.forEach(m => { m.update(); m.draw(ctxB); });
    }
    if (Math.random() < 0.01) targetWindX = (Math.random() - 0.5) * 10;
    windX += (targetWindX - windX) * 0.05; requestAnimationFrame(anim);
}

function drawMatrix() {
    let fontSize = 15 * fxScale; ctxB.fillStyle = '#0f0'; ctxB.font = fontSize + 'px monospace';
    matrixDrops.forEach((y, i) => {
        const text = String.fromCharCode(Math.random() * 128); ctxB.fillText(text, i * fontSize, y);
        if (y > h && Math.random() > 0.975) matrixDrops[i] = 0; else matrixDrops[i] += fontSize;
    });
}

function initFX() {
    stars = Array.from({ length: Math.floor(450 * Math.max(0.5, fxScale)) }, () => new Star());
    raindrops = Array.from({ length: Math.floor(200 * Math.max(0.5, fxScale)) }, () => new Rain());
    snowflakes = Array.from({ length: Math.floor(150 * Math.max(0.5, fxScale)) }, () => new Snow());
    licks = Array.from({ length: Math.floor(100 * Math.max(0.5, fxScale)) }, () => new Lick());
    meshParticles = Array.from({ length: Math.floor(80 * Math.max(0.5, fxScale)) }, () => new MeshParticle());
    matrixDrops = Array.from({ length: Math.floor(w / (16 * fxScale)) + 5 }, () => Math.random() * -50);
    meteors = [new Meteor()];
}

async function saveState() {
    localStorage.setItem('m_idx', currentIdx);
    localStorage.setItem('m_time', audio.currentTime);
    localStorage.setItem('m_vol', audio.volume);
    if (hasInteracted && audio.src) localStorage.setItem('m_playing', !audio.paused);
}

async function initPlayer() {
    try {
        musicList = martinistan;
        currentIdx = parseInt(localStorage.getItem('m_idx')) || 0;
        if (currentIdx >= musicList.length) currentIdx = 0;
        audio.volume = localStorage.getItem('m_vol') !== null ? parseFloat(localStorage.getItem('m_vol')) : 0.5;
        document.getElementById('volSlider').value = audio.volume;
        const mobileSlider = document.getElementById('volSliderMobile');
        if (mobileSlider) mobileSlider.value = audio.volume;
        updateMuteIcons();
        const wasPlaying = localStorage.getItem('m_playing') === 'true';
        const startTime = parseFloat(localStorage.getItem('m_time')) || 0;
        const onLoaded = () => { audio.currentTime = startTime; autoStartMusic = wasPlaying; if (autoStartMusic && hasInteracted) { audio.play().then(() => { autoStartMusic = false; updateUI(); updateWaveDensity(); }).catch(() => { }); } audio.removeEventListener('loadedmetadata', onLoaded); };
        audio.addEventListener('loadedmetadata', onLoaded);
        loadMusic(currentIdx, false, startTime);
    } catch (e) { console.error("Player init error:", e); }
}

function loadMusic(idx, auto = true, start = 0) {
    currentIdx = idx; const m = musicList[idx];
    audio.preload = 'auto';
    audio.src = m.url;
    audio.load();
    document.getElementById('mArt').src = m.icon; document.getElementById('mTitle').textContent = m.title;
    document.getElementById('mAuthor').textContent = m.author;
    audio.onloadeddata = () => { updateWaveDensity(); };
    if (auto) { audio.play().catch(() => { }); } updateUI();
}

function updateUI() {
    const isPaused = audio.paused;
    document.getElementById('playBtn').innerHTML = isPaused ? '<i class="fas fa-play"></i>' : '<i class="fas fa-pause"></i>';
    document.getElementById('mArt').className = isPaused ? 'mp-art' : 'mp-art playing';
    saveState();
}

let isToggling = false;
async function toggle() {
    if (isToggling) return; isToggling = true;
    try { if (audio.paused) await audio.play(); else audio.pause(); updateUI(); } finally { isToggling = false; }
}

function next() { currentIdx = (currentIdx + 1) % musicList.length; loadMusic(currentIdx); }
function prev() { currentIdx = (currentIdx - 1 + musicList.length) % musicList.length; loadMusic(currentIdx); }

function setVol(v) {
    v = parseFloat(v);
    if (v > 0) localStorage.setItem('m_vol', v);
    audio.volume = v; audio.muted = (v === 0);
    saveState(); updateMuteIcons();
}

function toggleMute() {
    if (audio.volume === 0 || audio.muted) {
        audio.muted = false; audio.volume = parseFloat(localStorage.getItem('m_vol')) || 0.7;
        if (audio.volume === 0) audio.volume = 0.7;
    } else {
        localStorage.setItem('m_vol', audio.volume > 0 ? audio.volume : 0.7);
        audio.muted = true; audio.volume = 0;
    }
    const vol = audio.muted ? 0 : audio.volume;
    document.getElementById('volSlider').value = vol;
    updateMuteIcons(); saveState();
}

function updateMuteIcons() {
    const icon = (audio.muted || audio.volume == 0) ? 'fas fa-volume-xmark' : 'fas fa-volume-high';
    if (document.getElementById('muteIcon')) document.getElementById('muteIcon').className = icon;
    if (document.getElementById('splashMuteIcon')) document.getElementById('splashMuteIcon').className = icon;
}

function tFmt(s) { if (isNaN(s)) return '0:00'; const m = Math.floor(s / 60); const sec = Math.floor(s % 60); return `${m}:${sec < 10 ? '0' : ''}${sec}`; }

function initCounter() {
    const display = document.getElementById('vCount'); const tip = document.getElementById('vTip');
    let count = parseInt(localStorage.getItem('v_count')) || 61258;
    let lastUpdate = parseInt(localStorage.getItem('v_last')) || Date.now();
    const dayInMs = 24 * 60 * 60 * 1000; const now = Date.now();
    if (now - lastUpdate > dayInMs) { count += Math.floor(Math.random() * 70) + 30; localStorage.setItem('v_last', now); }
    count += 1; localStorage.setItem('v_count', count);
    const formatted = count.toLocaleString('en-US');
    display.textContent = formatted;
    tip.innerHTML = `Görüntüleme: ${formatted}<br><span style='font-size:9px;opacity:0.6'>Global Portfolyo</span>`;
}

function copyTag() {
    const t = "@martinistan"; navigator.clipboard.writeText(t);
    const p = document.getElementById('copyPop'); p.classList.add('active');
    setTimeout(() => p.classList.remove('active'), 2000);
}

function adjustFavicon() {
    const link = document.querySelector("link[rel*='icon']");
    if (!link) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = link.href;
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64; canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(img, 8, 8, 48, 48);
        link.href = canvas.toDataURL("image/png");
    };
}

function updateWaveDensity() {
    if (!waveContainer) return;
    waveContainer.innerHTML = '';
    for (let i = 0; i < barCount; i++) {
        const bar = document.createElement('div');
        bar.className = 'wave-bar';
        bar.style.height = (Math.random() * 60 + 20) + '%';
        waveContainer.appendChild(bar);
    }
}

window.onload = () => {
    canvasB = document.getElementById('canvas-back');
    if (canvasB) ctxB = canvasB.getContext('2d');
    canvasF = document.getElementById('canvas-front');
    if (canvasF) ctxF = canvasF.getContext('2d');
    audio = document.getElementById('bgAudio');
    waveContainer = document.getElementById('waveContainer');

    if (audio) {
        audio.onplay = updateUI; audio.onpause = updateUI; audio.onended = next;
        audio.ontimeupdate = () => {
            if (isDragging || _seekCooldown) return;
            const pos = audio.currentTime / audio.duration;
            const curEl = document.getElementById('mTimeCur');
            const lenEl = document.getElementById('mTimeLen');
            if (curEl) curEl.textContent = tFmt(audio.currentTime);
            if (lenEl) lenEl.textContent = tFmt(audio.duration);
            if (waveContainer && barCount > 0) {
                const bars = waveContainer.children;
                for (let i = 0; i < bars.length; i++) {
                    const barPos = i / barCount;
                    bars[i].className = barPos <= pos ? 'wave-bar active' : 'wave-bar';
                }
            }
            localStorage.setItem('m_time', audio.currentTime);
        };
    }

    let isDragging = false; let _lastTouchTime = 0; let _seekCooldown = false;
    let dragPos = 0;
    const getSeekPos = (e) => {
        let clientX = e.clientX;
        if (e.type.includes('touch')) {
            if (e.touches && e.touches.length > 0) clientX = e.touches[0].clientX;
            else if (e.changedTouches && e.changedTouches.length > 0) clientX = e.changedTouches[0].clientX;
        }
        const rect = waveContainer.getBoundingClientRect();
        let pos = (clientX - rect.left) / rect.width;
        return Math.max(0, Math.min(1, pos));
    };
    const updateSeekUIVisually = (pos) => {
        if (!audio || !audio.duration || isNaN(audio.duration)) return;
        dragPos = pos;
        const targetTime = pos * audio.duration;
        const curEl = document.getElementById('mTimeCur');
        if (curEl) curEl.textContent = tFmt(targetTime);
        if (waveContainer) {
            const bars = waveContainer.children;
            for (let i = 0; i < bars.length; i++) {
                bars[i].className = (i / barCount) <= pos ? 'wave-bar active dragging' : 'wave-bar';
            }
        }
    };
    const commitSeek = (pos) => {
        if (!audio || !audio.duration || isNaN(audio.duration)) return;
        _seekCooldown = true;
        const targetTime = pos * audio.duration;
        try { audio.currentTime = targetTime; } catch (e) { }
        updateSeekUIVisually(pos);
        setTimeout(() => { _seekCooldown = false; }, 500);
    };

    if (waveContainer) {
        waveContainer.addEventListener('mousedown', (e) => { if ((Date.now() - _lastTouchTime) < 300) return; isDragging = true; updateSeekUIVisually(getSeekPos(e)); });
        waveContainer.addEventListener('touchstart', (e) => { _lastTouchTime = Date.now(); isDragging = true; updateSeekUIVisually(getSeekPos(e)); }, { passive: true });
        waveContainer.addEventListener('touchmove', (e) => { if (isDragging) { e.preventDefault(); updateSeekUIVisually(getSeekPos(e)); } }, { passive: false });
        waveContainer.addEventListener('touchend', (e) => { _lastTouchTime = Date.now(); if (isDragging) { commitSeek(getSeekPos(e)); isDragging = false; } }, { passive: true });
        waveContainer.addEventListener('touchcancel', (e) => { _lastTouchTime = Date.now(); if (isDragging) { commitSeek(dragPos); isDragging = false; } }, { passive: true });
        waveContainer.addEventListener('click', (e) => { if ((Date.now() - _lastTouchTime) < 300) return; commitSeek(getSeekPos(e)); });
    }
    window.addEventListener('mousemove', (e) => { if (isDragging) updateSeekUIVisually(getSeekPos(e)); mx = e.clientX; my = e.clientY; });
    window.addEventListener('mouseup', (e) => { if (isDragging) { commitSeek(getSeekPos(e)); isDragging = false; } });

    adjustFavicon();
    const last = localStorage.getItem('last_fx');
    const types = [0, 1, 2, 3, 4, 5, 6];
    fxType = types[Math.floor(Math.random() * types.length)];
    localStorage.setItem('last_fx', fxType);

    if (canvasB && canvasF) { resize(); anim(); }
    fit(); initCounter(); initPlayer();

    const overlay = document.getElementById('enterOverlay');
    const wrapper = document.getElementById('cardWrapper');
    const card = document.getElementById('mainCard');

    const startSite = (e) => {
        if (hasInteracted) return;
        if (e && e.target && (e.target.id === 'splashMute' || e.target.closest('#splashMute'))) return;

        hasInteracted = true;

        const enterText = document.querySelector('.enter-text');
        const overlay = document.getElementById('enterOverlay');
        const wrapper = document.getElementById('cardWrapper');
        const card = document.getElementById('mainCard');

        const dirs = ['top', 'bottom', 'left', 'right'];
        const opposites = { 'top': 'bottom', 'bottom': 'top', 'left': 'right', 'right': 'left' };
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        const opp = opposites[dir];

        if (wrapper) {
            wrapper.classList.remove('blurred', 'from-top', 'from-bottom', 'from-left', 'from-right');
            wrapper.classList.add(`from-${opp}`);
        }

        if (enterText) enterText.classList.add('clicked');

        setTimeout(() => {
            if (overlay) overlay.classList.add(`exit-${dir}`);

            setTimeout(() => {
                if (wrapper) {
                    wrapper.classList.remove(`from-${opp}`);
                    wrapper.classList.add('active');
                    wrapper.style.opacity = '1';
                }
                if (card) {
                    card.style.display = 'block';
                    card.style.opacity = '1';
                    card.style.visibility = 'visible';
                }

                const flash = document.getElementById('revealFlash');
                if (flash) {
                    flash.style.opacity = '1';
                    setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 1000); }, 50);
                }

                if (audio) {
                    audio.muted = false;
                    audio.volume = localStorage.getItem('m_vol') !== null ? parseFloat(localStorage.getItem('m_vol')) : 0.7;
                    if (_shouldAutoplay) audio.play().catch(() => { });
                    if (typeof updateUI === 'function') updateUI();
                    if (typeof updateWaveDensity === 'function') updateWaveDensity();
                }

                if (typeof fit === 'function') fit();
            }, 150);
        }, 300);

        ['click', 'touchstart', 'mousedown', 'keydown'].forEach(ev => {
            document.removeEventListener(ev, startSite);
        });
    };

    if (overlay) {
        ['click', 'touchstart', 'mousedown'].forEach(ev => overlay.addEventListener(ev, startSite));
    }
    ['click', 'touchstart', 'mousedown', 'keydown'].forEach(ev => document.addEventListener(ev, startSite));

    window.addEventListener('touchstart', (e) => {
        const r = document.createElement('div'); r.className = 'ripple';
        r.style.left = e.touches[0].clientX + 'px'; r.style.top = e.touches[0].clientY + 'px';
        document.body.appendChild(r); setTimeout(() => r.remove(), 600);
    });
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });
};

let _isTrapActive = false;
let _warningAudio = new Audio(typeof DEVTOOLS_CONFIG !== 'undefined' ? DEVTOOLS_CONFIG.warningAudio : SITE_CDN + 'assets/music/salak.mp3');
_warningAudio.preload = 'auto';
_warningAudio.loop = true;

async function fetchScaryInfo() {
    try {
        const res = await fetch('https://ipapi.co/json/').catch(() => ({ json: () => ({}) }));
        const data = await res.json();
        const fakeMac = "00:" + Math.floor(Math.random() * 90 + 10) + ":" + Math.floor(Math.random() * 90 + 10) + ":" + Math.floor(Math.random() * 90 + 10) + ":" + Math.floor(Math.random() * 90 + 10) + ":" + Math.floor(Math.random() * 90 + 10);
        return `
            <div style="text-align:left; font-size:clamp(0.6rem, 1.5vmin, 0.95rem); background:rgba(255,0,0,0.1); padding:8px; border-radius:10px; border:1px solid red; color:#ff6b6b; font-family:monospace; line-height:1.2; width:100%; box-sizing:border-box;">
                >> [!] AĞ VE CİHAZ TESPİT EDİLDİ [!]<br>
                >> İP: <span style="color:white">${data.ip || 'GİZLİ'}</span> | Konum: <span style="color:white">${data.city || 'Bilinmiyor'}</span><br>
                >> ISS: <span style="color:white">${data.org || 'Bilinmiyor'}</span> | MAC: <span style="color:white">${fakeMac}</span><br>
                >> Sistem: <span style="color:white">${navigator.platform} | ${navigator.hardwareConcurrency} Core</span><br>
                <div style="margin-top:6px; color:yellow; font-weight:bold; text-align:center;">ADAM OL YOKSA EVİNE GELİRİM</div>
            </div>`;
    } catch (e) { return '<div style="color:red;">BİLGİLER ALINAMADI AMA SENİ BULDUM!</div>'; }
}

const showAngryAlert = () => {
    if (typeof DEVTOOLS_CONFIG === 'undefined' || !DEVTOOLS_CONFIG.aktif) return;
    if (_isTrapActive) return;
    _isTrapActive = true;

    const bg = document.getElementById('bgAudio');
    if (bg) { bg.muted = true; bg.pause(); }

    let trapDiv = document.getElementById('angryTrapOverlay');
    if (!trapDiv) {
        trapDiv = document.createElement('div');
        trapDiv.id = 'angryTrapOverlay';
        document.documentElement.appendChild(trapDiv);
    }

    const videos = DEVTOOLS_CONFIG.videos.map(v => SITE_CDN + v);

    const cells = [];
    for (let i = 0; i < 9; i++) {
        if (i === 4) {
            cells.push(`<div id="trapCenter" style="display:flex;flex-direction:column;align-items:center;justify-content:center;background:#000;padding:12px;overflow:hidden;border:4px solid red;box-shadow:0 0 30px red,inset 0 0 20px rgba(255,0,0,0.3);border-radius:4px;">
                <h1 id="rgbTrapTitle" style="color:red;text-align:center;font-size:clamp(1rem,2.8vw,2.2rem);font-family:sans-serif;margin:0;padding:8px;line-height:1.3;font-weight:900;text-shadow:0 0 15px currentColor;">${DEVTOOLS_CONFIG.mesaj}</h1>
                <span id="rgbTrapSub" style="font-size:clamp(0.7rem,1.5vw,1.1rem);color:white;margin-top:10px;text-align:center;font-weight:700;">${DEVTOOLS_CONFIG.altMesaj}</span>
                <div id="scaryInfoContainer" style="width:100%;margin-top:10px;font-size:clamp(0.55rem,1vw,0.85rem);color:#aaa;font-family:monospace;text-align:center;line-height:1.4;">Veriler toplanıyor...</div>
            </div>`);
        } else {
            const vidIdx = i < 4 ? i : i - 1;
            cells.push(`<div class="shake-video-container" style="overflow:hidden;background:#000;min-width:0;min-height:0;"><video src="${videos[vidIdx]}" autoplay muted loop playsinline style="width:100%;height:100%;object-fit:cover;display:block;"></video></div>`);
        }
    }

    trapDiv.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:#000;display:grid;grid-template-columns:1fr 2fr 1fr;grid-template-rows:1fr 2fr 1fr;z-index:2147483647;overflow:hidden;user-select:none;pointer-events:all;gap:4px;box-sizing:border-box;will-change:transform;';
    trapDiv.innerHTML = cells.join('');
    document.body.style.overflow = 'hidden';

    _warningAudio.play().catch(() => { });

    let hue = 0;
    const rgbTitle = trapDiv.querySelector('#rgbTrapTitle');
    const rgbSub = trapDiv.querySelector('#rgbTrapSub');
    const trapCenter = trapDiv.querySelector('#trapCenter');
    const rnd = (min, max) => Math.random() * (max - min) + min;
    let shakeFrame = 0;
    window._rgbTrapInterval = setInterval(() => {
        hue = (hue + DEVTOOLS_CONFIG.rgbHizi) % 360;
        const c = `hsl(${hue},100%,55%)`;
        const c2 = `hsl(${(hue + 120) % 360},100%,70%)`;
        if (rgbTitle) { rgbTitle.style.color = c; rgbTitle.style.textShadow = `0 0 22px ${c}`; }
        if (rgbSub) rgbSub.style.color = c2;
        if (trapCenter) { trapCenter.style.borderColor = c; trapCenter.style.boxShadow = `0 0 35px ${c}, inset 0 0 20px rgba(${hue},0,255,0.15)`; }
        shakeFrame++;
        const d = DEVTOOLS_CONFIG.deprem;
        const intensity = shakeFrame % 15 < 5 ? rnd(d.hafif.min, d.hafif.max) : shakeFrame % 15 < 10 ? rnd(d.normal.min, d.normal.max) : rnd(d.sert.min, d.sert.max);
        const sx = rnd(-intensity, intensity);
        const sy = rnd(-intensity, intensity);
        const rot = rnd(d.rotasyon.min, d.rotasyon.max);
        const videoContainers = trapDiv.querySelectorAll('.shake-video-container');
        videoContainers.forEach(container => {
            container.style.transform = `translate(${sx}px,${sy}px) rotate(${rot}deg) scale(1.1)`;
        });
    }, DEVTOOLS_CONFIG.rgbAralik);

    fetchScaryInfo().then(html => {
        const container = document.getElementById('scaryInfoContainer');
        if (container) container.innerHTML = html;
    });
};

const hideAngryAlert = () => {
    if (!_isTrapActive) return;
    _isTrapActive = false;

    if (window._rgbTrapInterval) { clearInterval(window._rgbTrapInterval); window._rgbTrapInterval = null; }
    const trapDiv = document.getElementById('angryTrapOverlay');
    if (trapDiv) trapDiv.remove();
    document.body.style.overflow = '';
    _warningAudio.pause();
    _warningAudio.currentTime = 0;
};

const checkShield = () => {
    if (typeof DEVTOOLS_CONFIG === 'undefined' || !DEVTOOLS_CONFIG.aktif) return;
    if (document.getElementById('enterOverlay')) return;

    let opened = false;
    const threshold = DEVTOOLS_CONFIG.koruma.boyutEsigi;

    const zoom = window.devicePixelRatio || 1;
    const widthThreshold = window.outerWidth - window.innerWidth * zoom > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight * zoom > threshold;
    if (widthThreshold || heightThreshold) opened = true;

    const host = window.location.hostname;
    const isAllowed = DEVTOOLS_CONFIG.koruma.izinliHostlar.some(h => h === host || (h && host.endsWith(h)));
    if (!isAllowed) opened = true;

    if (opened) showAngryAlert();
    else hideAngryAlert();
};
window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey && (e.keyCode === 85 || e.keyCode === 83 || e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) || e.keyCode === 123) {
        e.preventDefault();
        return false;
    }
});

window._shieldInterval = setInterval(checkShield, 1000);
