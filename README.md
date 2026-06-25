# EvGrow — IoT Smart Irrigation & Soil Monitor

**EvGrow** is a smart soil irrigation and garden monitoring mobile application, designed to connect with DIY ESP32-based hardware rigs via an MQTT cloud broker. 

This repository houses a high-fidelity **React Native-styled mobile app preview** alongside a fully interactive **ESP32 telemetry simulator panel**, allowing end-to-end automation testing without physical wiring.

---

## 🌿 Core Features

### 1. Persistent User Accounts
- **Account Database**: Secure email/password login and registration.
- **Session Persistence**: Scopes and saves configured beds, schedules, threshold profiles, and logs to local storage so settings are retained across restarts.

### 2. Multi-Zone Soil Dashboard
- **Telemetry gauges**: View live soil moisture percentage levels in SVG circular dials.
- **Manual Solenoid Valves Control**: Instantly trigger watering cycles or stop them with manual user overrides.

### 3. Soil Moisture Threshold Configs (AI Watering)
- **AI Thresholds Mode**: Sets dry soil thresholds (e.g., 35%) and wet targets (e.g., 75%).
- **Automated Irrigation**: Telemetry-driven triggers start the water pump when moisture drops below limits.

### 4. Timer Scheduled Mode
- **Watering Calendar**: Select days of the week, specify start times (clock format), and irrigation durations (seconds/minutes).

### 5. Rain-Skip & Bypasses
- **Local Rain Sensor Checks**: Automatically bypasses scheduled or auto watering cycles if precipitation is detected or soil is already saturated, logging the skip reason.

### 6. Failsafe Warning Notifications
- **Valve block alerts**: Renders critical notification slides if a zone is dry but the hardware fails (simulated pump/solenoid jam).

### 7. Solar & Battery Health
- **Solar Charger Telemetry**: Monitor solar charge voltages and battery percentages.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React + JavaScript (Vite)
- **Styling**: Custom Vanilla CSS (Dark mode by default, HSL green eco tokens, responsive layouts)
- **IoT Broker Client**: Decoupled Cloud Event Broker in `AppContext.jsx` that maps simulated telemetry to phone inputs. To swap in real ESP32 controllers, update this broker client with real MQTT/HTTP calls.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js installed.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/EvGrow.git
   cd EvGrow
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000` in your web browser to test the interactive phone preview side-by-side with the ESP32 breadboard simulator.
