import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Cpu, Bell, Sliders, LogOut, ShieldCheck, Battery, Sun, Wifi, Plus } from 'lucide-react';

export default function Settings() {
  const {
    user,
    logOutAccount,
    devices,
    provisionDevice,
    setActiveTab,
    theme,
    toggleTheme
  } = useApp();

  const [tempUnit, setTempUnit] = useState('Celsius');
  const [notifyDry, setNotifyDry] = useState(true);
  const [notifyWatered, setNotifyWatered] = useState(true);
  const [notifyOffline, setNotifyOffline] = useState(true);

  // Additional pairing inside settings
  const [showPairModal, setShowPairModal] = useState(false);
  const [newDevName, setNewDevName] = useState('');
  const [wifiSsid, setWifiSsid] = useState('Home_2.4G');
  const [wifiPass, setWifiPass] = useState('');
  const [isPairing, setIsPairing] = useState(false);

  const handleSignOut = () => {
    logOutAccount();
  };

  const handlePairSubmit = (e) => {
    e.preventDefault();
    if (!newDevName) return;
    setIsPairing(true);
    provisionDevice(newDevName, wifiSsid).then(() => {
      setIsPairing(false);
      setShowPairModal(false);
      setNewDevName('');
    });
  };

  const getRssiLabel = (rssi) => {
    if (rssi >= -60) return 'Excellent';
    if (rssi >= -75) return 'Good';
    return 'Fair / Weak';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '16px' }}>
      
      {/* 1. Account Section */}
      <div style={{ textAlign: 'center', margin: '10px 0', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 8px auto',
          color: 'var(--accent)'
        }}>
          <User size={30} />
        </div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '600' }}>{user?.email || 'Garden Enthusiast'}</h3>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>EvGrow Premium Account</span>
      </div>

      {/* 2. Connected Microcontrollers List */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h4 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.04em' }}>
            ESP32 Microcontrollers ({devices.length})
          </h4>
          <button 
            onClick={() => setShowPairModal(true)} 
            style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.75rem', fontWeight: '600' }}
            id="btn-settings-add-device"
          >
            <Plus size={14} /> Pair
          </button>
        </div>

        {devices.map(d => (
          <div key={d.id} className="device-manager-card" id={`device-card-${d.id}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Cpu size={16} className="text-secondary" />
                <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{d.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: d.isOnline ? 'var(--accent)' : 'var(--danger)'
                }}></div>
                <span style={{ fontSize: '0.7rem', color: d.isOnline ? 'var(--accent-light)' : 'var(--danger)', textTransform: 'uppercase', fontWeight: '700' }}>
                  {d.isOnline ? 'Connected' : 'Offline'}
                </span>
              </div>
            </div>

            {/* Device Stats details */}
            <div className="device-status-row">
              <div className="device-stat-box">
                <Battery size={14} className="device-stat-icon" />
                <span className="device-stat-val">{d.batteryLevel}%</span>
                <span className="device-stat-lbl">Battery</span>
              </div>
              <div className="device-stat-box">
                <Sun size={14} className="device-stat-icon" />
                <span className="device-stat-val">{d.solarVoltage}V</span>
                <span className="device-stat-lbl">Solar Input</span>
              </div>
              <div className="device-stat-box">
                <Wifi size={14} className="device-stat-icon" />
                <span className="device-stat-val" style={{ fontSize: '0.75rem' }}>{getRssiLabel(d.rssi)}</span>
                <span className="device-stat-lbl">Signal Strength</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Notification Preferences */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '14px'
      }}>
        <h4 style={{ fontSize: '0.8rem', color: 'var(--accent-light)', textTransform: 'uppercase', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
          <Bell size={14} />
          Push Notifications
        </h4>

        <div className="switch-container" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '8px' }}>
          <div className="switch-label">
            <span className="hw-slider-name">Critically Dry Alarms</span>
            <span className="switch-desc">Failsafe alerts if pump breaks</span>
          </div>
          <label className="switch-toggle" style={{ width: '38px', height: '20px' }}>
            <input type="checkbox" checked={notifyDry} onChange={() => setNotifyDry(!notifyDry)} />
            <span className="switch-slider" style={{ borderRadius: '20px' }}></span>
          </label>
        </div>

        <div className="switch-container" style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', padding: '8px 0' }}>
          <div className="switch-label">
            <span className="hw-slider-name">Watering Summaries</span>
            <span className="switch-desc">Push logs when cycle ends</span>
          </div>
          <label className="switch-toggle" style={{ width: '38px', height: '20px' }}>
            <input type="checkbox" checked={notifyWatered} onChange={() => setNotifyWatered(!notifyWatered)} />
            <span className="switch-slider" style={{ borderRadius: '20px' }}></span>
          </label>
        </div>

        <div className="switch-container" style={{ paddingTop: '8px' }}>
          <div className="switch-label">
            <span className="hw-slider-name">Offline Heartbeat Warning</span>
            <span className="switch-desc">Alert if ESP32 loses battery/WiFi</span>
          </div>
          <label className="switch-toggle" style={{ width: '38px', height: '20px' }}>
            <input type="checkbox" checked={notifyOffline} onChange={() => setNotifyOffline(!notifyOffline)} />
            <span className="switch-slider" style={{ borderRadius: '20px' }}></span>
          </label>
        </div>
      </div>

      {/* 4. General Settings */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <h4 style={{ fontSize: '0.8rem', color: 'var(--accent-light)', textTransform: 'uppercase', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
          <Sliders size={14} />
          System Preferences
        </h4>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '8px' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Temperature Metrics</span>
          <select 
            value={tempUnit} 
            onChange={(e) => setTempUnit(e.target.value)}
            className="custom-select"
            style={{ fontSize: '0.75rem', padding: '4px 8px' }}
          >
            <option value="Celsius">Celsius (°C)</option>
            <option value="Fahrenheit">Fahrenheit (°F)</option>
          </select>
        </div>
        <div className="switch-container" style={{ padding: '4px 0' }}>
          <div className="switch-label">
            <span className="hw-slider-name" style={{ fontSize: '0.85rem' }}>Light UI Theme</span>
            <span className="switch-desc">Toggle between dark and light themes</span>
          </div>
          <label className="switch-toggle" style={{ width: '38px', height: '20px' }}>
            <input type="checkbox" checked={theme === 'light'} onChange={toggleTheme} id="theme-toggle-checkbox" />
            <span className="switch-slider" style={{ borderRadius: '20px' }}></span>
          </label>
        </div>
      </div>

      {/* Sign Out Button */}
      <button 
        onClick={handleSignOut} 
        className="btn-outline" 
        style={{ borderColor: 'rgba(211,47,47,0.3)', color: '#FF8A80', marginTop: '10px' }}
        id="btn-sign-out"
      >
        <LogOut size={16} />
        Sign Out Account
      </button>

      {/* Settings Pair Modal */}
      {showPairModal && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(4px)',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }} id="settings-pair-modal">
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '20px',
            width: '100%',
            maxWidth: '320px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '600' }}>Pair IoT Device</h3>
            
            {!isPairing ? (
              <form onSubmit={handlePairSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Controller Nickname
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Lawn Sprinklers"
                    value={newDevName}
                    onChange={(e) => setNewDevName(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Home Wi-Fi Name (SSID)
                  </label>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                    Wi-Fi Security Code
                  </label>
                  <input
                    type="password"
                    placeholder="Wi-Fi Password"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                  <button type="button" onClick={() => setShowPairModal(false)} className="btn-outline" style={{ padding: '8px' }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" style={{ padding: '8px' }}>
                    Provision
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div className="pairing-radar">
                  <Wifi size={24} style={{ color: 'var(--accent)' }} />
                  <div className="radar-wave"></div>
                  <div className="radar-wave"></div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '12px', fontWeight: '500' }}>
                  Connecting ESP32...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
