/**
 * GoalChain Frontend Application
 * Main entry point for the renderer process
 * Real QVAC SDK and WDK integration
 */

// State Management
const state = {
  currentTab: 'community',
  theme: 'dark',
  user: {
    nickname: localStorage.getItem('goalchain-nickname') || ''
  },
  p2p: {
    connected: false,
    roomName: '',
    messages: [],
    predictions: []
  },
  ai: {
    initialized: false,
    analyzing: false,
    isUsingRealSdk: false
  },
  wallet: {
    initialized: false,
    address: null,
    balance: '0',
    usdtBalance: '0',
    network: 'sepolia',
    isUsingRealWdk: false
  }
}

// DOM Elements Cache
const elements = {}

// Initialize DOM elements cache
function cacheElements() {
  // Theme
  elements.themeToggle = document.getElementById('theme-toggle')
  elements.themeIcon = document.getElementById('theme-icon')

  // User
  elements.userNickname = document.getElementById('user-nickname')

  // Status
  elements.connectionStatus = document.getElementById('connection-status')
  
  // Loading
  elements.loadingOverlay = document.getElementById('loading-overlay')
  elements.loadingMessage = document.getElementById('loading-message')
  
  // Tabs
  elements.tabs = document.querySelectorAll('.tab')
  elements.tabContents = document.querySelectorAll('.tab-content')
  
  // Toast
  elements.toastContainer = document.getElementById('toast-container')
  
  // P2P
  elements.roomInput = document.getElementById('room-input')
  elements.joinRoomBtn = document.getElementById('join-room')
  elements.messageInput = document.getElementById('message-input')
  elements.sendMessageBtn = document.getElementById('send-message')
  elements.messagesContainer = document.getElementById('messages')
  elements.p2pPanelStatus = document.getElementById('p2p-panel-status')
  elements.predictionsList = document.getElementById('predictions-list')
  
  // AI
  elements.initAiBtn = document.getElementById('init-ai')
  elements.aiProgress = document.getElementById('ai-progress')
  elements.aiProgressFill = document.getElementById('ai-progress-fill')
  elements.aiProgressText = document.getElementById('ai-progress-text')
  elements.matchInfoInput = document.getElementById('match-info')
  elements.analyzeMatchBtn = document.getElementById('analyze-match')
  elements.aiResponse = document.getElementById('ai-response')
  elements.copyAnalysisBtn = document.getElementById('copy-analysis')
  elements.aiPanelStatus = document.getElementById('ai-panel-status')
  
  // Wallet
  elements.initWalletBtn = document.getElementById('init-wallet')
  elements.networkSelect = document.getElementById('network-select')
  elements.walletInfo = document.getElementById('wallet-info')
  elements.walletAddress = document.getElementById('wallet-address')
  elements.walletBalance = document.getElementById('wallet-balance')
  elements.walletUsdtBalance = document.getElementById('wallet-usdt-balance')
  elements.tipToken = document.getElementById('tip-token')
  elements.tipAddress = document.getElementById('tip-address')
  elements.tipAmount = document.getElementById('tip-amount')
  elements.sendTipBtn = document.getElementById('send-tip')
  elements.txList = document.getElementById('tx-list')
  elements.walletPanelStatus = document.getElementById('wallet-panel-status')
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('goalchain-theme') || 'dark'
  setTheme(savedTheme)
}

function setTheme(theme) {
  state.theme = theme
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('goalchain-theme', theme)
  
  if (elements.themeIcon) {
    elements.themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️'
  }
}

function toggleTheme() {
  const newTheme = state.theme === 'dark' ? 'light' : 'dark'
  setTheme(newTheme)
}

// Toast Notifications
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div')
  toast.className = `toast ${type}`
  toast.textContent = message
  
  elements.toastContainer.appendChild(toast)
  
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse'
    setTimeout(() => toast.remove(), 300)
  }, duration)
}

// Loading Overlay
function showLoading(message = 'Loading...') {
  elements.loadingMessage.textContent = message
  elements.loadingOverlay.classList.remove('hidden')
}

