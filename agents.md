# agents.md

## Project Overview

This project is a modern browser-based arcade game inspired by Flappy Bird.

The game must run entirely on the client side and start immediately when `index.html` is opened in a browser.

The main focus of this project is **smooth gameplay, premium UI/UX, and strong architecture** so that it can later evolve into a **full stack web application**.

For now the focus is **perfecting the client-side experience**.

Later stages will introduce:

- Google login
- online leaderboard
- cloud saves
- user accounts

These features will be added **after the client-side game is fully polished**.

---

# Platform Priority

This game is designed **mobile-first**.

All UI and controls must follow **mobile game design best practices**.

The layout must work perfectly on:

- mobile phones
- tablets
- desktop browsers

Controls must be comfortable for **thumb interaction**.

---

# Core Requirements

1. The game must run by simply opening `index.html`.
2. No backend or server dependencies.
3. Use only:

   - HTML
   - CSS
   - Vanilla JavaScript

4. Do NOT use external frameworks.
5. The code must remain **clean, modular, and maintainable**.

---

# Design Philosophy

The game must feel:

- **interactive**
- **smooth**
- **premium quality**

UI should look like a **modern mobile game**, not a basic web demo.

Design goals:

- smooth transitions
- animated UI
- polished visual feedback
- responsive controls
- modern mobile layout

---

# Project Structure

The project must follow this modular structure:


game/
│
├── index.html
├── style.css
├── main.js
├── physics.js
├── bird.js
├── pipes.js
├── coins.js
├── powerups.js
├── ui.js
├── settings.js
├── storage.js
│
└── assets/
├── images/
├── sounds/


Each file must handle **one specific responsibility**.

---

# Core Game Mechanics

The gameplay is inspired by Flappy Bird but enhanced with modern mechanics.

Core systems:

- gravity based bird movement
- responsive jump mechanic
- pipe obstacles
- collision detection
- scoring system
- coin collection
- powerups
- cosmetic skins
- settings system

---

# Bird Behaviour

The bird must have **smooth animated behavior**.

Bird animation states:

### Jump State

- wings flap quickly
- bird tilts upward

### Falling State

- wings open
- bird tilts downward

### Idle State

- slow wing flapping
- gentle floating animation

Animations must look **natural and fluid**.

---

# Physics System

Bird physics must follow this system:


velocity += gravity
position += velocity


Jump must apply **an upward impulse force**.

Physics must feel:

- smooth
- responsive
- natural

---

# Difficulty System

The game must **NOT allow manual difficulty selection**.

Difficulty increases automatically.

As the player score increases:

- pipes move faster
- pipe spawn rate increases
- gaps become slightly harder

This ensures **progressive challenge**.

---

# Pipes System

Pipes must:

- spawn from the right side
- move left
- have randomized vertical gaps
- increase speed gradually over time

Player scores when successfully passing pipes.

---

# Coins System

Coins must:

- appear between pipes
- be collectible
- increase player currency
- trigger visual effects when collected

Coins will later be used to unlock **cosmetics and upgrades**.

---

# Powerups

Powerups must spawn rarely.

Supported powerups:

- Shield
- Slow Motion
- Super Jump
- Coin Magnet

Powerups must provide **temporary gameplay advantages**.

---

# Mobile HUD Layout

The HUD must follow **mobile game layout standards**.

### Top Right

Display:

- Score
- Coins

Example:


Score: 25
Coins: 7


---

### Top Left

Display:

- Settings button

This opens the **pause/settings menu**.

---

### Bottom Center

Display:

- Shoot button (when ammo is available)

The shoot button must:

- appear only when ammo exists
- disappear when ammo is empty

This keeps the screen **clean and minimal**.

---

# UI Screens

The game must include the following screens:

Main Menu  
Game Screen  
Pause Menu  
Settings Menu  
Game Over Screen  
Skins Shop

UI must be:

- modern
- animated
- responsive
- visually polished

The design must **NOT copy the original Flappy Bird interface**.

---

# Cosmetics System

Players can unlock cosmetic items using coins.

Supported cosmetics:

- Bird skins
- Pipe styles
- Background themes

The cosmetic shop must:

- display previews
- show coin cost
- allow equip after purchase

---

# Storage System

Use browser `localStorage` to store:

- high score
- player coins
- unlocked cosmetics
- selected cosmetics
- player settings

This ensures progress **persists between sessions**.

---

# Performance Rules

The game must maintain smooth performance.

Requirements:

- use `requestAnimationFrame` for the game loop
- avoid unnecessary DOM updates
- maintain 60 FPS gameplay
- minimize expensive rendering operations

---

# Code Quality Rules

All code generated must follow these rules:

- clean and readable structure
- modular design
- no large monolithic files
- reusable logic
- clear comments where needed
- avoid duplicated logic

---

# Future Full Stack Expansion

The architecture must allow easy expansion into a **full stack web application**.

Future features include:

- Google login
- player profiles
- cloud saves
- online leaderboards
- multiplayer modes

The code should be written so that **server integration can be added later without major refactoring**.

---

# Development Strategy

The game must be built **incrementally**.

Do NOT attempt to build everything at once.

Each improvement must:

- extend existing code
- maintain compatibility
- avoid breaking current gameplay

Focus first on **client-side polish and gameplay quality**.