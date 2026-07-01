/**
 * GoalChain Wallet Worker
 * Real WDK (Wallet Development Kit) integration
 */

import { EventEmitter } from 'events'
import crypto from 'crypto'

// Event emitter for IPC communication
const ipc = new EventEmitter()
const ipcWrite = (data) => ipc.emit('data', data)

// WDK imports (dynamic to handle missing packages gracefully)
let WDK = null
let WalletManagerEvm = null
let WalletManagerTron = null
let WalletManagerSolana = null

async function loadWdk() {
  try {
    const wdkModule = await import('@tetherto/wdk')
    WDK = wdkModule.default || wdkModule
    
    const evmModule = await import('@tetherto/wdk-wallet-evm')
    WalletManagerEvm = evmModule.default || evmModule
    
    // Optional: Load other wallet managers
    try {
      const tronModule = await import('@tetherto/wdk-wallet-tron')
      WalletManagerTron = tronModule.default || tronModule
    } catch (e) {}
    
    try {
      const solanaModule = await import('@tetherto/wdk-wallet-solana')
      WalletManagerSolana = solanaModule.default || solanaModule
    } catch (e) {}
    
    return true
  } catch (error) {
    console.warn('WDK not available, using mock mode:', error.message)
    return false
  }
}

// Network configurations
const NETWORKS = {
  ethereum: {
    name: 'Ethereum Mainnet',
    chainId: 1,
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
    explorer: 'https://etherscan.io',
    usdtAddress: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    usdcAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48'
  },
  sepolia: {
    name: 'Sepolia Testnet',
    chainId: 11155111,
    rpcUrl: 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
    explorer: 'https://sepolia.etherscan.io',
    usdtAddress: '0x71695C1Dc4C2B3EB5A5a5C8C3C42eC5491A2Ab30',
    usdcAddress: '0x1c7D4B196Cb0C7B01d06431a12B8D7C8A0F6B3E0'
  },
  polygon: {
    name: 'Polygon',
    chainId: 137,
    rpcUrl: 'https://polygon-mainnet.infura.io/v3/YOUR_INFURA_KEY',
    explorer: 'https://polygonscan.com',
    usdtAddress: '0xc2132d05d31c914a87c6611c10748aeb04b58e8f',
    usdcAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174'
  },
  tron: {
    name: 'TRON',
    chainId: 7,
    rpcUrl: 'https://api.trongrid.io',
    explorer: 'https://tronscan.org',
    usdtAddress: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t'
  }
}

// Configuration
const CONFIG = {
  defaultNetwork: 'sepolia',
  usdtDecimals: 6,
  maxRetries: 3,
  retryDelay: 1000
}

// State management
const state = {
  wdk: null,
  account: null,
  isInitialized: false,
  isUsingRealWdk: false,
  address: null,
  balance: '0',
  usdtBalance: '0',
  network: CONFIG.defaultNetwork,
  transactions: [],
  error: null
}

// Send status update
function sendStatus(status, message) {
  ipcWrite(JSON.stringify({
    type: 'wallet-status',
    status,
    message,
    timestamp: Date.now()
  }))
}

