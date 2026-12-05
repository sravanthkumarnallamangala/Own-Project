// src/components/AuthGate.jsx
import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';

export default function AuthGate() {
  const { login, register, loginAnon } = useAuthContext();
  const [mode,  setMode]  = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [pass,  setPass]  = useState('');
  const [err,   setErr]   = useState('');
  const [busy,  setBusy]  = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      mode === 'login' ? await login(email, pass) : await register(email, pass);
    } catch (ex) {
      setErr(friendlyError(ex.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="fade-in">
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoMark}>SK</span>
          <span style={styles.logoText}>idea<strong>sk</strong></span>
        </div>
        <p style={styles.tagline}>Capture, organise, ship ideas.</p>

        {/* Tabs */}
        <div style={styles.tabs}>
          {['login','register'].map(m => (
            <button
              key={m}
              style={{ ...styles.tab, ...(mode===m ? styles.tabActive : {}) }}
              onClick={() => { setMode(m); setErr(''); }}
            >{m === 'login' ? 'Sign in' : 'Create account'}</button>
          ))}
        </div>

        <form onSubmit={handle} style={styles.form}>
          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email" value={email} required
            placeholder="you@example.com"
            onChange={e => setEmail(e.target.value)}
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password" value={pass} required
            placeholder="••••••••"
            onChange={e => setPass(e.target.value)}
            minLength={6}
          />

          {err && <p style={styles.err}>{err}</p>}

          <button style={styles.btnPrimary} type="submit" disabled={busy}>
            {busy ? <Spinner size={16} color="#fff" /> : (mode === 'login' ? 'Sign in' : 'Create account')}
          </button>
        </form>

        <div style={styles.divider}><span>or</span></div>

        <button style={styles.btnGhost} onClick={() => loginAnon()} disabled={busy}>
          Continue anonymously
        </button>
      </div>
    </div>
  );
}

function friendlyError(code) {
  const map = {
    'auth/user-not-found':      'No account found with that email.',
    'auth/wrong-password':      'Incorrect password.',
    'auth/email-already-in-use':'An account already exists with this email.',
    'auth/weak-password':       'Password must be at least 6 characters.',
    'auth/invalid-email':       'Please enter a valid email address.',
    'auth/too-many-requests':   'Too many attempts. Please try again later.',
  };
  return map[code] || 'Something went wrong. Please try again.';
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg)',
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '400px',
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '40px 36px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px',
  },
  logoMark: {
    width: '36px', height: '36px',
    borderRadius: 'var(--radius)',
    background: 'var(--accent)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--mono)',
    fontSize: '13px', fontWeight: 700,
    color: '#fff',
  },
  logoText: {
    fontSize: '22px',
    color: 'var(--text)',
    letterSpacing: '-0.5px',
  },
  tagline: {
    color: 'var(--text2)',
    fontSize: '13px',
    marginBottom: '28px',
  },
  tabs: {
    display: 'flex',
    background: 'var(--bg3)',
    borderRadius: 'var(--radius)',
    padding: '4px',
    marginBottom: '24px',
    gap: '4px',
  },
  tab: {
    flex: 1,
    padding: '8px',
    borderRadius: '7px',
    background: 'transparent',
    color: 'var(--text2)',
    fontSize: '13px',
    fontWeight: 500,
    transition: 'var(--transition)',
    border: 'none',
  },
  tabActive: {
    background: 'var(--surface)',
    color: 'var(--text)',
    boxShadow: 'var(--shadow-sm)',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: 'var(--text2)', fontWeight: 500, marginTop: '8px' },
  input: {
    width: '100%',
    padding: '10px 14px',
    background: 'var(--bg3)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    color: 'var(--text)',
    fontSize: '14px',
    transition: 'border-color var(--transition)',
    outline: 'none',
  },
  err: {
    fontSize: '12px',
    color: 'var(--red)',
    background: 'var(--red-lo)',
    borderRadius: 'var(--radius-sm)',
    padding: '8px 12px',
    marginTop: '4px',
  },
  btnPrimary: {
    marginTop: '16px',
    width: '100%',
    padding: '11px',
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: 'var(--radius)',
    fontWeight: 600,
    fontSize: '14px',
    transition: 'opacity var(--transition)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    minHeight: '42px',
  },
  divider: {
    display: 'flex', alignItems: 'center', gap: '12px',
    color: 'var(--text3)', fontSize: '12px',
    margin: '20px 0',
    '::before': { content:'""', flex:1, height:'1px', background:'var(--border)' },
  },
  btnGhost: {
    width: '100%',
    padding: '10px',
    background: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    color: 'var(--text2)',
    fontSize: '13px',
    fontWeight: 500,
    transition: 'border-color var(--transition), color var(--transition)',
  },
};
