/**
 * VietExplore - Homepage Controller (js/home.js)
 * Quản lý khởi tạo và render toàn diện trang chủ:
 * - Slider phong cảnh
 * - Điểm đến nổi bật (Top 3)
 * - Món ngon đặc sản (Top 3)
 * - Di sản văn hóa (Top 3)
 * - Bài viết chia sẻ (Top 3)
 * - Tìm kiếm nhanh và tương tác bản đồ
 */

import { getCollectionData } from "./data-store.js";
import { initHeroSlider } from "./slider.js";
import { applyTranslations } from "./i18n.js";

export async function initHomePage() {
  // 1. Khởi tạo Hero Slider
  try {
    initHeroSlider();
  } catch (err) {
    console.warn("Hero slider init warning:", err);
  }

  // 2. Khởi tạo nút tương tác nhanh trên Google Maps Preview
  setupMapPreviewControls();

  // 3. Khởi tạo nút Tìm kiếm Hero
  setupHeroSearch();

  // 4. Tải và hiển thị nội dung các khu vực nổi bật
  await renderHomeCards();

  // 5. Lắng nghe sự kiện đổi ngôn ngữ để cập nhật lại các thẻ nếu cần
  document.addEventListener("app:language-changed", () => {
    applyTranslations();
  });
}

/**
 * Thiết lập bộ điều khiển tab xem trước bản đồ
 */
