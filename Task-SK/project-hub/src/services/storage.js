import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";
import { state } from '../state.js';
import { auth, db } from './firebase.js';

let unsubscribe = null;

export function save(key, data) {
  // Local Persistence (Fallback/Cache)
  localStorage.setItem(key, JSON.stringify(data));

  // Cloud Persistence (Real-time Hub)
  if (auth.currentUser) {
    state.isSyncing = true;
    window.renderApp();

    setDoc(doc(db, "users", auth.currentUser.uid, "telemetry", key), { 
      payload: data,
      timestamp: Date.now() 
    })
    .then(() => { 
      state.isSyncing = false; 
      window.renderApp(); 
    })
    .catch(err => { state.isSyncing = false; console.error("Cloud Sync Error:", err); });
  }
}

export function initFirebaseSync() {
  if (!auth.currentUser) return;
  if (unsubscribe) unsubscribe();

  const q = collection(db, "users", auth.currentUser.uid, "telemetry");
  console.info(`[SYSTEM_OS] Initializing neural link for UID: ${auth.currentUser.uid}`);

  unsubscribe = onSnapshot(q, (snapshot) => {
    let hasChanges = false;
    snapshot.docChanges().forEach((change) => {
      const key = change.doc.id;
      const data = change.doc.data();
      const remoteData = data ? data.payload : null;

      // Synchronize local state only if remote data is different
      if (remoteData && JSON.stringify(state[key]) !== JSON.stringify(remoteData)) {
        state[key] = remoteData;
        console.log(`[SYSTEM_OS] Remote sync success for node: ${key.toUpperCase()}`);
        localStorage.setItem(key, JSON.stringify(remoteData));
        hasChanges = true;
      }
    });
    if (hasChanges) window.renderApp();
  });
}