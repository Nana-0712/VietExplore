/**
 * Vietnam Travel, Food & Culture - Common UI Module (js/ui.js)
 * Tự động kết xuất Header, Navigation, Footer, Toasts, Modal AI Travel Assistant
 * và Modal kiểm tra trạng thái Firebase trên tất cả các trang.
 */

import { getCurrentUser, logoutUser, isAdmin } from "./auth.js";
import { addCollectionItem } from "./data-store.js";
import { getCurrentLanguage, setLanguage, SUPPORTED_LANGS, t, applyTranslations } from "./i18n.js";
import { initRouter } from "./router.js";
import { initAiChatbot } from "./ai-chat.js";

/**
 * Hiển thị thông báo Toast
 */
export function showToast(message, type = "info") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/**
 * Kiểm tra đăng nhập cho các chức năng chỉ dành cho thành viên.
 * Khách vãng lai (chưa đăng nhập) sẽ thấy hộp thông báo mời đăng nhập / đăng ký.
 * @param {string} actionLabel - mô tả chức năng, ví dụ "lưu món yêu thích"
 * @returns {boolean} true nếu đã đăng nhập
 */
export function requireLogin(actionLabel = "sử dụng chức năng này") {
  if (getCurrentUser()) return true;
  openLoginRequiredModal(actionLabel);
  return false;
}

export function openLoginRequiredModal(actionLabel = "sử dụng chức năng này") {
  let modal = document.getElementById("login-required-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "login-required-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const next = encodeURIComponent(window.location.pathname + window.location.search);

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 420px; padding: 1.75rem; text-align: center; border-radius: 16px;">
      <div style="width: 52px; height: 52px; border-radius: 50%; background: #e0f2fe; color: #0284c7; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.1rem auto;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
      </div>
      <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Cần đăng nhập</h3>
      <p style="margin: 0 0 1.4rem 0; color: var(--color-text-muted); font-size: 0.95rem; line-height: 1.6;">
        Bạn cần đăng nhập tài khoản để ${actionLabel}.
      </p>
      <div style="display: flex; gap: 0.6rem; justify-content: center; flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary" id="btn-login-required-cancel">Để sau</button>
        <a href="/login.html?next=${next}" class="btn btn-primary" id="btn-login-required-login">Đăng nhập</a>
      </div>
    </div>
  `;

  modal.classList.add("open");
  const close = () => modal.classList.remove("open");
  document.getElementById("btn-login-required-cancel")?.addEventListener("click", close);
  modal.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
  modal.onclick = (e) => { if (e.target === modal) close(); };
}

/**
 * Hộp xác nhận đăng xuất: "Bạn có chắc chắn muốn đăng xuất?"
 */
export function openLogoutConfirm() {
  let modal = document.getElementById("logout-confirm-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "logout-confirm-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 420px; padding: 1.75rem; text-align: center; border-radius: 16px;">
      <div style="width: 52px; height: 52px; border-radius: 50%; background: #fee2e2; color: #ef4444; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.1rem auto;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
      </div>
      <h3 style="margin: 0 0 0.5rem 0; font-size: 1.2rem;">Đăng xuất</h3>
      <p style="margin: 0 0 1.4rem 0; color: var(--color-text-muted); font-size: 0.95rem; line-height: 1.6;">
        Bạn có chắc chắn muốn đăng xuất?
      </p>
      <div style="display: flex; gap: 0.75rem; justify-content: center;">
        <button type="button" class="btn btn-secondary" id="btn-logout-cancel" style="min-width: 105px;">Hủy</button>
        <button type="button" class="btn btn-primary" id="btn-logout-confirm" style="min-width: 120px; background: #dc2626; border-color: #dc2626;">Đăng xuất</button>
      </div>
    </div>
  `;

  modal.classList.add("open");
  const close = () => modal.classList.remove("open");
  document.getElementById("btn-logout-cancel")?.addEventListener("click", close);
  modal.onclick = (e) => { if (e.target === modal) close(); };
  document.getElementById("btn-logout-confirm")?.addEventListener("click", async () => {
    close();
    await logoutUser();
  });
}

/**
 * Cập nhật hiển thị của nút Sáng/Tối
 */
export function updateThemeUI(theme) {
  const isDark = theme === "dark";
  const label = document.getElementById("theme-toggle-label");
  const floatingText = document.getElementById("floating-theme-text");

  if (label) {
    label.setAttribute("data-i18n", isDark ? "theme_light" : "theme_dark");
    label.textContent = t(isDark ? "theme_light" : "theme_dark", isDark ? "Sáng" : "Tối");
  }
  if (floatingText) {
    floatingText.textContent = isDark ? "Sáng" : "Tối";
  }
}

/**
 * Khởi tạo Theme (Dark/Light)
 */
export function initTheme() {
  const savedTheme = localStorage.getItem("site_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  setTimeout(() => updateThemeUI(savedTheme), 0);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("site_theme", next);
  updateThemeUI(next);
  const msgKey = next === "dark" ? "theme_switched_dark" : "theme_switched_light";
  showToast(t(msgKey, `Đã chuyển sang giao diện ${next === 'dark' ? 'Tối' : 'Sáng'}`), "info");
}

/**
 * Cập nhật trạng thái Active trên Header và Bottom Mobile Nav
 */
export function updateHeaderActiveNav(activePage = "") {
  document.querySelectorAll("#app-header .nav-link, #main-header .nav-link").forEach(link => {
    link.classList.remove("active");
    const href = link.getAttribute("href") || "";
    if (
      (activePage === "home" && (href.endsWith("/index.html") || href === "/")) ||
      (activePage === "destinations" && href.includes("destinations.html")) ||
      (activePage === "foods" && href.includes("foods.html")) ||
      (activePage === "restaurants" && href.includes("restaurants.html")) ||
      (activePage === "culture" && href.includes("culture.html")) ||
      (activePage === "itinerary" && href.includes("itinerary.html")) ||
      (activePage === "map" && href.includes("map.html")) ||
      (activePage === "blog" && href.includes("blog.html")) ||
      (activePage === "profile" && href.includes("profile.html"))
    ) {
      link.classList.add("active");
    }
  });

  document.querySelectorAll(".mobile-nav-item").forEach(item => {
    item.classList.remove("active");
    const href = item.getAttribute("href") || "";
    if (
      (activePage === "home" && (href.endsWith("/index.html") || href === "/")) ||
      (activePage === "destinations" && href.includes("destinations.html")) ||
      (activePage === "foods" && href.includes("foods.html")) ||
      (activePage === "restaurants" && href.includes("restaurants.html")) ||
      (activePage === "culture" && href.includes("culture.html")) ||
      (activePage === "itinerary" && href.includes("itinerary.html")) ||
      (activePage === "map" && href.includes("map.html")) ||
      (activePage === "blog" && href.includes("blog.html")) ||
      (activePage === "profile" && href.includes("profile.html"))
    ) {
      item.classList.add("active");
    }
  });
}

/**
 * Render Header & Navigation
 */
/**
 * Chức năng mắt hiện/ẩn mật khẩu trên các form đăng nhập, đăng ký
 */
export function initPasswordVisibilityToggles() {
  document.querySelectorAll(".btn-toggle-password").forEach(btn => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;

      const eyeShow = btn.querySelector(".icon-eye-show");
      const eyeHide = btn.querySelector(".icon-eye-hide");

      if (input.type === "password") {
        input.type = "text";
        if (eyeShow) eyeShow.style.display = "none";
        if (eyeHide) eyeHide.style.display = "inline-block";
        btn.setAttribute("title", "Ẩn mật khẩu");
      } else {
        input.type = "password";
        if (eyeShow) eyeShow.style.display = "inline-block";
        if (eyeHide) eyeHide.style.display = "none";
        btn.setAttribute("title", "Hiện mật khẩu");
      }
    });
  });
}

