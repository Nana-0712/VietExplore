/**
 * VietExplore - Admin Shell (js/admin-shell.js)
 * Script thường (không phải module), được nạp đồng bộ ngay sau <aside>/<header>
 * để vẽ Sidebar + Topbar TRƯỚC lần hiển thị đầu tiên của trình duyệt.
 * Nhờ vậy khi chuyển giữa các mục trong trang quản trị, khung giao diện
 * không bị trống rồi mới hiện ra (hiện tượng "giật sáng").
 */
(function () {
  var DEFAULT_AVATAR = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80";

  var NAV_ITEMS = [
    { key: "dashboard", href: "/admin/index.html", label: "Tổng quan" },
    { key: "destinations", href: "/admin/destinations.html", label: "Địa điểm du lịch" },
    { key: "foods", href: "/admin/foods.html", label: "Món ăn đặc sản" },
    { key: "restaurants", href: "/admin/restaurants.html", label: "Quán ăn & Nhà hàng" },
    { key: "culture", href: "/admin/culture.html", label: "Văn hóa & Di sản" },
    { key: "posts", href: "/admin/posts.html", label: "Bài viết blog" },
    { key: "reviews", href: "/admin/reviews.html", label: "Đánh giá & Reviews" },
    { key: "users", href: "/admin/users.html", label: "Quản lý người dùng" }
  ];

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getUser() {
    try {
      var raw = sessionStorage.getItem("current_user") || localStorage.getItem("current_user");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function detectActiveTab() {
    // Hỗ trợ cả /admin/destinations.html (chạy local) và /admin/destinations (Vercel cleanUrls)
    var path = window.location.pathname.toLowerCase().replace(/\/+$/, "");
    var page = path.split("/").pop().replace(/\.html$/, "");
    if (!page || page === "admin" || page === "index") return "dashboard";
    for (var i = 0; i < NAV_ITEMS.length; i++) {
      if (NAV_ITEMS[i].key === page) return NAV_ITEMS[i].key;
    }
    return "dashboard";
  }

  function renderSidebar(activeTab) {
    var sidebar = document.getElementById("admin-sidebar");
    if (!sidebar) return;
    activeTab = activeTab || detectActiveTab();

    sidebar.className = "admin-sidebar";
    sidebar.innerHTML =
      '<div class="admin-brand">' +
        '<img src="/images/logo.jpg" class="admin-brand-logo" alt="VietExplore" />' +
        '<span class="admin-brand-text">VietExplore Admin</span>' +
      "</div>" +
      '<nav class="admin-nav">' +
        NAV_ITEMS.map(function (item) {
          return '<a href="' + item.href + '" class="admin-nav-item' + (item.key === activeTab ? " active" : "") + '">' + item.label + "</a>";
        }).join("") +
      "</nav>";
  }

  function renderTopbar(title) {
    var topbar = document.getElementById("admin-topbar");
    if (!topbar) return;
    var user = getUser();
    title = title || topbar.getAttribute("data-title") || "Bảng điều khiển Quản trị";

    var name = escapeHtml(user && user.displayName ? user.displayName : "Admin");
    var email = escapeHtml(user && user.email ? user.email : "");
    var avatar = escapeHtml(user && user.avatar ? user.avatar : DEFAULT_AVATAR);

    topbar.className = "admin-topbar";
    topbar.innerHTML =
      '<h2 class="admin-topbar-title">' + escapeHtml(title) + "</h2>" +
      '<div class="admin-topbar-actions">' +
        '<span class="admin-greeting">Xin chào, <strong>' + name + "</strong></span>" +
        '<div class="admin-user-menu">' +
          '<button type="button" class="admin-avatar-btn" id="admin-avatar-btn" title="Tài khoản" aria-haspopup="true" aria-expanded="false">' +
            '<img src="' + avatar + '" alt="Avatar" />' +
          "</button>" +
          '<div class="admin-user-popup" id="admin-user-popup" role="menu">' +
            '<div class="admin-user-popup-head">' +
              '<div class="admin-user-popup-name">' + name + "</div>" +
              (email ? '<div class="admin-user-popup-email">' + email + "</div>" : "") +
            "</div>" +
            '<button type="button" class="admin-logout-btn" id="admin-logout-btn" role="menuitem">' +
              '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>' +
              "<span>Đăng xuất</span>" +
            "</button>" +
          "</div>" +
        "</div>" +
      "</div>";

    bindAvatarMenu();
  }

  function bindAvatarMenu() {
    var btn = document.getElementById("admin-avatar-btn");
    var popup = document.getElementById("admin-user-popup");
    if (!btn || !popup || btn.getAttribute("data-bound") === "1") return;
    btn.setAttribute("data-bound", "1");

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !popup.classList.contains("open");
      popup.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function (e) {
      if (!popup.contains(e.target) && e.target !== btn) {
        popup.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") popup.classList.remove("open");
    });
  }

  window.VEAdminShell = {
    renderSidebar: renderSidebar,
    renderTopbar: renderTopbar,
    closeUserMenu: function () {
      var popup = document.getElementById("admin-user-popup");
      if (popup) popup.classList.remove("open");
    }
  };

  // Vẽ ngay lập tức (script này được đặt sau <aside> và <header> trong HTML)
  renderSidebar();
  renderTopbar();
})();
