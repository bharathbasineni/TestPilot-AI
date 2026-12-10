import { AlertCircle, CheckCircle2, Menu, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTestPilot } from '../hooks/useTestPilot';
import Sidebar from './Sidebar';

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/test-cases': 'Test Cases',
  '/bugs': 'Bug Reports',
  '/reports': 'Test Execution Reports',
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { healthStatus, loading, error, notification, refreshData, dismissNotification } =
    useTestPilot();

  const pageTitle = ROUTE_TITLES[pathname] || 'TestPilot AI';

  const isHealthy = healthStatus.apiOnline && healthStatus.database === 'connected';
  const statusText = !healthStatus.apiOnline
    ? 'API Offline'
    : healthStatus.database === 'connected'
      ? 'MongoDB Connected'
      : 'DB Disconnected';

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
          </div>

          <div className="topbar-right">
            <span
              className={`pill-indicator ${
                isHealthy
                  ? 'pill-api-online'
                  : healthStatus.apiOnline
                    ? 'pill-api-warn'
                    : 'pill-api-offline'
              }`}
              title={`API: ${healthStatus.apiOnline ? 'Online' : 'Offline'} | Database: ${healthStatus.database}`}
            >
              <span className="dot" />
              <span className="pill-api-text">{statusText}</span>
            </span>
          </div>
        </header>

        <main className="page-content">
          {error && (
            <div className="alert-banner alert-error" role="alert">
              <div className="alert-content">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={refreshData}
                disabled={loading}
              >
                <RefreshCw size={13} className={loading ? 'spin' : ''} />
                Retry
              </button>
            </div>
          )}

          {notification && (
            <div
              className={`alert-banner ${
                notification.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
              role="status"
            >
              <div className="alert-content">
                {notification.type === 'success' ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{notification.message}</span>
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={dismissNotification}
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
}
