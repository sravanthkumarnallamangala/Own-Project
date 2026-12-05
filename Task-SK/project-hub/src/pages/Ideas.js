import { Card } from '../components/Card.js';
import Sidebar from '../components/Sidebar.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Ideas() {
  const getMaturity = (i) => {
    const score = (i.title ? 10 : 0) + (i.problem ? 20 : 0) + (i.languages ? 15 : 0) + 
                  (i.desc ? 30 : 0) + (i.link ? 10 : 0) + (i.tags ? 15 : 0);
    return Math.min(score, 100);
  };

  const filteredIdeas = state.ideas.filter(idea => 
    (idea.title || '').toLowerCase().includes((state.searchQuery || '').toLowerCase())
  );

  const sortedIdeas = [...filteredIdeas].sort((a, b) => {
    if (state.sortBy === 'maturity') return getMaturity(b) - getMaturity(a);
    if (state.sortBy === 'complexity') return (b.complexity || 0) - (a.complexity || 0);
    return (b.timestamp || 0) - (a.timestamp || 0);
  });

  const avgMaturity = state.ideas.length 
    ? Math.round(state.ideas.reduce((acc, curr) => acc + getMaturity(curr), 0) / state.ideas.length) 
    : 0;

  return `
    ${Sidebar()}
    <div class="main">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
        <div>
          <h2 style="letter-spacing: -1px; font-weight: 800; margin: 0;">NEURAL ARCHIVE</h2>
          <p style="font-family: 'Fira Code', monospace; font-size: 0.6rem; color: var(--text-muted); margin: 5px 0 0 0;">
            ARCHIVE_HEALTH: ${avgMaturity}% AVG_MATURITY | TOTAL_NODES: ${state.ideas.length}
          </p>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <select onchange="window.handleSort(this.value)" style="background: rgba(255,255,255,0.03); border-radius: 2rem; font-size: 0.7rem; padding: 0.5rem 1rem;">
            <option value="timestamp" ${state.sortBy === 'timestamp' ? 'selected' : ''}>SORT: RECENT</option>
            <option value="maturity" ${state.sortBy === 'maturity' ? 'selected' : ''}>SORT: MATURITY</option>
            <option value="complexity" ${state.sortBy === 'complexity' ? 'selected' : ''}>SORT: LOAD</option>
          </select>
          <input 
            type="text" 
            placeholder="Filter Synapses..." 
            style="width: 250px; background: rgba(255,255,255,0.03); border-radius: 2rem; font-size: 0.8rem;" 
            oninput="window.handleSearch(this.value)"
            value="${state.searchQuery || ''}"
          >
        </div>
      </div>

      <div class="form-stack">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
          <input id="ideaTitle" placeholder="CONCEPT_NAME">
          <input id="ideaTags" placeholder="TAGS (e.g. #AI #SaaS)">
        </div>
        <input id="ideaProblem" placeholder="CORE_DEFICIT (MARKET PURPOSE)">
        <input id="ideaLanguages" placeholder="TECHNICAL_STACK (e.g. Rust, Web3)">
        <textarea id="ideaDesc" placeholder="SYNAPTIC DATA / ARCHITECTURAL SPECS"></textarea>
        <div style="display: flex; gap: 0.5rem;">
          <select id="ideaType" style="flex: 1.5;">
            <option value="software">VECT: SOFTWARE</option>
            <option value="hardware">VECT: HARDWARE</option>
          </select>
          <select id="ideaPriority" style="flex: 1;">
            <option value="3">PRIORITY: NORMAL</option>
            <option value="2">PRIORITY: HIGH</option>
            <option value="1">PRIORITY: CRITICAL</option>
          </select>
        </div>
        <button onclick="addIdea()">ARCHIVE CONCEPT</button>
      </div>

      <div class="list-container">
        ${sortedIdeas.map((idea) => {
          const originalIdx = state.ideas.indexOf(idea);
          const i = typeof idea === 'object' ? idea : { title: idea, problem: 'None', desc: '', type: 'software', resonance: 'low', languages: '', complexity: 5, archetype: 'experimental', link: '', priority: '3', tags: '', aiRating: 0 };
          
          const text = `${i.desc} ${i.problem} ${i.languages}`.toLowerCase();
          const missing = state.feasibilityMarkers.filter(m => !text.includes(m));
          const hasEnhancement = i.desc && i.desc.includes('[AUTO_ENHANCEMENT]');

          const maturity = getMaturity(i);
          const maturityColor = maturity > 80 ? 'var(--primary)' : maturity > 40 ? '#f59e0b' : 'var(--accent)';
          const priorityLabel = i.priority === '1' ? 'CRITICAL' : i.priority === '2' ? 'HIGH' : 'NORMAL';
          const priorityColor = i.priority === '1' ? 'var(--accent)' : i.priority === '2' ? '#f59e0b' : 'var(--text-muted)';
          const ratingLabel = i.aiRating >= 4 ? 'PROMISING' : i.aiRating >= 3 ? 'STABLE' : 'NEEDS_DEPTH';
          const ratingColor = i.aiRating >= 4 ? 'var(--primary)' : i.aiRating >= 3 ? '#f59e0b' : 'var(--accent)';

          const isScanning = state.scanningProgress[originalIdx] !== undefined;

          return Card(`
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <div class="status-dot ${i.resonance === 'high' ? 'status-glow' : ''}"></div>
                <h3 style="margin:0; font-family: 'Fira Code', monospace; color: white;">${i.title}</h3>
                <span class="badge ${i.type === 'software' ? 'badge-sw' : 'badge-hw'}">${i.type}</span>
                <span class="badge" style="border: 1px solid ${priorityColor}; color: ${priorityColor}; background: transparent;">${priorityLabel}</span>
              </div>
              <div style="display: flex; gap: 8px;">
                ${missing.length > 0 ? `<button onclick="selfCorrect(${originalIdx})" style="background: transparent; border: 1px solid var(--primary); color: var(--primary); padding: 0.4rem 0.8rem; font-size: 0.75rem;">Self-Correct</button>` : ''}
                ${hasEnhancement ? `<button onclick="undoEnhancement(${originalIdx})" style="background: transparent; border: 1px solid var(--accent); color: var(--accent); padding: 0.4rem 0.8rem; font-size: 0.75rem;">Undo Enhancement</button>` : ''}
                <button id="copy-btn-${originalIdx}" onclick="copySpecs(${originalIdx})" style="background: transparent; border: 1px solid var(--border); color: var(--text-muted); padding: 0.4rem 0.8rem; font-size: 0.75rem;">Copy Specs</button>
                <button onclick="promoteToIncubator(${originalIdx})" style="background: var(--primary); padding: 0.4rem 0.8rem; font-size: 0.75rem;">Promote</button>
                <button onclick="deleteIdea(${originalIdx})" style="background:transparent; border: 1px solid #ef4444; color: #ef4444; padding: 0.4rem 0.8rem; font-size: 0.75rem;">Delete</button>
              </div>
            </div>
            <div style="display: flex; gap: 5px; margin-top: -5px; flex-wrap: wrap;">
              ${(i.tags || '').split(' ').map(tag => tag ? `<span style="font-size: 0.6rem; color: var(--primary); opacity: 0.7;">${tag}</span>` : '').join('')}
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 0.75rem; font-family: 'Fira Code', monospace;">
               <div style="color: var(--text-muted);">MATURITY_INDEX: <span style="color: var(--primary);">${maturity}%</span></div>
               <div style="color: var(--text-muted); text-align: right;">SYNAPTIC_LOAD: <span style="color: var(--accent);">${i.complexity}/10</span></div>
            </div>
            <div class="progress-container" style="height: 2px; margin: 0;"><div class="progress-bar" style="width: ${maturity}%; background: ${maturityColor};"></div></div>
            
            ${isScanning ? `
              <div style="margin-top: 10px; width: 100%;">
                <div style="display: flex; justify-content: space-between; font-size: 0.6rem; font-family: 'Fira Code', monospace; color: var(--primary); margin-bottom: 4px;">
                  <span>NEURAL_SCAN_IN_PROGRESS...</span>
                  <span>${Math.round(state.scanningProgress[originalIdx])}%</span>
                </div>
                <div class="progress-container" style="margin: 0; height: 4px;">
                  <div class="progress-bar" style="width: ${state.scanningProgress[originalIdx]}%; background: var(--primary);"></div>
                </div>
              </div>
            ` : `
              <div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--border); display: flex; justify-content: space-between; align-items: center;">
                <div style="font-family: 'Fira Code', monospace; font-size: 0.65rem; color: var(--text-muted);">
                  AI_RATING: <span style="color: ${ratingColor}; letter-spacing: 2px;">
                    ${'★'.repeat(i.aiRating || 0)}${'☆'.repeat(5 - (i.aiRating || 0))}
                  </span>
                  <span style="margin-left: 8px; opacity: 0.6;">[${ratingLabel}]</span>
                </div>
                <button onclick="runAiScan(${originalIdx})" id="scan-btn-${originalIdx}" style="background: transparent; border: 1px solid var(--primary); color: var(--primary); padding: 2px 8px; font-size: 0.6rem;">RE-SCAN</button>
              </div>
            `}

            <p class="problem-statement" style="margin-top: 5px;">${i.problem}</p>
            <div style="font-size: 0.8rem; border: 1px solid rgba(255,255,255,0.05); padding: 10px; background: rgba(0,0,0,0.2);">
              <p class="idea-detail" style="margin-top: 0;"><strong>Stack:</strong> ${i.languages || 'NONE_SPECIFIED'}</p>
              <p class="idea-detail" style="white-space: pre-wrap;">${i.desc}</p>
              ${i.link ? `<p class="idea-detail" style="margin-bottom: 0;"><a href="${i.link}" target="_blank" style="color: var(--primary); text-decoration: none;">>> ACCESS_EXTERNAL_NODE</a></p>` : ''}
            </div>
          </div>
        `)}).join('') || `<p style="text-align:center; color: var(--text-muted); padding: 2rem;">No matching concepts found in the archive.</p>`}
      </div>
    </div>
  `;
}

