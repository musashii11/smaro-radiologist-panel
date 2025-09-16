/* eslint-disable no-undef */
// Import Firebase libraries
importScripts("https://www.gstatic.com/firebasejs/8.1.1/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/8.1.1/firebase-messaging.js");

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAO2M1WxXn9leLwzEp9qe1KSr_uRguITIk",
    authDomain: "smaro-notifications.firebaseapp.com",
    projectId: "smaro-notifications",
    storageBucket: "smaro-notifications.appspot.com",
    messagingSenderId: "891801024300",
    appId: "1:891801024300:web:0450bcbc34f2f385fd5e89",
    measurementId: "G-WVTJ6TYDZC"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Handle background messages
// messaging.onBackgroundMessage(function (payload) {
//     console.log("Received background message: ", payload);

//     const notificationTitle = payload.notification.title;
//     const notificationOptions = {
//         body: payload.notification.body,
//         icon: "/logo.png", // Customize your notification icon
//         interaction:true
//     };

//     return self.registration.showNotification(notificationTitle, notificationOptions);
// });


self.addEventListener("notificationclick", function (event) {
    console.log("Notification clicked");
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: "window" }).then((clientList) => {
            const target = window.location.origin
            for (const client of clientList) {
                if (client.url === target && "focus" in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(target);
            }
        })
    );
});