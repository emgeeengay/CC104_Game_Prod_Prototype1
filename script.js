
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

let bestScore = Number(localStorage.getItem("bubbleBest")) || 0;

let gameRunning = false;
let soundOn = true;
let gamePaused = false;

let lastTime = 0;
let spawnTimer = 0;
let animationId = null;

// BOOSTER VARIABLES

const boosterBtn = document.getElementById("boosterBtn");
const boosterText = document.getElementById("boosterText");

let boosterReady = false;
let boosterStock = 0;
const MAX_BOOSTERS = 5;
let rainbowSpawnTimer = 0;
let specialSpawnTimer = 0;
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
        growthDuration: Math.random() * 2 + 6,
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

    if (bubble.type === "rainbow") {
        const yellowGradient = ctx.createRadialGradient(
            bubble.x - bubble.radius * 0.3,
            bubble.y - bubble.radius * 0.3,
            2,
            bubble.x,
            bubble.y,
            bubble.radius
        );

        yellowGradient.addColorStop(0, "#FFFFB3");
        yellowGradient.addColorStop(0.5, "#FFD700");
        yellowGradient.addColorStop(1, "#FF8C00");

        ctx.fillStyle = yellowGradient;
    } else {
        ctx.fillStyle = bubble.color;
    }

    ctx.globalAlpha = 0.22;
    ctx.fill();

    // Main neon outline
    ctx.globalAlpha = 1;
    ctx.strokeStyle = bubble.type === "rainbow"
        ? "#FFD700"
        : bubble.color;

    ctx.lineWidth = 3;

    ctx.shadowBlur = 30;
    ctx.shadowColor = bubble.type === "rainbow"
        ? "#FFD700"
        : bubble.color;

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

    
// SPECIAL BUBBLE LABEL - FOLLOWS BUBBLE GROWTH

