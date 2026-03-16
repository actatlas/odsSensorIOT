import React from "react";
import "./TemperatureHistory.css";

interface Reading {
  timestamp: string;
  temperature: number | null;
}

interface Props {
  readings: Reading[];
  current: number | null;
}

const TemperatureHistory: React.FC<Props> = ({ readings, current }) => {
  const TEMP_MIN = 10;
  const TEMP_MAX = 35;

  const isTempWarning =
    current !== null && (current < TEMP_MIN || current > TEMP_MAX);

  const getTempWarningMessage = () => {
    if (current === null) return "";
    if (current < TEMP_MIN) return "⚠️ TOO LOW";
    if (current > TEMP_MAX) return "⚠️ TOO HIGH";
    return "";
  };

  return (
    <div className="history-list">
      <div
        className={`current-display sensor-card temperature-card ${isTempWarning ? "warning" : ""}`}
      >
        <div className="card-label">
          <span className="label-icon">🌡️</span>
          <span className="label-text">CURRENT TEMPERATURE</span>
        </div>
        <div className="card-value">
          {current !== null ? `${current.toFixed(2)} °C` : "N/A"}
        </div>
        {isTempWarning && (
          <div className="warning-badge">{getTempWarningMessage()}</div>
        )}
      </div>
      <h3>Temperature History</h3>
      <ul>
        {readings.map((r, idx) => (
          <li key={idx}>
            <span className="time">{r.timestamp}</span> –
            <span className="temp">
              {" "}
              {r.temperature !== null
                ? r.temperature.toFixed(1) + " °C"
                : "N/A"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TemperatureHistory;
