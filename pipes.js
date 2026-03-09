// pipes.js
// Handles procedural spawning, updating, and rendering of pipe obstacles

class Pipe {
    constructor(x, canvasHeight, currentScore = 0) {
        this.x = x;
        this.width = 60; // Standard pipe width

        // Define gap parameters via dynamic difficulty
        this.gapHeight = Physics.Difficulty.getPipeGap(currentScore); // Dynamic gap

        // Ensure the gap doesn't spawn too close to the very top or bottom edge
        const minPipeHeight = 50;
        const maxPos = canvasHeight - minPipeHeight - this.gapHeight;

        // Calculate random vertical position for the top pipe
        this.topHeight = Math.floor(Math.random() * (maxPos - minPipeHeight + 1) + minPipeHeight);

        // The bottom pipe starts right after the gap ends
        this.bottomY = this.topHeight + this.gapHeight;

        // Movement constants via dynamic difficulty
        this.speed = Physics.Difficulty.getPipeSpeed(currentScore);

        // For future extensions (scoring, powerups)
        this.passed = false;
        // Obstacle Destruction Flags (independent per piece)
        this.topDestroyed = false;
        this.bottomDestroyed = false;
    }

    update(dt) {
        // Move pipe leftwards. dt is used here to ensure smooth 
        // consistent movement even if frame rates fluctuate slightly.
        // Assuming base 60fps (dt ~16.6ms), so speed * (dt / 16.6)
        this.x -= this.speed * (dt / 16.6);
    }

    destroyTop() {
        if (this.topDestroyed) return;
        this.topDestroyed = true;
        if (typeof EffectsManager !== 'undefined') {
            EffectsManager.spawnCrashParticles(this.x + this.width / 2, this.topHeight, '#2ECC71', 15);
        }
        if (typeof AudioManager !== 'undefined') {
            AudioManager.playCrash();
        }
    }

    destroyBottom() {
        if (this.bottomDestroyed) return;
        this.bottomDestroyed = true;
        if (typeof EffectsManager !== 'undefined') {
            EffectsManager.spawnCrashParticles(this.x + this.width / 2, this.bottomY, '#2ECC71', 15);
        }
        if (typeof AudioManager !== 'undefined') {
            AudioManager.playCrash();
        }
    }