/**
 * Render Header toàn trang
 */
export function renderHeader(activePage = "", force = false) {
  let headerElem = document.getElementById("main-header") || document.getElementById("app-header");
  if (!headerElem) return;

  const user = getCurrentUser();
  const adminFlag = isAdmin();
  const existingInner = headerElem.querySelector(".header-inner");
  const hasUserInDom = !!headerElem.querySelector(".user-badge-btn, #btn-logout");
  const authMismatch = (!!user !== hasUserInDom);

  // Nếu header đã được render sẵn và không có sự thay đổi auth hay force, chỉ cập nhật trạng thái active
  if (existingInner && !force && !authMismatch) {
    updateHeaderActiveNav(activePage);
    return;
  }

  headerElem.className = "site-header";
  headerElem.innerHTML = `
    <div class="container header-inner">
      <a href="/index.html" class="brand-logo" id="brand-logo-link">
        <img src="/images/logo.jpg" onerror="this.src='images/logo.jpg'; this.onerror=null;" class="brand-logo-img" alt="VietExplore Logo" />
        <div class="brand-name-wrap">
          <div class="brand-name-title" data-i18n="brand_title">VietExplore</div>
          <span class="brand-tagline" data-i18n="brand_tagline">Du Lịch • Ẩm Thực • Văn Hóa</span>
        </div>
      </a>

      <nav class="desktop-only site-nav">
        <ul class="nav-menu">
          <li><a href="/index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}" data-i18n="nav_home">Trang chủ</a></li>
          <li><a href="/destinations.html" class="nav-link ${activePage === 'destinations' ? 'active' : ''}" data-i18n="nav_destinations">Điểm đến</a></li>
          <li><a href="/foods.html" class="nav-link ${activePage === 'foods' ? 'active' : ''}" data-i18n="nav_foods">Ẩm thực</a></li>
          <li><a href="/restaurants.html" class="nav-link ${activePage === 'restaurants' ? 'active' : ''}" data-i18n="nav_restaurants">Quán ăn</a></li>
          <li><a href="/culture.html" class="nav-link ${activePage === 'culture' ? 'active' : ''}" data-i18n="nav_culture">Văn hóa</a></li>
          <li><a href="/itinerary.html" class="nav-link ${activePage === 'itinerary' ? 'active' : ''}" data-i18n="nav_itinerary">Lịch trình</a></li>
          <li><a href="/map.html" class="nav-link ${activePage === 'map' ? 'active' : ''}" data-i18n="nav_map">Bản đồ</a></li>
          <li><a href="/blog.html" class="nav-link ${activePage === 'blog' ? 'active' : ''}" data-i18n="nav_blog">Góc chia sẻ</a></li>
        </ul>
      </nav>

      <div class="header-actions">
        <!-- Nút Sáng/Tối đã chuyển xuống thanh công cụ nổi ở góc dưới -->

        <!-- User Authentication Area -->
        ${user ? `
          <div class="user-auth-wrap" style="display: flex; align-items: center; gap: 0.5rem;">
            <!-- User Dropdown Menu Button -->
            <div class="user-menu-dropdown-container">
              <button class="user-badge-btn" id="btn-user-dropdown" title="Menu tài khoản" aria-label="Menu tài khoản">
                <img src="${user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}" style="width: 26px; height: 26px; border-radius: 50%; object-fit: cover; border: 1.5px solid var(--color-primary);" alt="Avatar" />
                <span class="desktop-only" style="font-weight: 600; font-size: 0.88rem; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--color-text-main);">${user.displayName || 'Tài khoản'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="opacity: 0.65; flex-shrink: 0;"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>

              <!-- Dropdown Content -->
              <div class="user-dropdown-popup" id="user-dropdown-popup" style="display: none;">
                <div class="user-dropdown-header">
                  <div class="user-name">${user.displayName || 'Tài khoản'}</div>
                  <div class="user-email">${user.email || ''}</div>
                  ${adminFlag ? `<div class="user-role-tag">Quản trị viên</div>` : ''}
                </div>
                <div class="user-dropdown-menu">
                  <a href="/profile.html#account" class="user-dropdown-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    <span>Thông tin tài khoản</span>
                  </a>
                  <a href="/profile.html#favorites" class="user-dropdown-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    <span>Địa điểm & món đã lưu</span>
                  </a>
                  <a href="/profile.html#itineraries" class="user-dropdown-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    <span>Lịch trình của tôi</span>
                  </a>
                  <a href="/blog.html#new-post" class="user-dropdown-link">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                    <span>Viết bài chia sẻ</span>
                  </a>
                  ${adminFlag ? `
                    <a href="/admin/index.html" class="user-dropdown-link" style="border-top: 1px solid var(--color-border); color: var(--color-primary); font-weight: 600;">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                      <span>Trang quản trị</span>
                    </a>
                  ` : ''}
                </div>
                <div class="user-dropdown-footer">
                  <button type="button" id="btn-dropdown-logout">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                    <span data-i18n="nav_logout">Đăng xuất</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Direct Quick Buttons -->
            ${adminFlag ? `
              <a href="/admin/index.html" class="btn btn-primary btn-sm desktop-only" data-i18n="nav_admin" title="Trang Quản trị">Quản trị</a>
            ` : ''}
          </div>
        ` : `
          <div style="display: flex; align-items: center; gap: 0.4rem;">
            <a href="/login.html" class="btn btn-secondary btn-sm" data-i18n="nav_login">Đăng nhập</a>
            <a href="/register.html" class="btn btn-primary btn-sm desktop-only" data-i18n="nav_register">Đăng ký</a>
          </div>
        `}

        <!-- Mobile Menu Toggle Button -->
        <button class="btn btn-secondary btn-icon" id="btn-mobile-menu" aria-label="Mở menu">
          Menu
        </button>
      </div>
    </div>
  `;

  // Attach Event Listeners
  document.getElementById("btn-dropdown-logout")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const popup = document.getElementById("user-dropdown-popup");
    if (popup) popup.style.display = "none";
    openLogoutConfirm();
  });

  // Toggle user dropdown popup
  const userBtn = document.getElementById("btn-user-dropdown");
  const userPopup = document.getElementById("user-dropdown-popup");
  if (userBtn && userPopup) {
    userBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      userPopup.style.display = userPopup.style.display === "block" ? "none" : "block";
    });
    document.addEventListener("click", (e) => {
      if (userPopup && !userBtn.contains(e.target) && !userPopup.contains(e.target)) {
        userPopup.style.display = "none";
      }
    });
    userPopup.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => { userPopup.style.display = "none"; });
    });
  }

  // Mobile menu button click handler
  const mobileBtn = document.getElementById("btn-mobile-menu");
  if (mobileBtn) {
    mobileBtn.addEventListener("click", toggleMobileDrawer);
  }

  // Render Mobile Bottom Nav
  renderMobileNav(activePage);
}

