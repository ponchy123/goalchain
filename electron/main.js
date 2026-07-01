/**
 * GoalChain Electron Main Process
 * Manages application windows and worker processes
 */

const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const Store = require('electron-store')

// Initialize store for persistent settings
const store = new Store({
  name: 'goalchain-config',
  defaults: {
    windowBounds: { width: 1200, height: 800 },
    lastRoom: 'worldcup2026',
    theme: 'dark'
  }
})

// Worker references
let mainWindow = null
let workers = {
  p2p: null,
  ai: null,
  wallet: null,
  football: null
}

// Worker status
const workerStatus = {
  p2p: 'idle',
  ai: 'idle',
  wallet: 'idle',
  football: 'idle'
}

// Create main window
function createWindow() {
  const bounds = store.get('windowBounds')
  
  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: false,
      nodeIntegration: false,
      enableRemoteModule: false
    },
    icon: path.join(__dirname, '..', 'renderer', 'icon.png'),
    title: 'GoalChain',
    show: false
  })
  
  // Load the renderer
  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'))
  
  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })
  
  // Save window bounds on resize
  mainWindow.on('resize', () => {
    store.set('windowBounds', mainWindow.getBounds())
  })
  
  // Handle window close
  mainWindow.on('close', async () => {
    await cleanupWorkers()
  })
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools()
  }
  
  // Handle renderer crashes
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('Renderer crashed:', details)
    dialog.showErrorBox('Application Error', 'The application encountered an error and needs to restart.')
  })
}

// Send message to renderer
function sendToRenderer(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data)
  }
}

// Start P2P worker
async function startP2PWorker(roomName) {
  try {
    workerStatus.p2p = 'starting'
    sendToRenderer('worker-status', { worker: 'p2p', status: 'starting' })
    
    // In real implementation, this would spawn a Pear worker
    // For now, we simulate the worker
    
    // Mock worker with event emitter
    const { EventEmitter } = require('events')
    const worker = new EventEmitter()
    worker.write = (data) => {
      // Simulate worker response
      setTimeout(() => {
        const msg = JSON.parse(data)
        if (msg.type === 'join-room') {
          worker.emit('data', JSON.stringify({
            type: 'ready',
            topic: msg.roomName,
            peerId: 'mock-peer-' + Date.now()
          }))
          worker.emit('data', JSON.stringify({
            type: 'peers',
            count: 1
          }))
        }
      }, 100)
    }
    worker.kill = () => {}
    
    workers.p2p = worker
    workerStatus.p2p = 'running'
    
    // Set up message handler
    worker.on('data', (data) => {
      sendToRenderer('p2p:message', data.toString())
    })
    
    // Join room
    worker.write(JSON.stringify({ type: 'join-room', roomName }))
    
    sendToRenderer('worker-status', { worker: 'p2p', status: 'running' })
    
  } catch (error) {
    workerStatus.p2p = 'error'
    sendToRenderer('worker-status', { worker: 'p2p', status: 'error', error: error.message })
  }
}

// Start AI worker
async function startAIWorker() {
  try {
    workerStatus.ai = 'starting'
    sendToRenderer('worker-status', { worker: 'ai', status: 'starting' })
    
    // Mock worker
    const { EventEmitter } = require('events')
    const worker = new EventEmitter()
    worker.write = (data) => {
      const msg = JSON.parse(data)
      if (msg.type === 'init-ai') {
        // Simulate loading
        setTimeout(() => {
          worker.emit('data', JSON.stringify({
            type: 'ai-status',
            status: 'loading',
            message: 'Loading AI models...',
            progress: 50
          }))
        }, 500)
        
        setTimeout(() => {
          worker.emit('data', JSON.stringify({
            type: 'ai-status',
            status: 'ready',
            message: 'AI ready',
            progress: 100
          }))
        }, 1500)
      } else if (msg.type === 'analyze') {
        // Simulate analysis
        setTimeout(() => {
          worker.emit('data', JSON.stringify({
            type: 'ai-token',
            token: '## Match Analysis\n\n'
          }))
        }, 200)
        
        setTimeout(() => {
          worker.emit('data', JSON.stringify({
            type: 'ai-complete',
            response: 'Analysis complete'
          }))
        }, 2000)
      }
    }
    worker.kill = () => {}
    
    workers.ai = worker
    workerStatus.ai = 'running'
    
    // Set up message handler
    worker.on('data', (data) => {
      sendToRenderer('ai:message', data.toString())
    })
    
    sendToRenderer('worker-status', { worker: 'ai', status: 'running' })
    
  } catch (error) {
    workerStatus.ai = 'error'
    sendToRenderer('worker-status', { worker: 'ai', status: 'error', error: error.message })
  }
}

