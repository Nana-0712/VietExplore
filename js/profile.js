/**
 * Profile Page Module (js/profile.js)
 * Quản lý hồ sơ tài khoản người dùng, xem & chỉnh sửa thông tin cá nhân,
 * đổi mật khẩu, quản lý địa điểm yêu thích và lịch trình du lịch.
 */

import { showToast, openLogoutConfirm } from "./ui.js";
import { getCurrentUser, logoutUser, updateUserProfile, changeUserPassword } from "./auth.js";
import { getFavorites, getCollectionData, deleteCollectionItem } from "./data-store.js";
import { applyTranslations } from "./i18n.js";

export function initProfilePage() {
  const userNameEl = document.getElementById("user-name");
  if (!userNameEl) return;

  const urlParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash.replace("#", "");
  const user = getCurrentUser();

  // Khách vãng lai không có hồ sơ tài khoản → chuyển tới trang đăng nhập
  if (!user) {
    window.location.replace("/login.html?next=" + encodeURIComponent("/profile.html"));
    return;
  }

  // Tab routing
  let initialTab = "account";
  if (hash === "favorites" || urlParams.get("tab") === "favorites") {
    initialTab = "favorites";
  } else if (hash === "itineraries" || urlParams.get("tab") === "itineraries") {
    initialTab = "itineraries";
  } else if (urlParams.get("tab") === "account") {
    initialTab = "account";
  }

  // Populate User Information
  setupUserInfo(user);

  // Setup Tabs
  setupTabs(initialTab);

  // Load Data
  renderFavorites();
  renderUserItineraries();

  // Setup Profile Edit Form
  setupProfileForm(user);

  // Setup Password Change Form
  setupPasswordForm();

  // Menu avatar "Đổi mật khẩu" → cuộn tới khung bảo mật
  if (hash === "security") {
    setTimeout(() => {
      document.getElementById("security-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("input-new-pass")?.focus({ preventScroll: true });
    }, 150);
  }

  // Setup Logout Button
  document.getElementById("btn-logout")?.addEventListener("click", () => {
    openLogoutConfirm();
  });

  applyTranslations();
}

/**
 * Hiển thị thông tin tổng quan người dùng ở Sidebar
 */
function setupUserInfo(user) {
  const userNameEl = document.getElementById("user-name");
  const emailEl = document.getElementById("user-email");
  const avatarEl = document.getElementById("user-avatar");
  const badgeEl = document.getElementById("user-badge");
  const statusDot = document.getElementById("user-status-dot");
  const sidebarActions = document.getElementById("sidebar-actions");

  if (user) {
    const isAdmin = user.role === "admin";
    if (userNameEl) userNameEl.innerText = user.displayName || "Tài khoản người dùng";
    if (emailEl) emailEl.innerText = user.email || "";
    if (avatarEl) {
      avatarEl.src = user.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";
    }
    if (badgeEl) {
      badgeEl.innerText = isAdmin ? "Quản trị viên" : "Thành viên";
      badgeEl.className = isAdmin ? "badge badge-primary" : "badge badge-gold";
    }
    if (statusDot) statusDot.style.background = "#22c55e";

    if (sidebarActions) {
      sidebarActions.innerHTML = `
        <a href="/itinerary.html" class="btn btn-secondary btn-sm" style="width: 100%;">
          Lập lịch trình mới
        </a>
        ${isAdmin ? `<a href="/admin/index.html" class="btn btn-primary btn-sm" style="width: 100%;">Trang quản trị</a>` : ""}
        <button class="btn btn-outline btn-sm" id="btn-logout" style="width: 100%; color: #ef4444; border-color: rgba(239, 68, 68, 0.4);">
          Đăng xuất
        </button>
      `;
    }
  } else {
    // Guest / Not logged in
    if (userNameEl) userNameEl.innerText = "Khách thăm quan";
    if (emailEl) emailEl.innerText = "Chưa đăng nhập";
    if (avatarEl) {
      avatarEl.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80";
    }
    if (badgeEl) {
      badgeEl.innerText = "Chưa đăng nhập";
      badgeEl.className = "badge";
      badgeEl.style.background = "var(--color-surface-elevated)";
      badgeEl.style.color = "var(--color-text-muted)";
    }
    if (statusDot) statusDot.style.background = "#94a3b8";

    if (sidebarActions) {
      sidebarActions.innerHTML = `
        <a href="/login.html" class="btn btn-primary btn-sm" style="width: 100%;">
          Đăng nhập
        </a>
        <a href="/register.html" class="btn btn-secondary btn-sm" style="width: 100%;">
          Đăng ký tài khoản
        </a>
      `;
    }
  }
}

/**
 * Cấu hình chuyển đổi các tab
 */
function setupTabs(initialTab) {
  const tabs = document.querySelectorAll(".pill-tab");
  const tabAccount = document.getElementById("tab-account-content");
  const tabFavorites = document.getElementById("tab-favorites-content");
  const tabItineraries = document.getElementById("tab-itineraries-content");

  function switchTab(tabKey) {
    tabs.forEach(t => {
      t.classList.toggle("active", t.getAttribute("data-tab") === tabKey);
    });

    if (tabAccount) tabAccount.style.display = tabKey === "account" ? "block" : "none";
    if (tabFavorites) tabFavorites.style.display = tabKey === "favorites" ? "block" : "none";
    if (tabItineraries) tabItineraries.style.display = tabKey === "itineraries" ? "block" : "none";
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab");
      switchTab(target);
    });
  });

  switchTab(initialTab);
}

