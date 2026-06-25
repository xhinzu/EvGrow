import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Trash2, Calendar, Clock, Sliders, Play, Square, AlertTriangle, Droplet } from 'lucide-react';

export default function ZoneDetails() {
  const {
    devices,
    zones,
    selectedZoneId,
    setSelectedZoneId,
    setActiveTab,
    updateZoneDetails,
    deleteZone,
    waterZoneNow,
    stopWateringZone,
    simClock
  } = useApp();

  const zone = zones.find(z => z.id === selectedZoneId);
  const activeDevice = devices[0];

  const [timeFilter, setTimeFilter] = useState('24h'); // 24h | 7d | 30d
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  // Editable states that sync with context
  if (!zone) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
        Zone details not found.
      </div>
    );
  }

  const handleModeChange = (mode) => {
    updateZoneDetails(zone.id, { mode });
  };

  const handleThresholdChange = (key, value) => {
    updateZoneDetails(zone.id, { [key]: parseInt(value) });
  };

  const toggleDay = (day) => {
    const currentDays = zone.schedule.days;
    let nextDays = [];
    if (currentDays.includes(day)) {
      nextDays = currentDays.filter(d => d !== day);
    } else {
      nextDays = [...currentDays, day];
    }
    updateZoneDetails(zone.id, {
      schedule: { ...zone.schedule, days: nextDays }
    });
  };

  const handleScheduleTimeChange = (time) => {
    updateZoneDetails(zone.id, {
      schedule: { ...zone.schedule, time }
    });
  };

  const handleDurationChange = (duration) => {
    updateZoneDetails(zone.id, {
      schedule: { ...zone.schedule, duration: parseInt(duration) }
    });
  };

  const handleScheduleToggle = () => {
    updateZoneDetails(zone.id, {
      schedule: { ...zone.schedule, enabled: !zone.schedule.enabled }
    });
  };

  const handleDelete = () => {
    deleteZone(zone.id);
  };

  // Get data points based on filter
  const getFilteredData = () => {
    const rawData = zone.moistureHistory || [];
    if (timeFilter === '24h') {
      return rawData.slice(-24);
    } else if (timeFilter === '7d') {
      // Map to 7 points
      return rawData.filter((_, idx) => idx % 3 === 0).slice(-7);
    } else {
      // 30d points
      return rawData.filter((_, idx) => idx % 4 === 0).slice(-15);
    }
  };

  const dataPoints = getFilteredData();

  // Create SVG path from data points
  const generateSvgPath = (points, width, height) => {
    if (points.length < 2) return '';
    const xStep = width / (points.length - 1);
    
    // Map moisture (0-100) to svg Y (height-10 to 10)
    const mapY = (val) => {
      const graphHeight = height - 20;
      return height - 10 - (val / 100) * graphHeight;
    };

    let path = `M 0 ${mapY(points[0].moisture)}`;
    for (let i = 1; i < points.length; i++) {
      const x = i * xStep;
      const y = mapY(points[i].moisture);
      path += ` L ${x} ${y}`;
    }
    return path;
  };

  const generateAreaPath = (points, width, height) => {
    if (points.length < 2) return '';
    const xStep = width / (points.length - 1);
    
    const mapY = (val) => {
      const graphHeight = height - 20;
      return height - 10 - (val / 100) * graphHeight;
    };

    let path = `M 0 ${height - 5} L 0 ${mapY(points[0].moisture)}`;
    for (let i = 1; i < points.length; i++) {
      const x = i * xStep;
      const y = mapY(points[i].moisture);
      path += ` L ${x} ${y}`;
    }
    path += ` L ${width} ${height - 5} Z`;
    return path;
  };

  const width = 320;
  const height = 130;
  const linePath = generateSvgPath(dataPoints, width, height);
  const areaPath = generateAreaPath(dataPoints, width, height);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      
      {/* Navigation Header */}
      <div className="header-navigation-row">
        <button className="back-btn" onClick={() => { setSelectedZoneId(null); setActiveTab('dashboard'); }} id="btn-back-dashboard">
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '700' }}>{zone.name}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{zone.sensorPin} Configuration</span>
        </div>
        <button 
          className="back-btn" 
          onClick={() => setShowConfirmDelete(true)} 
          style={{ color: 'var(--danger)' }}
          title="Delete Zone"
          id="btn-delete-zone-trigger"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Moisture History Graph */}
      <div className="chart-container-card" id="history-graph-card">
        <div className="chart-header">
          <span className="chart-header-title">Moisture Levels</span>
          <div className="chart-filters">
            {['24h', '7d', '30d'].map(f => (
              <button
                key={f}
                className={`chart-filter-btn ${timeFilter === f ? 'active' : ''}`}
                onClick={() => setTimeFilter(f)}
                id={`btn-filter-history-${f}`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Drawing */}
        <div style={{ position: 'relative', height: `${height}px` }}>
          <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart">
            <defs>
              <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <line x1="0" y1={height - 10} x2={width} y2={height - 10} className="chart-axis-line" />
            <line x1="0" y1={10} x2={width} y2={10} className="chart-grid-line" />
            <line x1="0" y1={height / 2} x2={width} y2={height / 2} className="chart-grid-line" />

            {/* Grid labels */}
            <text x="5" y="18" className="chart-axis-text">100%</text>
            <text x="5" y={(height / 2) + 3} className="chart-axis-text">50%</text>
            <text x="5" y={height - 14} className="chart-axis-text">0%</text>

            {dataPoints.length >= 2 && (
              <>
                {/* Area Gradient Fill */}
                <path d={areaPath} className="chart-area-fill" />
                {/* Line Path */}
                <path d={linePath} className="chart-data-line" />
                
                {/* Points */}
                {dataPoints.map((pt, idx) => {
                  const xStep = width / (dataPoints.length - 1);
                  const x = idx * xStep;
                  const y = height - 10 - (pt.moisture / 100) * (height - 20);
                  
                  // Only display dots for 7d / 30d to avoid clutter, or last point for 24h
                  if (dataPoints.length < 15 || idx === dataPoints.length - 1) {
                    return (
                      <circle
                        key={idx}
                        cx={x}
                        cy={y}
                        r="3.5"
                        className="chart-data-point"
                        id={`chart-dot-${idx}`}
                      >
                        <title>{pt.date} {pt.time}: {pt.moisture}%</title>
                      </circle>
                    );
                  }
                  return null;
                })}
              </>
            )}
          </svg>
        </div>
        
        {/* Info stats details */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>CURRENT SOIL</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--accent-light)' }}>
              {Math.round(zone.moisture)}%
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>WATER VALUE TARGET</span>
            <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>
              {zone.thresholdDry}% to {zone.thresholdWet}%
            </span>
          </div>
        </div>
      </div>

      {/* Mode Selectors */}
      <h3 style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
        Irrigation Control Mode
      </h3>
      <div className="mode-selector-grid" id="mode-selector-tabs">
        <button
          className={`mode-select-btn ${zone.mode === 'manual' ? 'active' : ''}`}
          onClick={() => handleModeChange('manual')}
          id="btn-mode-manual"
        >
          <Sliders size={16} />
          <span>Manual</span>
        </button>
        <button
          className={`mode-select-btn ${zone.mode === 'scheduled' ? 'active' : ''}`}
          onClick={() => handleModeChange('scheduled')}
          id="btn-mode-scheduled"
        >
          <Calendar size={16} />
          <span>Timer</span>
        </button>
        <button
          className={`mode-select-btn ${zone.mode === 'auto' ? 'active' : ''}`}
          onClick={() => handleModeChange('auto')}
          id="btn-mode-auto"
        >
          <Clock size={16} />
          <span>AI / Auto</span>
        </button>
      </div>

      {/* Screen Panels based on mode */}
      
      {/* 1. Manual mode - Instant Water Controls */}
      {zone.mode === 'manual' && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '20px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px'
        }} id="panel-manual-mode">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Trigger manual solenoid override. Watering is tracked and logged in history.
          </span>
          
          {zone.isWatering ? (
            <button 
              onClick={() => stopWateringZone(zone.id)} 
              className="btn-primary" 
              style={{ backgroundColor: 'var(--danger)', width: '100%' }}
              id="btn-manual-stop-watering"
            >
              <Square size={16} fill="currentColor" />
              Stop Watering Now
            </button>
          ) : (
            <button 
              onClick={() => waterZoneNow(zone.id)} 
              className="btn-primary" 
              style={{ backgroundColor: 'var(--info)', width: '100%' }}
              id="btn-manual-start-watering"
            >
              <Play size={16} fill="currentColor" />
              Start Watering Now
            </button>
          )}
        </div>
      )}

      {/* 2. Threshold Controls - Dry / Wet (AI and Scheduled/Timer) */}
      {(zone.mode === 'auto' || zone.mode === 'scheduled') && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '16px'
        }} id="panel-threshold-settings">
          <h4 style={{ fontSize: '0.8rem', color: 'var(--accent-light)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', fontWeight: '600' }}>
            <Sliders size={14} />
            Moisture Thresholds
          </h4>
          
          {/* Dry limit */}
          <div className="hw-slider-row" style={{ marginBottom: '14px' }}>
            <div className="hw-slider-header">
              <span className="hw-slider-name" style={{ color: 'var(--text-secondary)' }}>Dry Limit (Water Starts)</span>
              <span className="hw-slider-val" style={{ color: 'var(--warning)' }}>{zone.thresholdDry}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={zone.thresholdDry}
              onChange={(e) => handleThresholdChange('thresholdDry', e.target.value)}
              className="custom-slider"
              id="slider-threshold-dry"
            />
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px', display: 'block' }}>
              In Auto Mode, pump starts if moisture drops below this value.
            </span>
          </div>

          {/* Wet Limit */}
          <div className="hw-slider-row">
            <div className="hw-slider-header">
              <span className="hw-slider-name" style={{ color: 'var(--text-secondary)' }}>Wet Limit (Water Bypasses)</span>
              <span className="hw-slider-val" style={{ color: 'var(--info)' }}>{zone.thresholdWet}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={zone.thresholdWet}
              onChange={(e) => handleThresholdChange('thresholdWet', e.target.value)}
              className="custom-slider"
              id="slider-threshold-wet"
            />
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px', display: 'block' }}>
              Irrigation is skipped if current levels exceed this threshold.
            </span>
          </div>
        </div>
      )}

      {/* 3. Timer schedule settings */}
      {(zone.mode === 'scheduled' || zone.mode === 'auto') && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '20px'
        }} id="panel-timer-scheduler">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--accent-light)', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', fontWeight: '600' }}>
              <Calendar size={14} />
              Watering Schedule
            </h4>
            <label className="switch-toggle" style={{ width: '38px', height: '20px' }} id="schedule-active-toggle">
              <input
                type="checkbox"
                checked={zone.schedule.enabled}
                onChange={handleScheduleToggle}
              />
              <span className="switch-slider" style={{ borderRadius: '20px' }}></span>
            </label>
          </div>

          <div style={{ opacity: zone.schedule.enabled ? 1 : 0.4, transition: 'opacity 0.2s' }}>
            
            {/* Days select */}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Selected Watering Days</span>
            <div className="day-selector-row">
              {daysOfWeek.map((day) => (
                <div
                  key={day}
                  className={`day-circle ${zone.schedule.days.includes(day) ? 'active' : ''}`}
                  onClick={() => zone.schedule.enabled && toggleDay(day)}
                  id={`btn-day-toggle-${day}`}
                >
                  {day.slice(0, 1)}
                </div>
              ))}
            </div>

            {/* Time select & Duration row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', marginTop: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Start Clock Time
                </label>
                <input
                  type="time"
                  value={zone.schedule.time}
                  disabled={!zone.schedule.enabled}
                  onChange={(e) => handleScheduleTimeChange(e.target.value)}
                  className="input-field"
                  style={{ padding: '8px 10px', fontSize: '0.8rem' }}
                  id="input-schedule-time"
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Duration (secs)
                </label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={zone.schedule.duration}
                  disabled={!zone.schedule.enabled}
                  onChange={(e) => handleDurationChange(e.target.value)}
                  className="input-field"
                  style={{ padding: '8px 10px', fontSize: '0.8rem' }}
                  id="input-schedule-duration"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation Modal inside phone viewport */}
      {showConfirmDelete && (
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
        }} id="confirm-delete-modal">
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '20px',
            width: '100%',
            maxWidth: '300px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <AlertTriangle size={36} style={{ color: 'var(--danger)', margin: '0 auto' }} />
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '600', color: 'var(--text-primary)' }}>Remove Zone?</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>
                This will delete the configuration and historical charts for <strong>{zone.name}</strong> from your profile.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button onClick={() => setShowConfirmDelete(false)} className="btn-outline" style={{ padding: '8px' }}>
                Cancel
              </button>
              <button 
                onClick={handleDelete} 
                className="btn-primary" 
                style={{ backgroundColor: 'var(--danger)', padding: '8px' }}
                id="btn-delete-zone-confirm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
