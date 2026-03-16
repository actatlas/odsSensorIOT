import React from "react";
import "./Dashboard.css";

interface Props {
  temperature: number | null;
  humidity: number | null;
  lastTimestamp: string;
}

const Dashboard: React.FC<Props> = ({
  temperature,
  humidity,
  lastTimestamp,
}) => {
  // Warning thresholds
  const TEMP_MIN = 10;
  const TEMP_MAX = 35;
  const HUM_MIN = 20;
  const HUM_MAX = 80;

  // Check if values are in warning range
  const isTempWarning =
    temperature !== null && (temperature < TEMP_MIN || temperature > TEMP_MAX);
  const isHumWarning =
    humidity !== null && (humidity < HUM_MIN || humidity > HUM_MAX);

  // Calculate gauge percentage (0-100)
  const getTempGaugePercent = () => {
    if (temperature === null) return 50;
    const percent = ((temperature - 0) / 50) * 100;
    return Math.min(Math.max(percent, 0), 100);
  };

  const getHumGaugePercent = () => {
    if (humidity === null) return 50;
    const percent = ((humidity - 0) / 100) * 100;
    return Math.min(Math.max(percent, 0), 100);
  };

  const getTempWarningMessage = () => {
    if (temperature === null) return "";
    if (temperature < TEMP_MIN) return "⚠️ TOO LOW";
    if (temperature > TEMP_MAX) return "⚠️ TOO HIGH";
    return "";
  };

  const getHumWarningMessage = () => {
    if (humidity === null) return "";
    if (humidity < HUM_MIN) return "⚠️ TOO LOW";
    if (humidity > HUM_MAX) return "⚠️ TOO HIGH";
    return "";
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        {/* ADDED BRAND NAME HERE */}
        <div className="brand-tag">ATING AND FRIENDS</div>

        <h1 className="dashboard-title">Sensor Dashboard</h1>
        <div className="dashboard-subtitle">
          Real-time environmental monitoring
        </div>
      </div>

      <div className="sensor-cards">
        {/* Temperature Card */}
        <div
          className={`sensor-card temperature-card ${
            isTempWarning ? "warning" : ""
          }`}
        >
          <div className="card-glow temperature-glow"></div>
          <div className="card-header">
            <span className="label-icon">🌡️</span>
            <span className="label-text">Temperature</span>
          </div>

          <div className="card-value-container">
            <div className="card-value">
              {temperature !== null ? `${temperature.toFixed(1)}°` : "--"}
            </div>
            <div className="card-unit">Celsius</div>
          </div>

          {/* Mini Gauge */}
          <div className="mini-gauge">
            <div className="gauge-track">
              <div
                className="gauge-fill temperature-gauge-fill"
                style={{ width: `${getTempGaugePercent()}%` }}
              ></div>
            </div>
            <div className="gauge-labels">
              <span>0°</span>
              <span>50°</span>
            </div>
          </div>

          {isTempWarning && (
            <div className="warning-badge">{getTempWarningMessage()}</div>
          )}

          <div className="card-footer">
            <span className="threshold-info">
              Threshold: {TEMP_MIN}° - {TEMP_MAX}°
            </span>
            <span className="card-timestamp">
              {lastTimestamp || "Waiting..."}
            </span>
          </div>
        </div>

        {/* Humidity Card */}
        <div
          className={`sensor-card humidity-card ${isHumWarning ? "warning" : ""}`}
        >
          <div className="card-glow humidity-glow"></div>
          <div className="card-header">
            <span className="label-icon">💧</span>
            <span className="label-text">Humidity</span>
          </div>

          <div className="card-value-container">
            <div className="card-value">
              {humidity !== null ? `${humidity.toFixed(1)}` : "--"}
            </div>
            <div className="card-unit">Percent</div>
          </div>

          {/* Mini Gauge */}
          <div className="mini-gauge">
            <div className="gauge-track">
              <div
                className="gauge-fill humidity-gauge-fill"
                style={{ width: `${getHumGaugePercent()}%` }}
              ></div>
            </div>
            <div className="gauge-labels">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {isHumWarning && (
            <div className="warning-badge">{getHumWarningMessage()}</div>
          )}

          <div className="card-footer">
            <span className="threshold-info">
              Threshold: {HUM_MIN}% - {HUM_MAX}%
            </span>
            <span className="card-timestamp">
              {lastTimestamp || "Waiting..."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
