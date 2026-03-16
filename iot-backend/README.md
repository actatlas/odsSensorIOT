# IoT DHT11 Sensor Monitor with Database Backend

A complete IoT monitoring system for DHT11 temperature and humidity sensors using Arduino, Node.js, Express, SQLite database, and React frontend.

## Features

- ✅ Real-time temperature and humidity monitoring
- ✅ SQLite database for data persistence
- ✅ Arduino serial communication
- ✅ Professional React dashboard with warnings
- ✅ Historical data visualization
- ✅ Sensor control (ON/OFF)
- ✅ RESTful API endpoints
- ✅ Automatic data collection and storage

## Hardware Requirements

- Arduino board (Uno, Mega, etc.)
- DHT11 temperature and humidity sensor
- USB cable for Arduino connection

## Software Setup

### 1. Install Backend Dependencies

```bash
cd iot-backend
npm install
```

### 2. Arduino Setup

1. **Install Arduino IDE**: Download from [arduino.cc](https://www.arduino.cc/en/software)

2. **Install DHT11 Library**:
   - Open Arduino IDE
   - Go to Sketch → Include Library → Manage Libraries
   - Search for "DHT sensor library" by Adafruit
   - Install the library

3. **Upload the Arduino Sketch**:
   - Open `arduino_dht11.ino` in Arduino IDE
   - Connect your Arduino board
   - Select the correct board and port in Tools menu
   - Upload the sketch

4. **Wire the DHT11 Sensor**:
   ```
   DHT11    →    Arduino
   VCC      →    5V
   GND      →    GND
   DATA     →    Digital Pin 2
   ```

### 3. Database Setup

The SQLite database is automatically created when you start the server. The database file `sensor_data.db` will be created in the `iot-backend` folder.

### 4. Start the Backend Server

```bash
cd iot-backend
npm start
```

For development with auto-restart:

```bash
npm run dev
```

### 5. Start the Frontend

In a new terminal:

```bash
npm run dev
```

## API Endpoints

### GET `/api/sensor-data`

Returns current sensor readings

```json
{
  "temperature": 25.5,
  "humidity": 60.2,
  "status": "Connected",
  "sensorState": "ON",
  "arduinoConnected": true,
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET `/api/readings?hours=24&limit=100`

Returns historical readings

- `hours`: Number of hours to look back (default: 24, use 'all' for all data)
- `limit`: Maximum number of readings to return (default: 100)

### GET `/api/stats`

Returns statistics about stored readings

### POST `/api/control`

Control the sensor

```json
{
  "command": "ON" // or "OFF"
}
```

### GET `/api/health`

Health check endpoint

## Database Schema

### sensor_readings table

- `id`: Primary key
- `temperature`: Temperature reading (REAL)
- `humidity`: Humidity reading (REAL)
- `timestamp`: Reading timestamp
- `sensor_status`: Status ('active', 'mock', etc.)

### sensor_control table

- `id`: Primary key
- `command`: Control command ('ON', 'OFF')
- `timestamp`: Command timestamp
- `success`: Command success status

## Troubleshooting

### Arduino Not Detected

- Check USB connection
- Verify correct COM port in Arduino IDE
- Try different USB cable/port
- Check device manager for COM port assignment

### Serial Communication Issues

- Ensure baud rate matches (9600)
- Check Arduino serial monitor for data output
- Verify DHT11 sensor wiring
- Check for loose connections

### Database Issues

- Delete `sensor_data.db` file to reset database
- Check file permissions
- Ensure SQLite is working: `npm list better-sqlite3`

### Port Already in Use

- Kill process using port 3001: `npx kill-port 3001`
- Or change PORT environment variable

## Development

### Mock Mode

If no Arduino is connected, the system automatically switches to mock mode and generates random sensor data for testing.

### Database Queries

You can inspect the database using:

```bash
sqlite3 sensor_data.db
.schema
SELECT * FROM sensor_readings LIMIT 10;
```

## License

MIT License - feel free to use this project for your IoT applications!
