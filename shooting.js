// shooting.js
// Handles player projectiles, rendering, and cooldown mechanics

class Projectile {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 6;
        this.speed = 10; // Faster than pipes which move at 3-5 speed
        this.active = true;
    }

    update(dt) {
        // Move horizontally rightwards
        this.x += this.speed * (dt / 16.6); // Scale to 60fps equivalent
    }

    draw(ctx) {
        if (!this.active) return;

        ctx.save();
        ctx.fillStyle = '#FF5722'; // Bright orange laser core
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#FF9800'; // Glowing effect

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ShootingManager {
    constructor() {
        this.projectiles = [];
        this.lastShotTime = 0;
        this.cooldownMs = 500; // Time required between shots
        this.ammo = 0; // Starting ammo
    }

    reset() {
        this.projectiles = [];
        this.lastShotTime = 0;
        this.ammo = 0;
        if (typeof UI !== 'undefined' && UI.updateAmmo) {
            UI.updateAmmo(this.ammo);
        }
    }

    addAmmo(amount) {
        this.ammo += amount;
        if (typeof UI !== 'undefined' && UI.updateAmmo) {
            UI.updateAmmo(this.ammo);
        }
    }

    // Attempt to fire a projectile from the bird's origin
    shoot(x, y) {
        if (this.ammo <= 0) return;

        const now = performance.now();
        if (now - this.lastShotTime >= this.cooldownMs) {
            this.lastShotTime = now;
            this.ammo--;

            if (typeof UI !== 'undefined' && UI.updateAmmo) {
                UI.updateAmmo(this.ammo);
            }

            // Spawn just slightly in front of the bird
            this.projectiles.push(new Projectile(x + 15, y));

            // Optional: attach a sound hook if available
            if (typeof AudioManager !== 'undefined') {
                AudioManager.playJump(); // Reuse jump sound as small laser 'pew' for now
            }
        }
    }

    update(dt, canvasWidth) {
        for (let i = 0; i < this.projectiles.length; i++) {
            let p = this.projectiles[i];

            if (p.active) {
                p.update(dt);

                // Remove if it flies off the right edge of screen
                if (p.x > canvasWidth + p.size) {
                    p.active = false;
                }
            }

            // Cleanup inactive projectiles
            if (!p.active) {
                this.projectiles.splice(i, 1);
                i--;
            }
        }
    }

    draw(ctx) {
        this.projectiles.forEach(p => p.draw(ctx));
    }
}
