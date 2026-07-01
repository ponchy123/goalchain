/**
 * GoalChain Preload Script
 * Secure IPC bridge between main and renderer processes
 */

const { contextBridge, ipcRenderer } = require('electron')

// Expose methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // P2P methods
  p2p: {
    joinRoom: (roomName) => ipcRenderer.invoke('p2p:join-room', roomName),
    sendMessage: (message) => ipcRenderer.invoke('p2p:send-message', message),
    sendPrediction: (prediction) => ipcRenderer.invoke('p2p:send-prediction', prediction),
    disconnect: () => ipcRenderer.invoke('p2p:disconnect'),
    onMessage: (callback) => ipcRenderer.on('p2p:message', (event, data) => callback(data))
  },
  
  // AI methods (QVAC SDK)
  ai: {
    init: () => ipcRenderer.invoke('ai:init'),
    analyze: (matchInfo) => ipcRenderer.invoke('ai:analyze', matchInfo),
    transcribe: (audioData) => ipcRenderer.invoke('ai:transcribe', audioData),
    speak: (text) => ipcRenderer.invoke('ai:speak', text),
    ragSearch: (query, documents) => ipcRenderer.invoke('ai:rag-search', query, documents),
    getStatus: () => ipcRenderer.invoke('ai:get-status'),
    onMessage: (callback) => ipcRenderer.on('ai:message', (event, data) => callback(data))
  },
  
  // Wallet methods (WDK)
  wallet: {
    init: (seed, network) => ipcRenderer.invoke('wallet:init', seed, network),
    sendTip: (to, amount, token) => ipcRenderer.invoke('wallet:send-tip', to, amount, token),
    sendETH: (to, amount) => ipcRenderer.invoke('wallet:send-eth', to, amount),
    sendUSDT: (to, amount) => ipcRenderer.invoke('wallet:send-usdt', to, amount),
    refreshBalances: () => ipcRenderer.invoke('wallet:refresh-balances'),
    getTransactions: () => ipcRenderer.invoke('wallet:get-transactions'),
    getInfo: () => ipcRenderer.invoke('wallet:get-info'),
    switchNetwork: (network, seed) => ipcRenderer.invoke('wallet:switch-network', network, seed),
    onMessage: (callback) => ipcRenderer.on('wallet:message', (event, data) => callback(data))
  },

  // Football API methods
  football: {
    fetchLive: () => ipcRenderer.invoke('football:fetch-live'),
    fetchUpcoming: () => ipcRenderer.invoke('football:fetch-upcoming')
  },

  // App methods
  app: {
    getSettings: () => ipcRenderer.invoke('app:get-settings'),
    setSettings: (settings) => ipcRenderer.invoke('app:set-settings', settings),
    getWorkerStatus: () => ipcRenderer.invoke('app:get-worker-status')
  }
})
