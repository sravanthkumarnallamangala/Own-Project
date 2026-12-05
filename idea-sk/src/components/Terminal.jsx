// src/components/Terminal.jsx
import { useEffect, useRef, useState } from 'react';
import { useAuthContext } from '../context/AuthContext.jsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const PROMPTS = [
  { key: 'name',    q: 'What is your name?' },
  { key: 'subject', q: 'What is the subject of your message?' },
  { key: 'body',    q: 'Type your message and press Enter to send.' },
];

export default function Terminal() {
  const { user } = useAuthContext();
  const [lines,    setLines]  = useState([]);
  const [input,    setInput]  = useState('');
  const [step,     setStep]   = useState(0);
  const [answers,  setAnswers]= useState({});
  const [done,     setDone]   = useState(false);
  const [sending,  setSending]= useState(false);
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  const push = (...newLines) =>
    setLines(prev => [...prev, ...newLines]);

  // Boot sequence
  useEffect(() => {
    const boot = [
      { type:'system', text: '> idea-sk contact terminal v1.0' },
      { type:'system', text: '> Initializing secure session…' },
      { type:'system', text: `> Authenticated as: ${user?.email || 'anonymous'}` },
      { type:'system', text: '' },
      { type:'prompt', text: PROMPTS[0].q },
    ];
    boot.forEach((l, i) => setTimeout(() => setLines(prev => [...prev, l]), i * 80));
  }, []);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const submit = async (e) => {
    e.preventDefault();
    const val = input.trim();
    if (!val || done || sending) return;

    // Echo user input
    push({ type: 'input', text: `> ${val}` });
    setInput('');

    const current = PROMPTS[step];
    const newAnswers = { ...answers, [current.key]: val };
    setAnswers(newAnswers);

    if (step < PROMPTS.length - 1) {
      // Next question
      const next = step + 1;
      setStep(next);
      setTimeout(() => push({ type: 'prompt', text: PROMPTS[next].q }), 200);
    } else {
      // Send message
      setSending(true);
      push({ type: 'system', text: '' });
      push({ type: 'system', text: '> Encrypting payload…' });
      setTimeout(async () => {
        try {
          await fetch(`${API_BASE}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: sanitize(newAnswers.name),
              email: user?.email || 'anonymous@terminal.io', // Mocking email for contact model
              subject: sanitize(newAnswers.subject),
              message: sanitize(val)
            })
          });

          push({ type: 'system', text: '> Transmission complete.' });
          push({ type: 'success', text: '✓ Your message has been sent. We\'ll be in touch!' });
        } catch {
          push({ type: 'error', text: '✗ Transmission failed. Please try again.' });
        } finally {
          setSending(false);
          setDone(true);
        }
      }, 900);
    }
  };

  const reset = () => {
    setLines([]);
    setStep(0); setAnswers({}); setDone(false); setSending(false);
    setTimeout(() => {
      setLines([
        { type:'system', text: '> Session reset.' },
        { type:'system', text: '' },
        { type:'prompt', text: PROMPTS[0].q },
      ]);
    }, 50);
  };

  const typeColor = {
    system:  'var(--text3)',
    prompt:  'var(--accent-hi)',
    input:   'var(--text)',
    success: 'var(--green)',
    error:   'var(--red)',
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.h1}>Contact Terminal</h1>
        <p style={styles.subtitle}>A direct line. Secure and simple.</p>
      </div>

      <div style={styles.terminal} onClick={() => inputRef.current?.focus()}>
        {/* Window chrome */}
        <div style={styles.chrome}>
          <span style={{ ...styles.dot, background:'#ff5f57' }} />
          <span style={{ ...styles.dot, background:'#ffbd2e' }} />
          <span style={{ ...styles.dot, background:'#28c840' }} />
          <span style={styles.chromeName}>idea-sk — contact@terminal</span>
        </div>

        {/* Output */}
        <div style={styles.output}>
          {lines.map((line, i) => (
            <div key={i} style={{ ...styles.line, color: typeColor[line.type] || 'var(--text)' }}>
              {line.text}
            </div>
          ))}

          {/* Input row */}
          {!done && (
            <form onSubmit={submit} style={styles.inputRow}>
              <span style={styles.caret}>$</span>
              <input
                ref={inputRef}
                style={styles.termInput}
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={sending}
                autoFocus
                autoComplete="off"
                spellCheck={false}
              />
            </form>
          )}

          {done && (
            <div style={{ marginTop: '16px' }}>
              <button style={styles.resetBtn} onClick={reset}>
                ↺ Start new message
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <p style={styles.hint}>
        Type your answer and press <kbd style={styles.kbd}>Enter</kbd> to continue.
      </p>
    </div>
  );
}

function sanitize(str = '') {
  return str.replace(/<[^>]*>/g, '').replace(/[{}$]/g, '').trim().slice(0, 2000);
}

const styles = {
  page: { maxWidth: '720px' },
  header: { marginBottom: '28px' },
  h1: { fontSize:'24px', fontWeight:600, letterSpacing:'-0.4px', marginBottom:'4px' },
  subtitle: { color:'var(--text2)', fontSize:'14px' },

  terminal: {
    background: '#0a0c10',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    cursor: 'text',
    boxShadow: 'var(--shadow)',
  },
  chrome: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '12px 16px',
    background: '#111318',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  dot: { width:'11px', height:'11px', borderRadius:'50%' },
  chromeName: { flex:1, textAlign:'center', fontSize:'12px', color:'rgba(255,255,255,0.2)', fontFamily:'var(--mono)' },

  output: {
    padding: '20px 24px',
    minHeight: '320px',
    maxHeight: '480px',
    overflowY: 'auto',
    fontFamily: 'var(--mono)',
    fontSize: '13px',
    lineHeight: '1.8',
  },
  line: { whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  inputRow: { display:'flex', alignItems:'center', gap:'8px', marginTop:'4px' },
  caret: { color:'var(--accent)', fontFamily:'var(--mono)', fontSize:'13px', flexShrink:0 },
  termInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text)',
    fontFamily: 'var(--mono)',
    fontSize: '13px',
    caretColor: 'var(--accent)',
  },

  resetBtn: {
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--accent-hi)',
    borderRadius: 'var(--radius)',
    padding: '8px 16px',
    fontFamily: 'var(--mono)',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'var(--transition)',
  },

  hint: { fontSize:'12px', color:'var(--text3)', marginTop:'12px' },
  kbd: {
    background:'var(--surface)', border:'1px solid var(--border)',
    borderRadius:'4px', padding:'1px 6px',
    fontFamily:'var(--mono)', fontSize:'11px', color:'var(--text2)',
  },
};
