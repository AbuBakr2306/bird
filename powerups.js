// powerups.js
// Handles spawning, collection, and active buffs for powerups

const PowerupTypes = {
    COIN_MAGNET: { id: 'magnet', name: 'Magnet', duration: 10000, icon: '🧲', colorClass: 'bg-blue-400', fill: '#3B82F6', stroke: '#1D4ED8' },
    SHIELD: { id: 'shield', name: 'Shield', duration: 10000, icon: '🛡️', colorClass: 'bg-green-400', fill: '#10B981', stroke: '#047857' },
    SCORE_MULTIPLIER: { id: 'multiplier', name: '2x Score', duration: 10000, icon: '⭐', colorClass: 'bg-purple-500', fill: '#A855F7', stroke: '#7E22CE' },
    AMMO: { id: 'ammo', name: 'Ammo', duration: Infinity, icon: '🔥', colorClass: 'bg-red-500', fill: '#EF4444', stroke: '#B91C1C' }
};

class PowerupItem {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.radius = 16;
        this.type = type;
        this.active = true;
        
        // Floating animation
        this.baseY = y;
        this.bobTime = Math.random() * Math.PI * 2;
    }

    update(dt, speed) {
        // Assume dt 16.6ms at 60fps
        this.x -= speed * (dt / 16.6);
        this.bobTime += dt * 0.005;
        this.y = this.baseY + Math.sin(this.bobTime) * 10;
    }

    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Premium pulsating glow
        ctx.shadowBlur = 15 + Math.sin(this.bobTime * 3) * 5;
        ctx.shadowColor = this.type.fill;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        
        // Inner gradient
        let grad = ctx.createRadialGradient(this.x, this.y - 5, 2, this.x, this.y, this.radius);
        grad.addColorStop(0, '#ffffff'); // bright center highlight
        grad.addColorStop(0.3, this.type.fill);
        grad.addColorStop(1, this.type.stroke);
        
        ctx.fillStyle = grad;
        ctx.fill();
        
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        
        // Inner detail ring
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius - 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
        
        ctx.shadowBlur = 0; // reset
        
        // Draw icon text (slightly larger emoji)
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 4;
        ctx.font = '18px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type.icon, this.x, this.y + 1);
        ctx.restore();
    }
}

class PowerupManager {
    constructor() {
        this.items = [];
        this.activeBuffs = []; 
        this.spawnTimer = 0; // Tracks ms until next spawn
        this.spawnInterval = 60000; // Exactly 1 min (60,000 ms) as requested
        this.pendingSpawn = false; 
    }

    reset() {
        this.items = [];
        this.activeBuffs = [];
        UI.updateMultiplier(1);
        UI.updatePowerupSidebar([]);
    }

    trySpawnPowerup(x, topHeight, gap) {
        if (this.pendingSpawn) {
            const types = Object.values(PowerupTypes);
            let type;
            let isValid = false;
            
            // Loop to ensure we don't spawn a shield if player already has one active
            while (!isValid) {
                type = types[Math.floor(Math.random() * types.length)];
                if (type.id === 'shield' && this.isActive('shield')) {
                    isValid = false;
                } else {
                    isValid = true;
                }
            }

            const y = topHeight + (gap / 2); // spawn in center of gap
            this.items.push(new PowerupItem(x + 40, y, type));
            this.pendingSpawn = false; // Successfully spawned!
            return true;
        }
        return false;
    }

