# Chess Tournament Leaderboard

A responsive web application for displaying AI chess tournament results with interactive visualizations and detailed player statistics.

## Features

### Core Features
- **Interactive Leaderboard**: Sortable table showing all tournament standings
- **Real-time Search**: Filter players by name instantly
- **Player Details**: Click any player to view detailed statistics and performance breakdown
- **Data Visualizations**: Multiple charts including:
  - Top 10 players by win rate (bar chart)
  - Game outcomes distribution (pie chart)
  - Rating vs win rate correlation (scatter plot)
  - Rating distribution across all players (line chart)

### Additional Features
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Interactive Sorting**: Click column headers to sort by any metric
- **Visual Indicators**: Medal emojis for top 3 players
- **Color-coded Stats**: Wins (green), Draws (yellow), Losses (red)
- **Performance Metrics**: TrueSkill rating system with uncertainty values

## Tech Stack

- **React** - UI framework
- **Vite** - Build tool and dev server
- **Recharts** - Data visualization library
- **CSS3** - Modern styling with responsive grid layouts

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the tournament-app directory:
```bash
cd tournament-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to:
```
http://localhost:5173
```

### Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist/` directory.

To preview the production build:
```bash
npm run preview
```

## Project Structure

```
tournament-app/
├── public/
│   └── data/
│       ├── final_standings.csv
│       └── prompt_collection/
├── src/
│   ├── components/
│   │   ├── Leaderboard.jsx
│   │   ├── Leaderboard.css
│   │   ├── Statistics.jsx
│   │   ├── Statistics.css
│   │   ├── PlayerDetails.jsx
│   │   └── PlayerDetails.css
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── package.json
└── README.md
```

## Data Structure

The application reads from `final_standings.csv` which contains:
- **Rank**: Tournament ranking
- **Player**: Player username
- **Rating_Mu**: TrueSkill rating (skill estimate)
- **Rating_Sigma**: TrueSkill uncertainty
- **Wins**: Number of wins
- **Draws**: Number of draws
- **Losses**: Number of losses
- **Games**: Total games played
- **Win_Rate**: Win percentage (0-1)

## Features Breakdown

### Leaderboard Component
- Displays all players in a sortable table
- Click any column header to sort
- Search functionality to filter players
- Click a player row to view detailed stats
- Responsive table design with horizontal scroll on mobile

### Statistics Component
- Summary cards showing total players, games, and average win rate
- Top 10 players bar chart
- Game outcomes pie chart
- Rating vs win rate scatter plot
- Rating distribution line chart

### Player Details Component
- Selected player's complete statistics
- Visual progress bars for W/D/L record
- Performance distribution pie chart
- Rating explanation and TrueSkill system info
- Smooth animations when switching players

## Responsive Design

The application is fully responsive with breakpoints at:
- **Desktop**: > 1024px (two-column layout)
- **Tablet**: 768px - 1024px (single column layout)
- **Mobile**: < 768px (optimized for small screens)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License

## Author

Built with Claude Code for the Prompt Chess Game Tournament
