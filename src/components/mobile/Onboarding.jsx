import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sprout, Lock, Mail, Wifi, Database, CheckCircle, ShieldAlert } from 'lucide-react';

export default function Onboarding() {
  const { registerAccount, loginAccount } = useApp();
  const [step, setStep] = useState(1); // 1: Account Setup, 2: WiFi Setup, 3: Zone Setup, 4: Complete
  const [isLoginMode, setIsLoginMode] = useState(true); // Toggle between Login and Register

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wifiSsid, setWifiSsid] = useState('Home_WiFi_2.4G');
  const [wifiPass, setWifiPass] = useState('');
  const [deviceName, setDeviceName] = useState('My Garden ESP32');
  const [zoneName, setZoneName] = useState('Lawn Bed');
  const [sensorPin, setSensorPin] = useState('GPIO32');

  const [isPairing, setIsPairing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAccountSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setErrorMsg('');

    if (isLoginMode) {
      // 1. Log In Flow
      loginAccount(email, password)
        .catch(err => {
          setErrorMsg(err.message || 'Log in failed. Verify your password.');
        });
    } else {
      // 2. Sign Up Flow - moves to Wifi provisioning
      setStep(2);
    }
  };

  const handleStartPairing = () => {
    if (!wifiSsid || !wifiPass) {
      setErrorMsg('Please enter your Wi-Fi credentials to provision the ESP32.');
      return;
    }
    setErrorMsg('');
    setIsPairing(true);

    // Simulate wifi provisioning lag
    setTimeout(() => {
      setIsPairing(false);
      setStep(3);
    }, 2500);
  };

  const handleCreateFirstZone = (e) => {
    e.preventDefault();
    if (!zoneName) {
      setErrorMsg('Please name your first watering zone.');
      return;
    }

    setErrorMsg('');
    setStep(4);
  };

  const handleComplete = () => {
    // Complete registration
    registerAccount(email, password)
      .then(() => {
        // Create first zone
        const { createZone } = useApp(); // fetch latest createZone
      })
      .catch(err => {
        setErrorMsg(err.message || 'Registration failed.');
        setStep(1);
      });
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setErrorMsg('');
    setPassword('');
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      
      {/* Step Indicator Header (Only show for signup flow) */}
      {!isLoginMode && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '15px', left: '0', right: '0', height: '2px', backgroundColor: 'var(--border-color)', zIndex: 1 }}></div>
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: step >= num ? 'var(--primary)' : 'var(--bg-card)',
                border: `2px solid ${step >= num ? 'var(--accent)' : 'var(--border-color)'}`,
                color: step >= num ? '#fff' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                zIndex: 2,
                transition: 'all 0.3s ease'
              }}
            >
              {num}
            </div>
          ))}
        </div>
      )}

      {errorMsg && (
        <div className="alert-banner" style={{ marginBottom: '16px' }} id="onboarding-error-banner">
          <ShieldAlert size={16} style={{ flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Step 1: Authentication (Login or Register) */}
      {step === 1 && (
        <form onSubmit={handleAccountSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} id="auth-form">
          <div style={{ textAlign: 'center', marginBottom: '10px' }}>
            <Sprout size={48} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
            <h2 className="screen-title" style={{ fontSize: '1.25rem' }}>
              {isLoginMode ? 'Sign In to EvGrow' : 'Create EvGrow Account'}
            </h2>
            <p className="screen-subtitle">
              {isLoginMode ? 'Enter credentials to load your garden logs.' : 'Sign up to pair and provision DIY hardware controllers.'}
            </p>
          </div>

          <div style={{ position: 'relative' }}>
            <Mail size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
              id="onboarding-email"
              required
            />
          </div>

          <div style={{ position: 'relative' }}>
            <Lock size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
              id="onboarding-password"
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '10px' }} id="btn-auth-submit">
            {isLoginMode ? 'Access Dashboard' : 'Start Hardware Setup'}
          </button>

          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <button 
              type="button" 
              onClick={toggleMode} 
              style={{ background: 'none', border: 'none', color: 'var(--accent-light)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500', textDecoration: 'underline' }}
              id="btn-auth-toggle-mode"
            >
              {isLoginMode ? "New to EvGrow? Create account" : "Have an account? Sign In"}
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Wi-Fi Provisioning */}
      {step === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ textAlign: 'center' }}>
            <Wifi size={40} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
            <h2 className="screen-title" style={{ fontSize: '1.2rem' }}>Provision ESP32 Board</h2>
            <p className="screen-subtitle" style={{ lineHeight: '1.3' }}>
              Connect smartphone to: <strong className="text-primary">EvGrow_ESP32_Setup</strong>. Enter local WiFi credentials.
            </p>
          </div>

          {!isPairing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }} id="pairing-credentials-inputs">
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Hardware Controller Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Garden Controller"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="input-field"
                  id="provision-device-name"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Home Wi-Fi Name (SSID)
                </label>
                <input
                  type="text"
                  placeholder="e.g. HomeNet_2.4G"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  className="input-field"
                  id="provision-wifi-ssid"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Wi-Fi Password
                </label>
                <input
                  type="password"
                  placeholder="Password"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  className="input-field"
                  id="provision-wifi-pass"
                />
              </div>

              <button onClick={handleStartPairing} className="btn-primary" style={{ marginTop: '10px' }} id="btn-start-pairing">
                Provision & Connect ESP32
              </button>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div className="pairing-radar">
                <Wifi size={24} style={{ color: 'var(--accent)' }} />
                <div className="radar-wave"></div>
                <div className="radar-wave"></div>
                <div className="radar-wave"></div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500', animation: 'pulse-water 1.5s infinite' }}>
                Broadcasting Wi-Fi configuration payload...
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Handshaking with ESP32 setup gateway
              </p>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Add First Zone */}
      {step === 3 && (
        <form onSubmit={handleCreateFirstZone} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ textAlign: 'center' }}>
            <Database size={40} style={{ color: 'var(--accent)', marginBottom: '8px' }} />
            <h2 className="screen-title" style={{ fontSize: '1.2rem' }}>Add First Watering Zone</h2>
            <p className="screen-subtitle">Assign a soil sensor GPIO pin to configure monitoring.</p>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Zone Label (e.g. Tomato Greenhouse, Grass Lawn)
            </label>
            <input
              type="text"
              placeholder="e.g. Lawn Garden"
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              className="input-field"
              id="provision-zone-name"
            />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Capacitive Sensor Pin
            </label>
            <select
              value={sensorPin}
              onChange={(e) => setSensorPin(e.target.value)}
              className="custom-select"
              style={{ width: '100%', padding: '12px', fontSize: '0.85rem' }}
              id="provision-sensor-pin"
            >
              <option value="GPIO32">GPIO 32 (Analog Input 1)</option>
              <option value="GPIO33">GPIO 33 (Analog Input 2)</option>
              <option value="GPIO34">GPIO 34 (Analog Input 3)</option>
              <option value="GPIO35">GPIO 35 (Analog Input 4)</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '10px' }} id="btn-save-first-zone">
            Save Zone
          </button>
        </form>
      )}

      {/* Step 4: Setup Complete */}
      {step === 4 && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <CheckCircle size={54} style={{ color: 'var(--accent)', marginBottom: '12px' }} />
            <h2 className="screen-title" style={{ fontSize: '1.3rem' }}>All Systems Online!</h2>
            <p className="screen-subtitle" style={{ padding: '0 10px', lineHeight: '1.4' }}>
              Your smartphone is successfully linked to the cloud. Telemetry stream is now broadcasting in real time.
            </p>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '12px',
            textAlign: 'left'
          }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Device: <strong style={{ color: 'var(--text-primary)' }}>{deviceName}</strong>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Signal Strength: <strong style={{ color: 'var(--accent-light)' }}>-55 dBm (Excellent)</strong>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              First Zone: <strong style={{ color: 'var(--text-primary)' }}>{zoneName} ({sensorPin})</strong>
            </div>
          </div>

          <button onClick={handleComplete} className="btn-primary" style={{ width: '100%' }} id="btn-go-dashboard">
            Enter Dashboard
          </button>
        </div>
      )}

    </div>
  );
}
