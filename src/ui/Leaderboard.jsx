
import { getScores } from "../utils/leaderboard"

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "--"

  return `${seconds.toFixed(2)}s`
}

export default function Leaderboard({ onBack }) {
  const scores = getScores()

  return (
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <h2>🏆 Fastest Runners</h2>

        <p style={subtitleStyle}>
          Complete the challenge in the shortest time.
        </p>

        {scores.length === 0 ? (
          <p style={emptyStyle}>
            No successful runs yet. Be the first!
          </p>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={cellStyle}>#</th>
                <th style={cellStyle}>Name</th>
                <th style={cellStyle}>Time</th>
                <th style={cellStyle}>XP</th>
              </tr>
            </thead>

            <tbody>
              {scores.map((entry, index) => (
                <tr key={entry.id}>
                  <td style={cellStyle}>{index + 1}</td>
                  <td style={cellStyle}>{entry.name}</td>
                  <td style={{ ...cellStyle, color: "#8effb0" }}>
                    {formatTime(entry.completionTime)}
                  </td>
                  <td style={cellStyle}>{entry.xp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <button onClick={onBack} style={buttonStyle}>
          Back
        </button>
      </div>
    </div>
  )
}

const overlayStyle = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "rgba(5, 10, 25, 0.85)",
  zIndex: 40,
  fontFamily: "Arial, sans-serif"
}

const panelStyle = {
  width: "min(90%, 550px)",
  padding: "30px",
  borderRadius: "18px",
  color: "white",
  textAlign: "center",
  background: "rgba(15, 22, 45, 0.98)",
  border: "1px solid rgba(255,255,255,0.18)"
}

const subtitleStyle = {
  color: "#aeb9d0",
  fontSize: "14px",
  marginBottom: "25px"
}

const emptyStyle = {
  padding: "30px 10px",
  color: "#aeb9d0"
}

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginBottom: "25px"
}

const cellStyle = {
  padding: "13px 8px",
  borderBottom: "1px solid rgba(255,255,255,0.12)",
  textAlign: "center"
}

const buttonStyle = {
  padding: "11px 25px",
  border: "none",
  borderRadius: "8px",
  background: "#43c979",
  color: "#082416",
  fontSize: "15px",
  fontWeight: "bold",
  cursor: "pointer"
}
