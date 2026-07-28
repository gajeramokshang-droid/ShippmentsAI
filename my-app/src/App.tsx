import React, { useState } from 'react';
import './App.css';

import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomeView from './components/HomeView';
import LoginView from './components/LoginView';
import SignupView from './components/SignupView';
import ShipmentsView from './components/ShipmentsView';
import LiveMapView from './components/LiveMapView';
import AIPredictorsView from './components/AIPredictorsView';
import AlertsView from './components/AlertsView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';

function App() {
  const [currentView, setCurrentView] = useState<string>('home');

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setCurrentView('login');
  };

  
// When you click LOGOUT:
// Removes the auth token from browser storage
// Changes current page back to 'home'


  const renderEngine = () => {
    switch (currentView) {
      case 'home':         return <HomeView onNavigate={setCurrentView} />;
      case 'login':        return <LoginView onLoginSuccess={() => setCurrentView('shipments')} onNavigate={setCurrentView} />;
      case 'signup':       return <SignupView onNavigate={setCurrentView} />;
      case 'shipments':    return <ShipmentsView />;
      case 'live-map':     return <LiveMapView />;
      case 'ai-predictors':return <AIPredictorsView />;
      case 'alerts':       return <AlertsView />;
      case 'analytics':    return <AnalyticsView />;
      case 'settings':     return <SettingsView />;
      default:             return <HomeView onNavigate={setCurrentView} />;
    }
  };

  const isAuthPage = ['home', 'login', 'signup'].includes(currentView);

  if (isAuthPage) {
    return <div className="auth-container">{renderEngine()}</div>;
  }

  const isMapView = currentView === 'live-map';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#050d1a' }}>
      <Header onLogout={handleLogout} />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <Sidebar onNavigate={setCurrentView} activeView={currentView} />
        <main style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          background: '#050d1a',
          padding: isMapView ? '0' : '24px',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {renderEngine()}
        </main>
      </div>
    </div>
  );
}

export default App;