/**
 * Render Mobile Bottom Navigation Bar
 */
function renderMobileNav(activePage) {
  let mobileNav = document.querySelector(".mobile-bottom-nav");
  if (!mobileNav) {
    mobileNav = document.createElement("nav");
    mobileNav.className = "mobile-bottom-nav";
    document.body.appendChild(mobileNav);
  }

  mobileNav.innerHTML = `
    <div class="mobile-nav-inner">
      <a href="/index.html" class="mobile-nav-item ${activePage === 'home' ? 'active' : ''}">
        <span>Trang chủ</span>
      </a>
      <a href="/destinations.html" class="mobile-nav-item ${activePage === 'destinations' ? 'active' : ''}">
        <span>Điểm đến</span>
      </a>
      <a href="/foods.html" class="mobile-nav-item ${activePage === 'foods' ? 'active' : ''}">
        <span>Ẩm thực</span>
      </a>
      <a href="/itinerary.html" class="mobile-nav-item ${activePage === 'itinerary' ? 'active' : ''}">
        <span>Lịch trình</span>
      </a>
      <a href="/blog.html" class="mobile-nav-item ${activePage === 'blog' ? 'active' : ''}">
        <span>Góc chia sẻ</span>
      </a>
    </div>
  `;
}

/**
 * Mobile Drawer Toggle
 */
