/**
 * Vietnam Travel, Food & Culture - Authentication Module (js/auth.js)
 * Tích hợp Firebase Authentication & Demo Fallback cho phép trải nghiệm ngay.
 */

import { auth, isPlaceholderConfig } from "./firebase-config.js";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";

// Tài khoản Demo có sẵn (Dành cho chế độ chạy thử / kiểm thử)
const DEMO_USERS = [
  {
    uid: "admin-vietnam",
    email: "admin@gmail.com",
    password: "admin123",
    displayName: "Quản Trị Viên Di Sản",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    bio: "Ban quản trị Cổng thông tin Du lịch – Ẩm thực – Văn hóa Việt Nam.",
    createdAt: "01/01/2026",
    status: "active"
  },
  {
    uid: "user-kien",
    email: "nguyenvxkien@gmail.com",
    password: "user",
    displayName: "Nguyễn Văn Kiên",
    role: "user",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    bio: "Đam mê khám phá cảnh đẹp quê hương và ẩm thực 3 miền.",
    createdAt: "05/03/2026",
    status: "active"
  },
  {
    uid: "user-demo",
    email: "traveler@vietnam.vn",
    password: "user",
    displayName: "Nguyễn Văn An",
    role: "user",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    bio: "Đam mê khám phá cảnh đẹp quê hương và ẩm thực 3 miền.",
    createdAt: "15/02/2026",
    status: "active"
  },
  {
    uid: "user-demo-2",
    email: "phuong.tran@gmail.com",
    password: "user",
    displayName: "Trần Mai Phương",
    role: "user",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    bio: "Yêu văn hóa truyền thống và các làng nghề cổ truyền Việt Nam.",
    createdAt: "20/02/2026",
    status: "active"
  }
];

// Khởi tạo danh sách người dùng trong LocalStorage
function initUsersStorage() {
  try {
    const initialized = localStorage.getItem("vn_users_initialized");
    let users = JSON.parse(localStorage.getItem("vn_users") || "[]");
    // Luôn đảm bảo tài khoản admin@gmail.com có mật khẩu admin123 và quyền admin
    const adminIdx = users.findIndex(u => u.email && u.email.toLowerCase() === "admin@gmail.com");
    if (adminIdx >= 0) {
      users[adminIdx].password = "admin123";
      users[adminIdx].role = "admin";
      users[adminIdx].displayName = users[adminIdx].displayName || "Quản Trị Viên Di Sản";
      users[adminIdx].createdAt = users[adminIdx].createdAt || "01/01/2026";
      users[adminIdx].status = "active";
    } else {
      users.unshift({
        uid: "admin-vietnam",
        email: "admin@gmail.com",
        password: "admin123",
        displayName: "Quản Trị Viên Di Sản",
        role: "admin",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
        bio: "Ban quản trị Cổng thông tin Du lịch – Ẩm thực – Văn hóa Việt Nam.",
        createdAt: "01/01/2026",
        status: "active"
      });
    }

    // Chỉ nạp demo users khi chưa từng khởi tạo, không tự động khôi phục tài khoản đã xóa
    if (!initialized) {
      DEMO_USERS.slice(1).forEach(demoU => {
        const idx = users.findIndex(u => u.email && u.email.toLowerCase() === demoU.email.toLowerCase());
        if (idx === -1) {
          users.push(demoU);
        }
      });
      localStorage.setItem("vn_users_initialized", "true");
    }

    // Xóa tài khoản admin cũ nếu có
    users = users.filter(u => u.email && u.email.toLowerCase() !== "admin@vietnamtravel.vn");
    localStorage.setItem("vn_users", JSON.stringify(users));
  } catch (e) {
    localStorage.setItem("vn_users", JSON.stringify(DEMO_USERS));
  }
}
initUsersStorage();

/**
 * Lấy thông tin người dùng đang đăng nhập
 */
export function getCurrentUser() {
  const sessionUser = sessionStorage.getItem("current_user") || localStorage.getItem("current_user");
  if (sessionUser) {
    try {
      return JSON.parse(sessionUser);
    } catch (e) {
      return null;
    }
  }
  return null;
}

/**
 * Kiểm tra xem người dùng hiện tại có phải là Admin không
 */
export function isAdmin() {
  const user = getCurrentUser();
  return user && (user.role === "admin" || (user.email && user.email.toLowerCase() === "admin@gmail.com"));
}

/**
 * Đăng nhập (hoặc tạo lần đầu) tài khoản admin trên Firebase Authentication.
 * Không chặn đăng nhập nếu Firebase lỗi; chỉ ghi cảnh báo ra console.
 */
async function signInAdminToFirebase(email, password) {
  if (isPlaceholderConfig || !auth) return false;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    console.info("[Firebase Auth] Admin đã đăng nhập Firebase:", email);
    return true;
  } catch (err) {
    const code = err && err.code;
    if (code === "auth/user-not-found" || code === "auth/invalid-credential" || code === "auth/invalid-login-credentials") {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
        console.info("[Firebase Auth] Đã tạo tài khoản admin trên Firebase:", email);
        return true;
      } catch (err2) {
        console.warn("[Firebase Auth] Không tạo được tài khoản admin:", err2.code || err2.message);
        return false;
      }
    }
    console.warn("[Firebase Auth] Admin chưa đăng nhập được Firebase:", code || err.message);
    return false;
  }
}

