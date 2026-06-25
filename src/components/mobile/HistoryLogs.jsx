import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, Trash2, Calendar, Droplet, CloudRain, AlertTriangle, Play } from 'lucide-react';

export default function HistoryLogs() {
  const { logs, zones, clearLogs } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Filter logic
  const filteredLogs = logs.filter(log => {
    // 1. Text Search
    const textMatch = 
      log.zoneName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.triggerReason.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Zone filter
    const zoneMatch = zoneFilter === 'all' || log.zoneId === zoneFilter;

    // 3. Type filter
    const typeMatch = typeFilter === 'all' || 
      (typeFilter === 'watering' && ['manual', 'scheduled', 'auto'].includes(log.eventType)) ||
      log.eventType === typeFilter;

    return textMatch && zoneMatch && typeMatch;
  });

  const getEventIcon = (type) => {
    switch (type) {
      case 'manual':
        return <Play size={14} style={{ color: 'var(--text-secondary)' }} />;
      case 'scheduled':
        return <Calendar size={14} style={{ color: '#FFA726' }} />;
      case 'auto':
        return <Droplet size={14} style={{ color: 'var(--accent)' }} />;
      case 'skip':
        return <CloudRain size={14} style={{ color: '#00B0FF' }} />;
      case 'fault':
        return <AlertTriangle size={14} style={{ color: 'var(--danger)' }} />;
      default:
        return <Droplet size={14} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      
      {/* Header section with Clear Logs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', marginTop: '10px' }}>
        <div>
          <h2 className="screen-title" style={{ fontSize: '1.25rem' }}>System History</h2>
          <p className="screen-subtitle">Irrigation logs & telemetry alerts</p>
        </div>
        
        {logs.length > 0 && (
          <button 
            onClick={clearLogs} 
            className="back-btn" 
            style={{ color: 'var(--text-muted)' }} 
            title="Clear all logs"
            id="btn-clear-logs"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="filters-container" id="logs-filter-container">
        <div className="search-input-wrap">
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search events, reasons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field"
            style={{ paddingLeft: '32px', paddingTop: '8px', paddingBottom: '8px', fontSize: '0.8rem' }}
            id="input-logs-search"
          />
        </div>

        <div className="select-wrap">
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="custom-select"
            id="select-logs-zone"
          >
            <option value="all">All Zones</option>
            {zones.map(z => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="custom-select"
            id="select-logs-type"
          >
            <option value="all">All Event Types</option>
            <option value="watering">Watering Runs</option>
            <option value="skip">Rain Skips</option>
            <option value="fault">System Alarms</option>
          </select>
        </div>
      </div>

      {/* Logs Scroll List */}
      <div className="logs-list" id="logs-list-wrapper">
        {filteredLogs.map((log) => (
          <div key={log.id} className="log-item-card" id={`log-item-${log.id}`}>
            <div className="log-item-top">
              <div className="log-item-title-row">
                {getEventIcon(log.eventType)}
                <span style={{ color: 'var(--text-primary)' }}>{log.zoneName}</span>
                <span className={`log-type-tag ${log.eventType}`}>
                  {log.eventType}
                </span>
              </div>
              <span className="log-item-time">{log.timestamp}</span>
            </div>

            <div className="log-item-details">
              {log.triggerReason}
            </div>

            {log.eventType !== 'skip' && log.eventType !== 'fault' && log.duration > 0 && (
              <div className="log-item-meta">
                <span>Duration: <strong>{log.duration}s</strong></span>
                <span>Moisture: <strong>{log.moistureBefore}% → {log.moistureAfter}%</strong></span>
              </div>
            )}
            
            {log.eventType === 'fault' && (
              <div style={{ fontSize: '0.7rem', color: 'var(--danger)', fontWeight: '600', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertTriangle size={12} />
                Valve solenoid feedback mismatch. Offline check required.
              </div>
            )}
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="empty-state" style={{ padding: '30px 10px' }} id="logs-empty-state">
            <Search size={30} style={{ color: 'var(--text-muted)' }} />
            <span>No matching event logs found. Try adjusting filters.</span>
          </div>
        )}
      </div>

    </div>
  );
}