// Initialize wallet
async function initWallet(seed, network = CONFIG.defaultNetwork) {
  try {
    sendStatus('initializing', 'Initializing wallet...')
    
    // Validate seed phrase
    if (!seed || seed.split(' ').length < 12) {
      throw new Error('Invalid seed phrase. Must be at least 12 words.')
    }
    
    // Validate network
    if (!NETWORKS[network]) {
      throw new Error(`Unknown network: ${network}`)
    }
    
    state.network = network
    
    // Try to load WDK
    const wdkAvailable = await loadWdk()
    state.isUsingRealWdk = wdkAvailable
    
    if (wdkAvailable && WDK) {
      // Real WDK initialization
      sendStatus('initializing', 'Creating WDK instance...')
      
      // Create WDK instance
      state.wdk = new WDK(seed)
      
      // Register wallet for the selected network
      const networkConfig = NETWORKS[network]
      
      if (network === 'tron' && WalletManagerTron) {
        // TRON wallet
        state.wdk.registerWallet('tron', WalletManagerTron, {
          provider: networkConfig.rpcUrl
        })
        
        state.account = await state.wdk.getAccount('tron', 0)
      } else if (WalletManagerEvm) {
        // EVM wallet (Ethereum, Polygon, Sepolia)
        state.wdk.registerWallet('evm', WalletManagerEvm, {
          provider: networkConfig.rpcUrl
        })
        
        state.account = await state.wdk.getAccount('evm', 0)
      }
      
      // Get address
      state.address = await state.account.getAddress()
      
      // Get balances
      try {
        const balance = await state.account.getBalance()
        state.balance = formatBalance(balance, 18) // ETH has 18 decimals
      } catch (e) {
        console.warn('Could not fetch ETH balance:', e)
        state.balance = '0'
      }
      
      // Get USDT balance
      try {
        const usdtAddress = networkConfig.usdtAddress
        const usdtBalance = await state.account.getTokenBalance(usdtAddress)
        state.usdtBalance = formatBalance(usdtBalance, CONFIG.usdtDecimals)
      } catch (e) {
        console.warn('Could not fetch USDT balance:', e)
        state.usdtBalance = '0'
      }
      
    } else {
      // Mock mode
      sendStatus('initializing', 'Creating wallet (mock mode)...')
      
      // Generate mock address from seed
      state.address = '0x' + crypto.createHash('sha256')
        .update(seed)
        .digest('hex')
        .slice(0, 40)
      
      state.balance = '0.1'
      state.usdtBalance = '100.00'
    }
    
    state.isInitialized = true
    state.error = null
    
    sendStatus('ready', state.isUsingRealWdk ? 
      `Wallet ready (${NETWORKS[network].name})` : 
      'Wallet ready (mock mode)'
    )
    
    // Send wallet info to UI
    ipcWrite(JSON.stringify({
      type: 'wallet-ready',
      address: state.address,
      balance: state.balance,
      usdtBalance: state.usdtBalance,
      network: NETWORKS[network].name,
      isUsingRealWdk: state.isUsingRealWdk,
      message: 'Wallet initialized'
    }))
    
  } catch (error) {
    state.error = error.message
    sendStatus('error', `Failed to initialize wallet: ${error.message}`)
  }
}

// Send native token (ETH)
async function sendETH(to, amountInEth) {
  if (!state.isInitialized) {
    return { error: 'Wallet not initialized' }
  }
  
  try {
    sendStatus('sending', 'Sending ETH...')
    
    let txHash
    
    if (state.isUsingRealWdk && state.account) {
      // Real WDK transaction
      const amountWei = BigInt(Math.floor(parseFloat(amountInEth) * 10 ** 18))
      
      const result = await state.account.sendTransaction({
        to,
        value: amountWei
      })
      
      txHash = result.hash
    } else {
      // Mock transaction
      txHash = '0x' + crypto.randomBytes(32).toString('hex')
    }
    
    const tx = {
      hash: txHash,
      from: state.address,
      to,
      amount: amountInEth,
      token: 'ETH',
      network: state.network,
      timestamp: Date.now(),
      status: 'success',
      explorerUrl: `${NETWORKS[state.network].explorer}/tx/${txHash}`
    }
    
    state.transactions.push(tx)
    
    ipcWrite(JSON.stringify({
      type: 'tx-sent',
      ...tx,
      message: 'ETH sent successfully'
    }))
    
    return tx
    
  } catch (error) {
    ipcWrite(JSON.stringify({
      type: 'wallet-error',
      message: `Failed to send ETH: ${error.message}`
    }))
    return { error: error.message }
  }
}

// Send USDT
async function sendUSDT(to, amount) {
  if (!state.isInitialized) {
    return { error: 'Wallet not initialized' }
  }
  
  try {
    sendStatus('sending', 'Sending USDT...')
    
    const networkConfig = NETWORKS[state.network]
    let txHash
    
    if (state.isUsingRealWdk && state.account) {
      // Real WDK transfer
      const amountWithDecimals = BigInt(Math.floor(parseFloat(amount) * 10 ** CONFIG.usdtDecimals))
      
      const result = await state.account.transfer({
        token: networkConfig.usdtAddress,
        to,
        amount: amountWithDecimals.toString()
      })
      
      txHash = result.hash
    } else {
      // Mock transaction
      txHash = '0x' + crypto.randomBytes(32).toString('hex')
    }
    
    const tx = {
      hash: txHash,
      from: state.address,
      to,
      amount: amount,
      token: 'USDT',
      network: state.network,
      timestamp: Date.now(),
      status: 'success',
      explorerUrl: `${networkConfig.explorer}/tx/${txHash}`
    }
    
    state.transactions.push(tx)
    
    // Update mock balance
    if (!state.isUsingRealWdk) {
      state.usdtBalance = (parseFloat(state.usdtBalance) - parseFloat(amount)).toFixed(2)
    }
    
    ipcWrite(JSON.stringify({
      type: 'tx-sent',
      ...tx,
      message: 'USDT sent successfully'
    }))
    
    return tx
    
  } catch (error) {
    ipcWrite(JSON.stringify({
      type: 'wallet-error',
      message: `Failed to send USDT: ${error.message}`
    }))
    return { error: error.message }
  }
}