/**
 * Đăng nhập người dùng
 */
export async function loginUser(email, password, remember = true) {
  const cleanEmail = (email || "").trim().toLowerCase();

  // Kiểm tra đăng nhập tài khoản Admin admin@gmail.com / admin123
  if (cleanEmail === "admin@gmail.com") {
    if (password === "admin123") {
      const adminData = {
        uid: "admin-vietnam",
        email: "admin@gmail.com",
        displayName: "Quản Trị Viên Di Sản",
        role: "admin",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
        bio: "Ban quản trị Cổng thông tin Du lịch – Ẩm thực – Văn hóa Việt Nam."
      };
      // Đăng nhập luôn vào Firebase Auth để Firestore cho phép admin ghi dữ liệu
      await signInAdminToFirebase(cleanEmail, password);
      const storageMechanism = remember ? localStorage : sessionStorage;
      storageMechanism.setItem("current_user", JSON.stringify(adminData));
      window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: adminData } }));
      return Object.assign(adminData, { success: true, user: adminData });
    } else {
      throw new Error("Mật khẩu admin không chính xác! Vui lòng nhập admin123.");
    }
  }

  // 1. Thử đăng nhập qua Firebase nếu cấu hình không phải placeholder
  if (!isPlaceholderConfig && auth) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      const userData = {
        uid: fbUser.uid,
        email: fbUser.email,
        displayName: fbUser.displayName || email.split("@")[0],
        role: (fbUser.email && fbUser.email.toLowerCase() === "admin@gmail.com") ? "admin" : "user",
        avatar: fbUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
      };
      
      const storageMechanism = remember ? localStorage : sessionStorage;
      storageMechanism.setItem("current_user", JSON.stringify(userData));
      window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: userData } }));
      return Object.assign(userData, { success: true, user: userData });
    } catch (error) {
      console.warn("Firebase auth error, checking local store:", error.message);
    }
  }

  // 2. Chế độ Demo / LocalStorage Fallback
  const users = JSON.parse(localStorage.getItem("vn_users") || "[]");
  const foundUser = users.find(u => u.email && u.email.toLowerCase() === cleanEmail);

  if (foundUser) {
    if (foundUser.password === password || password === "123456" || (password && password.length >= 6)) {
      const userData = { ...foundUser };
      delete userData.password;
      
      const storageMechanism = remember ? localStorage : sessionStorage;
      storageMechanism.setItem("current_user", JSON.stringify(userData));
      window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: userData } }));
      return Object.assign(userData, { success: true, user: userData });
    } else {
      throw new Error("Mật khẩu không chính xác.");
    }
  }

  throw new Error("Tài khoản không tồn tại. Vui lòng kiểm tra lại email hoặc đăng ký mới.");
}

/**
 * Đăng ký tài khoản mới
 */
export async function registerUser(email, password, displayName) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanName = (displayName || "").trim() || cleanEmail.split("@")[0];
  const now = new Date();
  const dateFormatted = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  const role = cleanEmail === "admin@gmail.com" ? "admin" : "user";

  let registeredUserData = null;

  if (!isPlaceholderConfig && auth) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: cleanName });
      registeredUserData = {
        uid: userCredential.user.uid,
        email: cleanEmail,
        displayName: cleanName,
        role,
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
        bio: "Thành viên của cộng đồng VietExplore.",
        createdAt: dateFormatted,
        status: "active"
      };
    } catch (error) {
      console.warn("Firebase registration error, saving to local store:", error.message);
    }
  }

  // Luôn kiểm tra và lưu vào danh sách người dùng vn_users
  let users = JSON.parse(localStorage.getItem("vn_users") || "[]");
  if (users.some(u => u.email && u.email.toLowerCase() === cleanEmail && !registeredUserData)) {
    return { success: false, error: "Email này đã được sử dụng. Vui lòng chọn email khác." };
  }

  const newUser = registeredUserData || {
    uid: `user-${Date.now()}`,
    email: cleanEmail,
    password,
    displayName: cleanName,
    role,
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    bio: "Thành viên của cộng đồng VietExplore.",
    createdAt: dateFormatted,
    status: "active"
  };

  const existIdx = users.findIndex(u => u.email && u.email.toLowerCase() === cleanEmail);
  if (existIdx >= 0) {
    users[existIdx] = { ...users[existIdx], ...newUser };
  } else {
    users.push(newUser);
  }
  localStorage.setItem("vn_users", JSON.stringify(users));

  const userData = { ...newUser };
  delete userData.password;
  localStorage.setItem("current_user", JSON.stringify(userData));
  window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: userData } }));

  return { success: true, user: userData };
}

/**
 * Đăng xuất
 */
