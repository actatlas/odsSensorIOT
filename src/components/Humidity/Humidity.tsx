import React from "react";
import "./Humidity.css";

interface Props {
  onClick: () => void;
}

const Humidity: React.FC<Props> = ({ onClick }) => (
  <button onClick={onClick} className="sensor-item">
    <div className="sensor-label">Humidity</div>
  </button>
);

export default Humidity;
