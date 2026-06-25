import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Droplet, Plus, Thermometer, ShieldAlert, Cpu, Heart, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const {
    devices,
    zones,
    activeTab,
    setActiveTab,
    setSelectedZoneId,
    waterZoneNow,
    stopWateringZone,
    createZone
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newZoneName, setNewZoneName] = useState('');
  const [newSensorPin, setNewSensorPin] = useState('GPIO32');
  const [errorMsg, setErrorMsg] = useState('');

  const activeDevice = devices[0];
  const totalZones = zones.length;
  const wateringZonesCount = zones.filter(z => z.isWatering).length;
  const avgMoisture = totalZones > 0 
    ? Math.round(zones.reduce((sum, z) => sum + z.moisture, 0) / totalZones) 
    : 0;

  // Handle click on card (go to details)
  const handleCardClick = (zoneId) => {
    setSelectedZoneId(zoneId);
    setActiveTab('zone_detail');
  };

  // Water Now click handler
  const handleWaterClick = (e, zone) => {
    e.stopPropagation(); // prevent card click navigation
    if (zone.isWatering) {
      stopWateringZone(zone.id);
    } else {
      waterZoneNow(zone.id);
    }
  };

  const handleAddZoneSubmit = (e) => {
    e.preventDefault();
    if (!newZoneName) {
      setErrorMsg('Zone label is required.');
      return;
    }
    
    // Check if pin already used
    const pinInUse = zones.some(z => z.sensorPin === newSensorPin);
    if (pinInUse) {
      setErrorMsg(`Sensor pin ${newSensorPin} is already linked to another zone.`);
      return;
    }

    createZone(newZoneName, activeDevice.id, newSensorPin);
    setNewZoneName('');
    setNewSensorPin('GPIO32');
    setErrorMsg('');
    setShowAddModal(false);
  };

  // Calculate circular SVG progress values
  const getCircumference = (radius) => 2 * Math.PI * radius;
  const getStrokeDashoffset = (percentage, radius) => {
    const circ = getCircumference(radius);
    return circ - (percentage / 100) * circ;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      
      {/* Device Connection Warning Banner */}
      {activeDevice && !activeDevice.isOnline && (
        <div className="alert-banner" style={{ marginBottom: '16px' }} id="dashboard-offline-banner">
          <ShieldAlert size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>Device Offline</strong>
            <div style={{ fontSize: '0.75rem', marginTop: '2px', color: 'rgba(255,255,255,0.8)' }}>
              Lost connection. Check Wi-Fi settings on ESP32 setup AP.
            </div>
          </div>
        </div>
      )}

      {/* Main stats dashboard cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '18px' }}>
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
            Avg Soil Moisture
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '4px 0' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--accent)' }}>{avgMoisture}%</span>
          </div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
            Across {totalZones} active zones
          </span>
        </div>

        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
            Pump Status
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '6px 0' }}>
            {wateringZonesCount > 0 ? (
              <>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--info)', animation: 'pulse-water 1s infinite' }}></div>
                <span style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--info)' }}>Watering ({wateringZonesCount})</span>
              </>
            ) : (
              <>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--text-muted)' }}></div>
                <span style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Idle</span>
              </>
            )}
          </div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
            System health: Excellent
          </span>
        </div>
      </div>

      {/* Header section with Plus Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: '600' }}>
          Garden Zones
        </h3>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: 'var(--primary)',
            border: 'none',
            borderRadius: '50%',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
          title="Add New Zone"
          id="btn-open-add-zone"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Zones list cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} id="zones-list-container">
        {zones.map((zone) => {
          const circleRadius = 18;
          const strokeDashoffset = getStrokeDashoffset(zone.moisture, circleRadius);
          const circ = getCircumference(circleRadius);

          let strokeColor = 'var(--accent)';
          if (zone.moisture < zone.thresholdDry) strokeColor = 'var(--warning)';
          if (zone.isWatering) strokeColor = 'var(--info)';

          return (
            <div
              key={zone.id}
              className={`zone-card ${zone.isWatering ? 'watering' : ''} ${zone.mode === 'auto' ? 'auto' : ''}`}
              onClick={() => handleCardClick(zone.id)}
              id={`zone-card-${zone.id}`}
            >
              <div className="zone-card-header">
                <div className="zone-name-wrap">
                  <span className="zone-name">{zone.name}</span>
                  <span className="zone-device-id">{zone.sensorPin} • Last: {zone.lastWatered}</span>
                </div>
                <div className="zone-badge-row">
                  <span className={`badge-item ${zone.mode}`}>
                    {zone.mode}
                  </span>
                </div>
              </div>

              <div className="zone-card-metrics">
                <div className="zone-metric-box">
                  <div className="moisture-circle-progress">
                    <svg width="48" height="48" style={{ transform: 'rotate(-90deg)' }}>
                      <circle
                        cx="24"
                        cy="24"
                        r={circleRadius}
                        stroke="var(--border-color)"
                        strokeWidth="3"
                        fill="transparent"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r={circleRadius}
                        stroke={strokeColor}
                        strokeWidth="3.5"
                        fill="transparent"
                        strokeDasharray={circ}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                      />
                    </svg>
                    <span className="moisture-text">{Math.round(zone.moisture)}%</span>
                  </div>

                  <div className="metric-text-details">
                    <span className="metric-label">Soil State</span>
                    {zone.isWatering ? (
                      <span className="metric-status-desc watering">Irrigating...</span>
                    ) : zone.moisture < zone.thresholdDry ? (
                      <span className="metric-status-desc" style={{ color: 'var(--warning)' }}>Dry - Needs Water</span>
                    ) : zone.moisture > zone.thresholdWet ? (
                      <span className="metric-status-desc" style={{ color: 'var(--accent-light)' }}>Saturated</span>
                    ) : (
                      <span className="metric-status-desc">Moist & Healthy</span>
                    )}
                  </div>
                </div>

                {/* Quick Water Manual override button */}
                <button
                  className={`btn-action-water ${zone.isWatering ? 'active' : ''}`}
                  onClick={(e) => handleWaterClick(e, zone)}
                  title={zone.isWatering ? 'Stop watering' : 'Start watering'}
                  id={`btn-water-toggle-${zone.id}`}
                >
                  <Droplet size={18} fill={zone.isWatering ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          );
        })}

        {zones.length === 0 && (
          <div className="empty-state">
            <Heart size={36} className="text-secondary" />
            <span>No zones setup yet. Click the '+' button at the top to add a zone linked to your ESP32 controller.</span>
          </div>
        )}
      </div>

      {/* Add Zone Inline Dialog Modal */}
      {showAddModal && (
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
        }} id="add-zone-modal">
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '20px',
            width: '100%',
            maxWidth: '340px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Add Garden Zone</h3>

            {errorMsg && (
              <div style={{ fontSize: '0.75rem', color: 'var(--danger)', background: 'var(--danger-glow)', padding: '6px 10px', borderRadius: '4px' }}>
                {errorMsg}
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Zone Label Name
              </label>
              <input
                type="text"
                placeholder="e.g. Backyard Lawn"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                className="input-field"
                id="add-zone-name-input"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                ESP32 GPIO Pin
              </label>
              <select
                value={newSensorPin}
                onChange={(e) => setNewSensorPin(e.target.value)}
                className="custom-select"
                style={{ width: '100%', padding: '10px' }}
                id="add-zone-pin-select"
              >
                <option value="GPIO32">GPIO 32 (Analog Input 1)</option>
                <option value="GPIO33">GPIO 33 (Analog Input 2)</option>
                <option value="GPIO34">GPIO 34 (Analog Input 3)</option>
                <option value="GPIO35">GPIO 35 (Analog Input 4)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
              <button 
                type="button" 
                onClick={() => { setShowAddModal(false); setErrorMsg(''); }} 
                className="btn-outline" 
                style={{ padding: '8px' }}
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleAddZoneSubmit} 
                className="btn-primary" 
                style={{ padding: '8px' }}
                id="btn-add-zone-submit"
              >
                Save Zone
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
