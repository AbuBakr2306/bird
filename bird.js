// bird.js
// Handles bird entity state, behavior, and rendering

const BirdState = {
    IDLE: 'idle',
    JUMP: 'jump',
    FALLING: 'falling'
};

class Bird {
    constructor(x, y) {
        // Positional Data
        this.x = x;
        this.y = y;
        this.baseY = y;          // Used for floating animation in idle
        this.velocity = 0;
        this.rotation = 0;
        this.radius = 15;

        // Visual / Sprite Data
        this.width = 44; // Increased from 34
        this.height = 32; // Increased from 24
        
        // Load individual sprite frames dynamically
        this.frames = {
            up: new Image(),
            mid: new Image(),
            down: new Image()
        };
        this.frames.up.src = 'asserts/blue_bird/frame1.png';
        this.frames.mid.src = 'asserts/blue_bird/frame2.png';
        this.frames.down.src = 'asserts/blue_bird/frame3.png';
        
        // Track current image to draw
        this.currentFrame = this.frames.up;

        // Animation Data
        this.state = BirdState.IDLE;
        this.animationTimer = 0;
        this.trailTimer = 0;
    }

    jump() {
        this.velocity = Physics.jumpForce * SettingsManager.jumpPower;
        this.state = BirdState.JUMP;

        // Trigger generic Polish hooks
        if (typeof EffectsManager !== 'undefined') {
            EffectsManager.spawnJumpParticles(this.x, this.y);
        }
        if (typeof AudioManager !== 'undefined') {
            AudioManager.playJump();
        }
    }

    update(dt) {
        this.animationTimer += dt;

        // No rotation for this sprite layout
        this.rotation = 0;

        if (this.state === BirdState.IDLE) {
            // Slight floating movement for idle
            this.y = this.baseY + Math.sin(this.animationTimer * 0.005) * 5;

            // Cycle rapidly between Wings Up (1) and Wings Down (3) for idle float
            if (this.animationTimer % 300 < 150) {
                this.currentFrame = this.frames.up;
            } else {
                this.currentFrame = this.frames.down;
            }
        } else {
            // Apply gravity
            this.velocity += Physics.gravity;

            // Cap falling speed
            if (this.velocity > Physics.terminalVelocity) {
                this.velocity = Physics.terminalVelocity;
            }

            // Apply velocity to position
            this.y += this.velocity;

            // Determine state and calculate animation frames based on vertical velocity
            if (this.velocity < 0) {
                this.state = BirdState.JUMP;
                
                // Animate flapping rapidly when jumping/rising (Wings Up / Wings Down)
                if (this.animationTimer % 150 < 75) {
                    this.currentFrame = this.frames.up;
                } else {
                    this.currentFrame = this.frames.down;
                }
            } else {
                this.state = BirdState.FALLING;
                
                // Set to glide/mid-wing frame when falling
                this.currentFrame = this.frames.mid; 
            }

            // Trail rendering hook
            this.trailTimer += dt;
            if (this.trailTimer > 50) { 
                this.trailTimer = 0;
                if (typeof EffectsManager !== 'undefined') {
                    EffectsManager.spawnTrailWorker(this.x, this.y, 'default');
                }
            }
        }
    }

    // skinConfig serves as future compatibility
    draw(ctx, skinConfig) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Check if the current requested frame is fully loaded by the browser
        if (this.currentFrame && this.currentFrame.complete && this.currentFrame.naturalWidth > 0) {
            // Ensure centered rendering by shifting up and left by half the width/height
            const dx = -this.width / 2;
            const dy = -this.height / 2;

            ctx.drawImage(this.currentFrame, dx, dy, this.width, this.height);
        } else {
            // Fallback Circle if the frames haven't loaded yet or paths are invalid
            ctx.beginPath();
            ctx.ellipse(0, 0, this.radius, this.radius, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#FFC107'; 
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#000000';
            ctx.stroke();
        }

        ctx.restore();
    }
}