/**
 * Điền và xử lý form cập nhật hồ sơ cá nhân
 */
function setupProfileForm(user) {
  const form = document.getElementById("profile-edit-form");
  if (!form) return;

  const nameInput = document.getElementById("profile-input-name");
  const emailInput = document.getElementById("profile-input-email");
  const phoneInput = document.getElementById("profile-input-phone");
  const roleInput = document.getElementById("profile-input-role");
  const bioInput = document.getElementById("profile-input-bio");
  const saveBtn = document.getElementById("btn-save-profile");

  if (!user) {
    // Disable inputs for guests and show prompt
    if (nameInput) { nameInput.disabled = true; nameInput.placeholder = "Vui lòng đăng nhập để chỉnh sửa"; }
    if (emailInput) { emailInput.placeholder = "Chưa đăng nhập"; }
    if (phoneInput) { phoneInput.disabled = true; phoneInput.placeholder = "Chưa đăng nhập"; }
    if (roleInput) { roleInput.value = "Khách vãng lai"; }
    if (bioInput) { bioInput.disabled = true; bioInput.placeholder = "Đăng nhập tài khoản để lưu thông tin giới thiệu."; }
    if (saveBtn) {
      saveBtn.innerText = "Đăng nhập để cập nhật";
      saveBtn.type = "button";
      saveBtn.onclick = () => { window.location.href = "/login.html"; };
    }
    return;
  }

  // Populate values
  if (nameInput) nameInput.value = user.displayName || "";
  if (emailInput) emailInput.value = user.email || "";
  if (phoneInput) phoneInput.value = user.phone || "";
  if (roleInput) roleInput.value = user.role === "admin" ? "Quản trị viên toàn quyền" : "Thành viên";
  if (bioInput) bioInput.value = user.bio || "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!saveBtn) return;

    saveBtn.disabled = true;
    saveBtn.innerText = "Đang lưu...";

    try {
      const updatedName = nameInput ? nameInput.value.trim() : "";
      const updatedPhone = phoneInput ? phoneInput.value.trim() : "";
      const updatedBio = bioInput ? bioInput.value.trim() : "";

      await updateUserProfile({
        displayName: updatedName,
        phone: updatedPhone,
        bio: updatedBio
      });

      const userNameEl = document.getElementById("user-name");
      if (userNameEl) userNameEl.innerText = updatedName;

      showToast("Cập nhật thông tin hồ sơ thành công!", "success");
    } catch (err) {
      showToast(err.message || "Không thể cập nhật hồ sơ!", "error");
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerText = "Lưu thông tin hồ sơ";
    }
  });
}

/**
 * Xử lý form đổi mật khẩu
 */
function setupPasswordForm() {
  const form = document.getElementById("password-change-form");
  if (!form) return;

  const newPassInput = document.getElementById("input-new-pass");
  const confirmPassInput = document.getElementById("input-confirm-pass");
  const submitBtn = document.getElementById("btn-change-password");

  const user = getCurrentUser();
  if (!user && submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "Cần đăng nhập";
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPass = newPassInput?.value || "";
    const confirmPass = confirmPassInput?.value || "";

    if (newPass.length < 6) {
      showToast("Mật khẩu mới phải có ít nhất 6 ký tự!", "error");
      return;
    }

    if (newPass !== confirmPass) {
      showToast("Mật khẩu xác nhận không khớp!", "error");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = "Đang cập nhật...";
    }

    try {
      await changeUserPassword("", newPass);
      showToast("Đổi mật khẩu thành công!", "success");
      form.reset();
    } catch (err) {
      showToast(err.message || "Đổi mật khẩu thất bại!", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = "Cập nhật mật khẩu";
      }
    }
  });
}

/**
 * Danh sách yêu thích đã lưu
 */