function setupMapPreviewControls() {
  const gmapIframe = document.getElementById("home-gmap-iframe");
  const gmapAppLink = document.getElementById("home-gmap-app-link");
  const gmapTabs = document.querySelectorAll("#home-gmap-tabs .pill-tab, .gmap-quick-btn-group .pill-tab");

  gmapTabs.forEach(tab => {
    tab.onclick = () => {
      gmapTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const query = tab.getAttribute("data-q");
      const zoom = tab.getAttribute("data-z") || "13";
      if (!query) return;

      const encoded = encodeURIComponent(query);
      if (gmapIframe) {
        gmapIframe.src = `https://www.google.com/maps?q=${encoded}&hl=vi&z=${zoom}&output=embed&solution_id=gmp_mcp_codeassist_v1_aistudio`;
      }
      if (gmapAppLink) {
        gmapAppLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}&solution_id=gmp_mcp_codeassist_v1_aistudio`;
      }
    };
  });
}

/**
 * Thiết lập form tìm kiếm Hero
 */
function setupHeroSearch() {
  const searchBtn = document.getElementById("btn-hero-search");
  if (!searchBtn) return;

  searchBtn.onclick = () => {
    const keyword = (document.getElementById("hero-keyword")?.value || "").trim();
    const region = document.getElementById("hero-region")?.value || "all";
    const category = document.getElementById("hero-category")?.value || "destinations";

    let targetUrl = `/${category}.html?`;
    if (keyword) targetUrl += `search=${encodeURIComponent(keyword)}&`;
    if (region !== "all") targetUrl += `region=${encodeURIComponent(region)}`;

    window.location.href = targetUrl;
  };
}

/**
 * Tải và hiển thị danh sách thẻ trên trang chủ
 */
export async function renderHomeCards() {
  const destContainer = document.getElementById("home-destinations-grid");
  const foodsContainer = document.getElementById("home-foods-grid");
  const cultContainer = document.getElementById("home-culture-grid");
  const postsContainer = document.getElementById("home-posts-grid");

  try {
    const [destinations, foods, culture, posts] = await Promise.all([
      getCollectionData("destinations"),
      getCollectionData("foods"),
      getCollectionData("culture"),
      getCollectionData("posts")
    ]);

    // 1. Render Điểm đến nổi bật
    if (destContainer) {
      if (destinations && destinations.length > 0) {
        destContainer.innerHTML = destinations.slice(0, 3).map(d => `
          <div class="item-card">
            <div class="card-img-wrap">
              <img src="${d.image}" alt="${d.name}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80'" />
              <div class="card-badges">
                <span class="badge badge-primary">Miền ${d.region || 'Bắc'}</span>
              </div>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span>${d.province || 'Việt Nam'}</span>
                <span>•</span>
                <span>⭐ ${d.rating || 4.8}</span>
              </div>
              <h3 class="card-title">
                <a href="/destination-detail.html?id=${d.id}">${d.name}</a>
              </h3>
              <p class="card-desc">${d.description || ''}</p>
              <div class="card-footer">
                <div class="price-text">${d.priceDisplay || 'Miễn phí'}</div>
                <a href="/destination-detail.html?id=${d.id}" class="btn btn-outline btn-sm">Khám phá →</a>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        destContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">Đang cập nhật địa điểm nổi bật...</p>`;
      }
    }

    // 2. Render Món ngon đặc sản
    if (foodsContainer) {
      if (foods && foods.length > 0) {
        foodsContainer.innerHTML = foods.slice(0, 3).map(f => `
          <div class="item-card">
            <div class="card-img-wrap">
              <img src="${f.image}" alt="${f.name}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80'" />
              <div class="card-badges">
                <span class="badge badge-gold">Miền ${f.region || 'Bắc'}</span>
              </div>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span>${f.province || 'Việt Nam'}</span>
                <span>•</span>
                <span>⭐ ${f.rating || 4.9}</span>
              </div>
              <h3 class="card-title">
                <a href="/food-detail.html?id=${f.id}">${f.name}</a>
              </h3>
              <p class="card-desc">${f.description || ''}</p>
              <div class="card-footer">
                <div class="price-text">${f.priceRange || '30.000 - 80.000 VNĐ'}</div>
                <a href="/food-detail.html?id=${f.id}" class="btn btn-outline btn-sm">Xem quán ngon →</a>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        foodsContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">Đang cập nhật món ngon đặc sản...</p>`;
      }
    }

    // 3. Render Di sản văn hóa
    if (cultContainer) {
      if (culture && culture.length > 0) {
        cultContainer.innerHTML = culture.slice(0, 3).map(c => `
          <div class="item-card">
            <div class="card-img-wrap">
              <img src="${c.image}" alt="${c.title}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=800&q=80'" />
              <div class="card-badges">
                <span class="badge badge-emerald">${c.province || 'Việt Nam'}</span>
              </div>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span>${c.timeOfYear || 'Quanh năm'}</span>
              </div>
              <h3 class="card-title">
                <a href="/culture-detail.html?id=${c.id}">${c.title}</a>
              </h3>
              <p class="card-desc">${c.description || ''}</p>
              <div class="card-footer">
                <span style="font-size: 0.85rem; color: var(--color-text-muted);">${c.location ? c.location.split(',')[0] : 'Việt Nam'}</span>
                <a href="/culture-detail.html?id=${c.id}" class="btn btn-outline btn-sm">Tìm hiểu di sản →</a>
              </div>
            </div>
          </div>
        `).join('');
      } else {
        cultContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">Đang cập nhật di sản văn hóa...</p>`;
      }
    }

    // 4. Render Bài viết Blog
    if (postsContainer) {
      if (posts && posts.length > 0) {
        postsContainer.innerHTML = posts.slice(0, 3).map(p => `
          <article class="item-card">
            <div class="card-img-wrap">
              <img src="${p.image}" alt="${p.title}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80'" />
              <div class="card-badges">
                <span class="badge badge-primary">${p.category || 'Du lịch'}</span>
              </div>
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span>${p.date || 'Gần đây'}</span>
              </div>
              <h3 class="card-title">
                <a href="/blog.html">${p.title}</a>
              </h3>
              <p class="card-desc">${p.excerpt || ''}</p>
              <div class="card-footer">
                <span style="font-size: 0.85rem; font-weight: 600;">${p.authorName || 'VietExplore'}</span>
                <a href="/blog.html" class="btn btn-outline btn-sm">Đọc tiếp →</a>
              </div>
            </div>
          </article>
        `).join('');
      } else {
        postsContainer.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted);">Đang cập nhật bài viết mới...</p>`;
      }
    }

    // Tự động dịch các nhãn nút và văn bản thẻ vừa được tạo
    applyTranslations();
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu trang chủ:", error);
    // Xóa spinner nếu có lỗi để tránh giao diện treo
    [destContainer, foodsContainer, cultContainer, postsContainer].forEach(cnt => {
      if (cnt) cnt.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); padding: 1.5rem;">Không thể tải dữ liệu. Vui lòng thử lại sau.</p>`;
    });
  }
}
