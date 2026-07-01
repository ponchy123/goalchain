# GoalChain Setup Guide

## Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
cd goalchain
npm install
```

### Step 2: Configure Environment

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Or manually create .env with your Infura key
```

### Step 3: Start the App

```bash
npm start
```

That's it! The app will run in mock mode if SDKs are not available.

---

## Full Setup (with real SDKs)

### Prerequisites

1. **Node.js 18+**
   ```bash
   node --version  # Should be 18.x or higher
   ```

2. **npm 9+**
   ```bash
   npm --version
   ```

3. **Git**
   ```bash
   git --version
   ```

### Step 1: Clone and Install

```bash
# Clone the repository
git clone https://github.com/your-username/goalchain.git
cd goalchain

# Install dependencies
npm install
```

### Step 2: Get Infura API Key

1. Go to https://infura.io/
2. Create a free account
3. Create a new project
4. Copy the API key

### Step 3: Configure Environment

Create `.env` file:

```env
# Your Infura API Key
INFURA_KEY=your_actual_infura_key_here

# Default network (use sepolia for testing)
DEFAULT_NETWORK=sepolia

# Development mode
NODE_ENV=development
```

### Step 4: Get Test ETH (for Sepolia)

1. Go to a Sepolia faucet:
   - https://sepoliafaucet.com/
   - https://faucets.chain.link/sepolia
2. Enter your wallet address
3. Request test ETH

### Step 5: Start the App

```bash
# Development mode (with DevTools)
npm run dev

# Production mode
npm start
```

---

## Troubleshooting

### "npm install" fails

```bash
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

### App won't start

```bash
# Check Node.js version
node --version

# Reinstall dependencies
rm -rf node_modules
npm install
```

### "Electron not found"

```bash
# Install Electron globally
npm install -g electron

# Or use npx
npx electron .
```

### Wallet not connecting

1. Check your Infura API key in `.env`
2. Make sure you're on Sepolia testnet
3. Check network connection

### AI not loading

- The app will use mock mode if QVAC SDK is not available
- This is fine for demo purposes
- Real SDK integration requires the packages to be installed

---

## Testing the App

### 1. Test P2P Connection

1. Open the app
2. Enter a room name (e.g., "test-room")
3. Click "Join Room"
4. Status should show "Connected"
5. Send a message
6. Open a second instance to test peer connection

### 2. Test AI Analysis

1. Click "AI Analyst" tab
2. Click "Initialize AI"
3. Wait for loading to complete
4. Enter match details
5. Click "Analyze Match"
6. Watch the streaming response

### 3. Test Wallet

1. Click "Wallet" tab
2. Click "Create Wallet"
3. Note your wallet address
4. Select USDT
5. Enter an amount
6. Click "Send Tip"
7. Check the transaction

---

## Development

### Project Structure

```
goalchain/
├── electron/          # Main process
│   ├── main.js        # App entry point
│   └── preload.js     # IPC bridge
├── renderer/          # UI
│   ├── index.html     # Main page
│   ├── app.js         # Frontend logic
│   └── styles.css     # Styling
├── workers/           # Backend logic
│   ├── main.mjs       # P2P module
│   ├── ai-engine.mjs  # QVAC AI
│   └── wallet.mjs     # WDK wallet
└── tests/             # Unit tests
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Code Style

```bash
# Lint
npm run lint

# Format
npm run format
```

---

## Deploying

### Build for Distribution

```bash
# Build Electron app
npm run build

# Output will be in dist/ folder
```

### Build for Specific Platform

```bash
# Windows
npm run build -- --win

# macOS
npm run build -- --mac

# Linux
npm run build -- --linux
```

---

## Getting Help

- **Issues**: Create a GitHub issue
- **Discord**: Join our server
- **Email**: contact@goalchain.dev

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment
3. ✅ Test the app
4. 🎥 Record demo video
5. 📝 Submit to DoraHacks
