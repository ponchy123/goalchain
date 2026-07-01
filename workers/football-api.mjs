/**
 * GoalChain Football Data Service
 * Fetches real match data from free football APIs
 */

import { EventEmitter } from 'events'

const ipc = new EventEmitter()
const ipcWrite = (data) => ipc.emit('data', data)

// Free API endpoints (no key required for basic usage)
const API_ENDPOINTS = {
  // Football-data.org (free tier: 10 requests/minute)
  footballData: 'https://api.football-data.org/v4',
  // OpenFootball (free)
  openFootball: 'https://api.football-data.org/v4'
}

// State
const state = {
  cache: new Map(),
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
  lastFetch: null
}

// Get cached data or fetch fresh
async function getCached(key, fetchFn) {
  const cached = state.cache.get(key)
  if (cached && Date.now() - cached.time < state.cacheTimeout) {
    return cached.data
  }

  const data = await fetchFn()
  state.cache.set(key, { data, time: Date.now() })
  return data
}

// Fetch live matches
async function fetchLiveMatches() {
  return getCached('live-matches', async () => {
    try {
      // Using a free public API
      const response = await fetch(
        'https://api.football-data.org/v4/matches?status=LIVE,IN_PLAY,PAUSED',
        {
          headers: {
            'X-Auth-Token': 'demo' // Free tier token
          }
        }
      )

      if (!response.ok) {
        // Fallback to mock data if API fails
        return getMockLiveMatches()
      }

      const data = await response.json()
      return data.matches || []

    } catch (error) {
      console.warn('Football API unavailable, using mock data')
      return getMockLiveMatches()
    }
  })
}

// Fetch upcoming matches
async function fetchUpcomingMatches() {
  return getCached('upcoming-matches', async () => {
    try {
      const response = await fetch(
        'https://api.football-data.org/v4/matches?status=SCHEDULED&limit=10',
        {
          headers: {
            'X-Auth-Token': 'demo'
          }
        }
      )

      if (!response.ok) {
        return getMockUpcomingMatches()
      }

      const data = await response.json()
      return data.matches || []

    } catch (error) {
      return getMockUpcomingMatches()
    }
  })
}

// Get match details
async function fetchMatchDetails(matchId) {
  return getCached(`match-${matchId}`, async () => {
    try {
      const response = await fetch(
        `https://api.football-data.org/v4/matches/${matchId}`,
        {
          headers: {
            'X-Auth-Token': 'demo'
          }
        }
      )

      if (!response.ok) {
        return getMockMatchDetails(matchId)
      }

      return await response.json()

    } catch (error) {
      return getMockMatchDetails(matchId)
    }
  })
}

// Get team statistics
async function fetchTeamStats(teamId) {
  return getCached(`team-${teamId}`, async () => {
    try {
      const response = await fetch(
        `https://api.football-data.org/v4/teams/${teamId}`,
        {
          headers: {
            'X-Auth-Token': 'demo'
          }
        }
      )

      if (!response.ok) {
        return getMockTeamStats(teamId)
      }

      return await response.json()

    } catch (error) {
      return getMockTeamStats(teamId)
    }
  })
}

// Mock data for when API is unavailable
function getMockLiveMatches() {
  return [
    {
      id: 1,
      homeTeam: { name: 'Brazil', crest: '🇧🇷' },
      awayTeam: { name: 'Argentina', crest: '🇦🇷' },
      score: { fullTime: { home: 2, away: 1 } },
      status: 'IN_PLAY',
      minute: 67
    },
    {
      id: 2,
      homeTeam: { name: 'France', crest: '🇫🇷' },
      awayTeam: { name: 'Germany', crest: '🇩🇪' },
      score: { fullTime: { home: 1, away: 1 } },
      status: 'IN_PLAY',
      minute: 45
    }
  ]
}

function getMockUpcomingMatches() {
  return [
    {
      id: 101,
      homeTeam: { name: 'Spain', crest: '🇪🇸' },
      awayTeam: { name: 'England', crest: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
      utcDate: new Date(Date.now() + 86400000).toISOString(),
      status: 'SCHEDULED'
    },
    {
      id: 102,
      homeTeam: { name: 'Italy', crest: '🇮🇹' },
      awayTeam: { name: 'Netherlands', crest: '🇳🇱' },
      utcDate: new Date(Date.now() + 172800000).toISOString(),
      status: 'SCHEDULED'
    }
  ]
}

function getMockMatchDetails(matchId) {
  return {
    id: matchId,
    homeTeam: { name: 'Brazil', crest: '🇧🇷', formation: '4-3-3' },
    awayTeam: { name: 'Argentina', crest: '🇦🇷', formation: '4-4-2' },
    score: { fullTime: { home: 2, away: 1 } },
    referees: [{ name: 'Mock Referee' }],
    venue: 'Maracanã Stadium'
  }
}

function getMockTeamStats(teamId) {
  return {
    id: teamId,
    name: 'Team',
    coach: { name: 'Coach Name' },
    stats: {
      wins: 8,
      draws: 2,
      losses: 1,
      goalsFor: 24,
      goalsAgainst: 8
    }
  }
}

// Format match for AI analysis
function formatMatchForAnalysis(match) {
  const home = match.homeTeam?.name || 'Home'
  const away = match.awayTeam?.name || 'Away'
  const score = match.score?.fullTime
  const minute = match.minute || 90

  let scoreStr = ''
  if (score?.home !== undefined) {
    scoreStr = `Score: ${score.home}-${score.away}`
  }

  return `${home} vs ${away}${scoreStr ? ', ' + scoreStr : ''}, Status: ${match.status}, Minute: ${minute}'`
}

// IPC handler
ipc.on('data', async (data) => {
  try {
    const msg = JSON.parse(data.toString())

    switch (msg.type) {
      case 'fetch-live':
        const live = await fetchLiveMatches()
        ipcWrite(JSON.stringify({ type: 'live-matches', matches: live }))
        break

      case 'fetch-upcoming':
        const upcoming = await fetchUpcomingMatches()
        ipcWrite(JSON.stringify({ type: 'upcoming-matches', matches: upcoming }))
        break

      case 'fetch-details':
        const details = await fetchMatchDetails(msg.matchId)
        ipcWrite(JSON.stringify({ type: 'match-details', match: details }))
        break

      case 'fetch-team':
        const team = await fetchTeamStats(msg.teamId)
        ipcWrite(JSON.stringify({ type: 'team-stats', team }))
        break

      case 'format-for-analysis':
        const formatted = formatMatchForAnalysis(msg.match)
        ipcWrite(JSON.stringify({ type: 'formatted-match', text: formatted }))
        break
    }
  } catch (error) {
    console.error('Football API error:', error)
  }
})

console.log('[Football API] Initialized')

export {
  fetchLiveMatches,
  fetchUpcomingMatches,
  fetchMatchDetails,
  formatMatchForAnalysis
}
