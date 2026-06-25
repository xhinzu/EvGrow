import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

// Base mock assets for new accounts
const DEFAULT_ZONES_FOR_NEW_USER = [
  {
    id: 'zone_1',
    deviceId: 'esp32_grow_1',
    name: 'Vegetable Bed',
    sensorPin: 'GPIO32',
    moisture: 45,
    isWatering: false,
    lastWatered: 'Never',
    mode: 'auto',
    thresholdDry: 35,
    thresholdWet: 75,
    schedule: {
      days: ['Mon', 'Wed', 'Fri', 'Sat'],
      time: '08:00',
      duration: 30,
      enabled: true
    },
    moistureHistory: generateMockHistory(45)
  }
];

const DEFAULT_DEVICES_FOR_NEW_USER = [
  {
    id: 'esp32_grow_1',
    name: 'Garden Controller V1',
    wifiSsid: 'Greenhouse_2.4G',
    batteryLevel: 85,
    solarVoltage: 4.5,
    rssi: -65,
    lastSync: 'Just Now',
    isOnline: true,
    pumpFault: false
  }
];

// Helper to generate historical graphs
function generateMockHistory(currentVal) {
  const history = [];
  const now = new Date();
  for (let i = 24; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    let baseMoisture = currentVal - (i * 0.4);
    if (i > 16) baseMoisture = baseMoisture + 15;
    const noise = Math.sin(i * 0.5) * 3;
    history.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: time.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      moisture: Math.max(10, Math.min(100, Math.round(baseMoisture + noise)))
    });
  }
  return history;
}