window.addIdea = function () {
  const title = document.getElementById('ideaTitle');
  const problem = document.getElementById('ideaProblem');
  const desc = document.getElementById('ideaDesc');
  const languages = document.getElementById('ideaLanguages');
  const tags = document.getElementById('ideaTags');
  const link = document.getElementById('ideaLink');
  const type = document.getElementById('ideaType');
  const priority = document.getElementById('ideaPriority');
  const archetype = document.getElementById('ideaArchetype');
  const complexity = document.getElementById('ideaComplexity');
  const resonance = document.getElementById('ideaResonance');

  if (title.value) {
    state.ideas.unshift({ 
      title: title.value, 
      problem: problem.value,
      languages: languages.value,
      tags: tags.value,
      link: link.value,
      desc: desc.value, 
      type: type.value,
      priority: priority.value,
      archetype: archetype.value,
      complexity: complexity.value,
      resonance: resonance.value,
      aiRating: 0,
      timestamp: Date.now()
    });
    // Reset inputs
    [title, problem, languages, link, desc, tags].forEach(el => el && (el.value = ''));
    type.value = 'software';
    archetype.value = 'experimental';
    complexity.value = 5;
    resonance.value = 'low';

    save('ideas', state.ideas);
    window.runAiScan(0); // Trigger initial AI scan for the new idea
    window.renderApp();
  }
};