export function toggleMobileDrawer() {
  let drawer = document.getElementById("mobile-drawer");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.id = "mobile-drawer";
    drawer.className = "mobile-drawer";
    drawer.innerHTML = `
      <div class="drawer-content">
        <div class="drawer-header">
          <div class="brand-logo">
            <img src="/images/logo.jpg" onerror="this.src='images/logo.jpg'; this.onerror=null;" class="brand-logo-img" alt="VietExplore Logo" />
            <div class="brand-name-wrap">
              <span class="brand-name-title" data-i18n="brand_title">VietExplore</span>
              <span class="brand-tagline" data-i18n="brand_tagline" style="font-size: 0.62rem;">Du Lịch • Ẩm Thực • Văn Hóa</span>
            </div>
          </div>
          <button class="btn btn-secondary btn-icon" id="btn-close-drawer">Đóng</button>
        </div>
        <ul class="drawer-menu">
          <li><a href="/index.html" class="nav-link">Trang chủ</a></li>
          <li><a href="/destinations.html" class="nav-link">Điểm đến (Địa danh)</a></li>
          <li><a href="/foods.html" class="nav-link">Ẩm thực 3 miền</a></li>
          <li><a href="/restaurants.html" class="nav-link">Quán ăn truyền thống</a></li>
          <li><a href="/culture.html" class="nav-link">Văn hóa & Di sản</a></li>
          <li><a href="/itinerary.html" class="nav-link">Tạo Lịch trình</a></li>
          <li><a href="/map.html" class="nav-link">Bản đồ du lịch</a></li>
          <li><a href="/blog.html" class="nav-link">Góc chia sẻ</a></li>
          ${isAdmin() ? `<li><a href="/admin/index.html" class="nav-link">Quản trị Admin</a></li>` : ''}
        </ul>
      </div>
    `;
    document.body.appendChild(drawer);
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) drawer.classList.remove("open");
    });
    document.getElementById("btn-close-drawer")?.addEventListener("click", () => {
      drawer.classList.remove("open");
    });
  }

  drawer.classList.toggle("open");
}

/**
 * Render Footer
 */
