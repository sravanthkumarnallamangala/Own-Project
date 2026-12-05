import Dashboard from './pages/Dashboard.js';
import Ideas from './pages/Ideas.js';
import Login from './pages/Login.js';
import Projects from './pages/Projects.js';
import Settings from './pages/Settings.js';
import Tasks from './pages/Tasks.js';
import Upload from './pages/Upload.js';
import { state } from './state.js';

export function render() {
  const app = document.getElementById('app');
  
  // Trigger Dynamic Transition
  app.classList.remove('page-transition');
  void app.offsetWidth; // Trigger reflow

  switch (state.currentPage) {
    case 'login':
      app.innerHTML = Login();
      break;
    case 'dashboard':
      app.innerHTML = Dashboard();
      break;
    case 'ideas':
      app.innerHTML = Ideas();
      break;
    case 'projects':
      app.innerHTML = Projects();
      break;
    case 'tasks':
      app.innerHTML = Tasks();
      break;
    case 'uploads':
      app.innerHTML = Upload();
      break;
    case 'settings':
      app.innerHTML = Settings();
      break;
    default:
      app.innerHTML = Login();
  }

  app.classList.add('page-transition');
}

// Expose globally so it can be called from any page to update the UI
window.renderApp = render;

window.navigate = (page) => {
  state.currentPage = page;
  window.renderApp();
};