    draw(ctx, canvasHeight, pipeConfig) {
        // Setup colors. Leaves use the equipped pipe color so skins still work!
        const leafFill = pipeConfig ? pipeConfig.fill : '#2ECC71';
        const leafOutline = pipeConfig ? pipeConfig.outline : '#27AE60';
        const trunkFill = '#6B4226'; // Brown wood texture base
        const trunkOutline = '#3E2723';
        
        const trunkWidth = this.width * 0.6; // Thinner trunk than the leaves
        const trunkX = this.x + (this.width - trunkWidth) / 2;

        ctx.lineWidth = 2;

        // --- Top Obstacle (Hanging Tree / Vine) ---
        if (!this.topDestroyed) {
            // Draw Trunk
            ctx.fillStyle = trunkFill;
            ctx.strokeStyle = trunkOutline;
            ctx.fillRect(trunkX, 0, trunkWidth, this.topHeight - 20);
            ctx.strokeRect(trunkX, 0, trunkWidth, this.topHeight - 20);

            // Vertical wood bark lines for texture
            ctx.beginPath();
            ctx.moveTo(trunkX + 6, 0); ctx.lineTo(trunkX + 6, this.topHeight - 20);
            ctx.moveTo(trunkX + trunkWidth - 6, 0); ctx.lineTo(trunkX + trunkWidth - 6, this.topHeight - 20);
            ctx.stroke();

            // Draw Leaves (Bush Cap)
            ctx.fillStyle = leafFill;
            ctx.strokeStyle = leafOutline;
            
            const capY = this.topHeight - 25; 
            
            // Fluffy overlapping bush layers (bulging UP into trunk)
            ctx.beginPath();
            ctx.arc(this.x + 8, capY, 15, 0, Math.PI * 2);
            ctx.arc(this.x + this.width / 2, capY - 5, 18, 0, Math.PI * 2);
            ctx.arc(this.x + this.width - 8, capY, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Flat edge at the actual gap boundary for fair collision perception
            ctx.fillRect(this.x - 2, capY, this.width + 4, 25);
            ctx.strokeRect(this.x - 2, capY, this.width + 4, 25);
            
            // Cover internal strokes to make the bush look solid
            ctx.fillStyle = leafFill;
            ctx.fillRect(this.x, capY + 2, this.width, 22);
        }

        // --- Bottom Obstacle (Tree Stump & Bush) ---
        if (!this.bottomDestroyed) {
            const bottomHeight = canvasHeight - this.bottomY;
            
            // Draw Trunk Base
            ctx.fillStyle = trunkFill;
            ctx.strokeStyle = trunkOutline;
            ctx.fillRect(trunkX, this.bottomY + 15, trunkWidth, bottomHeight - 15);
            ctx.strokeRect(trunkX, this.bottomY + 15, trunkWidth, bottomHeight - 15);

            // Vertical wood bark lines
            ctx.beginPath();
            ctx.moveTo(trunkX + 6, this.bottomY + 15); ctx.lineTo(trunkX + 6, canvasHeight);
            ctx.moveTo(trunkX + trunkWidth - 6, this.bottomY + 15); ctx.lineTo(trunkX + trunkWidth - 6, canvasHeight);
            ctx.stroke();

            // Draw Leaves (Bush Cap)
            ctx.fillStyle = leafFill;
            ctx.strokeStyle = leafOutline;
            
            const capY = this.bottomY;
            
            // Fluffy overlapping layers (bulging DOWN into trunk)
            ctx.beginPath();
            ctx.arc(this.x + 8, capY + 25, 15, 0, Math.PI * 2);
            ctx.arc(this.x + this.width / 2, capY + 30, 18, 0, Math.PI * 2);
            ctx.arc(this.x + this.width - 8, capY + 25, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Flat edge at the actual gap boundary
            ctx.fillRect(this.x - 2, capY, this.width + 4, 25);
            ctx.strokeRect(this.x - 2, capY, this.width + 4, 25);

            // Cover internal strokes to make the bush look solid
            ctx.fillStyle = leafFill;
            ctx.fillRect(this.x, capY + 2, this.width, 22);
        }
    }
}

class PipeManager {
    constructor() {
        this.pipes = [];
        this.spawnTimer = 0;
        this.spawnInterval = 1500; // ms between pipe spawns
    }

    reset() {
        this.pipes = [];
        this.spawnTimer = 0;
    }

    update(dt, canvasWidth, canvasHeight, coinManager, currentScore = 0) {
        // Adjust interval dynamically from score
        this.spawnInterval = Physics.Difficulty.getPipeInterval(currentScore);

        // Spawn pipes on interval
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            // Spawn pipe just off-screen to the right
            const newPipe = new Pipe(canvasWidth, canvasHeight, currentScore);
            this.pipes.push(newPipe);

            // Allow coin system to piggyback on pipe gaps
            if (coinManager) {
                let spawnedPowerup = false;
                if (typeof powerupManager !== 'undefined' && powerupManager) {
                    spawnedPowerup = powerupManager.trySpawnPowerup(newPipe.x, newPipe.topHeight, newPipe.gapHeight);
                }
                
                if (!spawnedPowerup) {
                    coinManager.trySpawnCoin(newPipe.x, newPipe.topHeight, newPipe.gapHeight);
                }
            }
        }

        // Update all pipes
        for (let i = 0; i < this.pipes.length; i++) {
            let p = this.pipes[i];
            p.update(dt);

            // Remove pipe if it has moved entirely off screen to the left
            if (p.x + p.width < 0) {
                this.pipes.splice(i, 1);
                i--; // Adjust index after array mutation
            }
        }
    }

    draw(ctx, canvasHeight, pipeConfig) {
        this.pipes.forEach(p => p.draw(ctx, canvasHeight, pipeConfig));
    }
}
