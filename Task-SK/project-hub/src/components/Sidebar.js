import { state } from '../state.js';

export default function Sidebar() {
  const isActive = (page) => state.currentPage === page ? 'active' : '';
  
  // Calculate if there are new signals in the log
  const currentLogCount = (state.ideas || []).length + (state.tasks || []).length + (state.systemEvents || []).length;
  const hasNewLogs = currentLogCount > state.lastViewedLogCount;

  return `
    <div class="sidebar">
      <div>
        <h3 style="letter-spacing: 2px; font-weight: 900; color: var(--primary); margin-bottom: 5px;">STEALTH HUB</h3>
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 20px;">
          <span class="status-dot ${hasNewLogs || state.isSyncing ? 'status-glow' : ''}" 
                style="background: ${state.isSyncing ? 'var(--accent)' : 'var(--primary)'}"></span>
          <span style="font-size: 0.6rem; color: var(--text-muted); font-family: monospace; letter-spacing: 1px;">
            SYSTEM: ${state.isSyncing ? 'UPLINK_ACTIVE' : hasNewLogs ? 'SIGNAL_DETECTED' : 'STABLE'}
          </span>
        </div>
      </div>
      <nav>
        <button class="${isActive('dashboard')}" onclick="navigate('dashboard')">Analytics</button>
        <button class="${isActive('ideas')}" onclick="navigate('ideas')">Ideas Lab</button>
        <button class="${isActive('projects')}" onclick="navigate('projects')">Incubator</button>
        <button class="${isActive('tasks')}" onclick="navigate('tasks')">Pathways</button>
        <button class="${isActive('uploads')}" onclick="navigate('uploads')">📤 UPLOADS</button>
        <button class="${isActive('settings')}" onclick="navigate('settings')">⚙️ IDENTITY</button>
      </nav>
      <div class="data-ticker">
        <div class="ticker-scroll">
          $ AUTH_TOKEN_VALID // CRYPTO_SYNC_OK // ${state.user?.toUpperCase()}_CONNECTED // NODE_COUNT: ${state.ideas.length + state.projects.length} // LATENCY: 14ms // 
        </div>
      </div>
    </div>
  `;
}