/**
 * VietExplore - Cấu hình kết nối Firebase & Cloud Firestore (js/firebase-config.js)
 *
 * HƯỚNG DẪN CẤU HÌNH TRỰC TIẾP VÀO SOURCE CODE:
 * 1. Mở Firebase Console: https://console.firebase.google.com/
 * 2. Vào Project Settings (Cài đặt dự án) > thẻ "General" > cuộn xuống mục "Your apps"
 * 3. Chọn Web App (hoặc tạo mới nếu chưa có) và sao chép đối tượng `firebaseConfig`
 * 4. Dán trực tiếp các giá trị của bạn vào đối tượng `firebaseConfig` dưới đây:
 */

import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";

// ==============================================================================
// Cấu hình Firebase Web App (vietexplore-4cffb)
// ==============================================================================
export const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || ""
};
// ==============================================================================

// Kiểm tra xem cấu hình đã được điền thông tin thật chưa
export const isPlaceholderConfig = (
  !firebaseConfig.apiKey ||
  !firebaseConfig.projectId ||
  firebaseConfig.apiKey.includes("YOUR_") ||
  firebaseConfig.projectId.includes("vietexplore-12345")
);

let appInstance = null;
let authInstance = null;
let dbInstance = null;
let storageInstance = null;
let analyticsInstance = null;

if (!isPlaceholderConfig) {
  try {
    if (getApps().length === 0) {
      appInstance = initializeApp(firebaseConfig);
    } else {
      appInstance = getApps()[0];
    }

    authInstance = getAuth(appInstance);
    dbInstance = initializeFirestore(appInstance, {
      experimentalForceLongPolling: true
    });
    storageInstance = getStorage(appInstance);

    if (typeof window !== "undefined") {
      isAnalyticsSupported()
        .then((supported) => {
          if (supported && appInstance) {
            analyticsInstance = getAnalytics(appInstance);
          }
        })
        .catch(() => {});
    }
  } catch (error) {
    console.warn("Firebase SDK init status:", error.message);
  }
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;
export const getAnalyticsInstance = () => analyticsInstance;

export function saveFirebaseCustomConfig(newConfig) {
  // Hàm tương thích ngược
}

export function resetFirebaseCustomConfig() {
  // Hàm tương thích ngược
}
