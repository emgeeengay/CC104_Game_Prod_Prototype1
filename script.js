
// =====================================
// BUBBLE POP ARCADE - NEON EDITION (JS SYNTAX)
// =====================================

// 1. GET HTML ELEMENTS

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const arena = document.getElementById("arena");

const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const bestText = document.getElementById("best");
const comboText = document.getElementById("combo");
const levelText = document.getElementById("level");
const statusText = document.getElementById("statusText");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const soundBtn = document.getElementById("soundBtn");
const pauseBtn = document.getElementById("pauseBtn");

// 2. GAME VARIABLES

let bubbles = [];
let particles = [];
let floatingTexts = [];

let score = 0;
let timeLeft = 30;
let combo = 1;
let level = 1;

let bestScore = Number(localStorage.getItem("bubbleBest")) || 0;

let gameRunning = false;
let soundOn = true;

let lastTime = 0;
let spawnTimer = 0;
let animationId = null;

// BOOSTER VARIABLES

const boosterBtn = document.getElementById("boosterBtn");
const boosterText = document.getElementById("boosterText");

let boosterReady = false;
let boosterCooldown = 5;
let boosterTimer = 0;
const BOOSTER_COOLDOWN = 5;
let audioContext = null;

bestText.textContent = bestScore;


// 3. CANVAS SIZE

let width = 0;
let height = 0;

function resizeCanvas() {
    const rect = arena.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    width = rect.width;
    height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw();
}


// 4. CREATE BUBBLES


