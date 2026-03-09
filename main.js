// main.js
// Main game engine loop and input handling

const GameState = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
    SETTINGS: 'SETTINGS',
    SKINS: 'SKINS'
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let bird;
let pipeManager;
let scoreManager;
let coinManager;
let backgroundManager;
let cosmeticManager;
let shootingManager;
let powerupManager;
let lastTime = 0;
let currentState; // Initial state set in init()
let currentSkinTab = 'birds'; // Tracks which UI sub-tab is open

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    
    // Ensure bird stays on screen if resizing makes it smaller
    if (bird && bird.y > canvas.height) {
        bird.y = canvas.height - 50;
    }
}

function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    bird = new Bird(100, canvas.height / 2);
    pipeManager = new PipeManager();
    scoreManager = new ScoreManager();
    coinManager = new CoinManager();
    backgroundManager = new ParallaxBackground();
    cosmeticManager = new CosmeticManager();
    if (typeof ShootingManager !== 'undefined') shootingManager = new ShootingManager();
    if (typeof PowerupManager !== 'undefined') powerupManager = new PowerupManager();

    setupInputs();
    setupUIBindings();

    // Initial UI state
    switchState(GameState.MENU);
    UI.updateMenu(scoreManager.highScore);

    requestAnimationFrame(gameLoop);
}

function resetGame() {
    bird = new Bird(100, canvas.height / 2);
    pipeManager.reset();
    scoreManager.reset();
    coinManager.reset();
    if (typeof EffectsManager !== 'undefined') EffectsManager.reset();
    if (typeof ShootingManager !== 'undefined') shootingManager.reset();
    if (typeof PowerupManager !== 'undefined') powerupManager.reset();
    UI.updateHUD(0, 0);
}

function switchState(newState) {
    currentState = newState;
    UI.showScreen(currentState);

    // Audio State Sync
    if (typeof AudioManager !== 'undefined') {
        if (newState === GameState.PLAYING) {
            AudioManager.startBGM();
        } else if (newState === GameState.GAME_OVER || newState === GameState.MENU || newState === GameState.PAUSED) {
            AudioManager.stopBGM();
        }
    }
}

function setupUIBindings() {
    UI.bindEvents({
        onPlay: () => {
            resetGame();
            switchState(GameState.PLAYING);
            bird.jump();
        },
        onResume: () => {
            switchState(GameState.PLAYING);
            // Re-sync timestamp diff to avoid super jumps
            lastTime = performance.now();
        },
        onRestart: () => {
            resetGame();
            switchState(GameState.PLAYING);
            bird.jump();
        },
        onMainMenu: () => {
            resetGame();
            switchState(GameState.MENU);
            UI.updateMenu(scoreManager.highScore);
        },
        onOpenSettings: () => {
            switchState(GameState.SETTINGS);
            UI.syncSettingsUI();
        },
        onCloseSettings: () => {
            switchState(GameState.MENU);
        },
        onOpenSkins: () => {
            switchState(GameState.SKINS);
            UI.renderSkinsTab(currentSkinTab, coinManager.totalCollected, cosmeticManager, getSkinCallbacks());
        },
        onCloseSkins: () => {
            switchState(GameState.MENU);
        },
        onSkinTabSwap: (category) => {
            currentSkinTab = category;
            UI.renderSkinsTab(currentSkinTab, coinManager.totalCollected, cosmeticManager, getSkinCallbacks());
        },
        onPause: () => togglePause(),
        onShoot: () => handleShootInput()
    });
}

// Generate the closures required for dynamically rendering skin cards
function getSkinCallbacks() {
    return {
        onBuy: (category, id) => {
            if (cosmeticManager.buyItem(category, id, coinManager.totalCollected)) {
                // Deduct cost locally (Assume purchase is final for now, this engine isn't backend-authoritative)
                const cost = CosmeticsCatalog[category][id].cost;
                coinManager.totalCollected -= cost;

                // Rerender specific grid to show "EQUIP" instead of "BUY"
                UI.renderSkinsTab(currentSkinTab, coinManager.totalCollected, cosmeticManager, getSkinCallbacks());
            }
        },
        onEquip: (category, id) => {
            cosmeticManager.selectItem(category, id);
            UI.renderSkinsTab(currentSkinTab, coinManager.totalCollected, cosmeticManager, getSkinCallbacks());
        }
    };
}

function handleJumpInput() {
    if (currentState === GameState.PLAYING) {
        bird.jump();
    }
}

function handleShootInput() {
    if (currentState === GameState.PLAYING && shootingManager) {
        shootingManager.shoot(bird.x, bird.y);
    }
}

function togglePause() {
    if (currentState === GameState.PLAYING) {
        switchState(GameState.PAUSED);
    } else if (currentState === GameState.PAUSED) {
        switchState(GameState.PLAYING);
        lastTime = performance.now(); // reset delta
    }
}

