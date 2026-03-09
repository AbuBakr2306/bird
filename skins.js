// skins.js
// Catalog and management of unlocked cosmetics

// Synthetic Vector Sprites (3 frames: Idle, Flap, Fall) embedded as Base64 to keep project local and portable without hosting images
const _sparrowSVG = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSIzMCIgdmlld0JveD0iMCAwIDkwIDMwIj4KICA8IS0tIEZSQU1FIDE6IElkbGUgLS0+CiAgPGNpcmNsZSBjeD0iMTUiIGN5PSIxNCIgcj0iMTIiIGZpbGw9IiNmZmQ1NGYiIHN0cm9rZT0iI2Q0OWMwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgPGNpcmNsZSBjeD0iMjEiIGN5PSIxMCIgcj0iMyIgZmlsbD0iI2ZmZiIvPgogIDxjaXJjbGUgY3g9IjIyIiBjeT0iMTAiIHI9IjEiIGZpbGw9IiMwMDAiLz4KICA8cGF0aCBkPSJNMjYgMTMgTCAzNCAxNSBMIDI2IDE3IFoiIGZpbGw9IiNmZjk4MDAiIHN0cm9rZT0iI2U2NTEwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgPHBhdGggZD0iTTcgMTQgTCAxNyAxNCBMIDEwIDE4IFoiIGZpbGw9IiNmZmY5YzQiIHN0cm9rZT0iI2Q0OWMwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+CgogIDwhLS0gRlJBTUUgMjogRmxhcCAoV2luZyBEb3duLCBUaWx0ZWQgVXApIC0tPgogIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMwLCAwKSI+CiAgICA8Y2lyY2xlIGN4PSIxNSIgY3k9IjEyIiByPSIxMiIgZmlsbD0iI2ZmZDU0ZiIgc3Ryb2tlPSIjZDQ5YzAwIiBzdHJva2Utd2lkdGg9IjIiLz4KICAgIDxjaXJjbGUgY3g9IjIyIiBjeT0iOCIgcj0iMyIgZmlsbD0iI2ZmZiIvPgogICAgPGNpcmNsZSBjeD0iMjMiIGN5PSI4IiByPSIxIiBmaWxsPSIjMDAwIi8+CiAgICA8cGF0aCBkPSJNMjcgMTAgTCAzNSAxMiBMIDI3IDE0IFoiIGZpbGw9IiNmZjk4MDAiIHN0cm9rZT0iI2U2NTEwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgICA8cGF0aCBkPSJNMTEgMTQgTCAxOCAyMCBMIDEwIDIyIFoiIGZpbGw9IiNmZmY5YzQiIHN0cm9rZT0iI2Q0OWMwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+CiAgPC9nPgoKICA8IS0tIEZSQU1FIDM6IEZhbGwgKFdpbmcgVXAsIFRpbHRlZCBEb3duKSAtLT4KICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2MCwgMCkiPgogICAgPGNpcmNsZSBjeD0iMTUiIGN5PSIxNyIgcj0iMTIiIGZpbGw9IiNmZmQ1NGYiIHN0cm9rZT0iI2Q0OWMwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjE0IiByPSIzIiBmaWxsPSIjZmZmIi8+CiAgICA8Y2lyY2xlIGN4PSIyMSIgY3k9IjE0IiByPSIxIiBmaWxsPSIjMDAwIi8+CiAgICA8cGF0aCBkPSJNMjUgMTYgTCAzMyAyMCBMIDI1IDIyIFoiIGZpbGw9IiNmZjk4MDAiIHN0cm9rZT0iI2U2NTEwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+CiAgICA8cGF0aCBkPSJNOSAxMiBMIDE4IDcgTCAxMCA1IFoiIGZpbGw9IiNmZmY5YzQiIHN0cm9rZT0iI2Q0OWMwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+CiAgPC9nPgo8L3N2Zz4=`;
const _crowSVG = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSIzMCIgdmlld0JveD0iMCAwIDkwIDMwIj48Y2lyY2xlIGN4PSIxNSIgY3k9IjE0IiByPSIxMiIgZmlsbD0iIzMzMyIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSIyMSIgY3k9IjEwIiByPSIzIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iMjIiIGN5PSIxMCIgcj0iMSIgZmlsbD0iI2YwMCIvPjxwYXRoIGQ9Ik0yNiAxMyBMIDM0IDE1IEwgMjYgMTcgWiIgZmlsbD0iI2FhYSIgc3Ryb2tlPSIjNTU1IiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNNyAxNCBMIDE3IDE0IEwgMTAgMTggWiIgZmlsbD0iIzQ0NCIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzMCwgMCkiPjxjaXJjbGUgY3g9IjE1IiBjeT0iMTIiIHI9IjEyIiBmaWxsPSIjMzMzIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjIyIiBjeT0iOCIgcj0iMyIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjIzIiBjeT0iOCIgcj0iMSIgZmlsbD0iI2YwMCIvPjxwYXRoIGQ9Ik0yNyAxMCBMIDM1IDEyIEwgMjcgMTQgWiIgZmlsbD0iI2FhYSIgc3Ryb2tlPSIjNTU1IiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTEgMTQgTCAxOCAyMCBMIDEwIDIyIFoiIGZpbGw9IiM0NDQiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCAwKSI+PGNpcmNsZSBjeD0iMTUiIGN5PSIxNyIgcj0iMTIiIGZpbGw9IiMzMzMiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIyIi8+PGNpcmNsZSBjeD0iMjAiIGN5PSIxNCIgcj0iMyIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjIxIiBjeT0iMTQiIHI9IjEiIGZpbGw9IiNmMDAiLz48cGF0aCBkPSJNMjUgMTYgTCAzMyAyMCBMIDI1IDIyIFoiIGZpbGw9IiNhYWEiIHN0cm9rZT0iIzU1NSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTkgMTIgTCAxOCA3IEwgMTAgNSBaIiBmaWxsPSIjNDQ0IiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMSIvPjwvZz48L3N2Zz4=`;
const _parrotSVG = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSIzMCIgdmlld0JveD0iMCAwIDkwIDMwIj48Y2lyY2xlIGN4PSIxNSIgY3k9IjE0IiByPSIxMiIgZmlsbD0iIzBlY3M1MiIgc3Ryb2tlPSIjMWI1ZTIwIiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSIyMSIgY3k9IjEwIiByPSIzIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iMjIiIGN5PSIxMCIgcj0iMSIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0yNiAxMyBMIDM0IDE2IEwgMjYgMTcgWiIgZmlsbD0iI2Y0NDMzNiIgc3Ryb2tlPSIjYjcxYzFjIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNNyAxNCBMIDE3IDE0IEwgMTAgMTggWiIgZmlsbD0iI2ZmYWIwMCIgc3Ryb2tlPSIjMWI1ZTIwIiBzdHJva2Utd2lkdGg9IjEiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzMCwgMCkiPjxjaXJjbGUgY3g9IjE1IiBjeT0iMTIiIHI9IjEyIiBmaWxsPSIjMGVjNTUyIiBzdHJva2U9IiMxYjVlMjAiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjIyIiBjeT0iOCIgcj0iMyIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjIzIiBjeT0iOCIgcj0iMSIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0yNyAxMCBMIDM1IDEzIEwgMjcgMTQgWiIgZmlsbD0iI2Y0NDMzNiIgc3Ryb2tlPSIjYjcxYzFjIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTEgMTQgTCAxOCAyMCBMIDEwIDIyIFoiIGZpbGw9IiNmZmFiMDAiIHN0cm9rZT0iIzFiNWUyMCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDYwLCAwKSI+PGNpcmNsZSBjeD0iMTUiIGN5PSIxNyIgcj0iMTIiIGZpbGw9IiMwZWM1NTIiIHN0cm9rZT0iIzFiNWUyMCIgc3Ryb2tlLXdpZHRoPSIyIi8+PGNpcmNsZSBjeD0iMjAiIGN5PSIxNCIgcj0iMyIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjIxIiBjeT0iMTQiIHI9IjEiIGZpbGw9IiMwMDAiLz48cGF0aCBkPSJNMjUgMTYgTCAzMyAxOSBMIDI1IDIyIFoiIGZpbGw9IiNmNDQzMzYiIHN0cm9rZT0iI2I3MWMxYyIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTkgMTIgTCAxOCA3IEwgMTAgNSBaIiBmaWxsPSIjZmZhYjAwIiBzdHJva2U9IiMxYjVlMjAiIHN0cm9rZS13aWR0aD0iMSIvPjwvZz48L3N2Zz4=`;
const _eagleSVG = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSIzMCIgdmlld0JveD0iMCAwIDkwIDMwIj48Y2lyY2xlIGN4PSIxNSIgY3k9IjE0IiByPSIxMiIgZmlsbD0iIzViM2MyYyIgc3Ryb2tlPSIjM2UzYzI4IiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSIyMSIgY3k9IjEwIiByPSIzIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iMjIiIGN5PSIxMCIgcj0iMSIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0yNiAxMiBMIDM2IDE1IEwgMjYgMTcgWiIgZmlsbD0iI2ZmZDcwMCIgc3Ryb2tlPSIjZDY5ZTAwIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNNyAxNCBMIDE4IDE0IEwgMTAgMTggWiIgZmlsbD0iIzhlNmM1NiIgc3Ryb2tlPSIjM2UzYzI4IiBzdHJva2Utd2lkdGg9IjEiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzMCwgMCkiPjxjaXJjbGUgY3g9IjE1IiBjeT0iMTIiIHI9IjEyIiBmaWxsPSIjNWIzYzJjIiBzdHJva2U9IiMzZTNjMjgiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjIyIiBjeT0iOCIgcj0iMyIgZmlsbD0iI2ZmZiIvPjxjaXJjbGUgY3g9IjIzIiBjeT0iOCIgcj0iMSIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0yNyA5IEwgMzcgMTIgTCAyNyAxNCBaIiBmaWxsPSIjZmZkNzAwIiBzdHJva2U9IiNkNjllMDAiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0xMSAxNCBMIDIwIDIxIEwgMTAgMjMgWiIgZmlsbD0iIzhlNmM1NiIgc3Ryb2tlPSIjM2UzYzI4IiBzdHJva2Utd2lkdGg9IjEiLz48L2c+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjAsIDApIj48Y2lyY2xlIGN4PSIxNSIgY3k9IjE3IiByPSIxMiIgZmlsbD0iIzViM2MyYyIgc3Ryb2tlPSIjM2UzYzI4IiBzdHJva2Utd2lkdGg9IjIiLz48Y2lyY2xlIGN4PSIyMCIgY3k9IjE0IiByPSIzIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iMjEiIGN5PSIxNCIgcj0iMSIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0yNSAxNSBMIDM1IDE5IEwgMjUgMjEgWiIgZmlsbD0iI2ZmZDcwMCIgc3Ryb2tlPSIjZDY5ZTAwIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNOSAxMiBMIDE5IDYgTCAxMCA1IFoiIGZpbGw9IiM4ZTZjNTYiIHN0cm9rZT0iIzNlM2MyOCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9nPjwvc3ZnPg==`;