export function renderFooter() {
  const footerElem = document.getElementById("main-footer") || document.getElementById("app-footer");
  if (!footerElem) return;

  // Nếu footer đã có nội dung, không vẽ lại để tránh chớp
  if (footerElem.querySelector(".footer-grid")) return;

  footerElem.className = "site-footer";
  footerElem.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
            <img src="/images/logo.jpg" onerror="this.src='images/logo.jpg'; this.onerror=null;" class="brand-logo-img" style="width: 38px; height: 38px;" alt="VietExplore Logo" />
            <h3 style="margin: 0;" class="brand-name-title" data-i18n="brand_title">VietExplore</h3>
          </div>
          <p data-i18n="footer_desc">Nền tảng cẩm nang du lịch, khám phá ẩm thực 3 miền và tôn vinh di sản văn hóa Việt Nam trường tồn cùng thời gian.</p>
        </div>

        <div>
          <h4 class="footer-title" data-i18n="footer_quick_links">Khám Phá Nhanh</h4>
          <ul class="footer-links">
            <li><a href="/destinations.html" data-i18n="nav_destinations">Đi đâu? (Địa danh nổi tiếng)</a></li>
            <li><a href="/foods.html" data-i18n="nav_foods">Ăn gì? (Đặc sản 3 miền)</a></li>
            <li><a href="/restaurants.html" data-i18n="nav_restaurants">Quán ăn truyền thống</a></li>
            <li><a href="/culture.html" data-i18n="nav_culture">Hiểu gì? (Di sản & Làng nghề)</a></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-title" data-i18n="footer_community">Tiện Ích & Kế Hoạch</h4>
          <ul class="footer-links">
            <li><a href="/itinerary.html" data-i18n="nav_itinerary">Tạo lịch trình du lịch</a></li>
            <li><a href="/map.html" data-i18n="nav_map">Bản đồ tương tác 63 tỉnh</a></li>
            <li><a href="/blog.html" data-i18n="nav_blog">Góc trải nghiệm</a></li>
            <li><a href="/admin/index.html" data-i18n="nav_admin">Dành cho Quản trị viên</a></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-title" data-i18n="footer_regions">Vùng Miền Du Lịch</h4>
          <ul class="footer-links">
            <li><a href="/destinations.html?region=Bắc" data-i18n="filter_north">Miền Bắc (Hà Nội, Hạ Long, Sa Pa)</a></li>
            <li><a href="/destinations.html?region=Trung" data-i18n="filter_central">Miền Trung (Huế, Đà Nẵng, Hội An)</a></li>
            <li><a href="/destinations.html?region=Nam" data-i18n="filter_south">Miền Nam (TP.HCM, Miền Tây, Phú Quốc)</a></li>
            <li><a href="/map.html" data-i18n="sec_map_tag">Bản đồ Google Maps</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <div data-i18n="footer_copyright">© 2026 VietExplore. Tôn vinh danh lam thắng cảnh và di sản văn hóa Việt Nam.</div>
        <div style="font-size: 0.85rem; color: var(--color-text-muted);">
          63 Tỉnh Thành • Trọn Vẹn Hành Trình
        </div>
      </div>
    </div>
  `;
}

/**
 * Placeholder stub (đã loại bỏ UI trạng thái Firebase)
 */
export function openFirebaseStatusModal() {
  // Đã gỡ bỏ tính năng giao diện trạng thái Firebase
}

/**
 * Modal AI Travel Assistant (Lập kế hoạch du lịch thông minh)
 */
export function openAiAssistantModal() {
  let modal = document.getElementById("ai-assistant-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "ai-assistant-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 720px;">
      <div class="modal-header">
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <div style="width: 36px; height: 36px; border-radius: var(--radius-md); background: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: bold;">AI</div>
          <div>
            <h3 style="margin: 0; font-size: 1.25rem;">AI Trợ Lý Du Lịch Việt Nam</h3>
            <span style="font-size: 0.8rem; color: var(--color-text-muted);">Gợi ý lịch trình, món ăn & ước tính ngân sách theo nhu cầu</span>
          </div>
        </div>
        <button class="btn btn-secondary btn-icon" id="btn-close-ai-modal">Đóng</button>
      </div>

      <div class="modal-body">
        <form id="ai-planner-form">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Điểm đến mong muốn</label>
              <select class="form-control" id="ai-destination" required>
                <option value="Hà Nội - Quảng Ninh - Ninh Bình">Hà Nội - Vịnh Hạ Long - Ninh Bình (Miền Bắc)</option>
                <option value="Huế - Đà Nẵng - Hội An" selected>Huế - Đà Nẵng - Phố cổ Hội An (Miền Trung)</option>
                <option value="Hà Giang - Sa Pa">Hà Giang - Sa Pa (Tây Bắc hùng vĩ)</option>
                <option value="TP. Hồ Chí Minh - Cần Thơ">TP. Hồ Chí Minh & Miền Tây sông nước (Nam Bộ)</option>
                <option value="Phú Quốc">Đảo Ngọc Phú Quốc (Biển đảo nhiệt đới)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Số ngày du lịch</label>
              <select class="form-control" id="ai-days" required>
                <option value="2">2 Ngày 1 Đêm (Cuối tuần)</option>
                <option value="3" selected>3 Ngày 2 Đêm (Tiêu chuẩn)</option>
                <option value="4">4 Ngày 3 Đêm (Trọn vẹn)</option>
                <option value="5">5 Ngày 4 Đêm (Nghỉ dưỡng sâu)</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Mức ngân sách dự kiến</label>
              <select class="form-control" id="ai-budget" required>
                <option value="tiết kiệm">Tiết kiệm (Dưới 2.000.000 VNĐ / người)</option>
                <option value="vừa phải" selected>Vừa phải (2.000.000 - 4.500.000 VNĐ)</option>
                <option value="cao cấp">Cao cấp (Trên 5.000.000 VNĐ / Nghỉ dưỡng sang trọng)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Sở thích trọng tâm</label>
              <select class="form-control" id="ai-preference" required>
                <option value="ẩm thực & văn hóa" selected>Ẩm thực đặc sản & Di sản văn hóa</option>
                <option value="check-in & sống ảo">Check-in phong cảnh & Điểm hot</option>
                <option value="khám phá thiên nhiên">Khám phá thiên nhiên & Núi rừng mạo hiểm</option>
                <option value="nghỉ dưỡng thư giãn">Nghỉ dưỡng biển & Thư giãn</option>
              </select>
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%; margin-top: 0.5rem;" id="btn-submit-ai">
            Tạo Lịch Trình Tự Động Bằng AI
          </button>
        </form>

        <!-- Loading State -->
        <div id="ai-loading" style="display: none; text-align: center; padding: 2.5rem 1rem;">
          <div class="loading-spinner" style="margin-bottom: 1rem;"></div>
          <div style="font-weight: 600; font-size: 1.1rem; color: var(--color-primary);">AI đang phân tích điểm đến, ẩm thực và tối ưu chi phí...</div>
          <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-top: 0.25rem;">Đang kết nối cơ sở dữ liệu di sản Việt Nam</p>
        </div>

        <!-- Result Container -->
        <div id="ai-result" style="display: none; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border);">
        </div>
      </div>
    </div>
  `;

  modal.classList.add("open");

  document.getElementById("btn-close-ai-modal")?.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  const form = document.getElementById("ai-planner-form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const destination = document.getElementById("ai-destination").value;
    const days = parseInt(document.getElementById("ai-days").value, 10);
    const budget = document.getElementById("ai-budget").value;
    const preference = document.getElementById("ai-preference").value;

    const loadingElem = document.getElementById("ai-loading");
    const resultElem = document.getElementById("ai-result");
    const submitBtn = document.getElementById("btn-submit-ai");

    loadingElem.style.display = "block";
    resultElem.style.display = "none";
    submitBtn.disabled = true;

    try {
      // Gọi API AI phía server hoặc Fallback generator
      let plan = null;
      try {
        const response = await fetch("/api/ai-itinerary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ destination, days, budget, preference })
        });
        if (response.ok) {
          plan = await response.json();
        }
      } catch (err) {
        console.log("Server AI API not responding, using offline generator");
      }

      // Offline Generator nếu server không có key hoặc offline
      if (!plan) {
        plan = generateSmartItineraryOffline(destination, days, budget, preference);
      }

      renderAiResult(plan, resultElem);
      resultElem.style.display = "block";
    } catch (err) {
      showToast("Có lỗi xảy ra khi tạo lịch trình: " + err.message, "error");
    } finally {
      loadingElem.style.display = "none";
      submitBtn.disabled = false;
    }
  });
}

