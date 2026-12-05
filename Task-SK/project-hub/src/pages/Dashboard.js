import { Card } from '../components/Card.js';
import Sidebar from '../components/Sidebar.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Dashboard() {
  // Update viewed count to clear the sidebar glow
  const currentCount = (state.ideas || []).length + (state.tasks || []).length + (state.systemEvents || []).length;
  state.lastViewedLogCount = currentCount;
  save('lastViewedLogCount', currentCount);

  const completedTasks = (state.tasks || []).filter(t => t.completed).length;
  const totalTasks = (state.tasks || []).length;
  const taskPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const completedProjects = (state.projects || []).filter(p => typeof p === 'object' && p.completed).length;
  const totalProjects = (state.projects || []).length;
  const projectPercent = totalProjects ? Math.round((completedProjects / totalProjects) * 100) : 0;

  // New: Identity Verification Progress
  const profilePercent = (state.user ? 34 : 0) + (state.role ? 33 : 0) + (state.bio ? 33 : 0);

  // New: Media Saturation (Target of 10 uploads for 100% density)
  const mediaPercent = Math.min(Math.round((state.uploads.length / 10) * 100), 100);

  // Master Metric: System Coherence
  const coherence = Math.round((taskPercent + projectPercent + profilePercent) / 3);

  // Vault Distribution Logic (Required for the visual heatmap and bars)
  const ideaCount = (state.ideas || []).length;
  const projCount = (state.projects || []).length;
  const taskCount = (state.tasks || []).length;
  const totalNodes = ideaCount + projCount + taskCount;
  const ideaDist = totalNodes ? Math.round((ideaCount / totalNodes) * 100) : 0;
  const projDist = totalNodes ? Math.round((projCount / totalNodes) * 100) : 0;
  const taskDist = totalNodes ? Math.max(0, 100 - ideaDist - projDist) : 0;

  const calculateFeasibility = (idea) => {
    let score = 55; // Base technical baseline
    const text = `${idea.desc || ''} ${idea.problem || ''} ${idea.languages || ''}`.toLowerCase();
    
    // Metadata depth bonus
    score += Math.min(text.length / 40, 15);
    
    // Technical keyword detection
    state.feasibilityMarkers.forEach(marker => {
      if (text.includes(marker)) score += 4;
    });
    
    return Math.min(score, 99);
  };

  const avgFeasibility = state.ideas.length
    ? Math.round(state.ideas.reduce((acc, curr) => acc + calculateFeasibility(curr), 0) / state.ideas.length)
    : 0;

  const feasibilityColor = avgFeasibility > 85 ? 'var(--primary)' : avgFeasibility > 70 ? '#f59e0b' : 'var(--accent)';
  const feasibilityStatus = avgFeasibility > 85 ? 'HIGH' : avgFeasibility > 70 ? 'MODERATE' : 'LOW';

  const feasibilityGuidance = avgFeasibility > 85 
    ? "Neural patterns stable. Technical depth and keyword density optimal." 
    : avgFeasibility > 70
      ? "Moderate coherence. Recommendation: Increase technical detail regarding APIs, Databases, or Scalability."
      : "Low resolution. Error: Missing core technical markers (Cloud, API, DB) and detailed architectural specifications.";

  const nextTask = (state.tasks || []).find(t => !t.completed);

  const activeIncubations = (state.projects || []).filter(p => typeof p === 'object' && !p.completed).slice(0, 3);

  const now = new Date();
  const alerts = (state.tasks || [])
    .map((t, i) => ({ ...t, originalIndex: i }))
    .filter(t => {
      if (t.completed || !t.date || !t.time) return false;
      return new Date(`${t.date}T${t.time}`) < now;
    });

  // Consolidate System Log (Chronological Interleaving)
  const logEntries = [
    ...(state.ideas || []).map(i => ({ ...i, logType: 'IDEA' })),
    ...(state.tasks || []).map(t => ({ ...t, logType: 'TASK' })),
    ...(state.systemEvents || []).map(e => ({ ...e, logType: 'SYSTEM' }))
  ]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, 8)
    .map(entry => ({
      type: entry.logType,
      label: entry.title || 'UNNAMED_SIGNAL',
      meta: entry.logType === 'IDEA' ? (entry.type || 'Concept').toUpperCase() : 
            entry.logType === 'SYSTEM' ? (entry.status || 'OK') :
            (entry.completed ? 'RESOLVED' : 'ACTIVE')
    }));

  // Calculate Average Session Duration
  const avgSessionMs = (state.sessionHistory || []).length
    ? state.sessionHistory.reduce((acc, curr) => acc + (curr.duration || 0), 0) / state.sessionHistory.length
    : 0;

  const formatDuration = (ms) => {
    const d = Math.floor(ms / 1000);
    const h = Math.floor(d / 3600).toString().padStart(2, '0');
    const m = Math.floor((d % 3600) / 60).toString().padStart(2, '0');
    const s = (d % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  // Real-time telemetry side-effect
  setTimeout(() => {
    if (window.hudInterval) clearInterval(window.hudInterval);
    window.hudInterval = setInterval(() => {
      const clock = document.getElementById('live-clock');
      const uptime = document.getElementById('session-timer');
      const total = document.getElementById('total-uptime');
      if (!clock || !uptime || !total) {
        clearInterval(window.hudInterval);
        return;
      }

      const formatTime = (ms) => {
        const diff = Math.floor(ms / 1000);
        const h = Math.floor(diff / 3600).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
        const s = (diff % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
      };

      clock.innerText = new Date().toLocaleTimeString();
      const sessionDuration = Date.now() - state.sessionStart;
      uptime.innerText = formatTime(sessionDuration);
      total.innerText = formatTime(state.cumulativeUptime + sessionDuration);
    }, 1000);
  }, 0);

  // Generate Diagnostic Data for the Neural Archive
  const diagnostics = (state.ideas || []).map(idea => {
    const text = `${idea.desc || ''} ${idea.problem || ''} ${idea.languages || ''}`.toLowerCase();
    return {
      title: idea.title || 'Untitled Concept',
      missing: state.feasibilityMarkers.filter(m => !text.includes(m))
    };
  });

  // Generate real activity heatmap data (Last 40 days)
  const activityData = Array.from({ length: 40 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (39 - i));
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const ds = `${year}-${month}-${day}`; 
    return { ds, count: (state.tasks || []).filter(t => t.date === ds).length };
  });
  const maxActivity = Math.max(...activityData.map(d => d.count), 1);

  return `
    ${Sidebar()}
    <div class="main">
      <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">
        <div>
          <h2 style="letter-spacing: -1px; font-size: 1.5rem; color: var(--text-muted); margin: 0;">SYSTEM_OS // <span style="color: white;">CORE_HUD</span></h2>
          <div style="font-family: 'Fira Code', monospace; font-size: 0.7rem; color: var(--text-muted); margin-top: 5px; display: flex; align-items: center; gap: 10px;">
            <span style="display: flex; align-items: center; gap: 4px;"><span class="status-dot status-glow"></span> CLOCK: <span id="live-clock" style="color: white;">--:--:--</span></span>
            <span>|</span>
            <span>UPTIME: <span id="session-timer" style="color: white;">00:00:00</span></span>
            <span>|</span>
            <span title="Cumulative Operational Time">TOTAL: <span id="total-uptime" style="color: var(--primary);">00:00:00</span></span>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 2rem;">
        ${Card(`
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h3 style="color: var(--primary); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 0.5rem; letter-spacing: 1px;">Master System Coherence</h3>
              <p style="font-size: 3.5rem; font-weight: 900; margin: 0; line-height: 1; font-family: 'Fira Code', monospace;">${coherence}<span style="font-size: 1.5rem; opacity: 0.5;">%</span></p>
            </div>
            <div style="flex: 1; max-width: 400px; text-align: right;">
              <div class="progress-container" style="height: 10px; background: rgba(255,255,255,0.03);"><div class="progress-bar" style="width: ${coherence}%"></div></div>
              <div style="display: flex; height: 4px; border-radius: 2px; overflow: hidden; margin-top: 12px; background: rgba(255,255,255,0.01);">
                <div style="width: ${ideaDist}%; background: #94a3b8;" title="Archive: ${ideaDist}%"></div>
                <div style="width: ${projDist}%; background: var(--primary);" title="Incubator: ${projDist}%"></div>
                <div style="width: ${taskDist}%; background: #8b5cf6;" title="Flow: ${taskDist}%"></div>
              </div>
              <p style="color: var(--text-muted); font-size: 0.6rem; margin-top: 5px; font-family: 'Fira Code', monospace; text-transform: uppercase;">
                Dist: ${ideaDist}% ARC / ${projDist}% INC / ${taskDist}% FLW
              </p>
            </div>
          </div>
        `)}
      </div>

      <div class="dashboard-grid">
        ${Card(`
          <h3>Ideas Archive Progress</h3> 
          <p class="neural-pulse" style="font-size: 2.2rem; font-weight: 900;">${state.ideas.length}</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">CONCEPTS_STAGED</p>
          <div class="progress-container"><div class="progress-bar" style="width: ${Math.min((state.ideas.length / 50) * 100, 100)}%; opacity: 0.5;"></div></div>
        `)}
        ${Card(`
          <h3>Incubator Development</h3> 
          <p style="font-size: 2.2rem; font-weight: 900; color: var(--primary);">${projectPercent}%</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">PROJECT_COMPLETION_RATE</p>
          <div class="progress-container"><div class="progress-bar" style="width: ${projectPercent}%"></div></div>
        `)}
        ${Card(`
          <h3>Flow Pathway Sync</h3> 
          <p style="font-size: 2.2rem; font-weight: 900; color: var(--primary);">${taskPercent}%</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">TASK_SYNC_INTEGRITY</p>
          <div class="progress-container"><div class="progress-bar" style="width: ${taskPercent}%"></div></div>
        `)}
        ${Card(`
          <h3>Identity Verification</h3> 
          <p style="font-size: 2.2rem; font-weight: 900; color: #8b5cf6;">${profilePercent}%</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">VERIFICATION_LEVEL</p>
          <div class="progress-container"><div class="progress-bar" style="width: ${profilePercent}%; background: #8b5cf6;"></div></div>
        `)}
        ${Card(`
          <h3>Media Uplink Density</h3> 
          <p style="font-size: 2.2rem; font-weight: 900; color: #f59e0b;">${mediaPercent}%</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">ASSET_SATURATION</p>
          <div class="progress-container"><div class="progress-bar" style="width: ${mediaPercent}%; background: #f59e0b;"></div></div>
        `)}
        ${Card(`
          <h3>AI Feasibility Scan</h3> 
          <p style="font-size: 2.2rem; font-weight: 900; color: ${feasibilityColor}; font-family: 'Fira Code', monospace;">${avgFeasibility}%</p>
          <p style="color:var(--text-muted); font-size: 0.65rem; letter-spacing: 1px;">QUALITY_INDEX: ${feasibilityStatus} <span onclick="toggleAIDiagnostic(true)" style="cursor: pointer; color: ${feasibilityColor}; text-decoration: underline;">[ VIEW_DIAGNOSTIC ]</span></p>
          <div class="progress-container"><div class="progress-bar" style="width: ${avgFeasibility}%; background: ${feasibilityColor};"></div></div>
        `)}
      </div>

      <div style="margin-top: 2rem;">
        ${Card(`
          <h3 style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">Next Neural Gateway</h3>
          <p style="font-size: 1.2rem; margin: 10px 0; font-family: 'Fira Code', monospace;">${nextTask ? `>> ${nextTask.time || '--:--'} | ${nextTask.title}` : '>> ALL PATHWAYS CLEAR.'}</p>
        `)}
      </div>

      <div style="margin-top: 2rem;">
        ${Card(`
          <h3 style="color: var(--primary); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 1.5rem; letter-spacing: 1px;">Incubation Chamber // Project Status</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
            ${activeIncubations.map(p => `
              <div style="border: 1px solid var(--border); padding: 1rem; border-radius: var(--radius-luxury); background: rgba(255,255,255,0.02);">
                <p style="margin: 0; font-family: 'Fira Code', monospace; font-size: 0.85rem; color: white;">${p.name}</p>
                <p style="margin: 5px 0 0; color: var(--primary); font-size: 0.6rem; letter-spacing: 1px;">[ STATUS: EVOLVING / STABLE ]</p>
                <div class="progress-container" style="height: 2px; margin-top: 8px;"><div class="progress-bar" style="width: ${Math.floor(Math.random() * 40 + 30)}%"></div></div>
              </div>
            `).join('') || `<p style="color: var(--text-muted); font-size: 0.85rem; font-family: monospace;">$ no_active_nodes_detected</p>`}
          </div>
        `)}
      </div>

      ${alerts.length > 0 ? `
      <div style="margin-top: 2rem;">
        ${Card(`
          <h3 style="color: var(--accent); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 1rem; letter-spacing: 1px;">!! SYSTEM_ALERTS // OVERDUE_PATHWAYS</h3>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${alerts.map(a => `
              <div style="display: flex; justify-content: space-between; align-items: center; border-left: 2px solid var(--accent); padding-left: 10px; font-family: 'Fira Code', monospace; font-size: 0.85rem;">
                <span>${a.title}</span>
                <div style="display: flex; align-items: center; gap: 15px;">
                  <span style="color: var(--accent); opacity: 0.8;">[DELAYED: ${a.date} ${a.time}]</span>
                  <button onclick="resolveTask(${a.originalIndex})" style="background: var(--accent); color: #000; padding: 0.3rem 0.6rem; font-size: 0.7rem; font-weight: 900; border-radius: 0;">RESOLVE</button>
                </div>
              </div>
            `).join('')}
          </div>
        `)}
      </div>` : ''}

      <div style="margin-top: 2rem; display: grid; grid-template-columns: 2fr 1fr; gap: 1rem;">
        ${Card(`
            <h3 style="color: var(--primary); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 1.5rem; letter-spacing: 1px;">System Log // Telemetry</h3>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; font-family: 'Fira Code', monospace; font-size: 0.7rem; text-align: left;">
                <thead>
                  <tr style="border-bottom: 1px solid var(--border); color: var(--text-muted);">
                    <th style="padding: 0.5rem;">SIGNAL</th>
                    <th style="padding: 0.5rem;">IDENTIFIER</th>
                    <th style="padding: 0.5rem;">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  ${logEntries.map(entry => `
                    <tr style="border-bottom: 1px solid rgba(255,255,255,0.02);">
                      <td style="padding: 0.5rem; color: ${entry.type === 'IDEA' ? '#94a3b8' : 'var(--primary)'};">[${entry.type}]</td>
                      <td style="padding: 0.5rem;">${entry.label}</td>
                      <td style="padding: 0.5rem; color: var(--text-muted); opacity: 0.8;">${entry.meta}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="3" style="padding: 1rem; color: var(--text-muted);">$ no_telemetry</td></tr>'}
                </tbody>
              </table>
            </div>
        `)}

        ${Card(`
          <h3 style="color: var(--primary); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 1.5rem; letter-spacing: 1px;">Uptime Archive</h3>
          <div style="font-family: 'Fira Code', monospace; font-size: 0.65rem;">
            ${state.sessionHistory.map(h => {
              const diff = Math.floor(h.duration / 1000);
              const hrs = Math.floor(diff / 3600).toString().padStart(2, '0');
              const mins = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
              const secs = (diff % 60).toString().padStart(2, '0');
              return `
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.02); padding: 5px 0;">
                  <span style="color: var(--text-muted); font-size: 0.7rem;">[${h.timestamp}]</span>
                  <span style="color: white;">${hrs}:${mins}:${secs}</span>
                </div>
              `;
            }).join('') || '<p style="color: var(--text-muted); padding: 10px 0;">$ no_history_recorded</p>'}
          </div>
        `)}
      </div>

      <div id="ai-modal" class="modal-overlay" style="display: none;">
        <div class="modal-container">
          ${Card(`
            <h3 style="color: var(--primary); letter-spacing: 2px; margin-bottom: 1.5rem;">NEURAL_DIAGNOSTIC_REPORT</h3>
            <div style="display: flex; flex-direction: column; gap: 1.5rem; font-family: 'Fira Code', monospace; font-size: 0.75rem;">
              ${diagnostics.map(d => `
                <div style="border-left: 1px solid var(--border); padding-left: 1rem;">
                  <p style="color: white; margin: 0 0 8px 0; font-weight: bold;">> ${d.title.toUpperCase()}</p>
                  <p style="color: var(--text-muted); margin: 0; line-height: 1.4;">
                    MISSING_VECTORS: ${d.missing.length ? d.missing.map(m => `<span style="color: var(--accent); opacity: 0.8;">${m.toUpperCase()}</span>`).join(', ') : '<span style="color: var(--primary);">NONE [OPTIMIZED]</span>'}
                  </p>
                </div>
              `).join('') || '<p style="color: var(--text-muted);">$ no_active_ideas_in_archive</p>'}
            </div>
            <button onclick="toggleAIDiagnostic(false)" style="margin-top: 2rem; width: 100%; background: transparent; border: 1px solid var(--primary); color: var(--primary);">CLOSE_REPORT</button>
          `)}
        </div>
      </div>
    </div>
  `;
}

window.resolveTask = function (i) {
  state.tasks[i].completed = true;
  save('tasks', state.tasks);
  window.renderApp();
};

window.toggleAIDiagnostic = function(show) {
  document.getElementById('ai-modal').style.display = show ? 'flex' : 'none';
};