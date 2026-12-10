import {
  BarChart3,
  Bug,
  Database,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  RefreshCw,
  TestTube2,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useTestPilot } from '../hooks/useTestPilot';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/test-cases', label: 'Test Cases', icon: TestTube2 },
  { to: '/bugs', label: 'Bug Reports', icon: Bug },
  { to: '/reports', label: 'Execution Reports', icon: BarChart3 },
];

export default function Sidebar({ isOpen, onClose }) {
  const { healthStatus, loading, refreshData } = useTestPilot();

  const isDbConnected = healthStatus.apiOnline && healthStatus.database === 'connected';

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <FlaskConical size={20} />
            </div>
            <div>
              <div className="brand-title">TestPilot AI</div>
              <div className="brand-subtitle">QA Management Suite</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="demo-box">
            <div className="demo-box-title">
              <Database size={14} />
              <span>{isDbConnected ? 'MongoDB Atlas' : 'Database Status'}</span>
            </div>
            <p className="demo-box-text">
              {isDbConnected
                ? 'Synced with MongoDB Atlas (testpilot_ai).'
                : 'Backend database is currently unreachable.'}
            </p>
            <div className="demo-box-actions">
              <button
                type="button"
                className="btn-sidebar-sm"
                onClick={refreshData}
                disabled={loading}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <RefreshCw size={12} className={loading ? 'spin' : ''} />
                {loading ? 'Syncing...' : 'Refresh Data'}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
