import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import './PlayerDetails.css'

const COLORS = ['#4CAF50', '#FFC107', '#F44336']

const PlayerDetails = ({ player }) => {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPlayerConfig()
  }, [player])

  const loadPlayerConfig = async () => {
    setLoading(true)
    try {
      // Try to find the player's config file
      const response = await fetch(`/data/prompt_collection/`)
      if (response.ok) {
        // Try common naming patterns
        const patterns = [
          `${player.Player.toLowerCase()}_*_config*.yml`,
          `${player.Player.toLowerCase()}_*_Config*.yml`
        ]

        // For now, we'll just show the data we have
        setConfig(null)
      }
    } catch (error) {
      console.error('Error loading config:', error)
    }
    setLoading(false)
  }

  const gameData = [
    { name: 'Wins', value: parseInt(player.Wins) },
    { name: 'Draws', value: parseInt(player.Draws) },
    { name: 'Losses', value: parseInt(player.Losses) }
  ]

  const winRate = (parseFloat(player.Win_Rate) * 100).toFixed(1)
  const rating = parseFloat(player.Rating_Mu).toFixed(2)
  const sigma = parseFloat(player.Rating_Sigma).toFixed(2)

  return (
    <div className="player-details">
      <div className="player-header">
        <h2>{player.Player}</h2>
        <div className="rank-badge">Rank #{player.Rank}</div>
      </div>

      <div className="player-stats-grid">
        <div className="stat-box">
          <label>Rating (μ)</label>
          <div className="stat-value">{rating}</div>
        </div>
        <div className="stat-box">
          <label>Uncertainty (σ)</label>
          <div className="stat-value">{sigma}</div>
        </div>
        <div className="stat-box">
          <label>Win Rate</label>
          <div className="stat-value">{winRate}%</div>
        </div>
        <div className="stat-box">
          <label>Games Played</label>
          <div className="stat-value">{player.Games}</div>
        </div>
      </div>

      <div className="record-section">
        <h3>Game Record</h3>
        <div className="record-bars">
          <div className="record-item">
            <span className="record-label">Wins</span>
            <div className="record-bar-container">
              <div
                className="record-bar wins"
                style={{ width: `${(parseInt(player.Wins) / parseInt(player.Games)) * 100}%` }}
              >
                {player.Wins}
              </div>
            </div>
          </div>
          <div className="record-item">
            <span className="record-label">Draws</span>
            <div className="record-bar-container">
              <div
                className="record-bar draws"
                style={{ width: `${(parseInt(player.Draws) / parseInt(player.Games)) * 100}%` }}
              >
                {player.Draws}
              </div>
            </div>
          </div>
          <div className="record-item">
            <span className="record-label">Losses</span>
            <div className="record-bar-container">
              <div
                className="record-bar losses"
                style={{ width: `${(parseInt(player.Losses) / parseInt(player.Games)) * 100}%` }}
              >
                {player.Losses}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="chart-section">
        <h3>Performance Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={gameData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {gameData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="rating-explanation">
        <h4>About the Rating System</h4>
        <p>
          This tournament uses the TrueSkill rating system. The rating (μ) represents
          the estimated skill level, while the uncertainty (σ) indicates confidence in that estimate.
          Lower uncertainty means more reliable rating.
        </p>
      </div>
    </div>
  )
}

export default PlayerDetails