// Helper to pre-load image objects instantly so canvas logic doesn't stall later
function loadSprite(src) {
    const img = new Image();
    img.src = src;
    return img;
}

const CosmeticsCatalog = {
    birds: {
        'classic': { id: 'classic', name: 'Sparrow (Classic)', cost: 0, sprite: loadSprite(_sparrowSVG) },
        'crow': { id: 'crow', name: 'Crow', cost: 10, sprite: loadSprite(_crowSVG) },
        'parrot': { id: 'parrot', name: 'Parrot', cost: 25, sprite: loadSprite(_parrotSVG) },
        'eagle': { id: 'eagle', name: 'Eagle', cost: 100, sprite: loadSprite(_eagleSVG) }
    },
    themes: {
        'day': { id: 'day', name: 'Day Sky', cost: 0, cssClass: 'theme-day' },
        'sunset': { id: 'sunset', name: 'Sunset', cost: 20, cssClass: 'theme-sunset' },
        'night': { id: 'night', name: 'Night', cost: 40, cssClass: 'theme-night' },
        'space': { id: 'space', name: 'Deep Space', cost: 150, cssClass: 'theme-space' }
    },
    pipes: {
        'classic': { id: 'classic', name: 'Classic Green', cost: 0, fill: '#2ECC71', outline: '#27AE60' },
        'dark': { id: 'dark', name: 'Dark Pipes', cost: 15, fill: '#34495e', outline: '#2c3e50' },
        'neon': { id: 'neon', name: 'Neon Pink', cost: 50, fill: '#ff00ff', outline: '#880088' }
    }
};

