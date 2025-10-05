import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import './Layout.css';

function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <button className="menu-btn" onClick={() => navigate('/dashboard')}>
              ☰
            </button>
          </div>
          <div className="header-center">
            <h2 className="header-title">
              {location.pathname === '/dashboard' && '🏠 Dashboard'}
              {location.pathname === '/new-expense' && '✏️ New Expense'}
              {location.pathname === '/reports' && '📊 Reports'}
            </h2>
          </div>
          <div className="header-right">
            <button className="notification-btn">🔔</button>
            <div className="user-avatar">👤</div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        <button
          className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}
          onClick={() => navigate('/dashboard')}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-label">Home</span>
        </button>
        <button
          className={`nav-item ${location.pathname === '/new-expense' ? 'active' : ''}`}
          onClick={() => navigate('/new-expense')}
        >
          <span className="nav-icon add-icon">+</span>
          <span className="nav-label">Add</span>
        </button>
        <button
          className={`nav-item ${location.pathname === '/reports' ? 'active' : ''}`}
          onClick={() => navigate('/reports')}
        >
          <span className="nav-icon">📊</span>
          <span className="nav-label">Reports</span>
        </button>
      </nav>
    </div>
  );
}

export default Layout;