function setupInputs() {
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            handleJumpInput();
        } else if (e.code === 'KeyF') {
            e.preventDefault();
            handleShootInput();
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
            togglePause();
        }
    });

    // We only attach mousedown to the canvas/body itself if it didn't hit a button 
    window.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return; // let UI handle button clicks
        if (e.button === 0) handleJumpInput();
    });

    window.addEventListener('touchstart', (e) => {
        if (e.target.closest('button')) return;
        handleJumpInput();
    }, { passive: false });
}

function update(dt) {
    if (typeof EffectsManager !== 'undefined') EffectsManager.update(dt);

    if (currentState === GameState.MENU) {
        // Only update idle animation
        bird.update(dt);
        backgroundManager.update(dt);
    } else if (currentState === GameState.PLAYING) {
        bird.update(dt);
        backgroundManager.update(dt);
        pipeManager.update(dt, canvas.width, canvas.height, coinManager, scoreManager.currentScore);
        scoreManager.update(bird, pipeManager.pipes);
        coinManager.update(dt, bird, canvas.width);

        if (typeof powerupManager !== 'undefined' && powerupManager) {
            powerupManager.update(dt, Physics.Difficulty.getPipeSpeed(scoreManager.currentScore), bird);
        }

        if (shootingManager) {
            shootingManager.update(dt, canvas.width);
            Collision.checkProjectilePipeCollisions(shootingManager.projectiles, pipeManager.pipes, scoreManager);
        }

        // Check Collisions
        const hitPipe = Collision.checkPipeCollision(bird, pipeManager.pipes);
        const hitBoundary = Collision.checkBoundaryCollision(bird, canvas.height);

        if (hitPipe || hitBoundary) {
            // First check if a shield can save us (shields only protect from pipes, not the boundary floor)
            if (hitPipe && !hitBoundary && powerupManager && powerupManager.consumeShield(bird)) {
                // Find the closest pipe visually and explicitly destroy it
                const closestPipe = pipeManager.pipes.find(p => p.x < bird.x + 100);
                if (closestPipe) {
                    closestPipe.destroyTop();
                    closestPipe.destroyBottom();
                }
            } else {
                // Trigger failure
                if (typeof EffectsManager !== 'undefined') {
                const birdColor = '#FFC107'; // Sprites are full SVGs now, just fallback to yellow particles
                EffectsManager.spawnCrashParticles(bird.x, bird.y, birdColor);
            }
            if (typeof AudioManager !== 'undefined') {
                AudioManager.playCrash();
            }

            switchState(GameState.GAME_OVER);
            UI.updateGameOver(scoreManager.currentScore, scoreManager.highScore, coinManager.totalCollected);

            // Cap bird at floor if it crashed
            if (bird.y + bird.radius > canvas.height) {
                bird.y = canvas.height - bird.radius;
            }
            }
        } else {
            // Sync HUD visually
            UI.updateHUD(scoreManager.currentScore, coinManager.totalCollected);
        }

    } else if (currentState === GameState.GAME_OVER) {
        // Fast fall to floor
        if (bird.y + bird.radius < canvas.height) {
            bird.velocity += Physics.gravity;
            bird.y += bird.velocity;
            bird.rotation = Physics.maxDownwardTilt; // face plant
            bird.wingSpeed = 0; // stop flapping
        } else {
            bird.y = canvas.height - bird.radius;
        }
    }
    // No update for PAUSED state, game freezes
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (typeof EffectsManager !== 'undefined') {
        EffectsManager.applyShake(ctx);
    }

    backgroundManager.draw(ctx, canvas.width, canvas.height);

    pipeManager.draw(ctx, canvas.height, cosmeticManager ? cosmeticManager.getActivePipeProps() : null);
    coinManager.draw(ctx, canvas.width);

    if (shootingManager) shootingManager.draw(ctx);
    if (typeof powerupManager !== 'undefined' && powerupManager) powerupManager.draw(ctx, bird);

    bird.draw(ctx, cosmeticManager ? cosmeticManager.getActiveSkinProps() : null);

    if (typeof EffectsManager !== 'undefined') {
        EffectsManager.draw(ctx);
    }

    ctx.restore();
    // scoreManager canvas rendering handles been extracted to HTML DOM overlay
}

function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    update(dt);
    draw();

    // Dynamically update Background Theme CSS classes
    let themeClass = cosmeticManager ? cosmeticManager.getActiveThemeProps().cssClass : 'theme-day';

    // Dynamic background progression hooked into score if player has default day theme equipped
    if (themeClass === 'theme-day' && typeof scoreManager !== 'undefined') {
        if (scoreManager.currentScore >= 30) themeClass = 'theme-night';
        else if (scoreManager.currentScore >= 15) themeClass = 'theme-sunset';
    }

    const container = document.getElementById('game-container');

    // Quick hack to forcefully replace existing theme classes without nuking basic structural classes
    container.className = '';
    container.classList.add(themeClass);

    requestAnimationFrame(gameLoop);
}

// Start immediately as required
init();
