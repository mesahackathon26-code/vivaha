import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import VivahaLogo from '../components/VivahaLogo';

// All Indian state/UT official language welcomes
const WELCOMES = [
  { text: 'Welcome', script: 'English' },
  { text: 'स्वागत है', script: 'Hindi' },
  { text: 'স্বাগতম', script: 'Bengali' },
  { text: 'స్వాగతం', script: 'Telugu' },
  { text: 'வரவேற்கிறோம்', script: 'Tamil' },
  { text: 'ಸ್ವಾಗತ', script: 'Kannada' },
  { text: 'സ്വാഗതം', script: 'Malayalam' },
  { text: 'સ્વાગત છે', script: 'Gujarati' },
  { text: 'ସ୍ୱାଗତ', script: 'Odia' },
  { text: 'ਸੁਆਗਤ ਹੈ', script: 'Punjabi' },
  { text: 'स्वागत आहे', script: 'Marathi' },
  { text: 'আদৰণি', script: 'Assamese' },
  { text: 'ꯅꯨꯡꯉꯥꯏꯇꯕ', script: 'Meitei' },
  { text: 'स्वागतम्', script: 'Sanskrit' },
  { text: 'خوش آمدید', script: 'Urdu' },
  { text: 'स्वागत अहे', script: 'Konkani' },
  { text: 'ँकाय', script: 'Mizo' },
  { text: 'जी आयां नूं', script: 'Dogri' },
  { text: 'बागत बा', script: 'Maithili' },
  { text: 'ନମସ୍କାର', script: 'Santhali' },
  { text: 'सुस्वागतम', script: 'Nepali' },
];