function renderAiResult(plan, container) {
  container.innerHTML = `
    <div style="background-color: var(--color-bg); border-radius: var(--radius-lg); padding: 1.25rem; border: 1px solid var(--color-border); margin-bottom: 1.25rem;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
        <div>
          <span class="badge badge-primary" style="margin-bottom: 0.35rem;">Kế Hoạch Do AI Đề Xuất</span>
          <h4 style="margin: 0; font-size: 1.25rem;">${plan.title}</h4>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.8rem; color: var(--color-text-muted);">Ước tính chi phí</div>
          <div style="font-size: 1.15rem; font-weight: 800; color: var(--color-primary);">${plan.estimatedCost.toLocaleString()} VNĐ</div>
        </div>
      </div>
      <p style="font-size: 0.9rem; color: var(--color-text-muted); margin-bottom: 1rem;">${plan.summary || ''}</p>

      <div style="display: flex; flex-direction: column; gap: 1rem;">
        ${plan.days.map(d => `
          <div style="background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1rem;">
            <div style="font-weight: 700; color: var(--color-accent-gold); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.4rem;">
              <span>Ngày ${d.day}:</span> <span>${d.title}</span>
            </div>
            <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.45rem; padding-left: 0.25rem; font-size: 0.9rem;">
              ${d.activities.map(act => `
                <li style="display: flex; align-items: flex-start; gap: 0.5rem;">
                  <span style="color: var(--color-primary); font-weight: 600; min-width: 55px;">${act.time}</span>
                  <div>
                    <strong>${act.activity}</strong> - <span style="color: var(--color-text-muted);">${act.desc}</span>
                    ${act.cost ? `<span class="badge badge-neutral" style="margin-left: 0.5rem;">${act.cost.toLocaleString()}đ</span>` : ''}
                  </div>
                </li>
              `).join('')}
            </ul>
          </div>
        `).join('')}
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.25rem;">
        <button class="btn btn-secondary btn-sm" id="btn-copy-plan">Sao chép Lịch trình</button>
        <button class="btn btn-primary btn-sm" id="btn-save-ai-itinerary">Lưu vào Lịch trình của tôi</button>
      </div>
    </div>
  `;

  document.getElementById("btn-copy-plan")?.addEventListener("click", () => {
    navigator.clipboard.writeText(`${plan.title}\nChi phí dự kiến: ${plan.estimatedCost.toLocaleString()} VNĐ\n\n` + 
      plan.days.map(d => `Ngày ${d.day}: ${d.title}\n` + d.activities.map(a => `- ${a.time}: ${a.activity} (${a.desc})`).join('\n')).join('\n\n')
    );
    showToast("Đã sao chép lịch trình vào clipboard!", "success");
  });

  document.getElementById("btn-save-ai-itinerary")?.addEventListener("click", async () => {
    if (!requireLogin("lưu lịch trình vào hệ thống")) return;
    await addCollectionItem("itineraries", {
      title: plan.title,
      destination: plan.destination,
      daysCount: plan.daysCount,
      estimatedCost: plan.estimatedCost,
      authorName: getCurrentUser()?.displayName || "Lữ khách bí danh",
      userId: getCurrentUser()?.uid || getCurrentUser()?.email || "",
      days: plan.days.map(d => ({
        day: d.day,
        title: d.title,
        items: d.activities.map(a => ({
          name: a.activity,
          time: a.time,
          cost: a.cost || 0
        }))
      }))
    });
    showToast("Đã lưu lịch trình thành công! Bạn có thể xem trong mục 'Lịch trình'.", "success");
  });
}

