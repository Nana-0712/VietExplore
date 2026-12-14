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
// Đây là cấu hình web CÔNG KHAI của Firebase (không phải mật khẩu); dữ liệu được bảo vệ bằng Firestore Rules.
// Nếu có biến môi trường VITE_FIREBASE_* thì ưu tiên dùng biến môi trường.
// ==============================================================================
export const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "AIzaSyCSphPz22TukuHhiqfIwexw7_Kh_HeLkyg",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "vietexplore-4cffb.firebaseapp.com",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "vietexplore-4cffb",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "vietexplore-4cffb.firebasestorage.app",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "660167597176",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "1:660167597176:web:96e69dd09f76fc40d2a18d",
  measurementId: import.meta.env?.VITE_FIREBASE_MEASUREMENT_ID || "G-41H9VNQQ5N"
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
    // Tự chọn kết nối nhanh nhất (WebChannel), chỉ dùng long-polling khi mạng chặn
    dbInstance = initializeFirestore(appInstance, {
      experimentalAutoDetectLongPolling: true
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

if (typeof window !== "undefined") {
  if (isPlaceholderConfig) {
    console.warn("[VietExplore] Firebase CHƯA được cấu hình → dữ liệu chỉ lưu trong trình duyệt này.");
  } else {
    console.info(`[VietExplore] Firebase đã kết nối project: ${firebaseConfig.projectId} (Firestore: ${dbInstance ? "OK" : "LỖI"})`);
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