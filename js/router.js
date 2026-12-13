/**
 * Vietnam Travel, Food & Culture - Seamless SPA Client-Side Router (js/router.js)
 * Loại bỏ hoàn toàn hiện tượng nhấp nháy trắng (FOUC / White Flash) khi chuyển trang.
 * Giữ nguyên Header & Footer, chuyển đổi mượt mà nội dung <main> với thanh tiến trình tinh tế.
 */

import { updateHeaderActiveNav } from "./ui.js";
import { applyTranslations } from "./i18n.js";

// Cache các trang đã tải để chuyển tức thì (<10ms)
const pageCache = new Map();
let isRouterInitialized = false;

/**
 * Khởi tạo Router lắng nghe click trên toàn bộ liên kết nội bộ
 */
export function initRouter() {
  if (isRouterInitialized) return;
  isRouterInitialized = true;

  // Tạo thanh tiến trình tải trang (Top Progress Bar) nếu chưa có
  ensureProgressBar();

  // Đánh chặn tất cả sự kiện nhấp chuột trên thẻ <a>
  document.addEventListener("click", handleLinkClick);

  // Lắng nghe sự kiện Back / Forward của trình duyệt
  window.addEventListener("popstate", () => {
    navigateTo(window.location.href, true);
  });
}

/**
 * Đảm bảo thanh tiến trình ở đầu trang
 */
