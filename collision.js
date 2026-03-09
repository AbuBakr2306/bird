// collision.js
// Handles collision detection logic

const Collision = {
    // Check if the bird intersects with any pipe in the pipe array
    checkPipeCollision: function (bird, pipes) {
        // We treat the bird primarily as a circle for collision,
        // but simple AABB (Axis-Aligned Bounding Box) vs Pipe Box works well enough
        // We'll use a slightly smaller radius for leniency
        const birdHitbox = bird.radius * 0.8;

        for (let i = 0; i < pipes.length; i++) {
            let p = pipes[i];

            // Horizontal check - is bird within the pipe's X bounds?
            if (bird.x + birdHitbox > p.x && bird.x - birdHitbox < p.x + p.width) {
                // Vertical check - is bird hitting an active top pipe OR an active bottom pipe?
                if (!p.topDestroyed && bird.y - birdHitbox < p.topHeight) {
                    return true;
                }
                if (!p.bottomDestroyed && bird.y + birdHitbox > p.bottomY) {
                    return true;
                }
            }
        }
        return false;
    },

    // Check if the bird hits the floor or ceiling
    checkBoundaryCollision: function (bird, canvasHeight) {
        // Floor collision
        if (bird.y + bird.radius > canvasHeight) {
            return true;
        }

        // Ceiling collision (optional, but typical in Flappy Bird variants)
        if (bird.y - bird.radius < 0) {
            return true;
        }

        return false;
    },

    // Check circular collision using squared distance (faster than Math.sqrt)
    checkDistanceCollision: function (circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distanceSquared = dx * dx + dy * dy;
        const radiiSum = circle1.radius + circle2.radius;

        return distanceSquared <= (radiiSum * radiiSum);
    },

    // Check if any active projectile hits an active top or bottom pipe segment
    checkProjectilePipeCollisions: function (projectiles, pipes, scoreManager) {
        for (let i = 0; i < projectiles.length; i++) {
            let proj = projectiles[i];
            if (!proj.active) continue;

            for (let j = 0; j < pipes.length; j++) {
                let p = pipes[j];

                // Is projectile horizontally intersecting this pipe?
                if (proj.x + proj.size > p.x && proj.x - proj.size < p.x + p.width) {

                    // Did it hit the Top Pipe?
                    if (!p.topDestroyed && proj.y - proj.size < p.topHeight) {
                        p.destroyTop();
                        proj.active = false;
                        if (scoreManager) scoreManager.addScore(1); // Small reward
                        break; // Move to next projectile
                    }

                    // Did it hit the Bottom Pipe?
                    if (!p.bottomDestroyed && proj.y + proj.size > p.bottomY) {
                        p.destroyBottom();
                        proj.active = false;
                        if (scoreManager) scoreManager.addScore(1); // Small reward
                        break; // Move to next projectile
                    }
                }
            }
        }
    }
};