// Start wallet worker
async function startWalletWorker(seed) {
  try {
    workerStatus.wallet = 'starting'
    sendToRenderer('worker-status', { worker: 'wallet', status: 'starting' })
    
    // Mock worker
    const { EventEmitter } = require('events')
    const crypto = require('crypto')
    const worker = new EventEmitter()
    worker.write = (data) => {
      const msg = JSON.parse(data)
      if (msg.type === 'init-wallet') {
        setTimeout(() => {
          const address = '0x' + crypto.createHash('sha256')
            .update(msg.seed)
            .digest('hex')
            .slice(0, 40)
          
          worker.emit('data', JSON.stringify({
            type: 'wallet-ready',
            address,
            balance: '0.1',
            usdtBalance: '100.00',
            network: 'Sepolia Testnet'
          }))
        }, 500)
      } else if (msg.type === 'send-tip') {
        setTimeout(() => {
          const txHash = '0x' + crypto.randomBytes(32).toString('hex')
          worker.emit('data', JSON.stringify({
            type: 'tx-sent',
            hash: txHash,
            to: msg.to,
            amount: msg.amount,
            token: 'USDT'
          }))
        }, 1000)
      }
    }
    worker.kill = () => {}
    
    workers.wallet = worker
    workerStatus.wallet = 'running'
    
    // Set up message handler
    worker.on('data', (data) => {
      sendToRenderer('wallet:message', data.toString())
    })
    
    sendToRenderer('worker-status', { worker: 'wallet', status: 'running' })
    
  } catch (error) {
    workerStatus.wallet = 'error'
    sendToRenderer('worker-status', { worker: 'wallet', status: 'error', error: error.message })
  }
}

// Cleanup all workers
async function cleanupWorkers() {
  for (const [name, worker] of Object.entries(workers)) {
    if (worker) {
      try {
        worker.kill()
      } catch (e) {}
      workers[name] = null
      workerStatus[name] = 'idle'
    }
  }
}

// IPC Handlers
ipcMain.handle('p2p:join-room', async (event, roomName) => {
  store.set('lastRoom', roomName)
  await startP2PWorker(roomName)
})

ipcMain.handle('p2p:send-message', async (event, message) => {
  if (workers.p2p) {
    workers.p2p.write(JSON.stringify({
      type: 'send-message',
      ...message
    }))
  }
})

ipcMain.handle('p2p:send-prediction', async (event, prediction) => {
  if (workers.p2p) {
    workers.p2p.write(JSON.stringify({
      type: 'send-prediction',
      ...prediction
    }))
  }
})

ipcMain.handle('ai:init', async () => {
  await startAIWorker()
})

ipcMain.handle('ai:analyze', async (event, matchInfo) => {
  if (workers.ai) {
    workers.ai.write(JSON.stringify({
      type: 'analyze',
      matchInfo
    }))
  }
})

ipcMain.handle('wallet:init', async (event, seed) => {
  await startWalletWorker(seed)
})

ipcMain.handle('wallet:send-tip', async (event, to, amount, token) => {
  if (workers.wallet) {
    workers.wallet.write(JSON.stringify({
      type: 'send-tip',
      to,
      amount,
      token
    }))
  }
})

ipcMain.handle('wallet:get-info', async () => {
  if (workers.wallet) {
    workers.wallet.write(JSON.stringify({ type: 'get-wallet-info' }))
  }
})

// Football API handlers
ipcMain.handle('football:fetch-live', async () => {
  // Use direct fetch in renderer for simplicity
  try {
    const response = await fetch(
      'https://api.football-data.org/v4/matches?status=LIVE,IN_PLAY',
      { headers: { 'X-Auth-Token': 'demo' } }
    )
    if (!response.ok) throw new Error('API error')
    const data = await response.json()
    return { matches: data.matches || [] }
  } catch (error) {
    // Return mock data as fallback
    return {
      matches: [
        {
          id: 1,
          homeTeam: { name: 'Brazil', crest: '🇧🇷' },
          awayTeam: { name: 'Argentina', crest: '🇦🇷' },
          score: { fullTime: { home: 2, away: 1 } },
          status: 'IN_PLAY',
          minute: 67
        }
      ]
    }
  }
})

ipcMain.handle('football:fetch-upcoming', async () => {
  try {
    const response = await fetch(
      'https://api.football-data.org/v4/matches?status=SCHEDULED',
      { headers: { 'X-Auth-Token': 'demo' } }
    )
    if (!response.ok) throw new Error('API error')
    const data = await response.json()
    return { matches: data.matches || [] }
  } catch (error) {
    return {
      matches: [
        {
          id: 101,
          homeTeam: { name: 'Spain', crest: '🇪🇸' },
          awayTeam: { name: 'England', crest: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
          utcDate: new Date(Date.now() + 86400000).toISOString(),
          status: 'SCHEDULED'
        }
      ]
    }
  }
})

ipcMain.handle('app:get-settings', async () => {
  return {
    lastRoom: store.get('lastRoom'),
    theme: store.get('theme')
  }
})

ipcMain.handle('app:set-settings', async (event, settings) => {
  for (const [key, value] of Object.entries(settings)) {
    store.set(key, value)
  }
})

ipcMain.handle('app:get-worker-status', async () => {
  return workerStatus
})

// App lifecycle
app.whenReady().then(async () => {
  createWindow()
  
  // Handle activation (macOS)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', async () => {
  await cleanupWorkers()
  
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', async () => {
  await cleanupWorkers()
})

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error)
  dialog.showErrorBox('Unexpected Error', error.message)
})

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})
