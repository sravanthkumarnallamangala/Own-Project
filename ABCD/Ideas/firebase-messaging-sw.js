importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyBrxRUpswg91bOWTC9fNnIAiSZDIicIk-E",
  authDomain: "port-hub-ae7d7.firebaseapp.com",
  projectId: "port-hub-ae7d7",
  storageBucket: "port-hub-ae7d7.firebasestorage.app",
  messagingSenderId: "315311739415",
  appId: "1:315311739415:web:c165f9f1b1638410a60252"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});