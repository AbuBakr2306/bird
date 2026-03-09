// coins.js
// Handles coin entities: spawning, movement, rendering logic

class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 12;
        this.collected = false;

        // Match pipe speed to move consistently between gaps
        this.speed = 3;

        // Spin animation tracker
        this.rotationY = 0;
    }

    update(dt, birdObj) {
        if (this.collected) return;

        // Magnet logic injected into update
        if (typeof powerupManager !== 'undefined' && powerupManager && powerupManager.isActive('magnet') && birdObj) {
            // Apply attractive force towards bird
            const dx = birdObj.x - this.x;
            const dy = birdObj.y - this.y;
            const dist = Math.hypot(dx, dy);
            
            // Only pull if within a reasonable magnet radius (e.g., 300px)
            if (dist < 300) {
                // Normalize and apply heavy pull
                this.x += (dx / dist) * 12 * (dt / 16.6);
                this.y += (dy / dist) * 12 * (dt / 16.6);
            } else {
                this.x -= this.speed * (dt / 16.6); // normal movement
            }
        } else {
            // Normal movement
            this.x -= this.speed * (dt / 16.6);
        }

        // Spin animation (pseudo 3D scale)
        this.rotationY += 0.05 * (dt / 16.6);
    }

    draw(ctx) {
        if (this.collected) return;

        ctx.save();
        ctx.translate(this.x, this.y);

        // Pseudo 3D spin effect by horizontally squeezing the ellipse
        ctx.scale(Math.abs(Math.cos(this.rotationY)), 1);

        // Draw Coin Base
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#F1C40F'; // Bright gold
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#F39C12'; // Darker gold outline
        ctx.stroke();

        // Draw Inner detail ('C')
        ctx.fillStyle = '#E67E22';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('C', 0, 1);

        ctx.restore();
    }
}

class CoinManager {
    constructor() {
        this.coins = [];
        this.totalCollected = 0;
    }

    reset() {
        this.coins = [];
        this.totalCollected = 0;
    }

    // Called when pipes spawn to potentially spawn a coin in the gap
    trySpawnCoin(pipeX, topHeight, gapHeight) {
        // 60% chance to spawn a coin in a pipe gap
        if (Math.random() < 0.6) {
            // Spawn horizontally centered inside the pipe width
            const coinX = pipeX + 30; // 30 is half of standard pipe width

            // Random vertical position safely inside the gap
            const safePadding = 20;
            const minY = topHeight + safePadding;
            const maxY = topHeight + gapHeight - safePadding;

            const coinY = Math.random() * (maxY - minY) + minY;

            this.coins.push(new Coin(coinX, coinY));
        }
    }

    update(dt, bird, canvasWidth) {
        for (let i = 0; i < this.coins.length; i++) {
            let c = this.coins[i];

            c.update(dt, bird);

            // Distance-based Circular Collision Check
            if (!c.collected && Collision.checkDistanceCollision(bird, c)) {
                c.collected = true;
                this.totalCollected++;

                // Visual feedback via EffectsManager
                if (typeof EffectsManager !== 'undefined') {
                    EffectsManager.spawnSparkles(c.x, c.y, 15);
                    // Target top-right roughly for HUD animation
                    EffectsManager.spawnFlyingCoin(c.x, c.y, canvasWidth - 40, 40);
                    EffectsManager.spawnFloatingText(c.x, c.y - 20, '+1', '#FFD700');
                }

                // Audio feedback
                if (typeof AudioManager !== 'undefined') {
                    AudioManager.playCoin();
                }
            }

            // Remove if collected or off-screen
            if (c.collected || c.x + c.radius < 0) {
                this.coins.splice(i, 1);
                i--;
            }
        }
    }

    draw(ctx, canvasWidth) {
        // Draw individual coins
        this.coins.forEach(c => c.draw(ctx));

        // Note: The previous canvas-based HUD text drawing has been removed 
        // because the HUD is now purely managed by DOM HTML elements (ui.js)
    }
}
