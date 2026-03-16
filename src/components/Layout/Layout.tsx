import React from "react";
import Sidebar from "../Sidebar/Sidebar";
import "./Layout.css";

interface LayoutProps {
  temperature: number | null;
  humidity: number | null;
  toggleShowHistory: () => void;
  onTemperatureClick: () => void;
  onHumidityClick: () => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({
  temperature,
  humidity,
  toggleShowHistory,
  onTemperatureClick,
  onHumidityClick,
  children,
}) => (
  <div className="app-container">
    <Sidebar
      temperature={temperature}
      humidity={humidity}
      toggleShowHistory={toggleShowHistory}
      onTemperatureClick={onTemperatureClick}
      onHumidityClick={onHumidityClick}
    />
    <div className="main">{children}</div>
  </div>
);

export default Layout;