function hideLoading() {
  elements.loadingOverlay.classList.add('hidden')
}

// Tab Management
function initTabs() {
  elements.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab
      switchTab(tabName)
    })
  })
}

function switchTab(tabName) {
  state.currentTab = tabName
  
  elements.tabs.forEach(t => t.classList.remove('active'))
  elements.tabContents.forEach(tc => tc.classList.remove('active'))
  
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active')
  document.getElementById(tabName).classList.add('active')
}

// P2P Community Functions
function initP2P() {
  elements.joinRoomBtn.addEventListener('click', joinRoom)
  elements.sendMessageBtn.addEventListener('click', sendMessage)
  elements.messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage()
  })
}

async function joinRoom() {
  const roomName = elements.roomInput.value.trim()
  if (!roomName) {
    showToast('Please enter a room name', 'error')
    return
  }
  
  try {
    updateP2PStatus('connecting', 'Connecting...')
    elements.joinRoomBtn.disabled = true
    
    // Real P2P connection
    await window.electronAPI.p2p.joinRoom(roomName)
    
  } catch (error) {
    updateP2PStatus('error', 'Connection failed')
    showToast('Failed to join room', 'error')
    elements.joinRoomBtn.disabled = false
  }
}

async function sendMessage() {
  const text = elements.messageInput.value.trim()
  if (!text || !state.p2p.connected) return

  const sender = state.user.nickname || 'Anonymous'

  try {
    const isPrediction = text.includes('vs') || text.includes('VS') || text.includes('预测')

    const message = {
      text,
      sender,
      timestamp: Date.now(),
      isPrediction
    }

    await window.electronAPI.p2p.sendMessage(message)

    addMessage(text, 'own', isPrediction, sender)

    if (isPrediction) {
      addPrediction(sender, text)
    }

    elements.messageInput.value = ''

  } catch (error) {
    showToast('Failed to send message', 'error')
  }
}

function addMessage(text, sender = 'other', isPrediction = false) {
  const messageDiv = document.createElement('div')
  messageDiv.className = `message ${sender} ${isPrediction ? 'prediction' : ''}`
  
  const senderLabel = sender === 'own' ? 'You' : sender === 'system' ? 'System' : 'Fan'
  
  messageDiv.innerHTML = `
    <div class="sender">${senderLabel}</div>
    <div class="text">${escapeHtml(text)}</div>
  `
  
  elements.messagesContainer.appendChild(messageDiv)
  elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight
}

function addPrediction(user, prediction) {
  const predDiv = document.createElement('div')
  predDiv.className = 'prediction-item'
  predDiv.innerHTML = `
    <span class="user">${escapeHtml(user)}</span>
    <div class="prediction">${escapeHtml(prediction)}</div>
  `
  
  const emptyState = elements.predictionsList.querySelector('.empty-state')
  if (emptyState) emptyState.remove()
  
  elements.predictionsList.appendChild(predDiv)
}

function updateP2PStatus(status, text) {
  const statusEl = elements.p2pPanelStatus
  statusEl.className = `panel-status ${status}`
  statusEl.innerHTML = `
    <span class="status-dot"></span>
    <span>${text}</span>
  `
  
  const connStatus = elements.connectionStatus
  if (status === 'connected') {
    connStatus.className = 'status-indicator connected'
    connStatus.querySelector('.status-text').textContent = text
  } else {
    connStatus.className = 'status-indicator'
    connStatus.querySelector('.status-text').textContent = text
  }
}

// AI Functions (Real QVAC SDK)
function initAI() {
  elements.initAiBtn.addEventListener('click', initializeAI)
  elements.analyzeMatchBtn.addEventListener('click', analyzeMatch)
  elements.copyAnalysisBtn.addEventListener('click', copyAnalysis)
}

