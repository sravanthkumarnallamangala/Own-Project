import { signOut } from "firebase/auth";
import Sidebar from '../components/Sidebar.js';
import { auth } from '../services/firebase.js';
import { save } from '../services/storage.js';
import { state } from '../state.js';

export default function Settings() {
  return `
    ${Sidebar()}
    <div class="main">
      <h2 style="letter-spacing: -1px; font-weight: 800;">IDENTITY CALIBRATION</h2>
      <div class="form-stack">
        <h3>System Role Config</h3>
        <input id="userRole" placeholder="e.g. Lead Architect / Senior Developer" value="${state.role || ''}">
        
        <h3>Identity Manifesto</h3>
        <textarea id="userBio" placeholder="Your professional philosophy..." style="height: 150px;">${state.bio || ''}</textarea>
        
        <button onclick="saveIdentity()">CALIBRATE PROFILE</button>
      </div>

      <div class="card">
        <h3 style="color: var(--primary)">Current Verification</h3>
        <p><strong>Operator:</strong> ${state.user || 'Unknown'}</p>
        <p><strong>Designation:</strong> ${state.role || 'Unassigned'}</p>
      </div>

      <div style="margin-top: 2rem;">
        <button onclick="logout()" style="background: var(--accent); color: white; width: 100%;">TERMINATE_SESSION (LOGOUT)</button>
      </div>
    </div>
  `;
}

window.saveIdentity = function() {
  const role = document.getElementById('userRole').value;
  const bio = document.getElementById('userBio').value;
  
  state.role = role;
  state.bio = bio;
  
  save('role', role);
  save('bio', bio);
  
  alert("IDENTITY UPDATED: System Calibration Complete");
  window.renderApp();
};

window.logout = function() {
  if (confirm("TERMINATE_SESSION: Are you sure you want to exit the vault?")) {
    signOut(auth).then(() => {
      // Reset in-memory state to prevent data leakage during transition
      state.user = null;
      state.role = null;
      state.bio = null;
      state.ideas = [];
      state.tasks = [];
      state.projects = [];
      state.uploads = [];
      
      localStorage.clear(); // Wipe all persistent telemetry
      // Redirection to 'login' is automatically handled by the listener in main.js
    }).catch((error) => {
      console.error("Logout Failure:", error);
    });
  }
};