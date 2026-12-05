import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from '../services/firebase.js';
import { state } from '../state.js';

export default function Login() {
  const isReg = state.authMode === 'register';

  return `
    <div class="login-screen">
      <div class="login-card card" style="border: 1px solid var(--primary);">
        <h2 style="letter-spacing: 2px; font-weight: 900; color: var(--primary); margin-bottom: 0.5rem; text-transform: uppercase;">Nexus Authentication</h2>
        <p style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 2rem; font-family: monospace;">
          $ sudo ${isReg ? 'create_operator' : 'access_request'} --vault
        </p>
        <div class="form-stack" style="background: transparent; border: none; padding: 0;">
          <input id="email" type="email" placeholder="Operator Email" style="text-align: center;" />
          <input id="password" type="password" placeholder="Access Password" style="text-align: center;" />
          <button onclick="login()" style="width: 100%;">${isReg ? 'INITIALIZE NEW ACCOUNT' : 'ENTER DASHBOARD'}</button>
          <p style="font-size: 0.7rem; color: var(--text-muted); cursor: pointer; margin-top: 15px;" onclick="toggleAuthMode()">
            ${isReg ? '>> LOG_IN_EXISTING_OPERATOR' : '>> REGISTER_NEW_OPERATOR'}
          </p>
          ${!isReg ? `
            <p style="font-size: 0.7rem; color: var(--text-muted); cursor: pointer; margin-top: 5px;" onclick="forgotPassword()">
              >> FORGOT_PASSWORD
            </p>
          ` : ''}
          <div id="login-error" style="color: var(--accent); font-size: 0.7rem; font-family: monospace; min-height: 14px; margin-top: 5px;"></div>
        </div>
      </div>
    </div>
  `;
}

window.toggleAuthMode = function() {
  state.authMode = state.authMode === 'register' ? 'login' : 'register';
  window.renderApp();
};

window.login = function () {
  const emailInput = document.getElementById('email');
  const passInput = document.getElementById('password');
  const errorEl = document.getElementById('login-error');
  const btn = document.querySelector('.login-card button');
  const isReg = state.authMode === 'register';

  if (!emailInput || !passInput) return;

  const email = emailInput.value.trim();
  const pass = passInput.value;

  errorEl.style.color = "var(--accent)";
  errorEl.innerText = "";

  if (!email || !pass) {
    errorEl.innerText = ">> ERROR: CREDENTIALS_REQUIRED";
    return;
  }

  // Operator Validation: Firebase requires a minimum of 6 characters
  if (pass.length < 6) {
    errorEl.innerText = ">> ERROR: PASSWORD_MIN_6_CHARS_REQUIRED";
    return;
  }

  const originalText = btn.innerText;
  btn.innerText = "ESTABLISHING_LINK...";
  btn.disabled = true;

  const authAction = isReg 
    ? createUserWithEmailAndPassword(auth, email, pass)
    : signInWithEmailAndPassword(auth, email, pass);

  authAction.catch((error) => {
    btn.innerText = originalText;
    btn.disabled = false;
    
    // Map Firebase errors to specific technical HUD feedback
    let errorCode = error.code ? error.code.replace('auth/', '').toUpperCase() : 'UNKNOWN_FAILURE';
    
    if (errorCode === 'OPERATION-NOT-ALLOWED') {
      errorEl.innerText = ">> ERROR: EMAIL_PASS_PROVIDER_DISABLED_IN_CONSOLE";
    } else if (errorCode === 'INVALID-EMAIL') {
      errorEl.innerText = ">> ERROR: MALFORMED_EMAIL_IDENTIFIER";
    } else {
      errorEl.innerText = `>> ERROR: ${errorCode.replace(/-/g, '_')}`;
    }
    
    console.error("Nexus Auth Failure:", error);
  });
};

window.forgotPassword = function () {
  const email = document.getElementById('email').value;
  const errorEl = document.getElementById('login-error');

  if (email) {
    // Resolution for FDL shutdown: Explicitly define the web-based action URL
    const actionCodeSettings = {
      url: window.location.origin,
      handleCodeInApp: false // Ensures standard web-browser flow
    };

    sendPasswordResetEmail(auth, email, actionCodeSettings).then(() => {
      errorEl.style.color = "var(--primary)";
      errorEl.innerText = ">> RESET_LINK_TRANSMITTED";
    }).catch((error) => {
      errorEl.style.color = "var(--accent)";
      errorEl.innerText = `>> ERROR: ${error.code ? error.code.replace('auth/', '').toUpperCase() : 'UNKNOWN_FAILURE'}`;
    });
  } else {
    errorEl.style.color = "var(--accent)";
    errorEl.innerText = ">> ERROR: EMAIL_REQUIRED";
  }
};