import { Card } from '../components/Card.js';
import Sidebar from '../components/Sidebar.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Tasks() {
  // Sort tasks chronometrically by time for the "Daily Cycle"
  const sortedTasks = [...state.tasks].sort((a, b) => 
    (a.date || '9999-12-31').localeCompare(b.date || '9999-12-31') || 
    (a.time || '00:00').localeCompare(b.time || '00:00')
  );

  return `
    ${Sidebar()}
    <div class="main">
      <h2 style="letter-spacing: -1px; font-weight: 800;">SYNAPTIC PATHWAYS</h2>
      <div class="form-stack">
        <div style="display: flex; gap: 0.5rem;">
          <input id="taskInput" placeholder="PATHWAY MILESTONE IDENTIFIER" style="flex:1">
          <input id="taskDate" type="date" style="width: 160px;">
          <input id="taskTime" type="time" style="width: 160px;">
          <select id="taskCat" style="width: 120px;">
            <option value="daily">LOAD: MINIMAL</option>
            <option value="urgent">LOAD: CRITICAL</option>
          </select>
        </div>
        <button onclick="addTask()">INITIALIZE PATHWAY</button>
      </div>

      <div class="list-container">
        ${sortedTasks.map((t) => {
          const originalIdx = state.tasks.indexOf(t);
          return Card(`
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <input type="checkbox" ${t.completed ? 'checked' : ''} onclick="toggleTask(${originalIdx})">
              <span style="font-family: monospace; color: var(--text-muted); font-size: 0.8rem;">${t.date || 'No Date'}</span>
              <span style="font-family: monospace; color: var(--primary);">${t.time || '00:00'}</span>
              <span style="${t.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${t.title}</span>
              <span class="badge badge-daily" style="opacity: 0.8;">${t.category || 'daily'}</span>
            </div>
            <button onclick="deleteTask(${originalIdx})" style="background:transparent; color:#ef4444; border:1px solid #ef4444; padding: 0.3rem 0.6rem;">Remove</button>
          </div>
        `)}).join('')}
      </div>
    </div>
  `;
}

window.addTask = function () {
  const input = document.getElementById('taskInput');
  const date = document.getElementById('taskDate');
  const time = document.getElementById('taskTime');
  const cat = document.getElementById('taskCat');
  if (input.value) {
    state.tasks.push({ 
      title: input.value,
      date: date.value,
      time: time.value,
      completed: false, 
      category: cat.value,
      timestamp: Date.now()
    });
    input.value = '';
    date.value = '';
    time.value = '';
    save('tasks', state.tasks);
    window.renderApp();
  }
};

window.toggleTask = function (i) {
  state.tasks[i].completed = !state.tasks[i].completed;
  save('tasks', state.tasks);
  window.renderApp();
};

window.deleteTask = function (i) {
  state.tasks.splice(i, 1);
  save('tasks', state.tasks);
  window.renderApp();
};