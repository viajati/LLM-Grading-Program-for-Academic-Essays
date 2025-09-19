import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const navItems = [
  { label: 'Home', path: '/', icon: '🏠' },
  { label: 'History', path: '/history', icon: '📜' },
  { label: 'Profile', path: '/profile', icon: '👤' },
];

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2);
}

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Responsive: show hamburger on small screens
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 700) {
        setExpanded(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 700;

  return (
    <>
      {/* Hamburger for mobile */}
      {isMobile && (
        <button
          onClick={() => setMobileOpen((v) => !v)}
          style={{
            position: 'fixed',
            top: 20,
            left: 20,
            zIndex: 100,
            background: '#5A4FCF',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            width: 44,
            height: 44,
            fontSize: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            cursor: 'pointer',
          }}
          aria-label="Open sidebar"
        >
          ☰
        </button>
      )}
      <div
        onMouseEnter={() => !isMobile && setExpanded(true)}
        onMouseLeave={() => !isMobile && setExpanded(false)}
        style={{
          position: 'fixed',
          top: 0,
          left: isMobile && !mobileOpen ? -220 : 0,
          height: '100vh',
          width: expanded || isMobile ? 200 : 80,
          background: 'linear-gradient(to bottom, #5A4FCF, #9274E4)',
          color: 'white',
          transition: 'width 0.3s, left 0.3s',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 99,
          padding: '20px 0',
          boxSizing: 'border-box',
          boxShadow: isMobile && mobileOpen ? '2px 0 12px rgba(0,0,0,0.15)' : undefined,
        }}
      >
        {/* Top: Logo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            minHeight: 56,
            justifyContent: expanded || isMobile ? 'flex-start' : 'center',
            paddingLeft: expanded || isMobile ? 20 : 0,
            transition: 'all 0.3s',
            position: 'relative',
          }}
        >
          <div style={{
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 0.3s',
          }}>
            <img
              src="/logo-placeholder.png"
              alt="Logo"
              style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: 'white' }}
            />
          </div>
          <span
            style={{
              marginLeft: expanded || isMobile ? 16 : 0,
              opacity: expanded || isMobile ? 1 : 0,
              pointerEvents: expanded || isMobile ? 'auto' : 'none',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              whiteSpace: 'nowrap',
              transition: 'opacity 0.3s, margin 0.3s',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 100,
            }}
          >
            EssayApp
          </span>
        </div>

        {/* Middle: Navigation */}
        <div style={{ width: '100%', marginTop: 40 }}>
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => { navigate(item.path); if (isMobile) setMobileOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                background: location.pathname === item.path ? '#ffffff22' : 'transparent',
                border: 'none',
                color: 'white',
                padding: expanded || isMobile ? '16px 24px' : '16px 0',
                fontSize: 18,
                fontWeight: 500,
                cursor: 'pointer',
                gap: 16,
                outline: 'none',
                borderLeft: location.pathname === item.path ? '4px solid #ffd166' : '4px solid transparent',
                transition: 'all 0.2s',
                position: 'relative',
              }}
              title={expanded || isMobile ? undefined : item.label}
            >
              <span style={{ fontSize: 22 }}>{item.icon}</span>
              <span
                style={{
                  opacity: expanded || isMobile ? 1 : 0,
                  transition: 'opacity 0.2s',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </span>
            </button>
          ))}
          {/* Login/Logout button */}
          {user ? (
            <button
              onClick={() => { logout(); navigate('/login'); if (isMobile) setMobileOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                background: 'transparent',
                border: 'none',
                color: 'white',
                padding: expanded || isMobile ? '16px 24px' : '16px 0',
                fontSize: 18,
                fontWeight: 500,
                cursor: 'pointer',
                gap: 16,
                outline: 'none',
                borderLeft: '4px solid transparent',
                transition: 'all 0.2s',
                position: 'relative',
              }}
              title={expanded || isMobile ? undefined : 'Logout'}
            >
              <span style={{ fontSize: 22 }}>🚪</span>
              <span style={{ opacity: expanded || isMobile ? 1 : 0, transition: 'opacity 0.2s' }}>Logout</span>
            </button>
          ) : (
            <button
              onClick={() => { navigate('/login'); if (isMobile) setMobileOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                background: location.pathname === '/login' ? '#ffffff22' : 'transparent',
                border: 'none',
                color: 'white',
                padding: expanded || isMobile ? '16px 24px' : '16px 0',
                fontSize: 18,
                fontWeight: 500,
                cursor: 'pointer',
                gap: 16,
                outline: 'none',
                borderLeft: location.pathname === '/login' ? '4px solid #ffd166' : '4px solid transparent',
                transition: 'all 0.2s',
                position: 'relative',
              }}
              title={expanded || isMobile ? undefined : 'Login'}
            >
              <span style={{ fontSize: 22 }}>🔑</span>
              <span style={{ opacity: expanded || isMobile ? 1 : 0, transition: 'opacity 0.2s' }}>Login</span>
            </button>
          )}
        </div>

        {/* Bottom: User Info */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            minHeight: 56,
            justifyContent: expanded || isMobile ? 'flex-start' : 'center',
            paddingLeft: expanded || isMobile ? 20 : 0,
            marginBottom: 10,
            transition: 'all 0.3s',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: '#fff',
              color: '#5A4FCF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: 18,
              userSelect: 'none',
              flexShrink: 0,
              transition: 'all 0.3s',
            }}
          >
            {user ? getInitials(user.displayName || user.email || "?") : '?'}
          </div>
          <div
            style={{
              marginLeft: expanded || isMobile ? 16 : 0,
              opacity: expanded || isMobile ? 1 : 0,
              pointerEvents: expanded || isMobile ? 'auto' : 'none',
              transition: 'opacity 0.3s, margin 0.3s',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: 100,
            }}
          >
            <div style={{ fontSize: '0.9rem' }}>{user ? (user.displayName || user.email) : 'Guest'}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>{user ? user.email : '@guest'}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar; 