// src/components/Sidebar.jsx
import { useAuthContext } from '../context/AuthContext.jsx';

const NAV = [
  { id: 'dashboard', icon: '⬡', label: 'Dashboard' },
  { id: 'ideas',     icon: '◈', label: 'Ideas'     },
  { id: 'projects',  icon: '📁', label: 'Projects' },
  { id: 'tasks',     icon: '◻', label: 'Daily Tasks' },
  { id: 'terminal',  icon: '▸', label: 'Terminal' },
  { id: 'settings',  icon: '⚙', label: 'Settings' },
];

export default function Sidebar({ activePage, onNavigate }) {
  const { user, logout } = useAuthContext();

  const initial = user?.email
    ? user.email[0].toUpperCase()
    : '?';

  return (
    <aside style={styles.aside}>
      {/* Brand */}
      <div style={styles.brand}>
        <div style={styles.logoMark}>SK</div>
        <span style={styles.logoText}>idea<strong>sk</strong></span>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {NAV.map(({ id, icon, label }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              style={{ ...styles.navItem, ...(active ? styles.navItemActive : {}) }}
              onClick={() => onNavigate(id)}
            >
              <span style={styles.navIcon}>{icon}</span>
              <span>{label}</span>
              {active && <span style={styles.activeBar} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.userRow}>
          <div style={styles.avatar}>{initial}</div>
          <div style={styles.userInfo}>
            <p style={styles.userName} className="truncate">
              {user?.email || 'Anonymous'}
            </p>
            <p style={styles.userRole}>Member</p>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={logout} title="Sign out">
          ⏻
        </button>
      </div>
    </aside>
  );
}

const styles = {
  aside: {
    position: 'fixed',
    top: 0, left: 0,
    width: 'var(--sidebar-w)',
    height: '100vh',
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    zIndex: 100,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0 8px',
    marginBottom: '32px',
  },
  logoMark: {
    width: '32px', height: '32px',
    borderRadius: '8px',
    background: 'var(--accent)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--mono)',
    fontSize: '11px', fontWeight: 700,
    color: '#fff',
    flexShrink: 0,
  },
  logoText: {
    fontSize: '18px',
    letterSpacing: '-0.4px',
    color: 'var(--text)',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: 'var(--radius)',
    background: 'transparent',
    color: 'var(--text2)',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'background var(--transition), color var(--transition)',
    position: 'relative',
    textAlign: 'left',
    width: '100%',
    cursor: 'pointer',
    border: 'none',
  },
  navItemActive: {
    background: 'var(--accent-lo)',
    color: 'var(--accent-hi)',
  },
  navIcon: {
    fontSize: '16px',
    width: '20px',
    textAlign: 'center',
    flexShrink: 0,
  },
  activeBar: {
    position: 'absolute',
    right: '0',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '3px',
    height: '20px',
    borderRadius: '2px',
    background: 'var(--accent)',
  },
  footer: {
    borderTop: '1px solid var(--border)',
    paddingTop: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  userRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: '32px', height: '32px',
    borderRadius: '50%',
    background: 'var(--surface)',
    border: '1px solid var(--border-hi)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: 600,
    color: 'var(--text)',
    flexShrink: 0,
  },
  userInfo: { minWidth: 0 },
  userName: {
    fontSize: '12px',
    fontWeight: 500,
    color: 'var(--text)',
    maxWidth: '120px',
  },
  userRole: {
    fontSize: '11px',
    color: 'var(--text3)',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text3)',
    width: '30px', height: '30px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '14px',
    transition: 'color var(--transition), border-color var(--transition)',
    flexShrink: 0,
    cursor: 'pointer',
  },
};