class CosmeticManager {
    constructor() {
        this.ownedSkins = Storage.load('ownedSkins', ['classic']);
        this.ownedThemes = Storage.load('ownedThemes', ['day']);
        this.ownedPipes = Storage.load('ownedPipes', ['classic']);

        this.selectedSkin = Storage.load('selectedSkin', 'classic');
        this.selectedTheme = Storage.load('selectedTheme', 'day');
        this.selectedPipe = Storage.load('selectedPipe', 'classic');
    }

    // Returns true if purchased successfully, false otherwise
    buyItem(category, id, currentCoins) {
        const catalog = CosmeticsCatalog[category];
        if (!catalog || !catalog[id]) return false;

        const item = catalog[id];
        let ownedArray;

        if (category === 'birds') ownedArray = this.ownedSkins;
        else if (category === 'themes') ownedArray = this.ownedThemes;
        else if (category === 'pipes') ownedArray = this.ownedPipes;

        if (ownedArray.includes(id)) return false; // Already owned
        if (currentCoins < item.cost) return false; // Too expensive

        // Unlock
        ownedArray.push(id);

        // Save state
        if (category === 'birds') Storage.save('ownedSkins', this.ownedSkins);
        else if (category === 'themes') Storage.save('ownedThemes', this.ownedThemes);
        else if (category === 'pipes') Storage.save('ownedPipes', this.ownedPipes);

        return true;
    }