if (bubble.type === "timeBonus" || bubble.type === "timePenalty") {

    const growth = bubble.radius / bubble.maxRadius;

    ctx.globalAlpha = Math.min(1, growth + 0.2);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `bold ${Math.max(10, bubble.radius * 0.65)}px Orbitron, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.shadowBlur = bubble.radius * 0.5;
    ctx.shadowColor = bubble.color;

       ctx.fillText(bubble.label, bubble.x, bubble.y);
}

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

}
// BOOSTER STOCK

function updateBooster() {
    boosterReady = boosterStock > 0;

    boosterBtn.disabled = !boosterReady || !gameRunning || gamePaused;

    boosterBtn.classList.toggle("ready", boosterReady);
    boosterBtn.classList.toggle("cooldown", !boosterReady);

    boosterText.textContent = boosterStock + "/5";

    boosterBtn.style.setProperty(
        "--progress",
        (boosterStock / MAX_BOOSTERS * 100) + "%"
    );
}

// CREATE RAINBOW BUBBLE

function createRainbowBubble() {
    if (bubbles.some(bubble => bubble.type === "rainbow")) {
        return;
    }

    const radius = 24;

    bubbles.push({
        x: Math.random() * Math.max(1, width - radius * 2) + radius,
        y: Math.random() * Math.max(1, height - radius * 2) + radius,
        radius: 8,
        maxRadius: radius,
        growthDuration: 8,
        age: 0,
        color: "#ffffff",
        type: "rainbow"
    });

    statusText.textContent = "RAINBOW BUBBLE! POP IT!";
}

// CREATE SPECIAL TIME BUBBLES
function createTimeBubble() {
    const isBonus = Math.random() < 0.35;
    const radius = 30;

    bubbles.push({
        x: Math.random() * Math.max(1, width - radius * 2) + radius,
        y: Math.random() * Math.max(1, height - radius * 2) + radius,

        radius: 8,
        maxRadius: radius,
        growthDuration: 8,
        age: 0,

        type: isBonus ? "timeBonus" : "timePenalty",
        color: isBonus ? "#39FF14" : "#FF6B00",
        label: isBonus ? "+5" : "-10"
    });
}


// ACTIVATE BOOSTER

function activateBooster() {

    if (!gameRunning || gamePaused || boosterStock <= 0) {
        return;
    }

    const normalBubbles = bubbles.filter(
        bubble => bubble.type !== "rainbow"
    );

    if (normalBubbles.length === 0) {
        statusText.textContent = "NO NORMAL BUBBLES TO BOOST!";
        return;
    }

    
const boosterPoints = Math.min(combo, 5);

normalBubbles.forEach(bubble => {

    createParticles(
        bubble.x,
        bubble.y,
        bubble.color
    );

    showPoints(
        bubble.x,
        bubble.y,
        boosterPoints
    );

    score += boosterPoints;

});

    playPopSound();

    bubbles = bubbles.filter(
        bubble => bubble.type === "rainbow"
    );

    boosterStock--;

    combo = Math.min(combo + 1, 5);

    updateStats();
    updateBooster();

    statusText.textContent =
        "BOOSTER USED! " + boosterStock + "/5 LEFT.";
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

            // TIME BONUS +5 SECONDS

if (bubble.type === "timeBonus") {

    timeLeft += 5;

    createParticles(
        bubble.x,
        bubble.y,
        "#39FF14"
    );

    bubbles.splice(i, 1);

    statusText.textContent = "TIME BONUS! +5 SECONDS!";

    playPopSound();
    updateStats();

    return;
}

// TIME PENALTY -10 SECONDS

if (bubble.type === "timePenalty") {

    timeLeft -= 10;

    createParticles(
        bubble.x,
        bubble.y,
        "#FF6B00"
    );

    bubbles.splice(i, 1);

    statusText.textContent = "TIME PENALTY! -10 SECONDS!";

    playPopSound();

    if (timeLeft <= 0) {

        timeLeft = 0;
        updateStats();
        endGame();

        return;
    }

    updateStats();

    return;
}
            if (bubble.type === "rainbow") {

    bubbles.splice(i, 1);

    createParticles(
        bubble.x,
        bubble.y,
        "#ff55ee"
    );

    if (boosterStock < MAX_BOOSTERS) {

        boosterStock++;

        statusText.textContent =
            "RAINBOW POP! BOOSTER +1 (" + boosterStock + "/5)";

    } else {

        statusText.textContent =
            "BOOSTER STOCK FULL! USE SHIFT FIRST!";

    }

    playPopSound();

    updateBooster();
    updateStats();

    return;
}

            // COMBO SCORING: +1 TO +5 POINTS

            let points = Math.min(combo, 5);

            points = Math.max(points, 1);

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

            combo = Math.min(combo + 1, 5);

            playPopSound();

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

rainbowSpawnTimer += deltaTime;

// SPECIAL BUBBLE SPAWNING

specialSpawnTimer += deltaTime;

if (specialSpawnTimer >= 3) {
    specialSpawnTimer = 0;
    createTimeBubble();
}

updateBooster();

if (rainbowSpawnTimer >= 10) {

    rainbowSpawnTimer -= 10;

    createRainbowBubble();

}

    if (timeLeft <= 0) {

        timeLeft = 0;

        updateStats();

        endGame();

        return;

    }

   // Generate bubbles

spawnTimer += deltaTime;

const spawnDelay = .67;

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

    if (bubble.type !== "timePenalty" && bubble.type !== "timeBonus") {
        combo = 1;
    }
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

    // RESET BOOSTER STOCK AND RAINBOW TIMER

    boosterStock = 0;
    boosterReady = false;
    rainbowSpawnTimer = 0;
    specialSpawnTimer = 0;

    spawnTimer = 0;
    lastTime = 0;

    gameRunning = true;
    gamePaused = false;

    pauseBtn.textContent = "Ⅱ Pause";

    updateStats();
    updateBooster();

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