function createBubble() {

    const maxRadius = Math.random() * 15 + 30;

    const colors = [
        "#00F5FF",
        "#FF00A8",
        "#9D5CFF",
        "#FFFFFF"
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    bubbles.push({
        x: Math.random() * (width - maxRadius * 2) + maxRadius,
        y: Math.random() * (height - maxRadius * 2) + maxRadius,
        radius: 8,
        maxRadius: maxRadius,
        growthDuration: Math.random() * 2 + 4,
        age: 0,
        color: color
    });
}


// 5. DRAW BUBBLES

function drawBubble(bubble) {

    ctx.save();

    // Bubble interior
    ctx.beginPath();
    ctx.arc(
        bubble.x,
        bubble.y,
        bubble.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = bubble.color;
    ctx.globalAlpha = 0.16;
    ctx.fill();

    // Main neon outline
    ctx.globalAlpha = 1;
    ctx.strokeStyle = bubble.color;
    ctx.lineWidth = 3;

    ctx.shadowBlur = 30;
    ctx.shadowColor = bubble.color;

    ctx.stroke();

    // Inner ring
    ctx.beginPath();
    ctx.arc(
        bubble.x,
        bubble.y,
        bubble.radius * 0.78,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = bubble.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.45;
    ctx.stroke();

    // Glossy highlight
    ctx.beginPath();
    ctx.arc(
        bubble.x - bubble.radius * 0.3,
        bubble.y - bubble.radius * 0.3,
        Math.max(2, bubble.radius * 0.12),
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#FFFFFF";
    ctx.fill();

    ctx.restore();
}

// 6. PARTICLE EFFECT

function createParticles(x, y, color) {

    for (let i = 0; i < 10; i++) {

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 130 + 40;

        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.5,
            color: color
        });

    }
}

function drawParticles(deltaTime) {

    for (let i = particles.length - 1; i >= 0; i--) {

        const p = particles[i];

        p.x += p.vx * deltaTime;
        p.y += p.vy * deltaTime;

        p.life -= deltaTime;

        ctx.save();

        ctx.globalAlpha = Math.max(0, p.life / 0.5);
        ctx.fillStyle = p.color;

        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (p.life <= 0) {
            particles.splice(i, 1);
        }

    }
}


// 7. FLOATING SCORE TEXT

function showPoints(x, y, points) {

    floatingTexts.push({
        x: x,
        y: y,
        text: "+" + points,
        life: 0.7
    });

}

function drawFloatingTexts(deltaTime) {

    for (let i = floatingTexts.length - 1; i >= 0; i--) {

        const item = floatingTexts[i];

        item.y -= 35 * deltaTime;
        item.life -= deltaTime;

        ctx.save();

        ctx.globalAlpha = Math.max(0, item.life / 0.7);

        ctx.fillStyle = "#00F5FF";
        ctx.font = "bold 16px Orbitron, sans-serif";
        ctx.textAlign = "center";

        ctx.shadowBlur = 10;
        ctx.shadowColor = "#00F5FF";

        ctx.fillText(item.text, item.x, item.y);

        ctx.restore();

        if (item.life <= 0) {
            floatingTexts.splice(i, 1);
        }

    }
}


// 8. DRAW EVERYTHING

function draw(deltaTime = 0) {

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < bubbles.length; i++) {
        drawBubble(bubbles[i]);
    }

    drawParticles(deltaTime);
    drawFloatingTexts(deltaTime);

}


// 9. SOUND EFFECT

function playPopSound() {

    if (!soundOn) {
        return;
    }

    try {

        if (!audioContext) {
            audioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(
            700,
            audioContext.currentTime
        );

        oscillator.frequency.exponentialRampToValueAtTime(
            200,
            audioContext.currentTime + 0.12
        );

        gain.gain.setValueAtTime(
            0.15,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.12
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.12);

    } catch (error) {
        console.log("Sound is unavailable.");
    }

}


// 10. UPDATE SCOREBOARD

function updateStats() {

    scoreText.textContent = score;
    timeText.textContent = Math.ceil(timeLeft);
    comboText.textContent = "x" + combo;
    levelText.textContent = "LEVEL " + level;

}

// BOOSTER COOLDOWN

function updateBooster(deltaTime) {

    if (boosterReady) return;

    boosterTimer += deltaTime;

    const progress = Math.min(
        (boosterTimer / BOOSTER_COOLDOWN) * 100,
        100
    );

    boosterBtn.style.setProperty(
        "--progress",
        progress + "%"
    );

    boosterText.textContent =
        Math.ceil(BOOSTER_COOLDOWN - boosterTimer) + "s";

    if (boosterTimer >= BOOSTER_COOLDOWN) {

        boosterReady = true;

        boosterBtn.disabled = false;
        boosterBtn.classList.remove("cooldown");
        boosterBtn.classList.add("ready");

        boosterText.textContent = "READY";
    }
}


// ACTIVATE BOOSTER

function activateBooster() {

    if (!gameRunning || gamePaused || !boosterReady) {
        return;
    }

    if (bubbles.length === 0) {
        return;
    }

    // POP ALL BUBBLES

    bubbles.forEach(bubble => {

        createParticles(
            bubble.x,
            bubble.y,
            bubble.color
        );

        showPoints(
            bubble.x,
            bubble.y,
            50 * combo
        );

        score += 50 * combo;

    });

    playPopSound();

    bubbles = [];

    combo = Math.min(combo + 1, 10);

    level = Math.floor(score / 100) + 1;

    updateStats();

    statusText.textContent = "BOOSTER ACTIVATED!";

    // START COOLDOWN AGAIN

    boosterReady = false;
    boosterTimer = 0;

    boosterBtn.disabled = true;

    boosterBtn.classList.remove("ready");
    boosterBtn.classList.add("cooldown");

    boosterText.textContent = "5s";

    boosterBtn.style.setProperty("--progress", "0%");
}

// 11. POP BUBBLES

function popBubble(event) {

    if (!gameRunning || gamePaused) {
    return;
}

    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    for (let i = bubbles.length - 1; i >= 0; i--) {

        const bubble = bubbles[i];

        const dx = x - bubble.x;
        const dy = y - bubble.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= bubble.radius) {

            // Smaller bubbles give more points.

            let points = Math.round(50 - bubble.radius);

            points = points * combo;

            score += points;

            createParticles(
                bubble.x,
                bubble.y,
                bubble.color
            );

            showPoints(
                bubble.x,
                bubble.y,
                points
            );

            bubbles.splice(i, 1);

            combo = Math.min(combo + 1, 10);

            playPopSound();

            // Level progression

            level = Math.floor(score / 100) + 1;

            statusText.textContent = "KEEP POPPING!";

            updateStats();

            return;

        }

    }

    // Missed clicks reset combo.

    combo = 1;

    updateStats();

}


// 12. MAIN GAME LOOP

function gameLoop(timestamp) {

    if (!gameRunning) {
        return;
    }

    if (gamePaused) {
        draw();
        animationId = requestAnimationFrame(gameLoop);
        return;
    }

    if (lastTime === 0) {
        lastTime = timestamp;
    }

    let deltaTime = (timestamp - lastTime) / 1000;

    lastTime = timestamp;

    deltaTime = Math.min(deltaTime, 0.05);

    // Countdown

    timeLeft -= deltaTime;
    updateBooster(deltaTime);

    if (timeLeft <= 0) {

        timeLeft = 0;

        updateStats();

        endGame();

        return;

    }

    // Generate bubbles

    spawnTimer += deltaTime;

    const spawnDelay = Math.max(
        0.25,
        0.85 - level * 0.05
    );

    if (spawnTimer >= spawnDelay) {

        createBubble();

        spawnTimer = 0;

    }

   // Grow bubbles and burst them when their time expires.

for (let i = bubbles.length - 1; i >= 0; i--) {

    const bubble = bubbles[i];

    bubble.age += deltaTime;

    const progress = Math.min(
        bubble.age / bubble.growthDuration,
        1
    );

    bubble.radius = 8 + (bubble.maxRadius - 8) * progress;

    // Automatically burst expired bubbles.

    if (bubble.age >= bubble.growthDuration) {

        createParticles(
            bubble.x,
            bubble.y,
            bubble.color
        );

        bubbles.splice(i, 1);

        combo = 1;

    }

}

    updateStats();

    draw(deltaTime);

    animationId = requestAnimationFrame(gameLoop);

}

function togglePause() {

    if (!gameRunning) {
        return;
    }

    gamePaused = !gamePaused;

    if (gamePaused) {

        pauseBtn.textContent = "▶ Resume";
        statusText.textContent = "GAME PAUSED";

    } else {

        pauseBtn.textContent = "Ⅱ Pause";
        statusText.textContent = "POP THE BUBBLES!";

    }

}

// 13. START GAME

function startGame() {

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    bubbles = [];
    particles = [];
    floatingTexts = [];

    score = 0;
    timeLeft = 30;
    combo = 1;
    level = 1;
    
    // RESET BOOSTER

    boosterReady = false;
    boosterTimer = 0;

    boosterBtn.disabled = true;

    boosterBtn.classList.remove("ready");
    boosterBtn.classList.add("cooldown");

    boosterText.textContent = "5s";

    boosterBtn.style.setProperty("--progress", "0%");

    spawnTimer = 0;
    lastTime = 0;

    gameRunning = true;
    
    gamePaused = false;
pauseBtn.textContent = "Ⅱ Pause";

    updateStats();

    statusText.textContent = "POP THE BUBBLES!";

    overlay.classList.add("hidden");

    animationId = requestAnimationFrame(gameLoop);

}


// 14. END GAME

function endGame() {

    gameRunning = false;

    cancelAnimationFrame(animationId);

    animationId = null;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem("bubbleBest", bestScore);

        bestText.textContent = bestScore;

    }

    statusText.textContent = "GAME OVER";

    overlayTitle.textContent = "TIME'S UP!";

    overlayMessage.textContent =
        "You scored " + score + " points! Play again?";

    startBtn.innerHTML = 'PLAY AGAIN <span>→</span>';

    overlay.classList.remove("hidden");

}


// 15. BUTTON CONTROLS

startBtn.addEventListener("click", startGame);

pauseBtn.addEventListener("click", togglePause);

restartBtn.addEventListener("click", startGame);

canvas.addEventListener("pointerdown", popBubble);
// BOOSTER BUTTON

boosterBtn.addEventListener("click", activateBooster);

// KEYBOARD SHORTCUTS

window.addEventListener("keydown", function(event) {

    // SHIFT = BOOSTER
    if (event.key === "Shift") {
        event.preventDefault();

        if (!event.repeat) {
            activateBooster();
        }
    }

    // SPACE = PAUSE / RESUME
    if (event.code === "Space") {
        event.preventDefault();

        if (!event.repeat) {
            togglePause();
        }
    }

    // R = RESTART GAME
    if (event.key.toLowerCase() === "r") {
        event.preventDefault();

        if (!event.repeat) {
            startGame();
        }
    }

});

soundBtn.addEventListener("click", function() {

    soundOn = !soundOn;

    if (soundOn) {

        soundBtn.textContent = "🔊 Sound On";

    } else {

        soundBtn.textContent = "🔇 Sound Off";

    }

});


// 16. INITIALIZE GAME

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

updateStats();

console.log("Bubble Pop Arcade is ready!");
