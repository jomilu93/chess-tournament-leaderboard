import { useState, useEffect } from 'react'
import './App.css'
import Leaderboard from './components/Leaderboard'
import Statistics from './components/Statistics'
import PlayerDetails from './components/PlayerDetails'

function App() {
  const [players, setPlayers] = useState([])
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [rankingMode, setRankingMode] = useState('standing') // 'standing', 'winrate', 'rating'
  const [pinnedPlayers, setPinnedPlayers] = useState(new Set())

  useEffect(() => {
    loadTournamentData()
  }, [])

  const loadTournamentData = async () => {
    try {
      const response = await fetch('/data/final_standings.csv')
      const text = await response.text()
      const lines = text.split('\n').filter(line => line.trim())
      const headers = lines[0].split(',')

      const playerData = lines.slice(1).map(line => {
        const values = line.split(',')
        return headers.reduce((obj, header, index) => {
          obj[header] = values[index]
          return obj
        }, {})
      })

      // Load player models from config files
      const playersWithModels = await Promise.all(
        playerData.map(async (player) => {
          try {
            const configResponse = await fetch(`/data/prompt_collection/`)
            // We'll try to match the player name in the filename
            player.model = 'Loading...'
            player.configFile = null
            return player
          } catch {
            return player
          }
        })
      )

      setPlayers(playersWithModels)
      setLoading(false)
    } catch (error) {
      console.error('Error loading data:', error)
      setLoading(false)
    }
  }

  const togglePinPlayer = (playerName) => {
    setPinnedPlayers(prev => {
      const newSet = new Set(prev)
      if (newSet.has(playerName)) {
        newSet.delete(playerName)
      } else {
        newSet.add(playerName)
      }
      return newSet
    })
  }

  const filteredPlayers = players.filter(player =>
    player.Player?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Sort based on ranking mode
  const getSortedPlayers = () => {
    let sorted = [...filteredPlayers]

    switch (rankingMode) {
      case 'standing':
        sorted.sort((a, b) => parseInt(a.Rank) - parseInt(b.Rank))
        break
      case 'winrate':
        sorted.sort((a, b) => parseFloat(b.Win_Rate) - parseFloat(a.Win_Rate))
        break
      case 'rating':
        sorted.sort((a, b) => parseFloat(b.Rating_Mu) - parseFloat(a.Rating_Mu))
        break
      default:
        break
    }

    // Separate pinned and unpinned
    const pinned = sorted.filter(p => pinnedPlayers.has(p.Player))
    const unpinned = sorted.filter(p => !pinnedPlayers.has(p.Player))

    return [...pinned, ...unpinned]
  }

  const sortedPlayers = getSortedPlayers()

  if (loading) {
    return <div className="loading">Loading tournament data...</div>
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Chess Tournament Leaderboard</h1>
        <p>Prompt-Based AI Chess Game Results</p>
      </header>

      <div className="controls-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="ranking-modes-container">
          <label className="ranking-label">Rank By:</label>
          <div className="ranking-modes">
            <button
              className={rankingMode === 'standing' ? 'active' : ''}
              onClick={() => setRankingMode('standing')}
              title="Sort by original tournament standing"
            >
              Final Standing
            </button>
            <button
              className={rankingMode === 'winrate' ? 'active' : ''}
              onClick={() => setRankingMode('winrate')}
              title="Sort by win rate percentage"
            >
              Win Rate
            </button>
            <button
              className={rankingMode === 'rating' ? 'active' : ''}
              onClick={() => setRankingMode('rating')}
              title="Sort by TrueSkill Mu rating"
            >
              Mu Rating
            </button>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="left-panel">
          <Leaderboard
            players={sortedPlayers}
            onPlayerClick={setSelectedPlayer}
            selectedPlayer={selectedPlayer}
            rankingMode={rankingMode}
            pinnedPlayers={pinnedPlayers}
            onTogglePin={togglePinPlayer}
          />
        </div>

        <div className="right-panel">
          {selectedPlayer ? (
            <PlayerDetails player={selectedPlayer} />
          ) : (
            <Statistics players={players} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
