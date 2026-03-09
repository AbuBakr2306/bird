// background.js
// Handles rendering performant parallax layers (clouds, mountains, buildings, ground)

class ParallaxLayer {
    constructor(speedRatio, drawFunc) {
        this.x = 0;
        this.speedRatio = speedRatio;
        this.drawFunc = drawFunc;
    }

    update(dt, baseSpeed) {
        // Move left based on the game's base scroll speed and layer's ratio
        this.x -= (baseSpeed * this.speedRatio) * (dt / 16.6);
        
        // Loop back when moved a full screen width
        // Assumes drawing function covers at least 2x canvas width
        if (this.x <= -400) { // Hardcoded canvas width from index.html
            this.x += 400;
        }
    }

    draw(ctx, canvasWidth, canvasHeight) {
        ctx.save();
        ctx.translate(this.x, 0);
        // Draw twice to cover the screen seamlessly as it scrolls left
        this.drawFunc(ctx, canvasWidth, canvasHeight);
        ctx.translate(400, 0); 
        this.drawFunc(ctx, canvasWidth, canvasHeight);
        ctx.restore();
    }
}

class ParallaxBackground {
    constructor() {
        this.layers = [];
        this.baseSpeed = 1.5; // Roughly half the normal pipe speed, creates nice depth

        // Colors (these can be made dynamic matching themes later)
        const cloudColor = 'rgba(255, 255, 255, 0.4)';
        const mountainColor = 'rgba(0, 0, 0, 0.15)';
        const buildingColor = 'rgba(0, 0, 0, 0.3)';
        const groundColor = '#8D6E63'; // Brown dirt
        const grassColor = '#81C784'; // Soft green top

        // Layer 1: Clouds (Slowest)
        this.layers.push(new ParallaxLayer(0.1, (ctx, w, h) => {
            ctx.fillStyle = cloudColor;
            ctx.beginPath();
            ctx.ellipse(80, 100, 50, 20, 0, 0, Math.PI * 2);
            ctx.ellipse(250, 60, 60, 25, 0, 0, Math.PI * 2);
            ctx.ellipse(350, 120, 40, 15, 0, 0, Math.PI * 2);
            ctx.fill();
        }));

        // Layer 2: Mountains (Medium)
        this.layers.push(new ParallaxLayer(0.3, (ctx, w, h) => {
            ctx.fillStyle = mountainColor;
            ctx.beginPath();
            ctx.moveTo(0, h);
            ctx.lineTo(150, h - 200);
            ctx.lineTo(300, h);
            ctx.moveTo(200, h);
            ctx.lineTo(350, h - 150);
            ctx.lineTo(500, h); // Draws past edge for overlap
            ctx.fill();
        }));

        // Layer 3: Foreground Buildings / Trees (Faster)
        this.layers.push(new ParallaxLayer(0.6, (ctx, w, h) => {
            ctx.fillStyle = buildingColor;
            const bh = h - 50; // sit on top of the ground
            // Draw some blocky abstract buildings
            ctx.fillRect(20, bh - 80, 50, 80);
            ctx.fillRect(80, bh - 120, 60, 120);
            ctx.fillRect(160, bh - 60, 40, 60);
            ctx.fillRect(250, bh - 140, 50, 140);
            ctx.fillRect(320, bh - 90, 70, 90);
        }));

        // Layer 4: Ground (Fastest, matches pipe speed roughly visually)
        this.layers.push(new ParallaxLayer(1.0, (ctx, w, h) => {
            const groundY = h - 50;
            // Dirt
            ctx.fillStyle = groundColor;
            ctx.fillRect(0, groundY, w + 10, 50); // width + 10 to ensure no seams
            
            // Grass rim
            ctx.fillStyle = grassColor;
            ctx.fillRect(0, groundY, w + 10, 10);
            
            // Texture stripes on grass
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            for(let i=0; i<w; i+=40) {
                ctx.fillRect(i, groundY, 15, 10);
            }
        }));
    }

    update(dt) {
        this.layers.forEach(layer => layer.update(dt, this.baseSpeed));
    }

    draw(ctx, canvasWidth, canvasHeight) {
        this.layers.forEach(layer => layer.draw(ctx, canvasWidth, canvasHeight));
    }
}
