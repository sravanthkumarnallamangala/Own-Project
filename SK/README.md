# DragonVerse - Dragon Simulator Game

<p align="center">
  <img src="docs/dragon.obj.png" alt="DragonVerse Logo" width="200"/>
</p>

<p align="center">
  <b>DragonVerse</b> — An open-world dragon simulation game where players control a powerful dragon and explore a fantasy world filled with kingdoms, soldiers, castles, and mythical environments.
</p>

---

## 🎮 Game Overview

DragonVerse is an advanced 3D Dragon Simulator built using modern full-stack and Web3 technologies. Players control a dragon through hand gestures, navigate multiple levels, battle enemy soldiers, and own unique digital dragon assets through blockchain integration.

### Core Features

- 🐉 **Real-time 3D Dragon Control** - High-fidelity dragon movement and environment interaction
- 👋 **Gesture-based Control** - Using MediaPipe for "hands-free" gaming experience
- ⚔️ **Combat System** - Dynamic combat with AI-driven enemy soldiers
- 🔗 **Blockchain Integration** - NFT-based dragon ownership and tokenized rewards

---

## 🛠 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Three.js |
| Backend | Node.js + Express + Socket.io |
| AI | Python + MediaPipe |
| Blockchain | Solidity + Hardhat + Polygon |
| 3D Modeling | Blender |

---

## 📁 Project Structure

```
dragon-simulator/           # Project Root (SK)
├── ai/                     # Python AI & Gesture Recognition
│   ├── main.py            # Core gesture detection loop
│   ├── utils/             # Coordinate mapping helpers
│   └── requirements.txt   # Python dependencies
├── blockchain/            # Smart Contracts & Web3
│   ├── contracts/         # Solidity NFT/Token contracts
│   ├── scripts/          # Deployment and minting scripts
│   ├── hardhat.config.js
│   └── package.json
├── client/                # React Frontend
│   ├── public/           # Static assets (3D models, sounds)
│   ├── src/
│   │   ├── components/  # HUD, Menu, UI components
│   │   ├── engine/      # Three.js scene, lighting, physics
│   │   ├── hooks/       # WebSocket & Wallet hooks
│   │   └── App.js       # Entry point
│   └── package.json
├── server/               # Node.js Backend
│   ├── src/
│   │   ├── socket/      # WebSocket event handlers
│   │   ├── models/       # Player & Game state schemas
│   │   └── index.js     # Express & Server init
│   └── package.json
└── docs/                 # Technical documentation & Assets
```

---

## 🎯 Gameplay Features

### Dragon Abilities
- 🦅 Fly through mountains and forests
- 🦶 Walk and run on land
- 🔥 Fire breathing attack
- 💥 Claw and tail attack
- 🐲 Roar ability to scare enemies

### Player Missions
- 🏰 Destroy enemy castles
- ⚔️ Defeat groups of soldiers
- 🛡️ Protect dragon territory
- 💎 Collect hidden treasures
- 👹 Defeat powerful bosses

### Game World
- 🏰 Medieval kingdoms
- 🏯 Castles and towers
- 🌲 Dense forests
- ⛰️ Mountains and caves
- 🏘️ Villages and battlefields

---

## 🤖 Enemy System

### Enemy Types
- 🗡️ Sword Soldiers
- 🏹 Archer Soldiers
- 🛡️ Knight Warriors
- 👺 Boss Characters (Dragon Hunters)

### AI Behaviors (Finite State Machine)
```
IDLE → CHASE → ATTACK → RETREAT
```

---

## 👋 Gesture Controls

| Gesture | Action | Command |
|---------|--------|---------|
| Open Palm | Fly Forward | `MOVE_FORWARD` |
| Fist | Attack | `TRIGGER_ATTACK` |
| Swipe Left | Turn Left | `ROTATE_L` |
| Swipe Right | Turn Right | `ROTATE_R` |
| Two Fingers | Fire Breath | `SPECIAL_FIRE` |

---

## 📊 Level Design

| Level | Name | Description |
|-------|------|-------------|
| 1 | Training Ground | Static targets |
| 2 | Forest Battle | Basic enemy AI |
| 3 | Castle Siege | Archers and structures |
| 4 | Boss Knight | Advanced combat patterns |
| 5 | Dragon Arena | PvP/Advanced AI |

---

## 🔐 Blockchain Features

- **NFT Dragons** - Each dragon is a unique token on Polygon network
- **Wallet Connection** - MetaMask integration using ethers.js
- **Reward System** - Tokenized rewards for player achievements

---

## 🚀 Getting Started

### Prerequisites
- Node.js (LTS)
- Python 3.10+
- MetaMask Wallet

### Installation

```bash
# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install

# Install blockchain dependencies
cd ../blockchain && npm install

# Install AI dependencies
cd ../ai && pip install -r requirements.txt
```

### Running the Game

```bash
# Terminal 1: Start AI Gesture Recognition
cd ai && python main.py

# Terminal 2: Start Backend Server
cd server && npm start

# Terminal 3: Start Blockchain Node
cd blockchain && npx hardhat node

# Terminal 4: Start Client
cd client && npm start
```

---

## 📈 Development Timeline

| Phase | Duration |
|-------|----------|
| Prototype | 2-4 Weeks |
| Core Game | 2 Months |
| Backend/Multiplayer | 1 Month |
| Blockchain | 1 Month |
| Polish/Launch | 1 Month |

**Total: 4-6 Months**

---

## 🔮 Future Features

