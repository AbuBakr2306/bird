// ui.js
// Handles DOM UI updating and Screen mapping

const UI = {
    // Cache DOM elements
    screens: {
        MENU: document.getElementById('menu-screen'),
        PLAYING: document.getElementById('hud-screen'),
        PAUSED: document.getElementById('pause-screen'),
        GAME_OVER: document.getElementById('gameover-screen'),
        SETTINGS: document.getElementById('settings-screen'),
        SKINS: document.getElementById('skins-screen'),
        LEADERBOARD: document.getElementById('leaderboard-screen')
    },

    displays: {
        hudScore: document.getElementById('hud-score'),
        hudCoins: document.getElementById('hud-coins'),
        goScore: document.getElementById('go-score'),
        goHighscore: document.getElementById('go-highscore'),
        goCoins: document.getElementById('go-coins'),
        menuHighscore: document.getElementById('menu-highscore'),
        localBest: document.getElementById('lb-local-best'),

        valJumpPower: document.getElementById('val-jump-power'),
        sliderJumpPower: document.getElementById('slider-jump-power'),
        btnSound: document.getElementById('btn-toggle-sound'),
        btnMusic: document.getElementById('btn-toggle-music'),

        // HUD specific
        btnHudPause: document.getElementById('btn-hud-pause'),
        hudMultiplier: document.getElementById('hud-multiplier'),
        hudPowerups: document.getElementById('hud-powerups'),
        btnHudShoot: document.getElementById('btn-hud-shoot'),
        hudAmmoDisplay: document.getElementById('hud-ammo'),

        // Skins elements
        skinsGrid: document.getElementById('skins-grid'),
        skinsWallet: document.getElementById('skins-wallet-display'),
        skinTabs: document.querySelectorAll('.cosmetic-tab')
    },

    // Show a specific screen, hide others
    showScreen: function (stateName) {
        // Remove active class from all screens
        Object.values(this.screens).forEach(screen => {
            if (screen) {
                // Tailwind based transition logic
                if (screen === this.screens.MENU) {
                    screen.classList.remove('scale-100', 'opacity-100', 'pointer-events-auto');
                    screen.classList.add('scale-95', 'opacity-0', 'pointer-events-none');
                } else {
                    screen.classList.add('hidden');
                }
            }
        });

        // Add active class to target screen
        const target = this.screens[stateName];
        if (target) {
            target.classList.remove('hidden');
            // Trigger animation frame for Tailwind arbitrary transition scale if it's the menu
            if (target === this.screens.MENU) {
                requestAnimationFrame(() => {
                    target.classList.remove('scale-95', 'opacity-0', 'pointer-events-none');
                    target.classList.add('scale-100', 'opacity-100', 'pointer-events-auto');
                });
            }
        }
    },

    // Update Head Up Display stats
    updateHUD: function (score, coins) {
        this.displays.hudScore.innerText = score;
        this.displays.hudCoins.innerText = coins; // Simplified format per request
    },

    // Update Score Multiplier Badge
    updateMultiplier: function (multiplier) {
        const el = this.displays.hudMultiplier;
        if (!el) return;
        
        if (multiplier > 1) {
            el.innerText = `x${multiplier}`;
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    },

    // Refresh active powerup side panel
    updatePowerupSidebar: function (activePowerups) {
        const container = this.displays.hudPowerups;
        if (!container) return;
        
        container.innerHTML = '';
        
        activePowerups.forEach(p => {
            const pct = Math.max(0, p.timeLeft / p.duration) * 100;
            // Generate little progress cards
            const card = document.createElement('div');
            card.className = 'w-full bg-black/60 backdrop-blur-sm rounded-lg border border-white/20 p-2 flex flex-col gap-1 shadow-lg pointer-events-none transform transition-all duration-200';
            
            const header = document.createElement('div');
            header.className = 'flex justify-between items-center text-[10px] font-black text-white tracking-widest uppercase';
            header.innerHTML = `<span>${p.icon} ${p.name}</span><span class="text-gray-300 font-bold">${Math.ceil(p.timeLeft)}s</span>`;
            
            const barBg = document.createElement('div');
            barBg.className = 'w-full h-1.5 bg-gray-700/50 rounded-full overflow-hidden';
            
            const barFill = document.createElement('div');
            barFill.className = `h-full rounded-full transition-all duration-100 shadow-[0_0_10px_currentColor] ${p.colorClass}`;
            barFill.style.width = `${pct}%`;
            
            barBg.appendChild(barFill);
            card.appendChild(header);
            card.appendChild(barBg);
            container.appendChild(card);
        });
    },

    // Animate score text physically
    animateScore: function () {
        const el = this.displays.hudScore;
        if (!el) return;
        
        // Remove transitions temporarily for instant punch
        el.style.transition = 'none';
        el.style.transform = 'scale(1.4)';
        
        // Let browser paint, then transition back down
        requestAnimationFrame(() => {
            el.style.transition = 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            el.style.transform = 'scale(1)';
        });
    },

    // Update Game Over stats
    updateGameOver: function (score, highscore, coins) {
        this.displays.goScore.innerText = score;
        this.displays.goHighscore.innerText = highscore;
        this.displays.goCoins.innerText = coins;
    },

    // Update Menu stats
    updateMenu: function (highscore) {
        if (highscore > 0) {
            this.displays.menuHighscore.innerText = `BEST: ${highscore}`;
            this.displays.menuHighscore.classList.remove('hidden');
            this.displays.localBest.innerText = highscore;
        } else {
            this.displays.menuHighscore.classList.add('hidden');
            this.displays.localBest.innerText = 0;
        }
    },

    // Dynamically render cosmetic catalog
    renderSkinsTab: function (category, currentCoins, managerObj, callbacks) {
        this.displays.skinsWallet.innerText = `COINS: ${currentCoins}`;
        this.displays.skinsGrid.innerHTML = '';

        const catalog = CosmeticsCatalog[category];
        let selectedId = '';
        if (category === 'birds') selectedId = managerObj.selectedSkin;
        if (category === 'themes') selectedId = managerObj.selectedTheme;
        if (category === 'pipes') selectedId = managerObj.selectedPipe;

        for (const [id, item] of Object.entries(catalog)) {
            const isOwned = managerObj.isOwned(category, id);
            const isSelected = selectedId === id;
            const canAfford = currentCoins >= item.cost;
            const isDefault = item.cost === 0;

            const card = document.createElement('div');
            // Using tailwind utility string for new semantic visual appearance
            let baseStyles = 'bg-black/40 rounded-xl p-4 flex flex-col justify-between items-center border-2 transition-all duration-200 shadow-lg relative overflow-hidden';
            if (isSelected) baseStyles += ' border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] bg-blue-900/30';
            else baseStyles += ' border-transparent hover:border-white/20 hover:bg-black/60';

            if (!isOwned && !isDefault) baseStyles += ' opacity-75 grayscale-[0.5]';

            card.className = baseStyles;

            const infoDiv = document.createElement('div');
            infoDiv.className = 'flex flex-col items-center gap-1 w-full text-center mb-3';
            infoDiv.innerHTML = `<div class="font-black text-sm text-white tracking-widest uppercase truncate w-full">${item.name}</div>`;

            if (!isOwned && !isDefault) {
                infoDiv.innerHTML += `<div class="text-xs font-bold ${canAfford ? 'text-yellow-400' : 'text-red-400'}">💎 ${item.cost} COINS</div>`;
            } else if (isOwned) {
                infoDiv.innerHTML += `<div class="text-xs font-bold text-green-400 tracking-widest">UNLOCKED</div>`;
            }

            const btn = document.createElement('button');
            btn.className = 'w-full py-1.5 rounded-lg font-bold text-xs tracking-widest transition-transform transform hover:scale-105 active:scale-95 shadow-md';

            if (isSelected) {
                btn.className += ' bg-gray-600 text-gray-300 cursor-not-allowed';
                btn.innerText = 'EQUIPPED';
                btn.disabled = true;
                btn.style.opacity = '0.7';
            } else if (isOwned) {
                btn.innerText = 'EQUIP';
                btn.addEventListener('click', () => callbacks.onEquip(category, id));
            } else {
                btn.innerText = 'BUY';
                if (!canAfford) {
                    btn.disabled = true;
                    btn.style.opacity = '0.5';
                    btn.style.background = '#e74c3c';
                } else {
                    btn.addEventListener('click', () => callbacks.onBuy(category, id));
                }
            }

            card.appendChild(infoDiv);
            card.appendChild(btn);
            this.displays.skinsGrid.appendChild(card);
        }
    },

    // Sync settings UI visuals reading from singleton
    syncSettingsUI: function () {
        this.displays.valJumpPower.innerText = SettingsManager.jumpPower.toFixed(1) + 'x';
        this.displays.sliderJumpPower.value = SettingsManager.jumpPower;

        this.displays.btnSound.innerText = SettingsManager.soundEnabled ? 'ON' : 'OFF';
        this.displays.btnSound.className = SettingsManager.soundEnabled ? 'bg-green-500 hover:bg-green-400 text-white text-xs font-bold px-5 py-2 rounded-lg w-20 transition-colors shadow-md' : 'bg-red-500 hover:bg-red-400 text-white text-xs font-bold px-5 py-2 rounded-lg w-20 transition-colors shadow-md';

        this.displays.btnMusic.innerText = SettingsManager.musicEnabled ? 'ON' : 'OFF';
        this.displays.btnMusic.className = SettingsManager.musicEnabled ? 'bg-green-500 hover:bg-green-400 text-white text-xs font-bold px-5 py-2 rounded-lg w-20 transition-colors shadow-md' : 'bg-red-500 hover:bg-red-400 text-white text-xs font-bold px-5 py-2 rounded-lg w-20 transition-colors shadow-md';
    },

    // Update ammo visibility on the HUD
    updateAmmo: function (ammo) {
        if (ammo > 0) {
            this.displays.btnHudShoot.classList.remove('hidden');
            this.displays.hudAmmoDisplay.classList.remove('hidden');
            this.displays.hudAmmoDisplay.innerText = `AMMO: ${ammo}`;
        } else {
            this.displays.btnHudShoot.classList.add('hidden');
            this.displays.hudAmmoDisplay.classList.add('hidden');
        }
    },

    // Bind UI buttons to global/gameplay actions passed as callbacks
    bindEvents: function (callbacks) {
        // Main Menu (Tap anywhere on screen)
        const handleMenuTap = (e) => {
            if (e.target.closest('button')) return; // Ignore if clicking a specific UI button (Ranks, Skins, Settings)
            if (performance.now() - (window.menuOpenTime || 0) < 400) return;
            callbacks.onPlay();
        };

        const menuScreen = document.getElementById('menu-screen');
        menuScreen.addEventListener('mousedown', handleMenuTap);
        menuScreen.addEventListener('touchstart', handleMenuTap, { passive: false });

        // Pause Menu
        document.getElementById('btn-resume').addEventListener('click', callbacks.onResume);
        document.getElementById('btn-restart-pause').addEventListener('click', callbacks.onRestart);
        document.getElementById('btn-menu-pause').addEventListener('click', (e) => {
            window.menuOpenTime = performance.now();
            callbacks.onMainMenu();
        });

        // Game Over Menu
        document.getElementById('btn-restart-go').addEventListener('click', callbacks.onRestart);
        document.getElementById('btn-menu-go').addEventListener('click', (e) => {
            window.menuOpenTime = performance.now();
            callbacks.onMainMenu();
        });

        // HUD Menu
        if (this.displays.btnHudPause) {
             this.displays.btnHudPause.addEventListener('click', callbacks.onPause);
        }
        if (this.displays.btnHudShoot) {
            this.displays.btnHudShoot.addEventListener('click', callbacks.onShoot);
        }

        // Navigation Buttons
        document.getElementById('btn-settings').addEventListener('click', callbacks.onOpenSettings);
        document.getElementById('btn-back-settings').addEventListener('click', callbacks.onCloseSettings);

        document.getElementById('btn-skins').addEventListener('click', callbacks.onOpenSkins);
        document.getElementById('btn-back-skins').addEventListener('click', callbacks.onCloseSkins);

        document.getElementById('btn-leaderboard').addEventListener('click', () => {
            // Because Leaderboard isn't heavily integrated as an active loop state yet, we can manipulate UI directly 
            // without switching the core GameState
            this.showScreen('LEADERBOARD');
        });
        document.getElementById('btn-back-lb').addEventListener('click', callbacks.onCloseSettings); // Routes back to main menu same as settings

        // Cosmetics Tabs Handlers
        this.displays.skinTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                // Update styling
                this.displays.skinTabs.forEach(t => {
                    t.classList.remove('active', 'bg-blue-500', 'text-white');
                    t.classList.add('text-gray-500');
                });

                e.target.classList.add('active', 'bg-blue-500', 'text-white');
                e.target.classList.remove('text-gray-500');

                // Tell main logic to rerender list with new category
                const category = e.target.getAttribute('data-tab');
                callbacks.onSkinTabSwap(category);
            });
        });

        this.displays.sliderJumpPower.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            SettingsManager.setJumpPower(val);
            this.displays.valJumpPower.innerText = val.toFixed(1) + 'x';
        });

        this.displays.btnSound.addEventListener('click', () => {
            SettingsManager.setSound(!SettingsManager.soundEnabled);
            this.syncSettingsUI(); // Reflect immediately
        });

        this.displays.btnMusic.addEventListener('click', () => {
            SettingsManager.setMusic(!SettingsManager.musicEnabled);
            this.syncSettingsUI();
        });
    }
};