export const AppProvider = ({ children }) => {
  // Authentication & DB state
  const [user, setUser] = useState(null); // { email }
  const [devices, setDevices] = useState([]);
  const [zones, setZones] = useState([]);
  const [logs, setLogs] = useState([]);
  const [rainSensor, setRainSensor] = useState({ isRaining: false });

  // UI state inside the Simulator shell
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  const [pushNotification, setPushNotification] = useState(null);
  const [consoleLogs, setConsoleLogs] = useState([
    'System Initialized.',
    'MQTT broker listening for client connections...'
  ]);

  // Theme state
  const [theme, setTheme] = useState('dark');

  // Simulated System Clock (ticks 1 minute every 2 seconds)
  const [simClock, setSimClock] = useState({ hour: 7, minute: 58, day: 'Mon' });
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Add line to console
  const addConsoleLog = (text, type = 'log') => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setConsoleLogs(prev => [...prev.slice(-30), `[${timestamp}] [${type.toUpperCase()}] ${text}`]);
  };

  // Push notification alert
  const showPushNotification = (title, body) => {
    setPushNotification({ title, body });
    setTimeout(() => {
      setPushNotification(null);
    }, 5000);
  };

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('evgrow_theme', nextTheme);
    document.documentElement.className = nextTheme === 'light' ? 'light-theme' : '';
    addConsoleLog(`Theme switched to ${nextTheme.toUpperCase()}`, 'info');
  };

  // 1. Load active user session & theme on startup
  useEffect(() => {
    const storedTheme = localStorage.getItem('evgrow_theme') || 'dark';
    setTheme(storedTheme);
    document.documentElement.className = storedTheme === 'light' ? 'light-theme' : '';

    const storedUser = localStorage.getItem('evgrow_active_user');
    if (storedUser) {
      const email = JSON.parse(storedUser).email;
      setUser({ email });
      addConsoleLog(`Session restored for ${email}`, 'info');
      
      // Load user metrics
      const userDevices = localStorage.getItem(`evgrow_devices_${email}`);
      const userZones = localStorage.getItem(`evgrow_zones_${email}`);
      const userLogs = localStorage.getItem(`evgrow_logs_${email}`);

      setDevices(userDevices ? JSON.parse(userDevices) : DEFAULT_DEVICES_FOR_NEW_USER);
      setZones(userZones ? JSON.parse(userZones) : DEFAULT_ZONES_FOR_NEW_USER);
      setLogs(userLogs ? JSON.parse(userLogs) : []);
    } else {
      setDevices([]);
      setZones([]);
      setLogs([]);
    }
  }, []);

  // 2. Persist state changes to Local Storage whenever variables modify
  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`evgrow_devices_${user.email}`, JSON.stringify(devices));
    }
  }, [devices, user]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`evgrow_zones_${user.email}`, JSON.stringify(zones));
    }
  }, [zones, user]);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem(`evgrow_logs_${user.email}`, JSON.stringify(logs));
    }
  }, [logs, user]);

  // 3. Clock increment loop
  useEffect(() => {
    const interval = setInterval(() => {
      setSimClock(prev => {
        let nextMin = prev.minute + 1;
        let nextHour = prev.hour;
        let nextDay = prev.day;

        if (nextMin >= 60) {
          nextMin = 0;
          nextHour += 1;
        }
        if (nextHour >= 24) {
          nextHour = 0;
          const dayIdx = daysOfWeek.indexOf(prev.day);
          nextDay = daysOfWeek[(dayIdx + 1) % 7];
        }

        return { hour: nextHour, minute: nextMin, day: nextDay };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // 4. Hardware simulation loop
  useEffect(() => {
    if (!user) return; // run telemetry loop only when user is logged in

    const interval = setInterval(() => {
      const isOnline = devices[0]?.isOnline;
      const pumpFault = devices[0]?.pumpFault;

      // Update solar metrics
      setDevices(prev => prev.map(d => {
        if (!d.isOnline) return d;
        const currentHour = simClock.hour;
        let solar = 0;
        if (currentHour >= 6 && currentHour <= 18) {
          solar = Math.round((4.0 + Math.sin((currentHour - 6) / 12 * Math.PI) * 1.2) * 10) / 10;
        }
        let battery = d.batteryLevel;
        if (solar > 4.2 && battery < 100) {
          battery = Math.min(100, battery + 1);
        } else if (solar < 2.0 && battery > 10) {
          battery = Math.max(10, battery - 0.05);
        }
        return {
          ...d,
          solarVoltage: solar,
          batteryLevel: Math.round(battery),
          lastSync: 'Just Now'
        };
      }));

      // Update Zones
      setZones(prevZones => {
        return prevZones.map(zone => {
          if (!isOnline) return zone;

          let currentMoisture = zone.moisture;
          let isWatering = zone.isWatering;
          let activeDurationRemaining = zone.wateringDurationRemaining || 0;

          if (isWatering) {
            if (pumpFault) {
              isWatering = false;
              activeDurationRemaining = 0;
              addConsoleLog(`Pump fault detected on ${zone.name}! Valve feedback error.`, 'error');
              showPushNotification('CRITICAL ALARM', `Pump failure on ${zone.name}! Hardware is dry.`);
              
              setLogs(l => [
                {
                  id: 'log_' + Date.now(),
                  zoneId: zone.id,
                  zoneName: zone.name,
                  eventType: 'fault',
                  triggerReason: 'Solenoid hardware jam / flow failure',
                  duration: 0,
                  moistureBefore: Math.round(zone.moisture),
                  moistureAfter: Math.round(zone.moisture),
                  timestamp: formatSimTime(simClock)
                },
                ...l
              ]);
            } else {
              currentMoisture = Math.min(100, currentMoisture + 4);
              activeDurationRemaining = Math.max(0, activeDurationRemaining - 5);
              
              if (activeDurationRemaining <= 0) {
                isWatering = false;
                addConsoleLog(`Irrigation finished for ${zone.name}. Solenoid valve closed.`, 'info');
                showPushNotification('Watering Summary', `${zone.name} successfully watered. Moisture level: ${Math.round(currentMoisture)}%`);
                
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: zone.lastTriggerType || 'manual',
                    triggerReason: `Watering complete (${zone.schedule.duration}s)`,
                    duration: zone.schedule.duration,
                    moistureBefore: zone.moistureBeforeWatering || 35,
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
              }
            }
          } else {
            const hour = simClock.hour;
            const isDay = hour >= 10 && hour <= 16;
            const decayAmount = rainSensor.isRaining ? -1.0 : (isDay ? 0.3 : 0.1);
            currentMoisture = Math.max(0, Math.min(100, currentMoisture - decayAmount));
          }

          // AI Threshold Check
          if (zone.mode === 'auto' && !isWatering && currentMoisture < zone.thresholdDry) {
            if (rainSensor.isRaining) {
              addConsoleLog(`Auto trigger skipped for ${zone.name} (Rain Bypass Enabled).`, 'info');
              if (zone.lastRainSkipTime !== formatSimTime(simClock)) {
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: 'skip',
                    triggerReason: 'Rain detected by sensor. Bypassed auto run.',
                    duration: 0,
                    moistureBefore: Math.round(currentMoisture),
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
                showPushNotification('Watering Skipped', `Rain skip logic bypassed scheduled run for ${zone.name}.`);
              }
              return {
                ...zone,
                moisture: Math.round(currentMoisture * 10) / 10,
                lastRainSkipTime: formatSimTime(simClock)
              };
            } else if (pumpFault) {
              if (zone.lastFaultNotifyTime !== formatSimTime(simClock)) {
                showPushNotification('CRITICAL ALERT', `${zone.name} is dry (${Math.round(currentMoisture)}%) but pump failed!`);
                addConsoleLog(`Critical Alert: ${zone.name} is dry but pump failed!`, 'error');
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: 'fault',
                    triggerReason: 'Critically dry. Solenoid relay failed to open.',
                    duration: 0,
                    moistureBefore: Math.round(currentMoisture),
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
              }
              return {
                ...zone,
                moisture: Math.round(currentMoisture * 10) / 10,
                lastFaultNotifyTime: formatSimTime(simClock)
              };
            } else {
              addConsoleLog(`Soil dry (${Math.round(currentMoisture)}% < ${zone.thresholdDry}%). Auto irrigation started.`, 'info');
              isWatering = true;
              activeDurationRemaining = zone.schedule.duration;
              
              return {
                ...zone,
                moisture: Math.round(currentMoisture * 10) / 10,
                isWatering: true,
                wateringDurationRemaining: activeDurationRemaining,
                moistureBeforeWatering: Math.round(currentMoisture),
                lastTriggerType: 'auto',
                lastWatered: 'Just Now'
              };
            }
          }

          // Schedule Check
          if (zone.schedule.enabled && (zone.mode === 'scheduled' || zone.mode === 'auto') && !isWatering) {
            const [schedHour, schedMin] = zone.schedule.time.split(':').map(Number);
            
            if (simClock.hour === schedHour && 
                simClock.minute === schedMin && 
                zone.schedule.days.includes(simClock.day) &&
                zone.lastScheduleTriggerTime !== `${simClock.day} ${schedHour}:${schedMin}`) {
              
              if (rainSensor.isRaining) {
                addConsoleLog(`Scheduled run skipped for ${zone.name} due to weather.`, 'info');
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: 'skip',
                    triggerReason: 'Rain detected by local sensor. Watering skipped.',
                    duration: 0,
                    moistureBefore: Math.round(currentMoisture),
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
                showPushNotification('Watering Skipped', `Rain skip logic bypassed scheduled run for ${zone.name}.`);
              } else if (currentMoisture > zone.thresholdWet) {
                addConsoleLog(`Schedule skipped for ${zone.name}: soil is wet (${Math.round(currentMoisture)}% > ${zone.thresholdWet}%).`, 'info');
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: 'skip',
                    triggerReason: `Soil is wet (${Math.round(currentMoisture)}% > threshold ${zone.thresholdWet}%). Run bypassed.`,
                    duration: 0,
                    moistureBefore: Math.round(currentMoisture),
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
                showPushNotification('Watering Skipped', `Soil already wet. Skipped schedule for ${zone.name}.`);
              } else if (pumpFault) {
                showPushNotification('CRITICAL ALERT', `Schedule failed for ${zone.name}: Pump Fault!`);
                addConsoleLog(`Schedule failed on ${zone.name}: pump hardware error!`, 'error');
                setLogs(l => [
                  {
                    id: 'log_' + Date.now(),
                    zoneId: zone.id,
                    zoneName: zone.name,
                    eventType: 'fault',
                    triggerReason: 'Scheduled run failed: Pump hardware block.',
                    duration: 0,
                    moistureBefore: Math.round(currentMoisture),
                    moistureAfter: Math.round(currentMoisture),
                    timestamp: formatSimTime(simClock)
                  },
                  ...l
                ]);
              } else {
                addConsoleLog(`Schedule matched for ${zone.name}. Starting irrigation.`, 'info');
                isWatering = true;
                activeDurationRemaining = zone.schedule.duration;
                
                return {
                  ...zone,
                  moisture: Math.round(currentMoisture * 10) / 10,
                  isWatering: true,
                  wateringDurationRemaining: activeDurationRemaining,
                  moistureBeforeWatering: Math.round(currentMoisture),
                  lastTriggerType: 'scheduled',
                  lastWatered: 'Just Now',
                  lastScheduleTriggerTime: `${simClock.day} ${schedHour}:${schedMin}`
                };
              }

              return {
                ...zone,
                moisture: Math.round(currentMoisture * 10) / 10,
                lastScheduleTriggerTime: `${simClock.day} ${schedHour}:${schedMin}`
              };
            }
          }

          // History append
          let updatedHistory = [...zone.moistureHistory];
          if (simClock.minute === 0 && zone.lastHistoryUpdateHour !== simClock.hour) {
            updatedHistory = [
              ...updatedHistory.slice(1),
              {
                time: `${simClock.hour.toString().padStart(2, '0')}:00`,
                date: simClock.day,
                moisture: Math.round(currentMoisture)
              }
            ];
          }

          return {
            ...zone,
            moisture: Math.round(currentMoisture * 10) / 10,
            isWatering,
            wateringDurationRemaining: activeDurationRemaining,
            moistureHistory: updatedHistory,
            lastHistoryUpdateHour: simClock.minute === 0 ? simClock.hour : zone.lastHistoryUpdateHour
          };
        });
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [devices, rainSensor, simClock, user]);

  const formatSimTime = (clock) => {
    const min = clock.minute.toString().padStart(2, '0');
    const hr = clock.hour.toString().padStart(2, '0');
    return `${clock.day}, ${hr}:${min}`;
  };

  // 5. Authentic authentication systems using localStorage
  
  // Register Account
  const registerAccount = (email, password, initialSetup = null) => {
    return new Promise((resolve, reject) => {
      const stored = localStorage.getItem('evgrow_users');
      const users = stored ? JSON.parse(stored) : {};
      
      const cleanEmail = email.trim().toLowerCase();
      if (users[cleanEmail]) {
        addConsoleLog(`Registration rejected: account ${cleanEmail} already exists.`, 'error');
        reject(new Error('Account email already registered. Try logging in instead.'));
        return;
      }

      // Save database record
      users[cleanEmail] = { password };
      localStorage.setItem('evgrow_users', JSON.stringify(users));

      // Provision customized or default datasets
      const initialDevices = initialSetup ? [
        {
          id: 'esp32_grow_1',
          name: initialSetup.deviceName || 'My Garden ESP32',
          wifiSsid: initialSetup.wifiSsid || 'Home_WiFi_2.4G',
          batteryLevel: 85,
          solarVoltage: 4.5,
          rssi: -65,
          lastSync: 'Just Now',
          isOnline: true,
          pumpFault: false
        }
      ] : DEFAULT_DEVICES_FOR_NEW_USER;

      const initialZones = initialSetup ? [
        {
          id: 'zone_1',
          deviceId: 'esp32_grow_1',
          name: initialSetup.zoneName || 'Vegetable Bed',
          sensorPin: initialSetup.sensorPin || 'GPIO32',
          moisture: 45,
          isWatering: false,
          lastWatered: 'Never',
          mode: 'auto',
          thresholdDry: 35,
          thresholdWet: 75,
          schedule: {
            days: ['Mon', 'Wed', 'Fri', 'Sat'],
            time: '08:00',
            duration: 30,
            enabled: true
          },
          moistureHistory: generateMockHistory(45)
        }
      ] : DEFAULT_ZONES_FOR_NEW_USER;

      localStorage.setItem(`evgrow_devices_${cleanEmail}`, JSON.stringify(initialDevices));
      localStorage.setItem(`evgrow_zones_${cleanEmail}`, JSON.stringify(initialZones));
      localStorage.setItem(`evgrow_logs_${cleanEmail}`, JSON.stringify([]));

      // Sign In immediately
      setUser({ email: cleanEmail });
      localStorage.setItem('evgrow_active_user', JSON.stringify({ email: cleanEmail }));

      setDevices(initialDevices);
      setZones(initialZones);
      setLogs([]);

      addConsoleLog(`Account registered and logged in: ${cleanEmail}`, 'info');
      resolve();
    });
  };

  // Log In Account
  const loginAccount = (email, password) => {
    return new Promise((resolve, reject) => {
      const stored = localStorage.getItem('evgrow_users');
      const users = stored ? JSON.parse(stored) : {};
      
      const cleanEmail = email.trim().toLowerCase();
      if (!users[cleanEmail] || users[cleanEmail].password !== password) {
        addConsoleLog(`Authentication failed for ${cleanEmail}`, 'error');
        reject(new Error('Invalid email address or security password.'));
        return;
      }

      // Set user context
      setUser({ email: cleanEmail });
      localStorage.setItem('evgrow_active_user', JSON.stringify({ email: cleanEmail }));

      // Load user metrics
      const userDevices = localStorage.getItem(`evgrow_devices_${cleanEmail}`);
      const userZones = localStorage.getItem(`evgrow_zones_${cleanEmail}`);
      const userLogs = localStorage.getItem(`evgrow_logs_${cleanEmail}`);

      setDevices(userDevices ? JSON.parse(userDevices) : DEFAULT_DEVICES_FOR_NEW_USER);
      setZones(userZones ? JSON.parse(userZones) : DEFAULT_ZONES_FOR_NEW_USER);
      setLogs(userLogs ? JSON.parse(userLogs) : []);

      addConsoleLog(`User authenticated: ${cleanEmail}`, 'info');
      resolve();
    });
  };

  // Sign out user
  const logOutAccount = () => {
    localStorage.removeItem('evgrow_active_user');
    setUser(null);
    setDevices([]);
    setZones([]);
    setLogs([]);
    setSelectedZoneId(null);
    setActiveTab('dashboard');
    addConsoleLog('User session terminated (signed out).', 'info');
  };

  // Provision device flow
  const provisionDevice = (name, wifiSsid) => {
    addConsoleLog(`Provisioning IoT device: ${name}...`, 'info');
    return new Promise((resolve) => {
      setTimeout(() => {
        const newDev = {
          id: 'esp32_grow_' + (devices.length + 1),
          name: name,
          wifiSsid: wifiSsid,
          batteryLevel: 100,
          solarVoltage: 4.8,
          rssi: -55,
          lastSync: 'Just Now',
          isOnline: true,
          pumpFault: false
        };
        setDevices(prev => [...prev, newDev]);
        addConsoleLog(`Pairing completed. Hardware connected to Cloud.`, 'info');
        resolve(newDev);
      }, 2500);
    });
  };

  // Create Zone
  const createZone = (zoneName, deviceId, sensorPin) => {
    const newZoneId = 'zone_' + (zones.length + 1);
    const newZone = {
      id: newZoneId,
      deviceId: deviceId,
      name: zoneName,
      sensorPin: sensorPin || 'GPIO34',
      moisture: 50,
      isWatering: false,
      lastWatered: 'Never',
      mode: 'manual',
      thresholdDry: 30,
      thresholdWet: 70,
      schedule: {
        days: ['Mon', 'Thu'],
        time: '07:00',
        duration: 30,
        enabled: true
      },
      moistureHistory: generateMockHistory(50)
    };
    setZones(prev => [...prev, newZone]);
    addConsoleLog(`Zone sensor setup complete: ${zoneName} (${newZone.sensorPin})`, 'info');
    return newZoneId;
  };

  // Update Zone
  const updateZoneDetails = (zoneId, fields) => {
    setZones(prev => prev.map(z => {
      if (z.id !== zoneId) return z;
      return { ...z, ...fields };
    }));
  };

  // Delete Zone
  const deleteZone = (zoneId) => {
    setZones(prev => prev.filter(z => z.id !== zoneId));
    addConsoleLog(`Deleted zone configuration: ${zoneId}`, 'info');
    if (selectedZoneId === zoneId) {
      setSelectedZoneId(null);
      setActiveTab('dashboard');
    }
  };

  // Water Now
  const waterZoneNow = (zoneId) => {
    const activeDevice = devices[0];
    if (!activeDevice?.isOnline) {
      showPushNotification('Command Fail', 'Device is offline. Verify WiFi signal.');
      return;
    }

    setZones(prev => prev.map(z => {
      if (z.id !== zoneId) return z;
      if (z.isWatering) return z;

      addConsoleLog(`MQTT Publish: Trigger IRRIGATE_ON on ${z.sensorPin}`, 'info');
      
      if (activeDevice.pumpFault) {
        showPushNotification('Pump Fault', `Failed to open solenoid valve for ${z.name}.`);
        return z;
      }

      return {
        ...z,
        isWatering: true,
        wateringDurationRemaining: z.schedule.duration,
        moistureBeforeWatering: Math.round(z.moisture),
        lastTriggerType: 'manual',
        lastWatered: 'Just Now'
      };
    }));
  };

  // Stop watering
  const stopWateringZone = (zoneId) => {
    setZones(prev => prev.map(z => {
      if (z.id !== zoneId) return z;
      if (!z.isWatering) return z;

      addConsoleLog(`MQTT Publish: Trigger IRRIGATE_OFF on ${z.sensorPin}`, 'info');
      
      setLogs(l => [
        {
          id: 'log_' + Date.now(),
          zoneId: z.id,
          zoneName: z.name,
          eventType: 'manual',
          triggerReason: 'Manually stopped by override',
          duration: Math.round((z.schedule.duration - (z.wateringDurationRemaining || 0))),
          moistureBefore: z.moistureBeforeWatering || 50,
          moistureAfter: Math.round(z.moisture),
          timestamp: formatSimTime(simClock)
        },
        ...l
      ]);

      return {
        ...z,
        isWatering: false,
        wateringDurationRemaining: 0
      };
    }));
  };

  // ESP32 simulation triggers
  const toggleDeviceOnline = (deviceId) => {
    setDevices(prev => prev.map(d => {
      if (d.id !== deviceId) return d;
      const nextOnline = !d.isOnline;
      addConsoleLog(`Device ${d.name} telemetry stream ${nextOnline ? 'ESTABLISHED' : 'TERMINATED'}`, nextOnline ? 'info' : 'error');
      if (!nextOnline) {
        showPushNotification('Device Offline', `${d.name} connection to cloud timed out.`);
      } else {
        showPushNotification('Device Online', `${d.name} linked back to cloud broker.`);
      }
      return { ...d, isOnline: nextOnline };
    }));
  };

  const togglePumpFault = (deviceId) => {
    setDevices(prev => prev.map(d => {
      if (d.id !== deviceId) return d;
      const nextFault = !d.pumpFault;
      addConsoleLog(`Fault simulation set to ${nextFault}`, nextFault ? 'error' : 'info');
      return { ...d, pumpFault: nextFault };
    }));
  };

  const changeTelemetryMoisture = (zoneId, val) => {
    setZones(prev => prev.map(z => {
      if (z.id !== zoneId) return z;
      return { ...z, moisture: Math.round(val) };
    }));
  };

  const toggleRainSensor = () => {
    setRainSensor(prev => {
      const nextRain = !prev.isRaining;
      addConsoleLog(`Rain sensor resistance set to ${nextRain ? 'WET' : 'DRY'}`, 'info');
      return { isRaining: nextRain };
    });
  };

  const clearLogs = () => {
    setLogs([]);
    addConsoleLog('Irrigation history logs cleared.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        registerAccount,
        loginAccount,
        logOutAccount,
        devices,
        zones,
        rainSensor,
        logs,
        simClock,
        activeTab,
        setActiveTab,
        selectedZoneId,
        setSelectedZoneId,
        pushNotification,
        consoleLogs,
        provisionDevice,
        createZone,
        updateZoneDetails,
        deleteZone,
        waterZoneNow,
        stopWateringZone,
        toggleDeviceOnline,
        togglePumpFault,
        changeTelemetryMoisture,
        toggleRainSensor,
        clearLogs,
        formatSimTime,
        theme,
        toggleTheme
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
