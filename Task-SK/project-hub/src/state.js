// Initialize sessionStart in localStorage if it doesn't exist to ensure persistence across refreshes
if (!localStorage.getItem('sessionStart')) {
  localStorage.setItem('sessionStart', Date.now().toString());
}

const getStored = (key, fallback = null) => {
  const val = localStorage.getItem(key);
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return val;
  }
};

export const state = {
  user: getStored('user'),
  role: getStored('role'),
  bio: getStored('bio'),
  currentPage: 'dashboard',
  authMode: 'login', // Tracks whether user is logging in or registering
  searchQuery: '',
  isSyncing: false,
  scanningProgress: {}, // { originalIdx: percentage }
  sortBy: 'timestamp',
  feasibilityMarkers: ['api', 'database', 'scalable', 'cloud', 'framework', 'prototype', 'integrated', 'backend', 'frontend', 'automation', 'circuit', 'sensor'],
  lastViewedLogCount: getStored('lastViewedLogCount', 0),
  ideas: getStored('ideas', []),
  projects: getStored('projects', []),
  tasks: getStored('tasks', []),
  uploads: getStored('uploads', []),
  systemEvents: getStored('systemEvents', []),
  sessionStart: parseInt(localStorage.getItem('sessionStart')),
  sessionHistory: getStored('sessionHistory', []),
  cumulativeUptime: parseInt(localStorage.getItem('cumulativeUptime')) || 0
};