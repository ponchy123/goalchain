/**
 * GoalChain P2P Community Worker
 * Real Hyperswarm integration for peer-to-peer messaging
 */

import Hyperswarm from 'hyperswarm'
import b4a from 'b4a'
import crypto from 'crypto'

// IPC communication via process messages (for Electron worker)
const ipcWrite = (data) => {
  if (process.send) {
    process.send(data)
  } else {
    console.log('[P2P Worker]', data)
  }
}

// Configuration
const CONFIG = {
  maxPeers: 100,
  reconnectDelay: 2000,
  maxReconnectAttempts: 10,
  heartbeatInterval: 30000
}

// State
const state = {
  swarm: null,
  topic: null,
  conns: new Map(),
  predictions: [],
  messages: [],
  isConnected: false,
  reconnectAttempts: 0,
  localPeerId: null
}

// Generate peer ID
function generatePeerId() {
  return crypto.randomBytes(8).toString('hex')
}

// Create topic hash from room name
function createTopicHash(roomName) {
  return crypto.createHash('sha256')
    .update('goalchain:' + roomName)
    .digest()
}

// Broadcast message to all peers
function broadcast(message) {
  const data = JSON.stringify(message)
  for (const [peerId, conn] of state.conns) {
    try {
      conn.write(data)
    } catch (error) {
      console.error(`Failed to send to ${peerId}:`, error)
      removePeer(peerId)
    }
  }
}

// Remove peer
function removePeer(peerId) {
  const conn = state.conns.get(peerId)
  if (conn) {
    try { conn.destroy() } catch (e) {}
    state.conns.delete(peerId)
    notifyPeers()
  }
}

// Notify UI about peer count
function notifyPeers() {
  ipcWrite(JSON.stringify({
    type: 'peers',
    count: state.conns.size,
    peerIds: Array.from(state.conns.keys())
  }))
}

// Send status
function sendStatus(status, message) {
  ipcWrite(JSON.stringify({
    type: 'p2p-status',
    status,
    message,
    timestamp: Date.now()
  }))
}

// Handle incoming data from peer
function handlePeerData(peerId, data) {
  try {
    const msg = JSON.parse(data.toString())
    msg.peerId = peerId
    msg.receivedAt = Date.now()

    if (msg.type === 'message') {
      state.messages.push(msg)
      if (state.messages.length > 100) state.messages.shift()
    }

    if (msg.type === 'prediction') {
      state.predictions.push(msg)
      if (state.predictions.length > 50) state.predictions.shift()
    }

    ipcWrite(JSON.stringify(msg))
  } catch (error) {
    console.error('Parse error:', error)
  }
}

// Handle new connection
function handleConnection(conn, peerInfo) {
  const peerId = b4a.toString(conn.remotePublicKey, 'hex').slice(0, 12)

  state.conns.set(peerId, conn)

  conn.on('data', (data) => handlePeerData(peerId, data))
  conn.once('close', () => {
    state.conns.delete(peerId)
    notifyPeers()
  })
  conn.once('error', () => {
    removePeer(peerId)
  })

  notifyPeers()

  // Send welcome
  conn.write(JSON.stringify({
    type: 'welcome',
    peerId: state.localPeerId,
    timestamp: Date.now()
  }))
}

// Connect to swarm
async function connect(roomName) {
  try {
    sendStatus('connecting', 'Connecting to P2P network...')

    state.topic = createTopicHash(roomName)
    state.localPeerId = generatePeerId()

    state.swarm = new Hyperswarm({
      maxPeers: CONFIG.maxPeers
    })

    state.swarm.on('connection', handleConnection)
    state.swarm.on('error', (error) => {
      console.error('Swarm error:', error)
      sendStatus('error', error.message)
    })

    await state.swarm.join(state.topic, {
      client: true,
      server: true
    }).flushed()

    state.isConnected = true
    state.reconnectAttempts = 0

    sendStatus('connected', `Connected to: ${roomName}`)
    startHeartbeat()

    ipcWrite(JSON.stringify({
      type: 'ready',
      topic: roomName,
      peerId: state.localPeerId
    }))

  } catch (error) {
    console.error('Connection failed:', error)
    sendStatus('error', error.message)

    if (state.reconnectAttempts < CONFIG.maxReconnectAttempts) {
      state.reconnectAttempts++
      setTimeout(() => connect(roomName), CONFIG.reconnectDelay)
    }
  }
}

// Heartbeat to keep connections alive
function startHeartbeat() {
  setInterval(() => {
    broadcast({
      type: 'heartbeat',
      peerId: state.localPeerId,
      timestamp: Date.now()
    })
  }, CONFIG.heartbeatInterval)
}

// Disconnect
async function disconnect() {
  if (state.swarm) {
    await state.swarm.destroy()
    state.swarm = null
  }
  state.conns.clear()
  state.isConnected = false
  sendStatus('disconnected', 'Disconnected')
}

// Join room
async function joinRoom(roomName) {
  if (state.isConnected) await disconnect()
  await connect(roomName)
}

// Send message
function sendMessage(text, sender) {
  if (!state.isConnected) return false

  const msg = {
    type: 'message',
    text,
    sender: sender || 'Anonymous',
    peerId: state.localPeerId,
    timestamp: Date.now()
  }

  broadcast(msg)
  state.messages.push(msg)
  return true
}

// Send prediction
function sendPrediction(matchInfo, prediction, sender) {
  if (!state.isConnected) return false

  const msg = {
    type: 'prediction',
    matchInfo,
    prediction,
    sender: sender || 'Anonymous',
    peerId: state.localPeerId,
    timestamp: Date.now()
  }

  broadcast(msg)
  state.predictions.push(msg)
  return true
}

// IPC message handler
process.on('message', async (data) => {
  try {
    const msg = JSON.parse(data.toString())

    switch (msg.type) {
      case 'join-room':
        await joinRoom(msg.roomName)
        break
      case 'send-message':
        sendMessage(msg.text, msg.sender)
        break
      case 'send-prediction':
        sendPrediction(msg.matchInfo, msg.prediction, msg.sender)
        break
      case 'disconnect':
        await disconnect()
        break
      case 'cleanup':
        await disconnect()
        process.exit(0)
        break
    }
  } catch (error) {
    console.error('IPC error:', error)
  }
})

console.log('[P2P Worker] Initialized')