async function renderFavorites() {
  const favs = getFavorites();
  const statCountEl = document.getElementById("stat-favorites-count");
  if (statCountEl) statCountEl.innerText = favs.length;

  const container = document.getElementById("favorites-list");
  if (!container) return;

  if (favs.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--color-surface); border-radius: var(--radius-md); border: 1px solid var(--color-border);">
        <div style="font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--color-accent-gold);">★</div>
        <h3 style="margin-bottom: 0.5rem; font-size: 1.2rem;">Chưa có địa điểm yêu thích nào</h3>
        <p style="color: var(--color-text-muted); max-width: 480px; margin: 0 auto 1rem auto; font-size: 0.9rem;">
          Nhấn vào biểu tượng ngôi sao ở bất kỳ danh lam thắng cảnh, ẩm thực hay di sản văn hóa nào để lưu lại chuyến đi của bạn.
        </p>
        <a href="/destinations.html" class="btn btn-primary btn-sm">Khám phá các điểm đến ngay</a>
      </div>
    `;
    return;
  }

  container.innerHTML = favs.map(f => `
    <div class="item-card" style="background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; box-shadow: var(--shadow-sm);">
      <div class="card-body" style="padding: 1.25rem;">
        <div style="font-size: 0.8rem; text-transform: uppercase; color: var(--color-primary); font-weight: 700; margin-bottom: 0.25rem;">
          ${f.type === 'destination' ? 'Địa điểm' : (f.type === 'food' ? 'Ẩm thực' : (f.type === 'restaurant' ? 'Quán ăn' : 'Văn hóa'))}
        </div>
        <h4 style="margin: 0 0 0.5rem 0; font-size: 1.1rem;">${f.title || f.id}</h4>
        <div style="font-size: 0.8rem; color: var(--color-text-muted); margin-bottom: 1rem;">Đã lưu vào bộ sưu tập</div>
        <div class="card-footer" style="padding: 0; display: flex; justify-content: space-between; align-items: center;">
          <a href="${f.type === 'destination' ? `/destination-detail.html?id=${f.id}` : (f.type === 'food' ? `/food-detail.html?id=${f.id}` : (f.type === 'culture' ? `/culture-detail.html?id=${f.id}` : `/restaurants.html`))}" class="btn btn-outline btn-sm">Xem chi tiết →</a>
        </div>
      </div>
    </div>
  `).join('');

  applyTranslations();
}

/**
 * Danh sách lịch trình đã tạo
 */
async function renderUserItineraries() {
  const itineraries = await getCollectionData("itineraries");
  const statCountEl = document.getElementById("stat-itineraries-count");
  if (statCountEl) statCountEl.innerText = itineraries?.length || 0;

  const container = document.getElementById("my-itineraries-list");
  if (!container) return;

  if (!itineraries || itineraries.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; background: var(--color-surface); border-radius: var(--radius-md); border: 1px solid var(--color-border);">
        <div style="font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--color-accent-gold);">🗓️</div>
        <h3 style="margin-bottom: 0.5rem; font-size: 1.2rem;">Chưa có lịch trình nào</h3>
        <p style="color: var(--color-text-muted); max-width: 480px; margin: 0 auto 1rem auto; font-size: 0.9rem;">
          Bạn có thể tự tạo hoặc sử dụng công cụ tạo lịch trình du lịch để tối ưu cung đường khám phá 63 tỉnh thành.
        </p>
        <a href="/itinerary.html" class="btn btn-primary btn-sm">Lập lịch trình ngay</a>
      </div>
    `;
    return;
  }

  container.innerHTML = itineraries.map(itin => `
    <div style="padding: 1.25rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); margin-bottom: 1rem; box-shadow: var(--shadow-sm);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
        <h4 style="margin: 0; font-size: 1.15rem;">${itin.title}</h4>
        <span class="badge badge-primary">${itin.daysCount || 2} ngày</span>
      </div>
      <div style="font-size: 0.9rem; color: var(--color-text-muted); margin-bottom: 0.75rem;">
        ${itin.destination} • ${Number(itin.estimatedCost || 0).toLocaleString()} VNĐ
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <a href="/itinerary.html" class="btn btn-secondary btn-sm">Mở lịch trình</a>
        <button class="btn btn-secondary btn-sm btn-del" data-id="${itin.id}" style="color: #ef4444;">Xóa</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll(".btn-del").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (confirm("Xóa lịch trình này?")) {
        await deleteCollectionItem("itineraries", btn.getAttribute("data-id"));
        showToast("Đã xóa!", "info");
        renderUserItineraries();
      }
    });
  });

  applyTranslations();
}

