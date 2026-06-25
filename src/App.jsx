import React from 'react';
import { AppProvider } from './context/AppContext';
import PhoneSimulator from './components/PhoneSimulator';
import HardwareSimulator from './components/HardwareSimulator';
import { Sprout, Info, Cpu, HelpCircle } from 'lucide-react';

export default function App() {
  return (
    <AppProvider>
      <div className="app-root">
        {/* Main Header Banner */}
        <header className="app-header">
          <h1>
            <Sprout size={32} style={{ color: 'var(--accent)', filter: 'drop-shadow(0 0 8px rgba(76, 175, 80, 0.4))' }} />
            <span>EvGrow Controller</span>
          </h1>
          <p>DIY ESP32 Smart Irrigation System & Garden Soil Telemetry</p>
        </header>

        {/* Dynamic Simulator Workspace */}
        <main className="app-container">
          {/* Mobile Preview (Left Side) */}
          <section aria-label="Mobile Application Preview">
            <PhoneSimulator />
          </section>

          {/* ESP32 Rig & Controls (Right Side) */}
          <section aria-label="ESP32 Microcontroller Simulator">
            <HardwareSimulator />
          </section>
        </main>

        {/* Help & Instruction Guides Footer */}
        <footer style={{
          maxWidth: '850px',
          margin: '0 auto 50px auto',
          padding: '24px',
          background: 'rgba(20, 26, 23, 0.6)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)',
          fontSize: '0.85rem',
          lineHeight: '1.5',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', color: 'var(--accent-light)' }}>
            <HelpCircle size={18} />
            <strong style={{ fontSize: '0.95rem' }}>Interactive Demo Sandbox Guide</strong>
          </div>
          <p style={{ marginBottom: '12px' }}>
            EvGrow bridges your garden's physical telemetry (from DIY soil sensors) with cellular/MQTT broker clouds. 
            Use the dual panels to test the client-device interaction loop:
          </p>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              <strong>1. Onboarding Walkthrough:</strong> The phone is loaded with an account setup flow. Enter credentials, SSIDs, 
              and pair your first zone (e.g. <i>GPIO32</i>) to start.
            </li>
            <li>
              <strong>2. Manual Override (Water Now):</strong> Click the blue drop button on the zone card or manual detail view. 
              Observe the **PUMP RELAY** LED on the ESP32 breadboard turn green, and the debug console publish MQTT payloads.
            </li>
            <li>
              <strong>3. Smart Auto/AI Watering:</strong> Set a zone mode to **AI / Auto** in the details panel. 
              Drag the zone's moisture slider on the ESP32 rig below your Dry Limit (e.g., 35%). The water pump will trigger, 
              automatically raising the moisture level back to wet targets.
            </li>
            <li>
              <strong>4. Rain Bypass (Rain-Skip):</strong> Toggle the **Rain Sensor Panel** switch on the ESP32. 
              Try running automated timers or schedules. The system will skip irrigation and record a bypass entry in the **Logs** tab.
            </li>
            <li>
              <strong>5. Failsafe Warning notifications:</strong> Enable **Pump/Relay Block** on the ESP32 rig to simulate a jammed solenoid valve. 
              Drag moisture dry, and watch a critical alarm banner slide down from the notch!
            </li>
          </ul>
        </footer>
      </div>
    </AppProvider>
  );
}
