import { onAuthStateChanged } from "firebase/auth";
import { render } from './router.js';
import { auth } from './services/firebase.js';
import { initFirebaseSync } from './services/storage.js';
import { state } from './state.js';

window.onload = () => {
  render(); // Initial render to prevent blank page during handshake
  
  onAuthStateChanged(auth, (user) => {
    if (user) {
      // Defensive Identity Mapping: Ensure the state user always matches the Auth object
      const operatorId = user.email ? user.email.split('@')[0] : 'OPERATOR_ID_UNKNOWN';
      
      if (state.user !== operatorId) {
        state.user = operatorId;
        localStorage.setItem('user', JSON.stringify(operatorId));
      }
      
      // If authenticated, initialize the real-time pipe
      initFirebaseSync();
      if (state.currentPage === 'login') state.currentPage = 'dashboard';
    } else {
      state.currentPage = 'login';
    }
    render();
  });
};