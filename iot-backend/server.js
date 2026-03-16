// IoT Sensor Backend with Arduino Support
const express = require('express');
const cors = require('cors');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const {
  initializeDatabase,
  insertReading,
  insertControl,
  getLatestReading,
  getReadings,
  getAllReadings,
  getReadingsCount
} = require('./database');

const app = express();
app.use(express.json());
app.use(cors());

// Arduino Serial Communication Setup
let arduinoPort = null;
let parser = null;
let isArduinoConnected = false;
let currentSensorData = {
  temperature: null,
  humidity: null,
  status: 'Disconnected',
  sensorState: 'UNKNOWN'
};

// Initialize Arduino connection
const initializeArduino = async () => {
  try {
    const ports = await SerialPort.list();
    const arduinoPortInfo = ports.find(port =>
      port.manufacturer && port.manufacturer.includes('Arduino')
    ) || ports.find(port =>
      port.path.includes('COM') &&
      port.manufacturer &&
      !port.manufacturer.includes('Standard')
    );

    if (arduinoPortInfo) {
      arduinoPort = new SerialPort({
        path: arduinoPortInfo.path,
        baudRate: 9600,
        autoOpen: false
      });

      parser = arduinoPort.pipe(new ReadlineParser({ delimiter: '\n' }));

      arduinoPort.open((err) => {
        if (err) {
          console.error('Error opening Arduino port:', err.message);
          isArduinoConnected = false;
          currentSensorData.status = 'Arduino Connection Failed';
        } else {
          console.log('Arduino connected on port:', arduinoPortInfo.path);
          isArduinoConnected = true;
          currentSensorData.status = 'Connected';
        }
      });

      parser.on('data', (data) => {
        try {
          const line = data.toString().trim();
          console.log('Arduino data:', line);

          const match = line.match(/T:([0-9.]+),H:([0-9.]+)/);
          if (match) {
            const temperature = parseFloat(match[1]);
            const humidity = parseFloat(match[2]);

            if (temperature >= -40 && temperature <= 80 &&
                humidity >= 0 && humidity <= 100) {

              currentSensorData.temperature = temperature;
              currentSensorData.humidity = humidity;

              // Store in database
              const now = Date.now();

if (now - lastInsertTime >= READING_INTERVAL) {
  insertReading(temperature, humidity, 'active')
    .catch(err => console.error(err));

  lastInsertTime = now;
  console.log(`Stored in DB: ${temperature}°C, ${humidity}%`);
}

              console.log(`Received: ${temperature}°C, ${humidity}%`);
            }
          }
        } catch (error) {
          console.error('Error parsing Arduino data:', error);
        }
      });

      arduinoPort.on('error', (err) => {
        console.error('Arduino port error:', err.message);
        isArduinoConnected = false;
        currentSensorData.status = 'Arduino Disconnected';
      });

      arduinoPort.on('close', () => {
        console.log('Arduino port closed');
        isArduinoConnected = false;
        currentSensorData.status = 'Arduino Disconnected';
      });

    } else {
      console.log('No Arduino found. Using mock data mode.');
      currentSensorData.status = 'Mock Mode (No Arduino)';
      startMockData();
    }
  } catch (error) {
    console.error('Error initializing Arduino:', error);
    currentSensorData.status = 'Initialization Error';
    startMockData();
  }
};

// Mock data generator (fixed to insert into database)
const startMockData = () => {
  const generateAndStore = async () => {
    if (!isArduinoConnected) {
      const temperature = parseFloat((20 + Math.random() * 15).toFixed(1));
      const humidity = parseFloat((30 + Math.random() * 40).toFixed(1));

      currentSensorData.temperature = temperature;
      currentSensorData.humidity = humidity;

      // Store mock data in database
      try {
        await insertReading(temperature, humidity, 'mock');
        console.log(`Mock data stored: ${temperature}°C, ${humidity}%`);
      } catch (error) {
        console.error('Error storing mock data:', error);
      }
    }
  };

  setInterval(generateAndStore, READING_INTERVAL);
};

// API Endpoints (same as your original)
app.get('/api/sensor-data', async (req, res) => {
  res.json({
    temperature: currentSensorData.temperature,
    humidity: currentSensorData.humidity,
    status: currentSensorData.status,
    sensorState: currentSensorData.sensorState,
    arduinoConnected: isArduinoConnected,
    timestamp: new Date().toISOString()
  });
});

// Interval control for saving readings
const READING_INTERVAL = 180000; // 3 minutes
let lastInsertTime = 0;

app.get('/api/readings', async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    const readings = await getAllReadings(parseInt(limit));

    res.json({
      readings: readings.map(r => ({
        id: r.id,
        temperature: r.temperature,
        humidity: r.humidity,
        timestamp: r.created_at,
        sensor_status: r.sensor_status
      })),
      count: readings.length
    });
  } catch (error) {
    console.error('Error fetching readings:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const totalReadings = (await getReadingsCount()).count;
    const recentReadings = await getReadings(24, 1000);

    if (recentReadings.length > 0) {
      const temps = recentReadings.map(r => r.temperature).filter(t => t !== null);
      const hums = recentReadings.map(r => r.humidity).filter(h => h !== null);

      res.json({
        totalReadings,
        recentReadings: recentReadings.length,
        temperature: { min: Math.min(...temps), max: Math.max(...temps), avg: temps.reduce((a,b)=>a+b,0)/temps.length },
        humidity: { min: Math.min(...hums), max: Math.max(...hums), avg: hums.reduce((a,b)=>a+b,0)/hums.length },
        lastReading: recentReadings[0]
      });
    } else {
      res.json({ totalReadings, recentReadings: 0, message: 'No recent readings available' });
    }
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/control', async (req, res) => {
  const { command } = req.body || {};
  if (command === 'ON' || command === 'OFF') {
    currentSensorData.sensorState = command;
    if (isArduinoConnected && arduinoPort && arduinoPort.isOpen) {
      arduinoPort.write(`${command}\n`, err => {
        if (err) console.error('Error sending command to Arduino:', err);
      });
    }
    insertControl(command, true).catch(err => console.error(err));
    res.json({ success: true, message: `Sensor turned ${command}`, arduinoConnected: isArduinoConnected });
  } else {
    res.status(400).json({ success: false, message: 'Invalid command. Use "ON" or "OFF"' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    arduinoConnected: isArduinoConnected,
    databaseConnected: true,
    timestamp: new Date().toISOString()
  });
});

// Initialize database, Arduino, and start server
const PORT = process.env.PORT || 3001;
const startServer = async () => {
  try {
    await initializeDatabase();
    await initializeArduino();

    app.listen(PORT, () => {
      console.log(`🚀 IoT Sensor Backend Server listening on port ${PORT}`);
      console.log(`📊 Database connected`);
      console.log(`🔌 Arduino connection status: ${isArduinoConnected ? 'Connected' : 'Not connected (using mock data)'}`);
    });
  } catch (error) {
    console.error('Failed to initialize database or Arduino:', error);
    startMockData();
    app.listen(PORT, () => {
      console.log(`🚀 IoT Sensor Backend Server listening on port ${PORT} (Mock Mode)`);
    });
  }
};

startServer();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  if (arduinoPort && arduinoPort.isOpen) arduinoPort.close();
  process.exit(0);
});