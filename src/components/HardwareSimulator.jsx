import React from 'react';
import { useApp } from '../context/AppContext';
import { Cpu, Wifi, WifiOff, Sun, Battery, AlertTriangle, CloudRain, Droplet } from 'lucide-react';

export default function HardwareSimulator() {
  const {
    devices,
    zones,
    rainSensor,
    simClock,
    consoleLogs,
    toggleDeviceOnline,
    togglePumpFault,
    changeTelemetryMoisture,
    toggleRainSensor,
    formatSimTime
  } = useApp();

  const dev = devices[0]; // Active device simulator
  if (!dev) return null;

  const activeWateringZone = zones.find(z => z.isWatering && z.deviceId === dev.id);

  return (
    <div className="hardware-panel" id="hardware-simulator-card">
      <div className="hardware-header">
        <div className="hardware-title">
          <Cpu size={22} className="text-secondary" />
          <span>ESP32 Hardware Rig</span>
        </div>
        <div className="hardware-badge">
          Simulated ESP32-WROOM-32E
        </div>
      </div>

      {/* Board schematic visual */}
      <div className="diy-board">
        <div className="esp32-layout">
          {/* Chip visual & status LEDs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#2c3530',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #3c4d45'
            }}>
              <Cpu size={16} style={{ color: '#888' }} />
              <span style={{ fontSize: '0.65rem', fontWeight: 'bold', fontFamily: 'monospace', color: '#ccc' }}>
                ESP32 Node
              </span>
            </div>
            
            {/* Simulation clock display */}
            <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#8FA396', background: 'rgba(0,0,0,0.3)', padding: '3px 8px', borderRadius: '4px' }}>
              Sim Time: {formatSimTime(simClock)}
            </div>
          </div>

          {/* LED Indicators */}
          <div className="led-group">
            <div className="led-indicator" title="Flashes when MQTT connection is active">
              <div className={`led-light blue ${dev.isOnline ? 'active' : ''}`}></div>
              <span>WiFi/MQTT</span>
            </div>
            <div className="led-indicator" title="Lights up green when solenoid water pump is active">
              <div className={`led-light green ${activeWateringZone ? 'active' : ''}`}></div>
              <span>PUMP RELAY</span>
            </div>
            <div className="led-indicator" title="Amber LED active when solar charging > 2V">
              <div className={`led-light orange ${dev.solarVoltage > 2.0 ? 'active' : ''}`}></div>
              <span>SOLAR CHG</span>
            </div>
            <div className="led-indicator" title="Red warning LED flashing if hardware failure occurs">
              <div className={`led-light red ${dev.pumpFault ? 'active' : ''}`}></div>
              <span>FAULT</span>
            </div>
          </div>

          {/* Microcontroller core illustration */}
          <div style={{
            height: '80px',
            backgroundColor: '#2e3033',
            border: '2px solid #474a4f',
            borderRadius: '6px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
          }}>
            {/* Header Pins top */}
            <div style={{ position: 'absolute', top: '-4px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between' }}>
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} style={{ width: '4px', height: '6px', backgroundColor: '#ffd700', borderRadius: '1px' }}></div>
              ))}
            </div>

            {/* Chip text */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 'bold', letterSpacing: '0.05em', color: '#ddd' }}>ESP-WROOM-32</div>
              <div style={{ fontSize: '0.55rem', color: '#999', fontFamily: 'monospace' }}>FCC ID: 2AC7Z-ESPWROOM32</div>
            </div>

            {/* Header Pins bottom */}
            <div style={{ position: 'absolute', bottom: '-4px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between' }}>
              {Array.from({ length: 15 }).map((_, i) => (
                <div key={i} style={{ width: '4px', height: '6px', backgroundColor: '#ffd700', borderRadius: '1px' }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hardware simulator controls */}
      <div className="hardware-control-card">
        <h3>
          <Sun size={15} />
          Hardware Toggles
        </h3>
        
        {/* Device Online/Offline Toggle */}
        <div className="switch-container">
          <div className="switch-label">
            <span className="hw-slider-name">Wi-Fi Connection</span>
            <span className="switch-desc">Simulate lost router connection</span>
          </div>
          <label className="switch-toggle" id="wifi-toggle-button">
            <input 
              type="checkbox" 
              checked={dev.isOnline} 
              onChange={() => toggleDeviceOnline(dev.id)} 
            />
            <span className="switch-slider"></span>
          </label>
        </div>

        {/* Pump Malfunction Toggle */}
        <div className="switch-container">
          <div className="switch-label">
            <span className="hw-slider-name">Pump/Relay Block</span>
            <span className="switch-desc">Simulate water pipe clog / solenoid jam</span>
          </div>
          <label className="switch-toggle" id="pump-fault-toggle">
            <input 
              type="checkbox" 
              checked={dev.pumpFault} 
              onChange={() => togglePumpFault(dev.id)} 
            />
            <span className="switch-slider"></span>
          </label>
        </div>

        {/* Rain Sensor Toggle */}
        <div className="switch-container">
          <div className="switch-label">
            <span className="hw-slider-name">Rain Sensor Panel</span>
            <span className="switch-desc">Trigger wet resistance value</span>
          </div>
          <label className="switch-toggle" id="rain-toggle-button">
            <input 
              type="checkbox" 
              checked={rainSensor.isRaining} 
              onChange={toggleRainSensor} 
            />
            <span className="switch-slider"></span>
          </label>
        </div>
      </div>

      {/* Zone Telemetry Sliders */}
      <div className="hardware-control-card">
        <h3>
          <Droplet size={15} />
          Soil Sensors telemetry
        </h3>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: '1.3' }}>
          Drag the moisture sliders manually to trigger threshold automations or test schedule wet skips.
        </p>

        {zones.map(z => (
          <div key={z.id} className="hw-slider-row">
            <div className="hw-slider-header">
              <span className="hw-slider-name">{z.name} ({z.sensorPin})</span>
              <span className="hw-slider-val">{Math.round(z.moisture)}%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="range"
                min="0"
                max="100"
                value={z.moisture}
                disabled={!dev.isOnline}
                onChange={(e) => changeTelemetryMoisture(z.id, e.target.value)}
                className="custom-slider"
                id={`moisture-slider-${z.id}`}
              />
              {z.isWatering && (
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--info)' }} title="Watering pump active">
                  <Droplet size={16} style={{ animation: 'pulse-water 1s infinite' }} />
                </div>
              )}
            </div>
          </div>
        ))}

        {zones.length === 0 && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>
            No zones added yet. Create one in the app.
          </div>
        )}
      </div>

      {/* Solar Panel & Battery Status */}
      <div className="hardware-control-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sun size={16} className="text-secondary" />
            <span>Solar Input: <strong className="text-primary">{dev.solarVoltage}V</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Battery size={16} className="text-secondary" />
            <span>Battery: <strong className="text-primary">{dev.batteryLevel}%</strong></span>
          </div>
        </div>
      </div>

      {/* MQTT Logs console */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          MQTT broker connection stream
        </span>
        <div className="esp-console" id="esp32-terminal-console">
          {consoleLogs.map((log, index) => {
            let cl = '';
            if (log.includes('[ERROR]')) cl = 'err';
            if (log.includes('[INFO]')) cl = 'info';
            return (
              <div key={index} className={`console-line ${cl}`}>
                {log}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
