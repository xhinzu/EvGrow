import React from 'react';
import { useApp } from '../context/AppContext';
import Onboarding from './mobile/Onboarding';
import Dashboard from './mobile/Dashboard';
import ZoneDetails from './mobile/ZoneDetails';
import HistoryLogs from './mobile/HistoryLogs';
import Settings from './mobile/Settings';
import { Wifi, Battery, Home, History, Settings as SettingsIcon, Sprout, Bell } from 'lucide-react';

export default function PhoneSimulator() {
  const {
    user,
    activeTab,
    setActiveTab,
    pushNotification,
    setPushNotification,
    setSelectedZoneId,
    simClock
  } = useApp();

  // Route views
  const renderScreen = () => {
    if (!user) {
      return <Onboarding />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'zone_detail':
        return <ZoneDetails />;
      case 'history':
        return <HistoryLogs />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  const handleNotificationClick = () => {
    if (pushNotification) {
      // Dismiss and route to logs
      setActiveTab('history');
    }
  };

  // Convert simulated clock to string for status bar
  const formatStatusBarTime = () => {
    const hr = simClock.hour.toString().padStart(2, '0');
    const min = simClock.minute.toString().padStart(2, '0');
    return `${hr}:${min}`;
  };

  return (
    <div className="phone-simulator-wrapper" id="phone-simulator-frame">
      <div className="phone-shell">
        
        {/* Notch */}
        <div className="phone-notch">
          <div className="phone-camera"></div>
          <div className="phone-speaker"></div>
        </div>

        {/* Status Bar */}
        <div className="phone-status-bar">
          <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{formatStatusBarTime()}</span>
          <div className="phone-status-right">
            <Wifi size={13} style={{ color: 'var(--text-primary)' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 'bold' }}>5G</span>
            <Battery size={15} style={{ color: 'var(--text-primary)' }} />
          </div>
        </div>

        {/* Slide-down Push Notification */}
        <div 
          className={`push-notification ${pushNotification ? 'visible' : ''}`}
          onClick={handleNotificationClick}
          id="phone-push-notification-banner"
        >
          <div className="push-header">
            <div className="push-app-info">
              <Sprout size={12} style={{ color: 'var(--accent)' }} />
              <span>EvGrow Cloud</span>
            </div>
            <span className="push-time">Just Now</span>
          </div>
          <div className="push-title">{pushNotification?.title || 'System Notification'}</div>
          <div className="push-desc">{pushNotification?.body || ''}</div>
        </div>

        {/* Phone Screen Viewer */}
        <div className="phone-screen">
          <div className="phone-content">
            
            {/* Display simple status logo if logged in (except detail screens) */}
            {user && activeTab !== 'zone_detail' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <Sprout size={20} className="text-primary" style={{ animation: 'pulse-water 3s infinite' }} />
                <span style={{ fontSize: '0.95rem', fontWeight: '700', letterSpacing: '-0.02em' }}>EvGrow Dashboard</span>
              </div>
            )}

            {renderScreen()}
          </div>
        </div>

        {/* Bottom Tab Bar Nav (Only when user is signed in & not on details page) */}
        {user && activeTab !== 'zone_detail' && (
          <div className="phone-tab-bar" id="phone-navigation-tabbar">
            <div 
              className={`tab-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => { setActiveTab('dashboard'); setSelectedZoneId(null); }}
              id="tab-btn-dashboard"
            >
              <Home size={18} />
              <span>My Garden</span>
            </div>
            
            <div 
              className={`tab-item ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
              id="tab-btn-history"
            >
              <History size={18} />
              <span>Logs</span>
            </div>

            <div 
              className={`tab-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
              id="tab-btn-settings"
            >
              <SettingsIcon size={18} />
              <span>Settings</span>
            </div>
          </div>
        )}

        {/* iPhone bottom home pill */}
        <div className="phone-home-indicator"></div>
      </div>
    </div>
  );
}
