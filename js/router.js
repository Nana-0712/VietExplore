/**
 * Vietnam Travel, Food & Culture - Seamless SPA Client-Side Router (js/router.js)
 * Loại bỏ hoàn toàn hiện tượng nhấp nháy trắng (FOUC / White Flash) khi chuyển trang.
 * Giữ nguyên Header & Footer, chuyển đổi mượt mà nội dung <main> (không hiện thanh tải trang).
 * Trang được tải trước khi rê chuột/chạm vào liên kết để chuyển gần như tức thì.
 */

import { updateHeaderActiveNav } from "./ui.js";
import { applyTranslations } from "./i18n.js";

// Cache các trang đã tải để chuyển tức thì (<10ms)
const pageCache = new Map();
let isRouterInitialized = false;
let navToken = 0; // chỉ áp dụng lần bấm cuối cùng nếu người dùng bấm liên tiếp
// URL của nội dung đang hiển thị (không dùng window.location vì khi bấm Back,
// trình duyệt đã đổi địa chỉ trước khi router kịp hiển thị trang cũ)
let renderedHref = typeof window !== "undefined" ? window.location.href : "";

/**
 * Khởi tạo Router lắng nghe click trên toàn bộ liên kết nội bộ
 */
export function initRouter() {
  if (isRouterInitialized) return;
  isRouterInitialized = true;

  // Tải trước trang khi người dùng rê chuột / chạm vào liên kết
  document.addEventListener("mouseover", handleLinkPrefetch, { passive: true });
  document.addEventListener("touchstart", handleLinkPrefetch, { passive: true });

  // Gỡ thanh tải trang cũ (nếu còn sót từ phiên bản trước)
  document.getElementById("app-top-progress")?.remove();

  // Đánh chặn tất cả sự kiện nhấp chuột trên thẻ <a>
  document.addEventListener("click", handleLinkClick);

  // Tự quản lý vị trí cuộn khi Back / Forward
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  renderedHref = window.location.href;

  // Lắng nghe sự kiện Back / Forward của trình duyệt
  window.addEventListener("popstate", (e) => {
    const scrollY = e.state && typeof e.state.scrollY === "number" ? e.state.scrollY : 0;
    navigateTo(window.location.href, true, scrollY);
  });
}

/**
 * Trả về URL nội bộ hợp lệ của thẻ <a> (hoặc null nếu không xử lý bằng router)
 */
function getRoutableUrl(link) {
  if (!link) return null;
  const href = link.getAttribute("href");
  if (!href) return null;
  if (
    link.target === "_blank" ||
    link.hasAttribute("download") ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("javascript:")
  ) return null;
  if ((href.startsWith("http://") || href.startsWith("https://")) && !href.startsWith(window.location.origin)) return null;
  if (href.includes("/admin/")) return null;
  return new URL(href, window.location.origin);
}

/**
 * Tải HTML của trang (dùng bộ nhớ đệm, gộp các yêu cầu trùng)
 */
const pendingFetches = new Map();
function fetchPageHtml(url) {
  const key = url.pathname;
  if (pageCache.has(key)) return Promise.resolve(pageCache.get(key));
  if (pendingFetches.has(key)) return pendingFetches.get(key);
  const req = fetch(url.href)
    .then(resp => (resp.ok ? resp.text() : null))
    .then(html => {
      if (html) pageCache.set(key, html);
      return html;
    })
    .catch(() => null)
    .finally(() => pendingFetches.delete(key));
  pendingFetches.set(key, req);
  return req;
}

function handleLinkPrefetch(e) {
  const link = e.target && e.target.closest ? e.target.closest("a") : null;
  const url = getRoutableUrl(link);
  if (!url || url.pathname === window.location.pathname) return;
  fetchPageHtml(url);
}

/**
 * Xử lý click liên kết
 */
function handleLinkClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = e.target.closest("a");
  const url = getRoutableUrl(link);
  if (!url) return;

  // Chuyển hướng mượt mà bằng SPA router
  e.preventDefault();
  navigateTo(url.href);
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
export async function navigateTo(targetHref, isPopState = false, restoreScrollY = 0) {
  const targetUrl = new URL(targetHref, window.location.origin);
  const currentUrl = new URL(renderedHref || window.location.href);

  // Nếu cùng trang và cùng query, chỉ cuộn đầu trang
  if (
    targetUrl.pathname === currentUrl.pathname &&
    targetUrl.search === currentUrl.search &&
    !targetUrl.hash
  ) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const currentMain = document.querySelector("main");

  // Ghi nhớ vị trí cuộn của trang hiện tại để khi bấm Back quay về đúng chỗ
  if (!isPopState) {
    try {
      history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "");
    } catch (_) {}
  }

  try {
    // Giữ nguyên nội dung cũ trong lúc tải (không làm mờ, không hiện thanh tải)
    const myToken = ++navToken;
    const html = await fetchPageHtml(targetUrl);
    if (myToken !== navToken) return;
    if (!html) {
      window.location.href = targetUrl.href;
      return;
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
      window.history.pushState({ scrollY: 0 }, "", targetUrl.href);
    }
    renderedHref = targetUrl.href;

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

    // Cuộn lên đầu trang (khi Back sẽ cuộn lại vị trí cũ sau khi tải xong dữ liệu)
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    // Hiện nội dung mới với hiệu ứng mờ dần rất nhẹ
    currentMain.animate?.(
      [{ opacity: 0.4 }, { opacity: 1 }],
      { duration: 160, easing: "ease-out" }
    );

    // Khởi chạy script của trang mới
    await runPageInitializer(targetUrl.pathname);
    if (myToken !== navToken) return;

    // Áp dụng dịch thuật đa ngôn ngữ nếu đang chọn ngôn ngữ khác
    applyTranslations();

    if (isPopState && restoreScrollY > 0) restoreScroll(restoreScrollY, myToken);
  } catch (err) {
    console.error("Router navigation error:", err);
    window.location.href = targetUrl.href;
  }
}

/**
 * Cuộn về vị trí cũ; chờ tối đa ~2 giây cho nội dung (thẻ, ảnh) hiển thị đủ chiều cao
 */
function restoreScroll(y, token) {
  const start = performance.now();
  const tick = () => {
    if (token !== navToken) return;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    if (maxY >= y || performance.now() - start > 2000) {
      window.scrollTo({ top: Math.min(y, Math.max(maxY, 0)), left: 0, behavior: "instant" });
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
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
      await initDestinationsPage();
    } else if (cleanPath.endsWith("/destination-detail")) {
      const { initDestinationDetailPage } = await import("./destinations.js");
      await initDestinationDetailPage();
    } else if (cleanPath.endsWith("/foods")) {
      const { initFoodsPage } = await import("./foods.js");
      await initFoodsPage();
    } else if (cleanPath.endsWith("/food-detail")) {
      const { initFoodDetailPage } = await import("./foods.js");
      await initFoodDetailPage();
    } else if (cleanPath.endsWith("/restaurants")) {
      const { initRestaurantsPage } = await import("./restaurants.js");
      await initRestaurantsPage();
    } else if (cleanPath.endsWith("/culture")) {
      const { initCulturePage } = await import("./culture.js");
      await initCulturePage();
    } else if (cleanPath.endsWith("/culture-detail")) {
      const { initCultureDetailPage } = await import("./culture.js");
      await initCultureDetailPage();
    } else if (cleanPath.endsWith("/itinerary")) {
      const { initItineraryPage } = await import("./itinerary.js");
      await initItineraryPage();
    } else if (cleanPath.endsWith("/map")) {
      const { initMapPage } = await import("./map.js");
      await initMapPage();
    } else if (cleanPath.endsWith("/blog")) {
      const { initBlogPage } = await import("./blog.js");
      await initBlogPage();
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