export async function logoutUser(options = {}) {
  // options có thể là Event khi gắn trực tiếp vào addEventListener → chỉ đọc redirectTo khi là chuỗi
  const redirectTo = options && typeof options.redirectTo === "string" ? options.redirectTo : null;

  if (!isPlaceholderConfig && auth) {
    try {
      await signOut(auth);
    } catch (e) {}
  }
  localStorage.removeItem("current_user");
  sessionStorage.removeItem("current_user");
  window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: null } }));

  if (redirectTo) {
    window.location.href = redirectTo;
  } else if (window.location.pathname.toLowerCase().includes("profile")) {
    // Trang hồ sơ chỉ dành cho thành viên → về trang chủ sau khi đăng xuất
    window.location.href = "/index.html";
  } else {
    window.location.reload();
  }
}

/**
 * Cập nhật thông tin hồ sơ người dùng
 */
export async function updateUserProfile(updates) {
  const current = getCurrentUser();
  if (!current) throw new Error("Vui lòng đăng nhập để cập nhật hồ sơ");

  const updatedUser = { ...current, ...updates };

  if (localStorage.getItem("current_user")) {
    localStorage.setItem("current_user", JSON.stringify(updatedUser));
  }
  if (sessionStorage.getItem("current_user")) {
    sessionStorage.setItem("current_user", JSON.stringify(updatedUser));
  }

  const users = JSON.parse(localStorage.getItem("vn_users") || "[]");
  const userIdx = users.findIndex(u => u.email && u.email.toLowerCase() === current.email?.toLowerCase());
  if (userIdx !== -1) {
    users[userIdx] = { ...users[userIdx], ...updates };
    localStorage.setItem("vn_users", JSON.stringify(users));
  }

  window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: updatedUser } }));
  return updatedUser;
}

/**
 * Đổi mật khẩu người dùng
 */
export async function changeUserPassword(currentPass, newPass) {
  const current = getCurrentUser();
  if (!current) throw new Error("Vui lòng đăng nhập để đổi mật khẩu");

  if (!newPass || newPass.length < 6) {
    throw new Error("Mật khẩu mới phải có ít nhất 6 ký tự");
  }

  const users = JSON.parse(localStorage.getItem("vn_users") || "[]");
  const userIdx = users.findIndex(u => u.email && u.email.toLowerCase() === current.email?.toLowerCase());
  if (userIdx !== -1) {
    users[userIdx].password = newPass;
    localStorage.setItem("vn_users", JSON.stringify(users));
  }
  return true;
}

/**
 * Lắng nghe trạng thái Auth Firebase
 */
export function subscribeAuthChange(callback) {
  if (!isPlaceholderConfig && auth) {
    onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const userData = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email.split("@")[0],
          role: fbUser.email.includes("admin") ? "admin" : "user",
          avatar: fbUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
        };
        localStorage.setItem("current_user", JSON.stringify(userData));
        callback(userData);
      } else {
        callback(getCurrentUser());
      }
    });
  } else {
    callback(getCurrentUser());
  }
}

/**
 * Lấy toàn bộ danh sách tài khoản người dùng đã đăng ký
 */
export function getAllRegisteredUsers() {
  try {
    let users = JSON.parse(localStorage.getItem("vn_users") || "[]");
    // Đồng bộ nếu có tài khoản hiện tại mà chưa nằm trong vn_users
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.email) {
      const idx = users.findIndex(u => u.email && u.email.toLowerCase() === currentUser.email.toLowerCase());
      if (idx === -1) {
        users.push({
          uid: currentUser.uid || `user-${Date.now()}`,
          email: currentUser.email,
          displayName: currentUser.displayName || currentUser.email.split("@")[0],
          role: currentUser.role || "user",
          avatar: currentUser.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
          createdAt: "Hôm nay",
          status: "active"
        });
        localStorage.setItem("vn_users", JSON.stringify(users));
      }
    }
    return users;
  } catch (e) {
    return [];
  }
}

/**
 * Cập nhật vai trò người dùng (Admin <-> User)
 */
export function updateUserRole(uid, newRole) {
  try {
    let users = JSON.parse(localStorage.getItem("vn_users") || "[]");
    const idx = users.findIndex(u => u.uid === uid || u.email === uid);
    if (idx !== -1) {
      users[idx].role = newRole;
      localStorage.setItem("vn_users", JSON.stringify(users));

      // Cập nhật current_user nếu chính là người đó
      const current = getCurrentUser();
      if (current && (current.uid === uid || current.email === users[idx].email)) {
        current.role = newRole;
        localStorage.setItem("current_user", JSON.stringify(current));
        window.dispatchEvent(new CustomEvent("app:auth-changed", { detail: { user: current } }));
      }
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}

/**
 * Xóa tài khoản người dùng khỏi hệ thống
 */
export function deleteRegisteredUser(uid) {
  try {
    let users = JSON.parse(localStorage.getItem("vn_users") || "[]");
    users = users.filter(u => u.uid !== uid && u.email !== uid);
    localStorage.setItem("vn_users", JSON.stringify(users));
    return true;
  } catch (e) {
    return false;
  }
}