function generateSmartItineraryOffline(destination, days, budget, preference) {
  const costPerDay = budget === "tiết kiệm" ? 600000 : (budget === "cao cấp" ? 2200000 : 1200000);
  const totalCost = costPerDay * days;

  const daysData = [];
  for (let i = 1; i <= days; i++) {
    if (i === 1) {
      daysData.push({
        day: 1,
        title: `Khởi hành & Dấu ấn văn hóa tại ${destination.split(" - ")[0]}`,
        activities: [
          { time: "08:00", activity: "Thưởng thức điểm tâm sáng truyền thống", desc: "Phở bò hoặc đặc sản địa phương danh tiếng", cost: 55000 },
          { time: "09:30", activity: "Tham quan danh thắng biểu tượng", desc: "Di tích lịch sử, bảo tàng cổ kính và chụp ảnh lưu niệm", cost: 150000 },
          { time: "12:30", activity: "Ăn trưa mâm cơm truyền thống", desc: "Món ngon đậm đà phong vị bản xứ", cost: 120000 },
          { time: "15:00", activity: "Trải nghiệm làng nghề thủ công", desc: "Tự tay làm gốm, thêu nón hoặc trải nghiệm làm hương trầm", cost: 50000 },
          { time: "18:30", activity: "Tour ẩm thực đường phố về đêm", desc: "Khám phá chợ đêm, phố đi bộ và tráng miệng chè ba miền", cost: 100000 }
        ]
      });
    } else if (i === 2) {
      daysData.push({
        day: 2,
        title: `Hòa mình vào thiên nhiên & Danh lam thắng cảnh`,
        activities: [
          { time: "07:30", activity: "Đón bình minh & Cà phê sáng", desc: "Cà phê trứng hoặc cà phê phin đậm đà", cost: 40000 },
          { time: "09:00", activity: "Chinh phục kỳ quan thiên nhiên", desc: "Đi thuyền xuyên hang động hoặc săn mây trên đỉnh núi", cost: 250000 },
          { time: "13:00", activity: "Thưởng thức hải sản / đặc sản núi rừng", desc: "Món tươi ngon theo mùa", cost: 200000 },
          { time: "16:00", activity: "Check-in ngắm hoàng hôn", desc: "Địa điểm view toàn cảnh thành phố hoặc bờ biển", cost: 0 },
          { time: "19:30", activity: "Thưởng thức nghệ thuật truyền thống", desc: "Ca Huế trên sông Hương / Múa rối nước / Đờn ca tài tử", cost: 150000 }
        ]
      });
    } else {
      daysData.push({
        day: i,
        title: `Tự do khám phá & Mua sắm đặc sản quà quê`,
        activities: [
          { time: "08:30", activity: "Bữa sáng nhẹ & Trà thơm", desc: "Bánh mì giòn rụm hoặc bánh cuốn nóng", cost: 40000 },
          { time: "10:00", activity: "Mua sắm đặc sản làm quà", desc: "Trầm hương, trà sen, lụa tơ tằm hoặc bánh kẹo gia truyền", cost: 300000 },
          { time: "12:30", activity: "Bữa trưa chia tay chuyến đi", desc: "Nhà hàng di sản không gian hoài cổ", cost: 180000 }
        ]
      });
    }
  }

  return {
    title: `Lịch Trình ${days}N${days - 1}Đ Khám Phá ${destination}`,
    destination,
    daysCount: days,
    estimatedCost: totalCost,
    summary: `Kế hoạch được tối ưu hóa cho phong cách ${preference} với ngân sách ${budget}, cân bằng hoàn hảo giữa tham quan di sản, thưởng thức ẩm thực và check-in nghỉ dưỡng.`,
    days: daysData
  };
}

