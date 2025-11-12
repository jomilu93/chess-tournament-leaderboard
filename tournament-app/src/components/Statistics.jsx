import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, ScatterChart, Scatter, LineChart, Line } from 'recharts'
import './Statistics.css'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7c7c']

const Statistics = ({ players }) => {
  // Top 10 players by win rate
  const topPlayers = [...players]
    .sort((a, b) => parseFloat(b.Win_Rate) - parseFloat(a.Win_Rate))
    .slice(0, 10)
    .map(p => ({
      name: p.Player,
      winRate: (parseFloat(p.Win_Rate) * 100).toFixed(1),
      rating: parseFloat(p.Rating_Mu).toFixed(2)
    }))

  // Win/Draw/Loss distribution
  const gameOutcomes = {
    totalWins: players.reduce((sum, p) => sum + parseInt(p.Wins), 0),
    totalDraws: players.reduce((sum, p) => sum + parseInt(p.Draws), 0),
    totalLosses: players.reduce((sum, p) => sum + parseInt(p.Losses), 0)
  }

  const outcomeData = [
    { name: 'Wins', value: gameOutcomes.totalWins },
    { name: 'Draws', value: gameOutcomes.totalDraws },
    { name: 'Losses', value: gameOutcomes.totalLosses }
  ]

  // Rating distribution
  const ratingDistribution = players.map(p => ({
    name: p.Player,
    rating: parseFloat(p.Rating_Mu),
    winRate: parseFloat(p.Win_Rate) * 100
  }))

  // Games played distribution
  const gamesData = players
    .reduce((acc, p) => {
      const games = parseInt(p.Games)
      const existing = acc.find(item => item.games === games)
      if (existing) {
        existing.count++
      } else {
        acc.push({ games, count: 1 })
      }
      return acc
    }, [])
    .sort((a, b) => a.games - b.games)

  return (
    <div className="statistics">
      <h2>Tournament Statistics</h2>

      <div className="stat-cards">
        <div className="stat-card">
          <h3>Total Players</h3>
          <p className="stat-number">{players.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Games</h3>
          <p className="stat-number">{players.reduce((sum, p) => sum + parseInt(p.Games), 0) / 2}</p>
        </div>
        <div className="stat-card">
          <h3>Avg Win Rate</h3>
          <p className="stat-number">
            {(players.reduce((sum, p) => sum + parseFloat(p.Win_Rate), 0) / players.length * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="chart-container">
        <h3>Top 10 Players by Win Rate</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topPlayers}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="winRate" fill="#8884d8" name="Win Rate %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-row">
        <div className="chart-container half">
          <h3>Game Outcomes Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={outcomeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {outcomeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container half">
          <h3>Rating vs Win Rate</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid />
              <XAxis type="number" dataKey="rating" name="Rating" />
              <YAxis type="number" dataKey="winRate" name="Win Rate %" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="Players" data={ratingDistribution} fill="#8884d8" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="chart-container">
        <h3>Rating Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={players.map(p => ({
            player: p.Player,
            rating: parseFloat(p.Rating_Mu)
          })).sort((a, b) => b.rating - a.rating)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="player" hide />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="rating" stroke="#8884d8" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Statistics
