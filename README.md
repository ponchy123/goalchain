# GoalChain ⚽

**Decentralized Football Fan Platform with Local AI, P2P Community, and Self-Custodial Wallet**

> A hackathon project for the Tether Developers Cup

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/electron-28-green.svg)](https://electronjs.org/)

## 🎯 What is GoalChain?

GoalChain is a revolutionary football fan platform that combines three cutting-edge technologies:

- **🤖 Local AI Analysis** - On-device AI for match predictions and analysis (QVAC)
- **🌐 P2P Community** - Offline-capable fan communities (Pears Stack)
- **💰 Self-Custodial Wallet** - Direct USDT tipping between fans (WDK)

**Key Innovation**: Everything works offline! Fans in stadiums with no network can still chat, get AI analysis, and send tips.

## 📸 Screenshots

| Community Tab | AI Analyst Tab | Wallet Tab |
|---------------|----------------|------------|
| ![Community](screenshots/community.png) | ![AI](screenshots/ai.png) | ![Wallet](screenshots/wallet.png) |

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    UI Layer (Electron)                   │
│  Match View │ Community │ Wallet │ AI Assistant          │
├─────────────────────────────────────────────────────────┤
│                   Core Logic (Pears Worker)              │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐           │
│  │   QVAC    │  │    WDK    │  │   Pears   │           │
│  │ Local AI  │  │  Wallet   │  │    P2P    │           │
│  └───────────┘  └───────────┘  └───────────┘           │
├─────────────────────────────────────────────────────────┤
│              Bare Runtime + pear-runtime                 │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (recommended: 20 LTS)
- npm or yarn
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/goalchain.git
cd goalchain

# Install dependencies
npm install

# Start the application
npm start
```

### Development

```bash
# Run in development mode with DevTools
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## 📁 Project Structure

```
goalchain/
├── package.json              # Dependencies and scripts
├── pear.json                 # Pear project configuration
├── LICENSE                   # Apache 2.0 License
├── README.md                 # This file
├── workers/
│   ├── main.mjs             # P2P community logic
│   ├── ai-engine.mjs        # QVAC AI analysis
│   └── wallet.mjs           # WDK wallet functionality
├── electron/
│   ├── main.js              # Electron main process
│   └── preload.js           # Secure IPC bridge
├── renderer/
│   ├── index.html           # Main UI
│   ├── app.js               # Frontend logic
│   └── styles.css           # Styling with themes
└── tests/
    └── app.test.js          # Unit tests
```

## 🎮 Features

### 🏟️ P2P Fan Community
- Join rooms by topic (e.g., "worldcup2026")
- Send predictions and messages
- Real-time sync via Hyperswarm
- Works offline with peer-to-peer networking
- Auto-reconnection on disconnect

### 🤖 AI Match Analyst
- Local LLM for match analysis
- Streaming response display
- Predict scores, key players, tactics
- Completely private - no data leaves your device
- Model caching for faster startup

### 💰 Self-Custodial Wallet
- Create your own wallet
- Send USDT or ETH tips to other fans
- View transaction history
- Multiple network support (Ethereum, Polygon, Sepolia)

## 🎨 UI Features

- **Dark/Light Theme**: Toggle with the moon/sun icon
- **Keyboard Shortcuts**:
  - `Ctrl/Cmd + 1/2/3`: Switch tabs
  - `Ctrl/Cmd + K`: Focus input
  - `Escape`: Clear focus
- **Responsive Design**: Works on desktop and tablet
- **Toast Notifications**: Real-time feedback
- **Loading States**: Clear progress indicators

## 🛠️ Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| P2P Networking | Pears Stack (Hyperswarm) | Decentralized communication |
| Local AI | QVAC SDK | On-device AI inference |
| Wallet | WDK | Self-custodial crypto wallet |
| Desktop | Electron | Cross-platform desktop app |
| Storage | electron-store | Persistent settings |
| Testing | Jest | Unit testing |

## 📊 Hackathon Tracks

This project uses **all three tracks**:

1. **Pears Stack (P2P)** - For offline fan communities
2. **QVAC (Local AI)** - For match analysis and predictions
3. **WDK (Wallets)** - For USDT tipping between fans

## 🎥 Demo Video

[Watch the 3-minute demo](link-to-demo-video)

The demo shows:
1. Joining a P2P room and chatting offline
2. Getting AI match analysis
3. Sending USDT tips to other fans

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Infura API Key (for wallet functionality)
INFURA_KEY=your_infura_key_here

# Network (sepolia, ethereum, polygon)
DEFAULT_NETWORK=sepolia
```

### Settings

User settings are stored in `~/.config/goalchain/config.json`:

```json
{
  "theme": "dark",
  "lastRoom": "worldcup2026",
  "windowBounds": {
    "width": 1200,
    "height": 800
  }
}
```

## 📝 Development Guide

### Adding New Features

1. Create a new worker in `workers/` if needed
2. Add IPC handlers in `electron/main.js`
3. Expose methods in `electron/preload.js`
4. Add UI in `renderer/index.html`
5. Add logic in `renderer/app.js`

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

## 🤝 Contributing

Contributions welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the Apache License 2.0 - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Tether](https://tether.io) for QVAC, WDK, and Pears Stack
- [DoraHacks](https://dorahacks.io) for the hackathon platform
- [Holepunch](https://holepunch.com) for the P2P infrastructure
- [Electron](https://electronjs.org/) for the desktop framework

## 📧 Contact

- Discord: [Join our server](https://discord.gg/goalchain)
- Twitter: @GoalChainApp
- Email: contact@goalchain.dev

---

**Built with ❤️ for the Tether Developers Cup**
