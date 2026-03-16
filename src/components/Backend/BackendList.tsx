import React from "react";
import "./BackendList.css";

interface Reading {
  timestamp: string;
  temperature: number | null;
  humidity: number | null;
}

interface Props {
  readings: Reading[];
}

const BackendList: React.FC<Props> = ({ readings }) => {
  return (
    <div className="backend-history-card">
      <div className="history-header">
        <h3>Backend Readings History</h3>
        <span className="record-count">{readings.length} logs</span>
      </div>

      <div className="list-labels">
        <span>Timestamp</span>
        <span>Temperature</span>
        <span>Humidity</span>
      </div>

      <div className="backend-list-container">
        {readings.length > 0 ? (
          readings.map((r, idx) => (
            <div className="backend-row" key={idx}>
              <div className="time-col">
                <span className="time-icon">🕒</span>
                {r.timestamp}
              </div>

              <div className="temp-col">
                🌡️{" "}
                {r.temperature !== null
                  ? `${r.temperature.toFixed(1)}°C`
                  : "N/A"}
              </div>

              <div className="hum-col">
                💧 {r.humidity !== null ? `${r.humidity.toFixed(1)}%` : "N/A"}
              </div>
            </div>
          ))
        ) : (
          <div style={{ padding: "20px", textAlign: "center", color: "#999" }}>
            No data available yet...
          </div>
        )}
      </div>
    </div>
  );
};

export default BackendList;