    selectItem(category, id) {
        if (category === 'birds' && this.ownedSkins.includes(id)) {
            this.selectedSkin = id;
            Storage.save('selectedSkin', this.selectedSkin);
        } else if (category === 'themes' && this.ownedThemes.includes(id)) {
            this.selectedTheme = id;
            Storage.save('selectedTheme', this.selectedTheme);
        } else if (category === 'pipes' && this.ownedPipes.includes(id)) {
            this.selectedPipe = id;
            Storage.save('selectedPipe', this.selectedPipe);
        }
    }

    isOwned(category, id) {
        if (category === 'birds') return this.ownedSkins.includes(id);
        if (category === 'themes') return this.ownedThemes.includes(id);
        if (category === 'pipes') return this.ownedPipes.includes(id);
        return false;
    }

    // Property Getters for rendering systems
    getActiveSkinProps() {
        return CosmeticsCatalog.birds[this.selectedSkin] || CosmeticsCatalog.birds['classic'];
    }

    getActiveThemeProps() {
        return CosmeticsCatalog.themes[this.selectedTheme] || CosmeticsCatalog.themes['day'];
    }

    getActivePipeProps() {
        return CosmeticsCatalog.pipes[this.selectedPipe] || CosmeticsCatalog.pipes['classic'];
    }
}