async function initializeAI() {
  try {
    elements.initAiBtn.disabled = true
    elements.aiProgress.classList.remove('hidden')
    updateAIStatus('loading', 'Initializing QVAC SDK...')
    
    // Real QVAC SDK initialization
    await window.electronAPI.ai.init()
    
  } catch (error) {
    updateAIStatus('error', 'Initialization failed')
    showToast('Failed to initialize AI: ' + error.message, 'error')
    elements.initAiBtn.disabled = false
    elements.aiProgress.classList.add('hidden')
  }
}

async function analyzeMatch() {
  const matchInfo = elements.matchInfoInput.value.trim()
  if (!matchInfo || !state.ai.initialized || state.ai.analyzing) {
    return
  }
  
  try {
    state.ai.analyzing = true
    elements.analyzeMatchBtn.disabled = true
    elements.aiResponse.innerHTML = '<div class="empty-state"><p>Analyzing with QVAC AI...</p></div>'
    
    // Real QVAC SDK analysis
    await window.electronAPI.ai.analyze(matchInfo)
    
  } catch (error) {
    showToast('Analysis failed: ' + error.message, 'error')
    state.ai.analyzing = false
    elements.analyzeMatchBtn.disabled = false
  }
}

function updateAIStatus(status, text) {
  const statusEl = elements.aiPanelStatus
  statusEl.className = `panel-status ${status}`
  statusEl.innerHTML = `
    <span class="status-dot"></span>
    <span>${text}</span>
  `
}

function copyAnalysis() {
  const text = elements.aiResponse.textContent
  navigator.clipboard.writeText(text)
    .then(() => showToast('Copied to clipboard', 'success'))
    .catch(() => showToast('Failed to copy', 'error'))
}

// Football Data Functions
async function fetchLiveMatches() {
  try {
    const result = await window.electronAPI.football.fetchLive()
    return result.matches || []
  } catch (error) {
    console.warn('Failed to fetch live matches:', error)
    return []
  }
}

async function fetchUpcomingMatches() {
  try {
    const result = await window.electronAPI.football.fetchUpcoming()
    return result.matches || []
  } catch (error) {
    console.warn('Failed to fetch upcoming matches:', error)
    return []
  }
}

function formatMatchForDisplay(match) {
  const home = match.homeTeam?.name || 'Home'
  const away = match.awayTeam?.name || 'Away'
  const homeCrest = match.homeTeam?.crest || ''
  const awayCrest = match.awayTeam?.crest || ''
  const score = match.score?.fullTime

  let scoreStr = ''
  if (score?.home !== undefined) {
    scoreStr = ` ${score.home} - ${score.away} `
  }

  return `${homeCrest} ${home}${scoreStr}${away} ${awayCrest}`
}

// Wallet Functions (Real WDK)
function initWallet() {
  elements.initWalletBtn.addEventListener('click', initializeWallet)
  elements.sendTipBtn.addEventListener('click', sendTip)
}

async function initializeWallet() {
  try {
    elements.initWalletBtn.disabled = true
    updateWalletStatus('initializing', 'Creating WDK wallet...')
    
    // Generate seed for demo (in production, use proper key management)
    const seed = Array.from({ length: 12 }, () => 
      Math.random().toString(36).substring(2, 8)
    ).join(' ')
    
    const network = elements.networkSelect.value
    
    // Real WDK initialization
    await window.electronAPI.wallet.init(seed, network)
    
  } catch (error) {
    updateWalletStatus('error', 'Creation failed')
    showToast('Failed to create wallet: ' + error.message, 'error')
    elements.initWalletBtn.disabled = false
  }
}

async function sendTip() {
  const to = elements.tipAddress.value.trim()
  const amount = parseFloat(elements.tipAmount.value)
  const token = elements.tipToken.value
  
  if (!to || !amount || amount <= 0) {
    showToast('Please fill in all fields', 'error')
    return
  }
  
  try {
    elements.sendTipBtn.disabled = true
    updateWalletStatus('sending', `Sending ${token}...`)
    
    // Real WDK transaction
    await window.electronAPI.wallet.sendTip(to, amount, token)
    
  } catch (error) {
    updateWalletStatus('error', 'Transaction failed')
    showToast('Failed to send tip: ' + error.message, 'error')
    elements.sendTipBtn.disabled = false
  }
}

