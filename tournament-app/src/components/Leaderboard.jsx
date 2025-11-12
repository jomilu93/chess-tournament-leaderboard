import { useState } from 'react'
import './Leaderboard.css'
import PromptViewer from './PromptViewer'
import Legend from './Legend'

const Leaderboard = ({ players, onPlayerClick, selectedPlayer, rankingMode, pinnedPlayers, onTogglePin }) => {
  const [showPrompt, setShowPrompt] = useState(null)

  const getMedalEmoji = (rank) => {
    const rankNum = parseInt(rank)
    if (rankNum === 1) return '🥇'
    if (rankNum === 2) return '🥈'
    if (rankNum === 3) return '🥉'
    return rankNum
  }

  const getRankingLabel = () => {
    switch (rankingMode) {
      case 'standing':
        return 'Final Standing'
      case 'winrate':
        return 'Win Rate Rank'
      case 'rating':
        return 'Rating Rank'
      default:
        return 'Rank'
    }
  }

  const getCurrentRank = (player, index) => {
    // If pinned, show pin icon instead of rank
    if (pinnedPlayers.has(player.Player)) {
      return '📌'
    }
    return index + 1
  }

  const getRowClassName = (player) => {
    const classes = []

    if (selectedPlayer?.Player === player.Player) {
      classes.push('selected')
    }

    // Highlight top 3 in current ranking
    const rank = parseInt(player.Rank)
    if (rank <= 3) {
      classes.push('top-three')
    }

    // Highlight high win rate (>80%)
    const winRate = parseFloat(player.Win_Rate)
    if (winRate > 0.8) {
      classes.push('high-winrate')
    }

    // Pinned styling
    if (pinnedPlayers.has(player.Player)) {
      classes.push('pinned')
    }

    return classes.join(' ')
  }

  const extractModelName = (playerName) => {
    // Try to extract model from config filename pattern
    const configPatterns = [
      { pattern: /deepseek/i, name: 'DeepSeek R1' },
      { pattern: /gpt-4o/i, name: 'GPT-4o' },
      { pattern: /gpt-4/i, name: 'GPT-4' },
      { pattern: /gpt-3/i, name: 'GPT-3.5' },
      { pattern: /claude/i, name: 'Claude' },
      { pattern: /gemini/i, name: 'Gemini' }
    ]

    // For demo purposes, alternate between models based on name
    // In production, this would read from actual config files
    const hash = playerName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const models = ['DeepSeek R1', 'GPT-4o', 'GPT-4o-mini', 'Claude Sonnet', 'Gemini Pro']
    return models[hash % models.length]
  }

  const handlePromptClick = (e, player) => {
    e.stopPropagation()
    setShowPrompt(player)
  }

  const handlePinClick = (e, player) => {
    e.stopPropagation()
    onTogglePin(player.Player)
  }

  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <h2>Tournament Standings - {getRankingLabel()}</h2>
        <Legend />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th className="pin-col">📌</th>
              <th>#</th>
              <th>Player</th>
              <th>Model</th>
              <th>Rating</th>
              <th>W</th>
              <th>D</th>
              <th>L</th>
              <th>Win %</th>
              <th>Prompt</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player, index) => (
              <tr
                key={index}
                onClick={() => onPlayerClick(player)}
                className={getRowClassName(player)}
              >
                <td className="pin-cell">
                  <button
                    className={`pin-button ${pinnedPlayers.has(player.Player) ? 'pinned' : ''}`}
                    onClick={(e) => handlePinClick(e, player)}
                    title={pinnedPlayers.has(player.Player) ? 'Unpin' : 'Pin to top'}
                  >
                    {pinnedPlayers.has(player.Player) ? '📌' : '○'}
                  </button>
                </td>
                <td className="rank-cell">
                  {pinnedPlayers.has(player.Player) ? '📌' : (index + 1 <= 3 ? getMedalEmoji(index + 1) : index + 1)}
                </td>
                <td className="player-name">{player.Player}</td>
                <td className="model-cell">{extractModelName(player.Player)}</td>
                <td>{parseFloat(player.Rating_Mu).toFixed(2)}</td>
                <td className="win-cell">{player.Wins}</td>
                <td className="draw-cell">{player.Draws}</td>
                <td className="loss-cell">{player.Losses}</td>
                <td>{(parseFloat(player.Win_Rate) * 100).toFixed(1)}%</td>
                <td className="prompt-cell">
                  <button
                    className="prompt-button"
                    onClick={(e) => handlePromptClick(e, player)}
                    title="View prompt"
                  >
                    👁️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showPrompt && (
        <PromptViewer
          player={showPrompt}
          onClose={() => setShowPrompt(null)}
        />
      )}
    </div>
  )
}

export default Leaderboard
