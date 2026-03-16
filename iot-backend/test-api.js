// API Testing Script for IoT Sensor Backend
// Run this with: node test-api.js

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testAPI() {
  console.log('🧪 Testing IoT Sensor API Endpoints\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const health = await axios.get(`${BASE_URL}/api/health`);
    console.log('✅ Health:', health.data);

    // Test 2: Get Current Sensor Data
    console.log('\n2. Testing Sensor Data...');
    const sensorData = await axios.get(`${BASE_URL}/api/sensor-data`);
    console.log('✅ Sensor Data:', JSON.stringify(sensorData.data, null, 2));

    // Test 3: Get Statistics
    console.log('\n3. Testing Statistics...');
    const stats = await axios.get(`${BASE_URL}/api/stats`);
    console.log('✅ Stats:', JSON.stringify(stats.data, null, 2));

    // Test 4: Get Historical Readings
    console.log('\n4. Testing Historical Readings...');
    const readings = await axios.get(`${BASE_URL}/api/readings?hours=24&limit=5`);
    console.log('✅ Recent Readings:', JSON.stringify(readings.data, null, 2));

    // Test 5: Control Sensor (POST)
    console.log('\n5. Testing Sensor Control (POST)...');
    const controlResponse = await axios.post(`${BASE_URL}/api/control`, {
      command: 'ON'
    });
    console.log('✅ Control Response:', controlResponse.data);

    // Wait a moment for mock data to generate
    console.log('\n⏳ Waiting 6 seconds for mock data generation...');
    await new Promise(resolve => setTimeout(resolve, 6000));

    // Test 6: Check updated data
    console.log('\n6. Checking updated sensor data after mock generation...');
    const updatedData = await axios.get(`${BASE_URL}/api/sensor-data`);
    console.log('✅ Updated Data:', JSON.stringify(updatedData.data, null, 2));

    // Test 7: Check updated readings
    console.log('\n7. Checking updated readings...');
    const updatedReadings = await axios.get(`${BASE_URL}/api/readings?limit=3`);
    console.log('✅ Latest Readings:', JSON.stringify(updatedReadings.data, null, 2));

  } catch (error) {
    console.error('❌ API Test Error:', error.response?.data || error.message);
  }
}

// Manual testing examples
function showManualTests() {
  console.log('\n📋 MANUAL TESTING COMMANDS:');
  console.log('==========================');

  console.log('\n// GET Current Sensor Data');
  console.log('curl http://localhost:3001/api/sensor-data');

  console.log('\n// GET Historical Readings (last 24 hours)');
  console.log('curl "http://localhost:3001/api/readings?hours=24&limit=10"');

  console.log('\n// GET All Readings');
  console.log('curl "http://localhost:3001/api/readings?hours=all"');

  console.log('\n// GET Statistics');
  console.log('curl http://localhost:3001/api/stats');

  console.log('\n// POST Control Command');
  console.log('curl -X POST http://localhost:3001/api/control -H "Content-Type: application/json" -d \'{"command": "ON"}\'');

  console.log('\n// POST Control Command (OFF)');
  console.log('curl -X POST http://localhost:3001/api/control -H "Content-Type: application/json" -d \'{"command": "OFF"}\'');

  console.log('\n// GET Health Check');
  console.log('curl http://localhost:3001/api/health');

  console.log('\n📊 DATABASE VIEWING:');
  console.log('===================');
  console.log('1. Open HeidiSQL or phpMyAdmin');
  console.log('2. Connect to your MySQL database');
  console.log('3. Select database: iot_sensor_db');
  console.log('4. View tables: sensor_readings, sensor_control');
  console.log('5. Run queries like: SELECT * FROM sensor_readings ORDER BY timestamp DESC LIMIT 10;');
}

// Run the tests
if (require.main === module) {
  testAPI().then(() => {
    showManualTests();
  });
}

module.exports = { testAPI, showManualTests };