import React from "react";
import "./HumidityHistory.css";

interface Reading {
  timestamp: string;
  humidity: number | null;
}

interface Props {
  readings: Reading[];
  current: number | null;
}

const HumidityHistory: React.FC<Props> = ({ readings, current }) => {
  const HUM_MIN = 20;
  const HUM_MAX = 80;

  const isHumWarning =
    current !== null && (current < HUM_MIN || current > HUM_MAX);

  const getHumWarningMessage = () => {
    if (current === null) return "";
    if (current < HUM_MIN) return "⚠️ TOO LOW";
    if (current > HUM_MAX) return "⚠️ TOO HIGH";
    return "";
  };

  return (
    <div className="history-list">
      <div
        className={`current-display sensor-card humidity-card ${isHumWarning ? "warning" : ""}`}
      >
        <div className="card-label">
          <span className="label-icon">💧</span>
          <span className="label-text">CURRENT HUMIDITY</span>
        </div>
        <div className="card-value">
          {current !== null ? `${current.toFixed(2)} %` : "N/A"}
        </div>
        {isHumWarning && (
          <div className="warning-badge">{getHumWarningMessage()}</div>
        )}
      </div>
      <h3>Humidity History</h3>
      <ul>
        {readings.map((r, idx) => (
          <li key={idx}>
            <span className="time">{r.timestamp}</span> –
            <span className="hum">
              {" "}
              {r.humidity !== null ? r.humidity.toFixed(1) + " %" : "N/A"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HumidityHistory;
