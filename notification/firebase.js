// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getMessaging, getToken } from "firebase/messaging";
import {api} from "../src/api/api"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestNotificationPermission = async (branchId) => {

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const fcmToken = await getToken(messaging, { vapidKey: "BNNYSiSRYxsUd1Oeg1P0ObPX9jt5OoE9e5fcq-SNMLV1iqSbewDxs3-BXSOVDC7D1EZGu0kJXItBsjpsou_oR1A" });

      await api.post(api.endpoints.fcm.post,{fcmToken,branchId})
     
    } else {
      console.error("Notification permission denied.");
    }
  } catch (error) {
    console.error("Error getting notification permission:", error);
  }
};

