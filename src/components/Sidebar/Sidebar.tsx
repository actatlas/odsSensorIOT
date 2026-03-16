import React from "react";
import "./Sidebar.css";

interface SidebarProps {
  temperature: number | null;
  humidity: number | null;
  toggleShowHistory: () => void;
  onTemperatureClick: () => void;
  onHumidityClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  temperature,
  humidity,
  toggleShowHistory,
  onTemperatureClick,
  onHumidityClick,
}) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Sensor Readings</h2>
        <p className="sidebar-subtitle">Live Data</p>
      </div>

      <div className="sidebar-sensors">
        <button
          onClick={onTemperatureClick}
          className="sensor-item temperature-item"
        >
          <div className="sensor-icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
            </svg>
          </div>
          <div className="sensor-info">
            <span className="sensor-label">Temperature</span>
            <span className="sensor-value">
              {temperature !== null ? `${temperature.toFixed(1)}°C` : "--"}
            </span>
          </div>
          <div className="sensor-arrow">›</div>
        </button>

        <button onClick={onHumidityClick} className="sensor-item humidity-item">
          <div className="sensor-icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <div className="sensor-info">
            <span className="sensor-label">Humidity</span>
            <span className="sensor-value">
              {humidity !== null ? `${humidity.toFixed(1)}%` : "--"}
            </span>
          </div>
          <div className="sensor-arrow">›</div>
        </button>
      </div>

      <div className="sidebar-actions">
        <button onClick={toggleShowHistory} className="toggle-button">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12,6 12,12 16,14" />
          </svg>
          <span>Show History</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="footer-info">
          <span className="footer-label">Refresh Rate</span>
          <span className="footer-value">2 seconds</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