function addTransaction(tx) {
  const txDiv = document.createElement('div')
  txDiv.className = `tx-item ${tx.status}`
  
  const time = new Date(tx.timestamp).toLocaleTimeString()
  
  txDiv.innerHTML = `
    <div class="tx-header">
      <span class="tx-amount">${tx.amount} ${tx.token}</span>
      <span class="tx-time">${time}</span>
    </div>
    <div class="tx-hash">${tx.hash}</div>
    ${tx.explorerUrl ? `<a href="${tx.explorerUrl}" target="_blank" class="tx-link">View on Explorer</a>` : ''}
  `
  
  const emptyState = elements.txList.querySelector('.empty-state')
  if (emptyState) emptyState.remove()
  
  elements.txList.insertBefore(txDiv, elements.txList.firstChild)
}

function updateWalletStatus(status, text) {
  const statusEl = elements.walletPanelStatus
  statusEl.className = `panel-status ${status}`
  statusEl.innerHTML = `
    <span class="status-dot"></span>
    <span>${text}</span>
  `
}

// Utility Functions
function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// Keyboard Shortcuts
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['1', '2', '3'].includes(e.key)) {
      e.preventDefault()
      const tabs = ['community', 'ai', 'wallet']
      switchTab(tabs[parseInt(e.key) - 1])
    }
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault()
      if (state.currentTab === 'community') {
        elements.messageInput.focus()
      } else if (state.currentTab === 'ai') {
        elements.matchInfoInput.focus()
      }
    }
    
    if (e.key === 'Escape') {
      elements.messageInput.blur()
      elements.matchInfoInput.blur()
    }
  })
}