// Send tip (convenience function)
async function sendTip(to, amount, token = 'USDT') {
  if (token === 'ETH') {
    return sendETH(to, amount)
  } else {
    return sendUSDT(to, amount)
  }
}

// Refresh balances
async function refreshBalances() {
  if (!state.isInitialized) {
    return { error: 'Wallet not initialized' }
  }
  
  try {
    if (state.isUsingRealWdk && state.account) {
      // Fetch real balances
      const balance = await state.account.getBalance()
      state.balance = formatBalance(balance, 18)
      
      const usdtBalance = await state.account.getTokenBalance(
        NETWORKS[state.network].usdtAddress
      )
      state.usdtBalance = formatBalance(usdtBalance, CONFIG.usdtDecimals)
    }
    
    ipcWrite(JSON.stringify({
      type: 'balances-updated',
      balance: state.balance,
      usdtBalance: state.usdtBalance
    }))
    
    return {
      balance: state.balance,
      usdtBalance: state.usdtBalance
    }
    
  } catch (error) {
    return { error: error.message }
  }
}

// Get transaction history
function getTransactions() {
  return state.transactions.slice(-20) // Return last 20 transactions
}

// Get wallet info
function getWalletInfo() {
  return {
    address: state.address,
    balance: state.balance,
    usdtBalance: state.usdtBalance,
    network: state.network,
    networkName: NETWORKS[state.network]?.name,
    isInitialized: state.isInitialized,
    isUsingRealWdk: state.isUsingRealWdk,
    transactionCount: state.transactions.length,
    explorerUrl: NETWORKS[state.network]?.explorer
  }
}

// Switch network
async function switchNetwork(networkName, seed) {
  if (!NETWORKS[networkName]) {
    return { error: `Unknown network: ${networkName}` }
  }
  
  // Reinitialize with new network
  if (state.isInitialized && seed) {
    await cleanup()
    await initWallet(seed, networkName)
  } else {
    state.network = networkName
  }
  
  return {
    success: true,
    network: NETWORKS[networkName].name
  }
}

// Cleanup resources
async function cleanup() {
  if (state.wdk) {
    try {
      state.wdk.dispose()
    } catch (e) {}
    state.wdk = null
  }
  
  state.account = null
  state.isInitialized = false
  state.address = null
  state.balance = '0'
  state.usdtBalance = '0'
  state.transactions = []
  state.error = null
}

// Format balance from wei/smallest unit to human readable
function formatBalance(balance, decimals) {
  const str = balance.toString()
  if (str.length <= decimals) {
    return '0.' + str.padStart(decimals, '0')
  }
  const intPart = str.slice(0, str.length - decimals)
  const decPart = str.slice(str.length - decimals)
  return `${intPart}.${decPart}`
}

// IPC message handler
ipc.on('data', async (data) => {
  try {
    const msg = JSON.parse(data.toString())
    
    switch (msg.type) {
      case 'init-wallet':
        await initWallet(msg.seed, msg.network)
        break
        
      case 'send-tip':
        await sendTip(msg.to, msg.amount, msg.token || 'USDT')
        break
        
      case 'send-eth':
        await sendETH(msg.to, msg.amount)
        break
        
      case 'send-usdt':
        await sendUSDT(msg.to, msg.amount)
        break
        
      case 'refresh-balances':
        await refreshBalances()
        break
        
      case 'get-transactions':
        ipcWrite(JSON.stringify({
          type: 'transactions-list',
          transactions: getTransactions()
        }))
        break
        
      case 'get-wallet-info':
        ipcWrite(JSON.stringify({
          type: 'wallet-info',
          ...getWalletInfo()
        }))
        break
        
      case 'switch-network':
        const result = await switchNetwork(msg.network, msg.seed)
        ipcWrite(JSON.stringify({
          type: 'network-switched',
          ...result
        }))
        break
        
      case 'cleanup':
        await cleanup()
        break
    }
  } catch (error) {
    console.error('Error handling IPC message:', error)
  }
})

// Export for testing
export {
  initWallet,
  sendETH,
  sendUSDT,
  sendTip,
  refreshBalances,
  getTransactions,
  getWalletInfo,
  switchNetwork,
  cleanup,
  NETWORKS
}

console.log('GoalChain Wallet Worker initialized')
