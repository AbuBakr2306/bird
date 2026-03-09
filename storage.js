// storage.js
// Safely wraps local storage API

const Storage = {
    save: function (key, value) {
        try {
            localStorage.setItem(`fb_${key}`, JSON.stringify(value));
        } catch (e) {
            console.error('Failed to save to localStorage', e);
        }
    },

    load: function (key, defaultValue) {
        try {
            const item = localStorage.getItem(`fb_${key}`);
            return item !== null ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Failed to load from localStorage', e);
            return defaultValue;
        }
    }
};