// IPC Message Handlers
function setupMessageHandlers() {
  // P2P messages
  window.electronAPI.p2p.onMessage((data) => {
    try {
      const msg = JSON.parse(data)
      
      switch (msg.type) {
        case 'ready':
          state.p2p.connected = true
          state.p2p.roomName = msg.topic
          updateP2PStatus('connected', `Connected to ${msg.topic}`)
          elements.messageInput.disabled = false
          elements.sendMessageBtn.disabled = false
          elements.joinRoomBtn.disabled = false
          showToast('Connected to P2P network', 'success')
          break
          
        case 'peers':
          updateP2PStatus('connected', `Connected (${msg.count} peers)`)
          break
          
        case 'message':
          addMessage(msg.text, 'other')
          break
          
        case 'prediction':
          addMessage(`Prediction: ${msg.prediction}`, 'other', true)
          addPrediction(msg.sender || 'Anonymous', msg.prediction)
          break
          
        case 'p2p-status':
          if (msg.status === 'error') {
            updateP2PStatus('error', msg.message)
          }
          break
      }
    } catch (error) {
      console.error('Error parsing P2P message:', error)
    }
  })
  
  // AI messages
  window.electronAPI.ai.onMessage((data) => {
    try {
      const msg = JSON.parse(data)
      
      switch (msg.type) {
        case 'ai-status':
          if (msg.status === 'loading') {
            updateAIStatus('loading', msg.message)
            if (msg.progress !== null) {
              elements.aiProgressFill.style.width = `${msg.progress}%`
              elements.aiProgressText.textContent = `${msg.progress}%`
            }
          } else if (msg.status === 'ready') {
            state.ai.initialized = true
            state.ai.isUsingRealSdk = msg.message.includes('QVAC')
            updateAIStatus('ready', msg.message)
            elements.analyzeMatchBtn.disabled = false
            elements.aiProgress.classList.add('hidden')
            elements.initAiBtn.disabled = false
            showToast(msg.message, 'success')
          } else if (msg.status === 'error') {
            updateAIStatus('error', msg.message)
            elements.initAiBtn.disabled = false
            elements.aiProgress.classList.add('hidden')
          }
          break
          
        case 'ai-thinking':
          elements.aiResponse.innerHTML = `<div class="empty-state"><p>${msg.message}</p></div>`
          break
          
        case 'ai-token':
          if (elements.aiResponse.querySelector('.empty-state')) {
            elements.aiResponse.innerHTML = '<pre></pre>'
          }
          const pre = elements.aiResponse.querySelector('pre')
          if (pre) {
            pre.textContent += msg.token
          }
          break
          
        case 'ai-complete':
          state.ai.analyzing = false
          elements.analyzeMatchBtn.disabled = false
          elements.copyAnalysisBtn.disabled = false
          showToast('Analysis complete', 'success')
          break
          
        case 'ai-error':
          showToast(msg.message, 'error')
          state.ai.analyzing = false
          elements.analyzeMatchBtn.disabled = false
          break
      }
    } catch (error) {
      console.error('Error parsing AI message:', error)
    }
  })
  
  // Wallet messages
  window.electronAPI.wallet.onMessage((data) => {
    try {
      const msg = JSON.parse(data)
      
      switch (msg.type) {
        case 'wallet-status':
          if (msg.status === 'initializing' || msg.status === 'sending') {
            updateWalletStatus(msg.status, msg.message)
          } else if (msg.status === 'ready') {
            updateWalletStatus('ready', msg.message)
          } else if (msg.status === 'error') {
            updateWalletStatus('error', msg.message)
            elements.initWalletBtn.disabled = false
            elements.sendTipBtn.disabled = false
          }
          break
          
        case 'wallet-ready':
          state.wallet.initialized = true
          state.wallet.address = msg.address
          state.wallet.balance = msg.balance
          state.wallet.usdtBalance = msg.usdtBalance
          state.wallet.network = msg.network
          state.wallet.isUsingRealWdk = msg.isUsingRealWdk
          
          elements.walletInfo.classList.remove('hidden')
          elements.walletAddress.textContent = msg.address
          elements.walletBalance.textContent = `${msg.balance} ETH`
          elements.walletUsdtBalance.textContent = `$${msg.usdtBalance} USDT`
          elements.sendTipBtn.disabled = false
          elements.initWalletBtn.disabled = false
          
          showToast(msg.isUsingRealWdk ? 
            `Wallet ready (${msg.network})` : 
            'Wallet ready (mock mode)', 'success')
          break
          
        case 'tx-sent':
          addTransaction(msg)
          elements.tipAddress.value = ''
          elements.tipAmount.value = ''
          elements.sendTipBtn.disabled = false
          updateWalletStatus('ready', 'Wallet Ready')
          showToast(`${msg.token} sent successfully`, 'success')
          break
          
        case 'balances-updated':
          state.wallet.balance = msg.balance
          state.wallet.usdtBalance = msg.usdtBalance
          elements.walletBalance.textContent = `${msg.balance} ETH`
          elements.walletUsdtBalance.textContent = `$${msg.usdtBalance} USDT`
          break
          
        case 'wallet-error':
          showToast(msg.message, 'error')
          elements.sendTipBtn.disabled = false
          break
      }
    } catch (error) {
      console.error('Error parsing wallet message:', error)
    }
  })
}

// Initialize Application
function init() {
  cacheElements()
  initTheme()
  initTabs()
  initP2P()
  initAI()
  initWallet()
  initKeyboardShortcuts()
  setupMessageHandlers()

  elements.themeToggle.addEventListener('click', toggleTheme)
  elements.roomInput.value = 'worldcup2026'

  // Load saved nickname
  if (state.user.nickname) {
    elements.userNickname.value = state.user.nickname
  }

  // Save nickname on change
  elements.userNickname.addEventListener('change', (e) => {
    state.user.nickname = e.target.value.trim()
    localStorage.setItem('goalchain-nickname', state.user.nickname)
    showToast('Nickname saved', 'success')
  })

  console.log('GoalChain initialized')
}

// Start when DOM is ready
document.addEventListener('DOMContentLoaded', init)
