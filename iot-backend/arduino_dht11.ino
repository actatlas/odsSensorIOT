//Libraries
#include <DHT.h>          // Library for DHT11 sensor

// Constants for DHT sensor
#define DHTPIN 2       // Define the Arduino pin connected to the DHT sensor's data pin
#define DHTTYPE DHT11   // Define the type of DHT sensor you are using (DHT11 or DHT22)
#define LED_PIN 13      // Define an LED pin for demonstration (e.g., built-in LED)

// Initialize DHT sensor
DHT dht(DHTPIN, DHTTYPE);

// Variables to store sensor readings
int h;  // Stores humidity value
int t; // Stores temperature value

bool sensorActive = true; // State for the sensor readings

void setup()
{
    // Start serial communication at 9600 baud rate
    Serial.begin(9600);
    Serial.println("Arduino Ready");

    // Initialize the DHT sensor
    dht.begin();

    // Set LED pin as output
    pinMode(LED_PIN, OUTPUT);
    digitalWrite(LED_PIN, HIGH); // Turn LED on initially (LED is ON)
}

void loop()
{
    if (sensorActive) {
        // Read data from the DHT sensor
        h = dht.readHumidity();
        t = dht.readTemperature();

        // Check if any reads failed
        if (isnan(h) || isnan(t)) {
            Serial.println("Error: Failed to read from DHT sensor!");
        } else {
            // Send data in a structured format (e.g., "T:25,H:60")
            Serial.print("T:");
            Serial.print(t);
            Serial.print(",H:");
            Serial.println(h);
        }
    } else {
        // If sensor is off, you might still want to send a message or just do nothing
        // For this example, we'll just keep quiet to show it's "off"
        // Or you could send "OFF" to the app: Serial.println("OFF");
    }

    // Check for incoming serial data from the PC
    if (Serial.available() > 0) {
        String command = Serial.readStringUntil('\n'); // Read until newline
        command.trim(); // Remove any whitespace

        if (command == "ON") {
            sensorActive = true;
            digitalWrite(LED_PIN, HIGH); // Turn LED on
            Serial.println("Status: Sensor ON");
        } else if (command == "OFF") {
            sensorActive = false;
            digitalWrite(LED_PIN, LOW); // Turn LED off
            Serial.println("Status: Sensor OFF");
        }
    }

    delay(2000); // Read every 2 seconds
}