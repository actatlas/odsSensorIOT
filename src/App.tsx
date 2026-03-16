import { useState, useEffect } from "react";
import "./App.css";
import Layout from "./components/Layout/Layout";
import Header from "./components/Layout/Header";
import Dashboard from "./components/Dashboard/Dashboard";
import BackendList from "./components/Backend/BackendList";
import TemperatureHistory from "./components/TemperatureHistory/TemperatureHistory";
import HumidityHistory from "./components/HumidityHistory/HumidityHistory";

// Define an interface for your sensor data structure for type safety
interface SensorData {
  temperature: number | null;
  humidity: number | null;
  status: string;
  sensorState: "ON" | "OFF" | "UNKNOWN";
}

// IMPORTANT: Make sure this matches your backend server's address and port
const API_BASE_URL = "http://localhost:3001/api";

function App() {
  // Use the SensorData interface for useState
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: null,
    humidity: null,
    status: "Loading...",
    sensorState: "UNKNOWN",
  });
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  // maintain history of readings for backend display
  const [readings, setReadings] = useState<
    Array<{
      timestamp: string;
      temperature: number | null;
      humidity: number | null;
    }>
  >([]);

  // state for view mode
  const [viewMode, setViewMode] = useState<
    "default" | "temperature" | "humidity" | "history"
  >("default");

  // Function to fetch sensor data from the backend
  const fetchSensorData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/sensor-data`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: SensorData = await response.json(); // Type assertion for incoming data
      setSensorData(data);
      setError(null);
      setIsConnected(true);
      // append to history list
      setReadings((prev) => [
        ...prev,
        {
          timestamp: new Date().toLocaleTimeString(),
          temperature: data.temperature,
          humidity: data.humidity,
        },
      ]);
    } catch (err: any) {
      // Use 'any' or check 'err instanceof Error' for type safety
      console.error("Failed to fetch sensor data:", err);
      setError(
        `Failed to connect to backend or fetch data: ${err.message || err}`,
      );
      setSensorData((prev) => ({ ...prev, status: "Disconnected/Error" })); // Update status without resetting existing data
      setIsConnected(false);
    }
  };

  // Function to send control commands (ON/OFF) to the backend
  const sendCommand = async (command: "ON" | "OFF") => {
    try {
      const response = await fetch(`${API_BASE_URL}/control`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ command }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setSensorData((prev) => ({
        ...prev,
        status: result.message || `Command ${command} sent.`,
      }));
      if (result.success) {
        setSensorData((prev) => ({ ...prev, sensorState: command })); // Optimistically update state
      }
    } catch (err: any) {
      console.error(`Failed to send ${command} command:`, err);
      setError(`Failed to send command: ${err.message || err}`);
    }
  };

  // Use useEffect to fetch data initially and then every 2 seconds
  useEffect(() => {
    fetchSensorData(); // Fetch immediately on component mount

    const intervalId = setInterval(fetchSensorData, 180000); // Fetch every 2 seconds

    // Cleanup function to clear the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, []); // Empty dependency array means this runs once on mount and cleanup on unmount

  return (
    <Layout
      temperature={sensorData.temperature}
      humidity={sensorData.humidity}
      toggleShowHistory={() => setViewMode("history")}
      onTemperatureClick={() => setViewMode("temperature")}
      onHumidityClick={() => setViewMode("humidity")}
    >
      <Header isConnected={isConnected} />

      {viewMode === "default" && (
        <>
          <Dashboard
            temperature={sensorData.temperature}
            humidity={sensorData.humidity}
            lastTimestamp={
              readings.length > 0 ? readings[readings.length - 1].timestamp : ""
            }
          />

          <div className="status-section">
            <p>
              <strong>Status:</strong>
              <span className={error ? "error" : ""}>
                {error ? error : sensorData.status}
              </span>
            </p>
            <p>
              <strong>Sensor State:</strong>
              <span
                style={{
                  background:
                    sensorData.sensorState === "ON"
                      ? "rgba(16, 185, 129, 0.1)"
                      : sensorData.sensorState === "OFF"
                        ? "rgba(239, 68, 68, 0.1)"
                        : "rgba(245, 158, 11, 0.1)",
                  color:
                    sensorData.sensorState === "ON"
                      ? "#10b981"
                      : sensorData.sensorState === "OFF"
                        ? "#ef4444"
                        : "#f59e0b",
                }}
              >
                {sensorData.sensorState}
              </span>
            </p>
          </div>

          <div className="control-section">
            <button
              onClick={() => sendCommand("ON")}
              disabled={sensorData.sensorState === "ON"}
              className="button button-on"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              ON
            </button>
            <button
              onClick={() => sendCommand("OFF")}
              disabled={sensorData.sensorState === "OFF"}
              className="button button-off"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              OFF
            </button>
          </div>
        </>
      )}

      {viewMode === "temperature" && (
        <>
          <button onClick={() => setViewMode("default")} className="button">
            ← Back to Dashboard
          </button>
          <TemperatureHistory
            readings={readings.map((r) => ({
              timestamp: r.timestamp,
              temperature: r.temperature,
            }))}
            current={sensorData.temperature}
          />
        </>
      )}

      {viewMode === "humidity" && (
        <>
          <button onClick={() => setViewMode("default")} className="button">
            ← Back to Dashboard
          </button>
          <HumidityHistory
            readings={readings.map((r) => ({
              timestamp: r.timestamp,
              humidity: r.humidity,
            }))}
            current={sensorData.humidity}
          />
        </>
      )}

      {viewMode === "history" && (
        <>
          <button onClick={() => setViewMode("default")} className="button">
            ← Back to Dashboard
          </button>
          <BackendList readings={readings} />
        </>
      )}

      {/* Optional: Display backend connection status */}
      <div className="footer">
        <p>Backend API: {API_BASE_URL}</p>
      </div>
    </Layout>
  );
}

// styles moved to App.css

export default App;