const Login = () => {
  const { loginWithGoogle, userRole, user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && userRole) {
      navigate(`/${userRole}`, { replace: true });
    }
  }, [user, userRole, navigate]);

  // Cycle through welcomes with crossfade
  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % WELCOMES.length);
        setIsVisible(true);
      }, 400);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError('');
      await loginWithGoogle();
    } catch (err) {
      setError('Failed to login. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const current = WELCOMES[currentIndex];
  const prev = WELCOMES[(currentIndex - 1 + WELCOMES.length) % WELCOMES.length];
  const next = WELCOMES[(currentIndex + 1) % WELCOMES.length];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Noto+Sans:wght@300;400;500;600&family=Noto+Sans+Devanagari:wght@300;400;500;600&family=Noto+Sans+Bengali:wght@300;400;500&family=Noto+Sans+Telugu:wght@300;400;500&family=Noto+Sans+Tamil:wght@300;400;500&family=Noto+Sans+Kannada:wght@300;400;500&family=Noto+Sans+Malayalam:wght@300;400;500&family=Noto+Sans+Gujarati:wght@300;400;500&family=Noto+Sans+Oriya:wght@300;400;500&family=Noto+Sans+Gurmukhi:wght@300;400;500&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        .login-root {
          font-family: 'DM Sans', 'Noto Sans', sans-serif;
          min-height: 100vh;
          display: flex;
          background: #FAFAF8;
          color: #1A1A1A;
        }

        /* ═══ LEFT PANEL ═══ */
        .login-left {
          flex: 1.1;
          display: none;
          position: relative;
          overflow: hidden;
          background: linear-gradient(170deg, #FFF7F2 0%, #FCEEE5 25%, #F2D4C6 55%, #E4B5A4 80%, #D9A090 100%);
        }

        @media (min-width: 960px) {
          .login-left {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
          }
        }

        .login-left::before {
          content: '';
          position: absolute;
          width: 600px;
          height: 600px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, rgba(255,255,255,0.25) 0%, transparent 70%);
          pointer-events: none;
        }

        /* Mandala */
        .mandala-wrap {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -55%);
          opacity: 0.07;
          animation: mandalaSpin 180s linear infinite;
        }

        @keyframes mandalaSpin {
          to { transform: translate(-50%, -55%) rotate(360deg); }
        }

        /* Welcome cycling */
        .welcome-center {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-height: 240px;
          justify-content: center;
        }

        .welcome-ghost {
          font-size: 1.3rem;
          font-weight: 400;
          color: #7A1E2C;
          height: 38px;
          display: flex;
          align-items: center;
          opacity: 0;
          transition: opacity 0.25s ease;
        }

        .welcome-ghost.show { opacity: 0.12; }

        .welcome-line {
          width: 36px;
          height: 1px;
          background: #7A1E2C;
          opacity: 0.12;
          margin: 16px 0;
        }

        .welcome-main {
          font-size: 3.2rem;
          font-weight: 600;
          color: #7A1E2C;
          letter-spacing: -0.02em;
          line-height: 1.2;
          text-align: center;
          padding: 8px 0;
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .welcome-main.show {
          opacity: 1;
          transform: translateY(0);
        }

        .welcome-label {
          font-size: 0.75rem;
          font-weight: 400;
          color: #7A1E2C;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-top: 6px;
          opacity: 0;
          transform: translateY(4px);
          transition: opacity 0.25s ease 0.04s, transform 0.25s ease 0.04s;
        }

        .welcome-label.show {
          opacity: 0.4;
          transform: translateY(0);
        }

        /* Petals */
        .petal {
          position: absolute;
          border-radius: 50% 0 50% 0;
          background: rgba(122, 30, 44, 0.04);
          animation: petalDrift linear infinite;
        }

        .petal:nth-child(1) { width: 20px; height: 20px; left: 8%; top: 15%; animation-duration: 20s; }
        .petal:nth-child(2) { width: 14px; height: 14px; right: 12%; top: 25%; animation-duration: 25s; animation-delay: -5s; }
        .petal:nth-child(3) { width: 24px; height: 24px; left: 20%; bottom: 20%; animation-duration: 22s; animation-delay: -10s; }
        .petal:nth-child(4) { width: 12px; height: 12px; right: 25%; bottom: 30%; animation-duration: 18s; animation-delay: -3s; }
        .petal:nth-child(5) { width: 16px; height: 16px; left: 65%; top: 10%; animation-duration: 28s; animation-delay: -7s; }
        .petal:nth-child(6) { width: 10px; height: 10px; left: 40%; bottom: 10%; animation-duration: 15s; animation-delay: -12s; }

        @keyframes petalDrift {
          0%   { transform: translateY(0) rotate(0deg); opacity: 0.2; }
          50%  { transform: translateY(-35px) rotate(180deg); opacity: 0.5; }
          100% { transform: translateY(0) rotate(360deg); opacity: 0.2; }
        }

        /* ═══ RIGHT PANEL ═══ */
        .login-right {
          flex: 0.9;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          position: relative;
          min-width: 0;
          background: #FAFAF8;
        }

        @media (min-width: 960px) {
          .login-right {
            max-width: 520px;
            padding: 48px 64px;
          }
        }

        @media (max-width: 959px) {
          .login-right { max-width: 100%; width: 100%; }
        }

        .login-right::before {
          content: '';
          position: absolute;
          left: 0;
          top: 15%;
          bottom: 15%;
          width: 1px;
          background: linear-gradient(to bottom, transparent, #E8D5CC 50%, transparent);
          display: none;
        }

        @media (min-width: 960px) {
          .login-right::before { display: block; }
        }

        .login-card {
          width: 100%;
          max-width: 380px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-area { margin-bottom: 52px; }

        .login-heading {
          font-size: 1.65rem;
          font-weight: 600;
          letter-spacing: -0.03em;
          margin-bottom: 8px;
          color: #1A1A1A;
          text-align: center;
          line-height: 1.3;
        }

        .login-subheading {
          font-size: 0.9rem;
          color: #888;
          text-align: center;
          margin-bottom: 40px;
          line-height: 1.55;
          max-width: 300px;
        }

        .login-error {
          width: 100%;
          padding: 12px 16px;
          background: #FFF5F5;
          border: 1px solid #FECACA;
          border-radius: 12px;
          color: #B91C1C;
          font-size: 0.85rem;
          margin-bottom: 24px;
          text-align: center;
        }

        .google-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 14px 24px;
          background: #FFFFFF;
          border: 1.5px solid #E5E5E5;
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.95rem;
          font-weight: 500;
          color: #1A1A1A;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }

        .google-btn:hover {
          border-color: #CFCFCF;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          transform: translateY(-1px);
        }

        .google-btn:active { transform: translateY(0); }

        .google-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid #E5E5E5;
          border-top-color: #7A1E2C;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .login-footer {
          margin-top: 52px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          color: #AAAAAA;
          letter-spacing: 0.02em;
        }

        .login-footer .flag { font-size: 0.95rem; }

        /* Mobile greeting */
        .mobile-greeting {
          display: none;
          text-align: center;
          margin-bottom: 36px;
          padding: 16px 24px;
          background: linear-gradient(135deg, #FFF5F0, #FCEEE5);
          border-radius: 16px;
          width: 100%;
        }

        @media (max-width: 959px) {
          .mobile-greeting { display: block; }
        }

        .mobile-greeting-text {
          font-size: 1.5rem;
          font-weight: 600;
          color: #7A1E2C;
          transition: opacity 0.5s ease, transform 0.5s ease;
        }

        .mobile-greeting-label {
          font-size: 0.7rem;
          color: #B03A48;
          opacity: 0.5;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: 4px;
          transition: opacity 0.5s ease;
        }

        /* Grain */
        .grain {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 999;
          opacity: 0.02;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-repeat: repeat;
          background-size: 256px;
        }
      `}</style>

      <div className="login-root">
        <div className="grain" />

        {/* ══ LEFT PANEL ══ */}
        <div className="login-left">
          <div className="petal" />
          <div className="petal" />
          <div className="petal" />
          <div className="petal" />
          <div className="petal" />
          <div className="petal" />

          <div className="mandala-wrap">
            <svg width="450" height="450" viewBox="0 0 400 400" fill="none">
              <circle cx="200" cy="200" r="190" stroke="#7A1E2C" strokeWidth="0.5" />
              <circle cx="200" cy="200" r="165" stroke="#7A1E2C" strokeWidth="0.3" />
              <circle cx="200" cy="200" r="140" stroke="#7A1E2C" strokeWidth="0.5" />
              <circle cx="200" cy="200" r="110" stroke="#7A1E2C" strokeWidth="0.3" />
              <circle cx="200" cy="200" r="80" stroke="#7A1E2C" strokeWidth="0.5" />
              <circle cx="200" cy="200" r="50" stroke="#7A1E2C" strokeWidth="0.3" />
              <circle cx="200" cy="200" r="20" stroke="#7A1E2C" strokeWidth="0.5" />
              {Array.from({ length: 24 }).map((_, i) => {
                const angle = (i * 15 * Math.PI) / 180;
                return (
                  <line key={i} x1="200" y1="200"
                    x2={200 + 190 * Math.cos(angle)}
                    y2={200 + 190 * Math.sin(angle)}
                    stroke="#7A1E2C" strokeWidth="0.3" />
                );
              })}
              <circle cx="200" cy="200" r="155" stroke="#7A1E2C" strokeWidth="0.4" strokeDasharray="3 10" />
              <circle cx="200" cy="200" r="95" stroke="#7A1E2C" strokeWidth="0.4" strokeDasharray="2 14" />
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i * 45 * Math.PI) / 180;
                const cx = 200 + 125 * Math.cos(angle);
                const cy = 200 + 125 * Math.sin(angle);
                return (
                  <ellipse key={`e-${i}`} cx={cx} cy={cy} rx="20" ry="8"
                    transform={`rotate(${i * 45}, ${cx}, ${cy})`}
                    stroke="#7A1E2C" strokeWidth="0.4" fill="none" />
                );
              })}
            </svg>
          </div>

          <div className="welcome-center">
            <div className={`welcome-ghost ${isVisible ? 'show' : ''}`}>{prev.text}</div>
            <div className="welcome-line" />
            <div className={`welcome-main ${isVisible ? 'show' : ''}`}>{current.text}</div>
            <div className={`welcome-label ${isVisible ? 'show' : ''}`}>{current.script}</div>
            <div className="welcome-line" />
            <div className={`welcome-ghost ${isVisible ? 'show' : ''}`}>{next.text}</div>
          </div>
        </div>

        {/* ══ RIGHT PANEL ══ */}
        <div className="login-right">
          <div className="login-card">
            <div className="logo-area">
              <VivahaLogo size="xl" showText={true} />
            </div>

            <div className="mobile-greeting">
              <div className="mobile-greeting-text" style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? 'translateY(0)' : 'translateY(6px)' }}>
                {current.text}
              </div>
              <div className="mobile-greeting-label" style={{ opacity: isVisible ? 0.5 : 0 }}>
                {current.script}
              </div>
            </div>

            <h1 className="login-heading">Bring your wedding to life</h1>
            <p className="login-subheading">AI-powered orchestration for every detail of your celebration</p>

            {error && <div className="login-error">{error}</div>}

            <button onClick={handleGoogleLogin} disabled={loading} className="google-btn">
              {loading ? (
                <div className="spinner" />
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4"/>
                    <path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.76-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853"/>
                    <path d="M4.405 11.9c-.2-.6-.314-1.24-.314-1.9 0-.66.114-1.3.314-1.9V5.51H1.064A9.996 9.996 0 000 10c0 1.614.386 3.14 1.064 4.49l3.34-2.59z" fill="#FBBC05"/>
                    <path d="M10 3.977c1.468 0 2.786.505 3.823 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.19 5.736 7.395 3.977 10 3.977z" fill="#EA4335"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div className="login-footer">
              <span className="flag">🇮🇳</span>
              <span>Crafted with care · Built for Indian Weddings</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;