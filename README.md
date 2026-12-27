<<<<<<< HEAD
# 🎅 Chimney Dash

**A Christmas delivery adventure!**

Take control of Santa's flying sleigh and deliver presents through chimneys across a snowy winter sky. Dodge flying birds, collect magical Christmas Stars, build delivery combos and see how long you can survive!

Chimney Dash is a 2D endless arcade game built with **JavaScript, Phaser 3 and Vite**.

<!-- Add your gameplay screenshot or GIF here -->
<!-- ![Chimney Dash Gameplay](docs/gameplay.gif) -->

## 🎮 About the Game

It's Christmas Eve, and Santa has an important mission: deliver as many presents as possible!

Fly through the winter sky, carefully time your gift drops and aim for chimney openings. Every successful delivery earns points and builds your combo. But be careful — missed deliveries cost chances, and flying into birds ends the run!

Collect magical Christmas Stars to earn extra lives and keep your delivery mission going.

## ✨ Features

- 🎅 **Santa's Flying Sleigh:** Control Santa as he travels across a snowy Christmas world.
- 🎁 **Gift Delivery:** Release presents and aim for chimney openings.
- 🏠 **Snowy Rooftops:** Deliver gifts to chimneys across a scrolling winter landscape.
- ⭐ **Extra Lives:** Collect magical Christmas Stars to gain additional delivery chances.
- 🐦 **Bird Obstacles:** Avoid flying birds or your run ends immediately.
- 🔥 **Combo Scoring:** Chain successful deliveries to increase your score multiplier.
- ❄️ **Dynamic Difficulty:** The world gradually scrolls faster as your score increases.
- 🎯 **Miss System:** Manage your delivery chances and avoid skipping too many rooftops.
- 🎵 **Audio Effects:** Christmas ambience and gameplay sound effects.

## 🕹️ Controls

| Key | Action |
|---|---|
| `W` / `↑` | Fly upward |
| `S` / `↓` | Fly downward |
| `Space` / `X` | Drop a gift |

**Objective:** Deliver presents through chimneys, avoid birds, collect extra lives and achieve the highest score possible!

## 📜 Gameplay Rules

1. Successfully delivering a gift through a chimney awards points.
2. Consecutive successful deliveries increase your combo multiplier.
3. Missing a delivery reduces your remaining delivery chances.
4. Every two skipped rooftops count as one additional miss.
5. Collecting a Christmas Star grants an extra life.
6. Landing a missed gift on a rooftop still counts as a miss.
7. Colliding with a bird immediately ends the run.
8. The game becomes progressively faster as your score increases.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript (ES Modules) | Core game logic |
| Phaser 3 | 2D game engine and rendering |
| Phaser Arcade Physics | Gift physics and collision detection |
| Vite | Development server and build tooling |
| HTML5 Canvas | Game rendering |
| CSS | Page styling and responsive layout |
| Web Audio / Phaser Sound | Game audio |

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/chimney-dash.git
```

Navigate into the project:

```bash
cd chimney-dash
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### Production Build

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 📁 Project Structure

```text
chimney-dash/
│
├── public/
│   └── assets/
│       ├── characters/
│       ├── environment/
│       ├── gifts/
│       ├── obstacles/
│       ├── collectibles/
│       └── audio/
│
├── src/
│   ├── config/
│   ├── scenes/
│   ├── players/
│   ├── gifts/
│   ├── world/
│   ├── obstacles/
│   ├── collectibles/
│   ├── scoring/
│   ├── systems/
│   ├── environment/
│   ├── ui/
│   └── main.js
│
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

*The structure above describes the intended organization; individual folders may evolve as development progresses.*

## 🎨 Art & Audio

Chimney Dash uses Christmas-themed character sprites, environmental artwork, visual effects and sound effects.

Asset credits and applicable licences should be documented in the project before redistribution.

## 🏗️ Built With

Made with JavaScript and Phaser 3, with a little Christmas magic. 🎄

## 📌 Project Status

🚧 **Under development**

The core gameplay systems are implemented, with ongoing work on character animations, environmental artwork, audio and final gameplay polish.

## 🤝 Contributions

Suggestions, bug reports and improvements are welcome!

If you find an issue or have an idea, feel free to open an issue or submit a pull request.

## 📄 License

See the repository's `LICENSE` file for applicable project and third-party asset licensing information.
=======
﻿# Santa's Chimney Rush

A small Phaser 3 game project powered by Vite.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install

```sh
npm install
```

## Run locally

```sh
npm run dev
```

Open the local URL printed by Vite. The game canvas scales to fit the available space and resizes with the browser window.

## Production build

```sh
npm run build
npm run preview
```
>>>>>>> fc050c5 (Initial commit: Chimney Dash game)