export const openFirebaseConfigModal = openFirebaseStatusModal;

/**
 * Render Floating Tools Widget (Multi-Language & Quick Theme Toggle at bottom right)
 */
export function renderFloatingTools() {
  let container = document.getElementById("floating-bottom-tools");
  if (!container) {
    container = document.createElement("div");
    container.id = "floating-bottom-tools";
    container.className = "floating-bottom-tools";
    document.body.appendChild(container);
  }

  // Nếu widget đã có trên màn hình, không render lại
  if (container.querySelector(".floating-control-bar")) return;

  const currentLang = getCurrentLanguage();
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const activeLangConfig = SUPPORTED_LANGS[currentLang] || SUPPORTED_LANGS.vi;

  container.innerHTML = `
    <!-- Dropdown Language Panel -->
    <div class="lang-dropdown-panel" id="lang-dropdown-panel" style="display: none;">
      <div class="lang-dropdown-header">
        <span data-i18n="lang_widget_title">Chọn ngôn ngữ</span>
        <button class="lang-close-btn" id="btn-close-lang-panel" aria-label="Đóng">Đóng</button>
      </div>
      <div class="lang-options-grid">
        ${Object.values(SUPPORTED_LANGS).map(lang => `
          <button class="lang-option-btn ${lang.code === currentLang ? 'active' : ''}" data-lang="${lang.code}">
            <span class="flag-icon" style="font-weight: 700; font-size: 0.85rem; color: var(--color-primary);">${lang.code.toUpperCase()}</span>
            <div class="lang-name-col">
              <span class="lang-native">${lang.nativeName}</span>
              <span class="lang-sub">${lang.name}</span>
            </div>
          </button>
        `).join("")}
      </div>
    </div>

    <!-- Main Floating Bar -->
    <div class="floating-control-bar">
      <button class="floating-ai-trigger" id="btn-toggle-ai-chat" data-i18n-title="ai_chat_tooltip" title="Tư vấn Du Lịch AI VietExplore" aria-label="Tư vấn AI">
        <span class="ai-trigger-label" data-i18n="ai_chat_btn">Tư vấn AI</span>
        <span class="ai-status-pulse"></span>
      </button>
      <div class="floating-control-divider"></div>
      <button class="floating-lang-trigger" id="btn-toggle-lang-menu" data-i18n-title="lang_widget_title" title="Đổi ngôn ngữ / Select Language">
        <span class="current-lang-code" id="current-lang-code">${activeLangConfig.code.toUpperCase()}</span>
      </button>
      <button class="floating-theme-trigger" id="btn-floating-theme-toggle" data-i18n-title="theme_toggle_title" title="Đổi giao diện Sáng / Tối">
        <span id="floating-theme-text" style="font-size: 0.85rem; font-weight: 600;">${currentTheme === 'dark' ? 'Sáng' : 'Tối'}</span>
      </button>
    </div>
  `;

  // Attach handlers
  const trigger = document.getElementById("btn-toggle-lang-menu");
  const panel = document.getElementById("lang-dropdown-panel");
  const closeBtn = document.getElementById("btn-close-lang-panel");
  const themeBtn = document.getElementById("btn-floating-theme-toggle");

  trigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isShown = panel.style.display === "block";
    panel.style.display = isShown ? "none" : "block";
    trigger.classList.toggle("open", !isShown);
  });

  closeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.style.display = "none";
    trigger?.classList.remove("open");
  });

  // Clicking outside closes panel
  document.addEventListener("click", (e) => {
    if (panel && !container.contains(e.target)) {
      panel.style.display = "none";
      trigger?.classList.remove("open");
    }
  });

  // Language options selection
  container.querySelectorAll(".lang-option-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const code = btn.getAttribute("data-lang");
      if (code) {
        setLanguage(code);
        panel.style.display = "none";
        trigger?.classList.remove("open");
        const langObj = SUPPORTED_LANGS[code];
        showToast(`${t("lang_switched", "Đã chuyển đổi ngôn ngữ sang")} ${langObj.nativeName}`, "success");
      }
    });
  });

  // Floating quick theme toggle
  themeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleTheme();
  });
}

/**
 * Khởi tạo giao diện chung (Header, Footer, Theme, Floating Tools, i18n)
 */
export function initCommonUI(activePage = "") {
  initTheme();
  renderHeader(activePage);
  renderFooter();
  renderFloatingTools();
  initAiChatbot();
  initPasswordVisibilityToggles();
  applyTranslations();
  initRouter();

  // Lắng nghe thay đổi trạng thái đăng nhập/đăng xuất
  window.addEventListener("app:auth-changed", () => {
    renderHeader(activePage, true);
    applyTranslations();
  });

  // Lắng nghe thay đổi ngôn ngữ
  document.addEventListener("app:language-changed", () => {
    renderHeader(activePage, true);
    applyTranslations();
  });
}


