import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <div className="landing-container">
        <div className="hero-illustration">
          <svg viewBox="0 0 400 400" className="illustration-svg">
            {/* Phone mockup */}
            <rect x="130" y="80" width="140" height="240" rx="20" fill="#1F2937" />
            <rect x="140" y="95" width="120" height="210" rx="8" fill="#fff" />
            
            {/* Chart elements inside phone */}
            <circle cx="170" cy="130" r="15" fill="#EF4444" opacity="0.8" />
            <rect x="185" y="125" width="30" height="10" rx="2" fill="#34D399" opacity="0.6" />
            <path d="M 150 160 Q 170 150, 190 165 T 230 155" stroke="#EF4444" strokeWidth="3" fill="none" />
            <circle cx="200" cy="200" r="25" fill="none" stroke="#EF4444" strokeWidth="15" strokeDasharray="50 100" />
            
            {/* Floating elements */}
            <circle cx="100" cy="150" r="30" fill="#60A5FA" opacity="0.3" />
            <circle cx="270" cy="120" r="25" fill="#EF4444" opacity="0.8">
              <animate attributeName="cy" values="120;110;120" dur="3s" repeatCount="indefinite" />
            </circle>
            <circle cx="90" cy="280" r="20" fill="#F59E0B" opacity="0.7" />
            <circle cx="290" cy="270" r="25" fill="#F59E0B" opacity="0.7" />
            <circle cx="310" cy="200" r="18" fill="#34D399" opacity="0.5" />
            
            {/* Decorative lines */}
            <line x1="80" y1="180" x2="120" y2="200" stroke="#FCA5A5" strokeWidth="2" strokeDasharray="5,5" opacity="0.5" />
            <line x1="280" y1="180" x2="320" y2="160" stroke="#93C5FD" strokeWidth="2" strokeDasharray="5,5" opacity="0.5" />
          </svg>
        </div>

        <h1 className="app-title">ExpenseTrac</h1>
        <p className="app-tagline">Manage your finances effortlessly</p>

        <button className="btn btn-primary btn-get-started" onClick={() => navigate('/dashboard')}>
          Get Started
        </button>

        <div className="features">
          <div className="feature-item">
            <div className="feature-icon">📊</div>
            <p>Visual Reports</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">💰</div>
            <p>Track Expenses</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📈</div>
            <p>Budget Insights</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
