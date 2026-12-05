import { Card } from '../components/Card.js';
import Sidebar from '../components/Sidebar.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Projects() {
  return `
    ${Sidebar()}
    <div class="main">
      <h2 style="letter-spacing: -1px; font-weight: 800;">IDEA INCUBATOR</h2>
      <div class="form-stack">
        <input id="projInput" placeholder="NODE IDENTIFIER / PROJECT NAME">
        <input id="projProblem" placeholder="CORE OBJECTIVE (PROBLEM STATEMENT)">
        <input id="projLanguages" placeholder="TECH STACK (e.g. C++, Rust, React)">
        <textarea id="projDesc" placeholder="TECHNICAL SPECIFICATIONS / BUILD NOTES"></textarea>
        <select id="projStatus">
          <option value="planning">STATUS: PLANNING_PHASE</option>
          <option value="active">STATUS: ACTIVE_DEVELOPMENT</option>
          <option value="halted">STATUS: TEMPORARY_HALT</option>
        </select>
        <button onclick="addProject()">INITIATE INCUBATION</button>
      </div>

      <div class="list-container">
      ${state.projects.map((p, idx) => {
        const project = typeof p === 'object' ? p : { name: p, completed: false, status: 'planning', priority: '3' };
        const statusColor = project.status === 'active' ? 'var(--primary)' : project.status === 'halted' ? 'var(--accent)' : 'var(--text-muted)';
        const priorityColor = project.priority === '1' ? 'var(--accent)' : project.priority === '2' ? '#f59e0b' : 'var(--text-muted)';
        
        return Card(`
          <div style="display: flex; flex-direction: column; gap: 12px; ${project.completed ? 'opacity: 0.6;' : ''}">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 15px;">
                <input type="checkbox" ${project.completed ? 'checked' : ''} onclick="toggleProject(${idx})">
                <h3 style="margin: 0; ${project.completed ? 'text-decoration: line-through;' : ''}">${project.name}</h3>
                <span class="badge" style="border: 1px solid ${statusColor}; color: ${statusColor}; background: transparent;">${project.status}</span>
                ${project.priority !== '3' ? `<span class="badge" style="border: 1px solid ${priorityColor}; color: ${priorityColor}; background: transparent;">P${project.priority}</span>` : ''}
              </div>
              <div style="display: flex; gap: 8px;">
                <button onclick="inspectProject(${idx})" style="background: transparent; border: 1px solid var(--border); color: var(--text-muted); padding: 0.4rem 0.8rem; font-size: 0.7rem;">MANIFEST</button>
                <button onclick="deleteProject(${idx})" style="background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 0.4rem 0.8rem; font-size: 0.7rem;">TERMINATE</button>
              </div>
            </div>
            <div style="font-family: 'Fira Code', monospace; font-size: 0.75rem; color: var(--text-muted);">
              <span style="color: var(--primary);">Stack:</span> ${project.languages || 'NONE_SPECIFIED'}
            </div>
          </div>
        `);
      }).join('') || `<p style="text-align:center; color: var(--text-muted); padding: 2rem;">No active nodes in the incubator.</p>`}
      </div>

      <div id="project-modal" class="modal-overlay" style="display: none;">
        <div class="modal-container" id="modal-content"></div>
      </div>
    </div>
  `;
}

window.addProject = function () {
  const input = document.getElementById('projInput');
  const problem = document.getElementById('projProblem');
  const languages = document.getElementById('projLanguages');
  const desc = document.getElementById('projDesc');
  const status = document.getElementById('projStatus');

  if (input.value) {
    state.projects.unshift({ 
      name: input.value, 
      problem: problem.value,
      languages: languages.value,
      desc: desc.value,
      status: status.value,
      completed: false 
    });
    save('projects', state.projects);
    input.value = ''; problem.value = ''; languages.value = ''; desc.value = '';
    window.renderApp();
  }
};

window.toggleProject = function (i) {
  state.projects[i].completed = !state.projects[i].completed;
  save('projects', state.projects);
  window.renderApp();
};

window.inspectProject = function (i) {
  const p = state.projects[i];
  const modal = document.getElementById('project-modal');
  const content = document.getElementById('modal-content');
  
  content.innerHTML = Card(`
    <h2 style="letter-spacing: 2px; color: var(--primary); margin-bottom: 1.5rem;">TECHNICAL_MANIFEST // ${p.name.toUpperCase()}</h2>
    <div style="display: flex; flex-direction: column; gap: 1.5rem; font-family: 'Fira Code', monospace; font-size: 0.8rem;">
      <div>
        <p style="color: var(--text-muted); margin-bottom: 5px;">[ OBJECTIVE ]</p>
        <p style="margin: 0; color: white;">${p.problem || 'No objective defined.'}</p>
      </div>
      <div>
        <p style="color: var(--text-muted); margin-bottom: 5px;">[ TECH_STACK ]</p>
        <p style="margin: 0; color: var(--primary);">${p.languages || 'Not specified.'}</p>
      </div>
      <div>
        <p style="color: var(--text-muted); margin-bottom: 5px;">[ BUILD_NOTES ]</p>
        <p style="margin: 0; color: white; white-space: pre-wrap; line-height: 1.6;">${p.desc || 'No technical notes recorded.'}</p>
      </div>
    </div>
    <button onclick="document.getElementById('project-modal').style.display='none'" style="margin-top: 2rem; width: 100%; background: transparent; border: 1px solid var(--primary); color: var(--primary);">CLOSE_MANIFEST</button>
  `);
  
  modal.style.display = 'flex';
};

window.deleteProject = function (i) {
  state.projects.splice(i, 1);
  save('projects', state.projects);
  window.renderApp();
};