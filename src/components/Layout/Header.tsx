import React, { useState, useEffect } from "react";
import "./Header.css";

interface HeaderProps {
  isConnected?: boolean;
}

const Header: React.FC<HeaderProps> = ({ isConnected = true }) => {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
      );
      setCurrentDate(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      );
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          <div className="logo-icon">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="header-title-group">
            <h1 className="app-title">Arduino Sensor Dashboard</h1>
            <p className="header-subtitle">
              IoT Environmental Monitoring System
            </p>
          </div>
        </div>

        <div className="header-right">
          <div className="connection-status">
            <span
              className={`status-dot ${isConnected ? "connected" : "disconnected"}`}
            ></span>
            <span className="status-text">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>

          <div className="datetime-display">
            <div className="time-display">{currentTime}</div>
            <div className="date-display">{currentDate}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
