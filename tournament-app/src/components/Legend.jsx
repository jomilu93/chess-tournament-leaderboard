import './Legend.css'

const Legend = () => {
  return (
    <div className="legend">
      <div className="legend-items">
        <div className="legend-item">
          <div className="legend-box top-three"></div>
          <span>Top 3</span>
        </div>
        <div className="legend-item">
          <div className="legend-box high-winrate"></div>
          <span>Win &gt; 80%</span>
        </div>
        <div className="legend-item">
          <div className="legend-box pinned"></div>
          <span>Pinned</span>
        </div>
        <div className="legend-item">
          <div className="legend-icon">📌</div>
          <span>Pin</span>
        </div>
        <div className="legend-item">
          <div className="legend-icon">👁️</div>
          <span>View Prompt</span>
        </div>
      </div>
    </div>
  )
}

export default Legend
