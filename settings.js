// settings.js
// Manages global game configurations and persistence

const SettingsManager = {
    jumpPower: 1.0,
    soundEnabled: true,
    musicEnabled: true,

    init: function () {
        this.jumpPower = Storage.load('jumpPower', 1.0);
        this.soundEnabled = Storage.load('soundEnabled', true);
        this.musicEnabled = Storage.load('musicEnabled', true);
    },

    save: function () {
        Storage.save('jumpPower', this.jumpPower);
        Storage.save('soundEnabled', this.soundEnabled);
        Storage.save('musicEnabled', this.musicEnabled);
    },

    setJumpPower: function (val) {
        this.jumpPower = parseFloat(val);
        this.save();
    },

    setSound: function (enabled) {
        this.soundEnabled = enabled;
        this.save();
    },

    setMusic: function (enabled) {
        this.musicEnabled = enabled;
        this.save();
    }
};

// Auto-initialize when file is loaded
SettingsManager.init();
