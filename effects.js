// effects.js
// Handles particles and screen shake

class Particle {
    constructor(x, y, vx, vy, color, life, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.size = size;
    }

    update(dt) {
        this.x += this.vx * (dt / 16.6); // Scale to 60fps equivalent
        this.y += this.vy * (dt / 16.6);
        this.life -= dt;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class FlyingCoin {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.speed = 15;
        this.active = true;
    }

    update(dt) {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.speed) {
            this.active = false;
            // Optionally could trigger logical coin increment here instead of instantly
        } else {
            this.x += (dx / dist) * this.speed * (dt / 16.6);
            this.y += (dy / dist) * this.speed * (dt / 16.6);
        }
    }

    draw(ctx) {
        if (!this.active) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#F1C40F';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.restore();
    }
}

class FloatingText {
    constructor(x, y, text, color) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1000;
        this.maxLife = 1000;
        this.vy = -1.5; // Drift up slowly
    }

    update(dt) {
        this.y += this.vy * (dt / 16.6);
        this.life -= dt;
    }

    draw(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        
        // Add soft outline
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

const EffectsManager = {
    particles: [],
    flyingCoins: [],
    floatingTexts: [],
    shakeAmount: 0,

    update(dt) {
        // Update particles
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].update(dt);
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
                i--;
            }
        }

        // Update flying coins
        for (let i = 0; i < this.flyingCoins.length; i++) {
            this.flyingCoins[i].update(dt);
            if (!this.flyingCoins[i].active) {
                this.flyingCoins.splice(i, 1);
                i--;
            }
        }

        // Update floating texts
        for (let i = 0; i < this.floatingTexts.length; i++) {
            this.floatingTexts[i].update(dt);
            if (this.floatingTexts[i].life <= 0) {
                this.floatingTexts.splice(i, 1);
                i--;
            }
        }

        // Update shake decay
        if (this.shakeAmount > 0) {
            this.shakeAmount -= dt * 0.05;
            if (this.shakeAmount < 0) this.shakeAmount = 0;
        }
    },

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
        this.flyingCoins.forEach(c => c.draw(ctx));
        this.floatingTexts.forEach(t => t.draw(ctx));
    },

    applyShake(ctx) {
        if (this.shakeAmount > 0) {
            const dx = (Math.random() - 0.5) * this.shakeAmount;
            const dy = (Math.random() - 0.5) * this.shakeAmount;
            ctx.translate(dx, dy); // Applied to canvas matrix
        }
    },

    spawnJumpParticles(x, y, count = 5) {
        for (let i = 0; i < count; i++) {
            const vx = (Math.random() - 1) * 3 - 1; // Move left quickly
            const vy = (Math.random() - 0.5) * 3;
            const life = 200 + Math.random() * 150;
            this.particles.push(new Particle(x, y, vx, vy, 'rgba(255,255,255,0.7)', life, 2 + Math.random() * 2));
        }
    },

    spawnCrashParticles(x, y, color, count = 25) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 300 + Math.random() * 300;
            this.particles.push(new Particle(x, y, vx, vy, color, life, 3 + Math.random() * 3));
        }
        this.shakeAmount = 15; // Trigger screen shake
    },

    spawnSparkles(x, y, count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const life = 200 + Math.random() * 200;
            this.particles.push(new Particle(x, y, vx, vy, '#FFF9C4', life, 1 + Math.random() * 2));
        }
    },

    spawnFlyingCoin(startX, startY, targetX, targetY) {
        this.flyingCoins.push(new FlyingCoin(startX, startY, targetX, targetY));
    },

    spawnFloatingText(x, y, text, color = 'white') {
        this.floatingTexts.push(new FloatingText(x, y, text, color));
    },

    spawnTrailWorker(x, y, skinId) {
        // Drift slowly left and down
        const vx = -4 - Math.random() * 2; 
        const vy = (Math.random() - 0.5) * 1;
        
        let color = 'rgba(200, 200, 200, 0.5)'; // Generic feather default
        if (skinId === 'fire') color = 'rgba(255, 100, 0, 0.7)';
        if (skinId === 'rainbow') color = `hsl(${Math.random() * 360}, 100%, 50%)`;

        const life = 300 + Math.random() * 200;
        this.particles.push(new Particle(x - 10, y, vx, vy, color, life, 2 + Math.random() * 3));
    },

    reset() {
        this.particles = [];
        this.flyingCoins = [];
        this.floatingTexts = [];
        this.shakeAmount = 0;
    }
};
