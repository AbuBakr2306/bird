// physics.js
// Handles core physics configuration and utility functions

const Physics = {
    gravity: 0.35,
    jumpForce: -6.5,
    terminalVelocity: 12,

    // Smoothness parameters
    rotationSpeed: 0.1,         // Speed at which the bird tilts
    maxUpwardTilt: -Math.PI / 4, // Approx -45 degrees
    maxDownwardTilt: Math.PI / 2, // Approx 90 degrees
    
    // Automatic Difficulty Scaling
    Difficulty: {
        getPipeSpeed: function(score) {
            // Base speed 3, max speed 6
            return Math.min(6, 3 + (score * 0.05));
        },
        getPipeGap: function(score) {
            // Base gap 160, min gap 100
            return Math.max(100, 160 - (score * 1.5));
        },
        getPipeInterval: function(score) {
            // Base interval 1800ms, min interval 900ms
            return Math.max(900, 1800 - (score * 20));
        }
    }
};
