// score.js
// Handles scoring logic 

class ScoreManager {
    constructor() {
        this.currentScore = 0;
        this.highScore = localStorage.getItem('fb_highscore') || 0;
    }

    reset() {
        this.currentScore = 0;
    }

    addScore(points) {
        this.currentScore += points;

        // Update high score immediately
        if (this.currentScore > this.highScore) {
            this.highScore = this.currentScore;
            localStorage.setItem('fb_highscore', this.highScore);
        }
    }

    update(bird, pipes) {
        // Iterate through pipes to check if bird passed them
        for (let i = 0; i < pipes.length; i++) {
            let p = pipes[i];

            // If the back of the bird passes the back of the pipe, and not yet scored
            if (!p.passed && bird.x > p.x + p.width) {
                p.passed = true;
                
                let pts = 1;
                if (typeof powerupManager !== 'undefined' && powerupManager && powerupManager.isActive('multiplier')) {
                    pts = 2;
                }
                this.currentScore += pts;

                // Visual feedback hooks
                if (typeof UI !== 'undefined' && UI.animateScore) {
                    UI.animateScore();
                }
                if (typeof EffectsManager !== 'undefined') {
                    EffectsManager.spawnFloatingText(bird.x, bird.y - 30, `+${pts}`, '#FFFFFF');
                }
                if (typeof AudioManager !== 'undefined') {
                    // Use jump sound or generic blip temporarily
                    AudioManager.playJump(); 
                }

                // Update high score immediately
                if (this.currentScore > this.highScore) {
                    this.highScore = this.currentScore;
                    localStorage.setItem('fb_highscore', this.highScore);
                }
            }
        }
    }
}