function ensureProgressBar() {
  if (document.getElementById("app-top-progress")) return;
  const bar = document.createElement("div");
  bar.id = "app-top-progress";
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    width: 0%;
    background: linear-gradient(90deg, #b91c1c 0%, #d97706 50%, #059669 100%);
    z-index: 999999;
    pointer-events: none;
    transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
    opacity: 0;
    box-shadow: 0 0 10px rgba(217, 119, 6, 0.7);
  `;
  document.body.appendChild(bar);
}

function startProgressBar() {
  const bar = document.getElementById("app-top-progress");
  if (!bar) return;
  bar.style.transition = "width 0.2s ease, opacity 0.1s ease";
  bar.style.opacity = "1";
  bar.style.width = "35%";
  setTimeout(() => {
    if (bar.style.opacity === "1") bar.style.width = "75%";
  }, 100);
}

function finishProgressBar() {
  const bar = document.getElementById("app-top-progress");
  if (!bar) return;
  bar.style.width = "100%";
  setTimeout(() => {
    bar.style.opacity = "0";
    setTimeout(() => {
      bar.style.width = "0%";
    }, 250);
  }, 150);
}

/**
 * Xử lý click liên kết
 */
function handleLinkClick(e) {
  const link = e.target.closest("a");
  if (!link) return;

  const href = link.getAttribute("href");
  if (!href) return;

  // Bỏ qua các liên kết mở tab mới, neo hash, mailto, tel, javascript
  if (
    link.target === "_blank" ||
    link.hasAttribute("download") ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("javascript:")
  ) {
    return;
  }

  // Bỏ qua liên kết ra ngoài domain
  if (href.startsWith("http://") || href.startsWith("https://")) {
    if (!href.startsWith(window.location.origin)) return;
  }

  // Bỏ qua trang quản trị Admin để admin độc lập
  if (href.includes("/admin/")) return;

  // Chuyển hướng mượt mà bằng SPA router
  e.preventDefault();
  navigateTo(href);
}

/**
 * Lấy mã định danh trang (pageKey) từ pathname
 */
export function getPageKeyFromPath(pathname) {
  const path = pathname.toLowerCase();
  if (path === "/" || path.endsWith("/index.html") || path === "") return "home";
  if (path.includes("destination")) return "destinations";
  if (path.includes("food")) return "foods";
  if (path.includes("restaurant")) return "restaurants";
  if (path.includes("culture")) return "culture";
  if (path.includes("itinerary")) return "itinerary";
  if (path.includes("map")) return "map";
  if (path.includes("blog")) return "blog";
  if (path.includes("login")) return "login";
  if (path.includes("register")) return "register";
  if (path.includes("profile")) return "profile";
  return "";
}

/**
 * Điều hướng trang không tải lại (Không chớp trắng)
 */
export async function navigateTo(targetHref, isPopState = false) {
  const targetUrl = new URL(targetHref, window.location.origin);
  const currentUrl = new URL(window.location.href);

  // Nếu cùng trang và cùng query, chỉ cuộn đầu trang
  if (
    targetUrl.pathname === currentUrl.pathname &&
    targetUrl.search === currentUrl.search &&
    !targetUrl.hash
  ) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  startProgressBar();

  const currentMain = document.querySelector("main");
  if (currentMain) {
    currentMain.style.transition = "opacity 0.12s ease, transform 0.12s ease";
    currentMain.style.opacity = "0";
    currentMain.style.transform = "translateY(5px)";
  }

  try {
    let html = pageCache.get(targetUrl.pathname);
    if (!html) {
      const resp = await fetch(targetUrl.href);
      if (!resp.ok) {
        // Fallback nếu không fetch được
        window.location.href = targetUrl.href;
        return;
      }
      html = await resp.text();
      pageCache.set(targetUrl.pathname, html);
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const newMain = doc.querySelector("main");

    if (!newMain || !currentMain) {
      window.location.href = targetUrl.href;
      return;
    }

    // Cập nhật URL trình duyệt
    if (!isPopState) {
      window.history.pushState({}, "", targetUrl.href);
    }

    // Cập nhật tiêu đề trang
    if (doc.title) {
      document.title = doc.title;
    }

    // Cập nhật thẻ meta description
    const newMeta = doc.querySelector('meta[name="description"]');
    const curMeta = document.querySelector('meta[name="description"]');
    if (newMeta && curMeta) {
      curMeta.setAttribute("content", newMeta.getAttribute("content") || "");
    }

    // Cập nhật nội dung <main>
    currentMain.className = newMain.className;
    if (newMain.getAttribute("style")) {
      currentMain.setAttribute("style", newMain.getAttribute("style"));
    } else {
      currentMain.removeAttribute("style");
    }
    currentMain.innerHTML = newMain.innerHTML;

    // Cập nhật trạng thái Active trên thanh điều hướng Header & Mobile
    const pageKey = getPageKeyFromPath(targetUrl.pathname);
    updateHeaderActiveNav(pageKey);

    // Đóng menu mobile nếu đang mở
    const navMenu = document.querySelector(".nav-menu");
    const mobileBtn = document.getElementById("btn-mobile-menu");
    if (navMenu && navMenu.classList.contains("active")) {
      navMenu.classList.remove("active");
      if (mobileBtn) mobileBtn.classList.remove("active");
    }

    // Cuộn lên đầu trang
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    // Kích hoạt animation hiện mượt
    requestAnimationFrame(() => {
      currentMain.style.opacity = "1";
      currentMain.style.transform = "translateY(0)";
    });

    // Khởi chạy script của trang mới
    await runPageInitializer(targetUrl.pathname);

    // Áp dụng dịch thuật đa ngôn ngữ nếu đang chọn ngôn ngữ khác
    applyTranslations();

    finishProgressBar();
  } catch (err) {
    console.error("Router navigation error:", err);
    finishProgressBar();
    window.location.href = targetUrl.href;
  }
}

/**
 * Khởi chạy module tương ứng với từng trang
 */
async function runPageInitializer(pathname) {
  const path = pathname.toLowerCase().replace(/\/$/, "");
  const cleanPath = path.replace(/\.html$/, "");

  try {
    if (cleanPath === "" || cleanPath.endsWith("/index")) {
      const { initHomePage } = await import("./home.js");
      await initHomePage();
    } else if (cleanPath.endsWith("/destinations")) {
      const { initDestinationsPage } = await import("./destinations.js");
      initDestinationsPage();
    } else if (cleanPath.endsWith("/destination-detail")) {
      const { initDestinationDetailPage } = await import("./destinations.js");
      initDestinationDetailPage();
    } else if (cleanPath.endsWith("/foods")) {
      const { initFoodsPage } = await import("./foods.js");
      initFoodsPage();
    } else if (cleanPath.endsWith("/food-detail")) {
      const { initFoodDetailPage } = await import("./foods.js");
      initFoodDetailPage();
    } else if (cleanPath.endsWith("/restaurants")) {
      const { initRestaurantsPage } = await import("./restaurants.js");
      initRestaurantsPage();
    } else if (cleanPath.endsWith("/culture")) {
      const { initCulturePage } = await import("./culture.js");
      initCulturePage();
    } else if (cleanPath.endsWith("/culture-detail")) {
      const { initCultureDetailPage } = await import("./culture.js");
      initCultureDetailPage();
    } else if (cleanPath.endsWith("/itinerary")) {
      const { initItineraryPage } = await import("./itinerary.js");
      initItineraryPage();
    } else if (cleanPath.endsWith("/map")) {
      const { initMapPage } = await import("./map.js");
      initMapPage();
    } else if (cleanPath.endsWith("/blog")) {
      const { initBlogPage } = await import("./blog.js");
      initBlogPage();
    } else if (cleanPath.endsWith("/profile")) {
      const { initProfilePage } = await import("./profile.js");
      if (initProfilePage) initProfilePage();
    } else if (cleanPath.endsWith("/login")) {
      setupLoginPageControls();
    } else if (cleanPath.endsWith("/register")) {
      setupRegisterPageControls();
    }
  } catch (e) {
    console.warn("Could not run page initializer:", e);
  }
}

/**
 * Thiết lập các nút điều khiển trang chủ
 */
function setupHomePageControls() {
  const gmapIframe = document.getElementById("home-gmap-iframe");
  const gmapAppLink = document.getElementById("home-gmap-app-link");

  document.querySelectorAll(".gmap-quick-btn-group .pill-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".gmap-quick-btn-group .pill-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const query = tab.getAttribute("data-q");
      const zoom = tab.getAttribute("data-z") || 13;

      if (query && gmapIframe) {
        const encoded = encodeURIComponent(query);
        gmapIframe.src = `https://www.google.com/maps?q=${encoded}&hl=vi&z=${zoom}&output=embed&solution_id=gmp_mcp_codeassist_v1_aistudio`;
        if (gmapAppLink) {
          gmapAppLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}&solution_id=gmp_mcp_codeassist_v1_aistudio`;
        }
      }
    });
  });
}

/**
 * Thiết lập đăng nhập nhanh
 */
async function setupLoginPageControls() {
  const { initPasswordVisibilityToggles, renderHeader, showToast } = await import("./ui.js");
  initPasswordVisibilityToggles();

  const loginForm = document.getElementById("login-form");
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { loginUser } = await import("./auth.js");
    const email = document.getElementById("login-email")?.value.trim();
    const pass = document.getElementById("login-password")?.value;
    const btn = document.getElementById("btn-submit-login");
    if (btn) { btn.innerText = "Đang xác thực..."; btn.disabled = true; }

    try {
      const user = await loginUser(email, pass);
      renderHeader("home", true);
      showToast(`Đăng nhập thành công! Chào mừng ${user.displayName || 'bạn'} quay trở lại.`, "success");

      const nextParam = new URLSearchParams(window.location.search).get("next") || "";
      const safeNext = /^\/(?!\/)/.test(nextParam) && !nextParam.includes("login.html") ? nextParam : "";

      setTimeout(() => {
        if (user.role === "admin" && !safeNext) {
          window.location.href = "/admin/index.html";
        } else {
          window.location.href = safeNext || "/index.html";
        }
      }, 800);
    } catch (err) {
      showToast(err.message || "Đăng nhập thất bại!", "error");
      if (btn) { btn.innerText = "Đăng nhập ngay"; btn.disabled = false; }
    }
  });
}

/**
 * Thiết lập form đăng ký
 */
async function setupRegisterPageControls() {
  const { initPasswordVisibilityToggles, renderHeader, showToast } = await import("./ui.js");
  initPasswordVisibilityToggles();

  const regForm = document.getElementById("register-form");
  regForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { registerUser } = await import("./auth.js");
    const btn = document.getElementById("btn-submit-register");
    if (btn) { btn.innerText = "Đang xử lý..."; btn.disabled = true; }

    const name = document.getElementById("reg-name")?.value.trim();
    const email = document.getElementById("reg-email")?.value.trim();
    const pass = document.getElementById("reg-password")?.value;

    try {
      const res = await registerUser(email, pass, name);
      if (res && res.success === false) {
        throw new Error(res.error || "Đăng ký không thành công!");
      }
      renderHeader("home", true);
      showToast(`Đăng ký thành công! Chào mừng ${name} đến với VietExplore. Đầy đủ chức năng thành viên đã sẵn sàng.`, "success");
      setTimeout(() => window.location.href = "/index.html", 800);
    } catch (err) {
      showToast(err.message || "Đăng ký thất bại!", "error");
      if (btn) { btn.innerText = "Tạo tài khoản ngay"; btn.disabled = false; }
    }
  });
}
