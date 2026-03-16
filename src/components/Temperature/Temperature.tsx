import React from "react";
import "./Temperature.css";

interface Props {
  onClick: () => void;
}

const Temperature: React.FC<Props> = ({ onClick }) => (
  <button onClick={onClick} className="sensor-item">
    <div className="sensor-label">Temperature</div>
  </button>
);

export default Temperature;