    update(dt, speed, birdObj) {
        // Handle strict timed spawn logic
        this.spawnTimer += dt;
        if (this.spawnTimer >= this.spawnInterval) {
            this.pendingSpawn = true;
            this.spawnTimer = 0;
        }

        // Update items in world
        for (let i = 0; i < this.items.length; i++) {
            let item = this.items[i];
            item.update(dt, speed);

            // Check collision with bird using circle collision assumption
            if (item.active && birdObj) {
                const dist = Math.hypot(birdObj.x - item.x, birdObj.y - item.y);
                if (dist < birdObj.radius + item.radius) {
                    this.collectPowerup(item.type, birdObj);
                    item.active = false;
                }
            }

            // Remove off-screen
            if (item.x + item.radius < 0 || !item.active) {
                this.items.splice(i, 1);
                i--;
            }
        }

        // Update active buffs timers
        let buffsChanged = false;
        let updateUI = false;
        
        for (let i = 0; i < this.activeBuffs.length; i++) {
            let buff = this.activeBuffs[i];
            if (buff.duration !== Infinity) {
                buff.timeLeft -= dt;
                updateUI = true; // Needs repaint of progress bar
                
                if (buff.timeLeft <= 0) {
                    this.removePowerup(buff.id);
                    i--; // array shrank
                    buffsChanged = true;
                }
            }
        }
        
        // Only continuously repaint if we have timers running
        if (updateUI || buffsChanged) {
            UI.updatePowerupSidebar(this.activeBuffs);
        }
    }

    collectPowerup(type, birdObj) {
        // Handle instant effects like Ammo (no duration bar needed)
        if (type.id === 'ammo') {
            if (typeof shootingManager !== 'undefined') {
                shootingManager.addAmmo(3); // Adds 3 shots
            }
            // Visual collection pop
            if (typeof EffectsManager !== 'undefined' && birdObj) {
                EffectsManager.spawnCrashParticles(birdObj.x, birdObj.y, '#EF4444', 15);
            }
            return; // Skip adding to active buffs sidebar
        }

        const existing = this.activeBuffs.find(b => b.id === type.id);
        if (existing && existing.duration !== Infinity) {
            existing.timeLeft = existing.duration;
        } else if (!existing) {
            this.activeBuffs.push({
                id: type.id,
                name: type.name,
                icon: type.icon,
                colorClass: type.colorClass,
                duration: type.duration,
                timeLeft: type.duration
            });
            
            if (type.id === 'multiplier') {
                UI.updateMultiplier(2);
            }
            // Trigger an immediate UI draw for instant feedback
            UI.updatePowerupSidebar(this.activeBuffs);
        }
        
        // Visual collection pop
        if (typeof EffectsManager !== 'undefined' && birdObj) {
            EffectsManager.spawnCrashParticles(birdObj.x, birdObj.y, '#FFFFFF', 10);
        }
    }

    removePowerup(id) {
        this.activeBuffs = this.activeBuffs.filter(b => b.id !== id);
        if (id === 'multiplier') {
            UI.updateMultiplier(1);
        }
        UI.updatePowerupSidebar(this.activeBuffs);
    }
    
    consumeShield(birdObj) {
        if (this.isActive('shield')) {
            this.removePowerup('shield');
            
            // Spawn some break effects around the bird
            if (typeof EffectsManager !== 'undefined' && birdObj) {
                EffectsManager.spawnCrashParticles(birdObj.x, birdObj.y, '#10B981', 30);
                EffectsManager.spawnCrashParticles(birdObj.x, birdObj.y, '#FFFFFF', 15);
            }
            return true; // Used
        }
        return false;
    }

    isActive(id) {
        return this.activeBuffs.some(b => b.id === id);
    }

    draw(ctx, birdCtxRef) {
        // Draw items
        this.items.forEach(item => item.draw(ctx));
        
        // Draw visual active indicators on bird
        if (birdCtxRef) {
            if (this.isActive('shield')) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(birdCtxRef.x, birdCtxRef.y, birdCtxRef.radius + 14, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(16, 185, 129, 0.9)'; // Green shield bubble
                ctx.lineWidth = 4;
                ctx.stroke();
                
                ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
                ctx.fill();
                ctx.restore();
            }
            if (this.isActive('magnet')) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(birdCtxRef.x, birdCtxRef.y, birdCtxRef.radius + 40, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)'; // Blue pulses
                ctx.setLineDash([10, 15]);
                ctx.lineDashOffset = -performance.now() / 20; // moving dash
                ctx.lineWidth = 3;
                ctx.stroke();
                ctx.restore();
            }
            if (this.isActive('multiplier')) {
                ctx.save();
                ctx.beginPath();
                ctx.arc(birdCtxRef.x, birdCtxRef.y, birdCtxRef.radius + 20, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)'; // Purple aura
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
            }
        }
    }
}