window.handleSearch = function (val) {
  state.searchQuery = val;
  window.renderApp();
};

window.promoteToIncubator = function (i) {
  const idea = state.ideas[i];
  state.projects.unshift({ 
    name: idea.title, 
    problem: idea.problem || '',
    languages: idea.languages || '',
    desc: idea.desc || '',
    tags: idea.tags || '',
    archetype: idea.archetype || 'experimental',
    complexity: idea.complexity || 5,
    link: idea.link || '',
    priority: idea.priority || '3',
    resonance: idea.resonance || 'low',
    status: 'planning',
    completed: false 
  });
  save('projects', state.projects);
  alert(`CONCEPT EVOLVED: ${idea.title} has been moved to the Incubator.`);
  window.navigate('projects');
};

window.deleteIdea = function (i) {
  state.ideas.splice(i, 1);
  save('ideas', state.ideas);
  window.renderApp();
};

window.undoEnhancement = function (i) {
  const idea = state.ideas[i];
  const marker = "\n\n[AUTO_ENHANCEMENT]:";
  
  if (idea.desc && idea.desc.includes(marker)) {
    const lastIdx = idea.desc.lastIndexOf(marker);
    state.ideas[i].desc = idea.desc.substring(0, lastIdx);
    save('ideas', state.ideas);
    window.renderApp();
  }
};

window.selfCorrect = function (i) {
  const idea = state.ideas[i];
  const text = `${idea.desc || ''} ${idea.problem || ''} ${idea.languages || ''}`.toLowerCase();
  const missing = state.feasibilityMarkers.filter(m => !text.includes(m));

  if (missing.length > 0) {
    const suggestions = missing.slice(0, 3).map(m => m.toUpperCase());
    state.ideas[i].desc = (state.ideas[i].desc || '') + `\n\n[AUTO_ENHANCEMENT]: Integrated ${suggestions.join(', ')} vectors.`;
    save('ideas', state.ideas);
    window.renderApp();
  }
};

window.runAiScan = async function (i) {
  const idea = state.ideas[i];
  if (!idea) return;

  // Initialize simulated progress tracking
  state.scanningProgress[i] = 0;
  window.renderApp();

  const progInterval = setInterval(() => {
    if (state.scanningProgress[i] < 90) {
      // Increment progress randomly to simulate active thinking
      state.scanningProgress[i] += Math.random() * 12;
      if (state.scanningProgress[i] > 90) state.scanningProgress[i] = 90;
      window.renderApp();
    }
  }, 400);

  try {
    const API_KEY = import.meta.env.VITE_GEMINI_AI_API_KEY; 
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Act as a senior software architect. Evaluate this project idea for technical feasibility and market clarity. 
            Return ONLY a single digit from 1 to 5 (5 being highest quality).
            Title: ${idea.title} | Problem: ${idea.problem} | Stack: ${idea.languages} | Description: ${idea.desc}`
          }]
        }]
      })
    });

    const data = await response.json();
    const aiResult = data.candidates[0].content.parts[0].text.trim();
    
    // Extract the first digit found in the AI's response
    const score = parseInt(aiResult.match(/\d/)?.[0] || "1");

    // Complete progress bar
    clearInterval(progInterval);
    state.scanningProgress[i] = 100;
    window.renderApp();

    // Brief delay so user sees 100% before the UI swaps back to the rating
    await new Promise(r => setTimeout(r, 400));
    delete state.scanningProgress[i];

    state.ideas[i].aiRating = Math.min(Math.max(score, 1), 5);
    save('ideas', state.ideas);
  } catch (error) {
    console.error("Neural Scan Failure:", error);
    clearInterval(progInterval);
    delete state.scanningProgress[i];
    // Fallback to local heuristic if the API handshake fails
    state.ideas[i].aiRating = idea.desc?.length > 150 ? 3 : 2;
  }

  window.renderApp();
};