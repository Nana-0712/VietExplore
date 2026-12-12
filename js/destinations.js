/**
 * Vietnam Travel, Food & Culture - Destinations Module (js/destinations.js)
 * Quản lý danh sách, bộ lọc, tìm kiếm và chi tiết Địa điểm du lịch ("Đi đâu?").
 */

import { getCollectionData, getItemById, toggleFavorite, isItemFavorited } from "./data-store.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations } from "./i18n.js";

/**
 * Khởi tạo trang Danh sách Địa điểm (destinations.html)
 */
export async function initDestinationsPage() {
  const container = document.getElementById("destinations-list");
  if (!container) return;

  const searchInput = document.getElementById("search-input");
  const regionSelect = document.getElementById("region-select");
  const categoryPills = document.querySelectorAll(".pill-tab");
  const sortSelect = document.getElementById("sort-select");

  let currentCategory = "all";

  async function render() {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="loading-spinner"></div></div>`;
    
    let items = await getCollectionData("destinations");
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedRegion = regionSelect ? regionSelect.value : "all";
    const sortVal = sortSelect ? sortSelect.value : "rating";

    // Lọc theo từ khóa
    if (keyword) {
      items = items.filter(d => 
        d.name.toLowerCase().includes(keyword) || 
        d.province.toLowerCase().includes(keyword) ||
        (d.description && d.description.toLowerCase().includes(keyword))
      );
    }

    // Lọc theo Vùng miền
    if (selectedRegion !== "all") {
      items = items.filter(d => d.region === selectedRegion);
    }

    // Lọc theo Thể loại (Danh lam, Di tích, Biển đảo, Núi rừng, Check-in, Vui chơi)
    if (currentCategory !== "all") {
      items = items.filter(d => d.category === currentCategory);
    }

    // Sắp xếp
    if (sortVal === "rating") {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sortVal === "reviews") {
      items.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    } else if (sortVal === "price-asc") {
      items.sort((a, b) => (a.ticketPrice || 0) - (b.ticketPrice || 0));
    } else if (sortVal === "price-desc") {
      items.sort((a, b) => (b.ticketPrice || 0) - (a.ticketPrice || 0));
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">★</div>
          <h3>Không tìm thấy địa điểm nào</h3>
          <p style="color: var(--color-text-muted);">Hãy thử thay đổi từ khóa hoặc bộ lọc khu vực.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(dest => {
      const isFav = isItemFavorited("destination", dest.id);
      return `
        <div class="item-card">
          <div class="card-img-wrap">
            <img src="${dest.image}" alt="${dest.name}" class="card-img" loading="lazy" />
            <div class="card-badges">
              <span class="badge badge-primary">Miền ${dest.region}</span>
              <span class="badge badge-gold">${getCategoryName(dest.category)}</span>
            </div>
            <button class="btn-fav ${isFav ? 'active' : ''}" data-id="${dest.id}" data-title="${dest.name}" title="Thêm vào yêu thích">
              ${isFav ? '★' : '☆'}
            </button>
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>${dest.province}</span>
              <span>•</span>
              <span>⭐ ${dest.rating} (${dest.reviewsCount || 0})</span>
            </div>
            <h3 class="card-title">
              <a href="/destination-detail.html?id=${dest.id}">${dest.name}</a>
            </h3>
            <p class="card-desc">${dest.description}</p>
            <div class="card-footer">
              <div class="price-text">${dest.priceDisplay || (dest.ticketPrice ? `${dest.ticketPrice.toLocaleString()} VNĐ` : 'Miễn phí')}</div>
              <a href="/destination-detail.html?id=${dest.id}" class="btn btn-outline btn-sm">Khám phá →</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Gắn sự kiện Yêu thích
    container.querySelectorAll(".btn-fav").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        const id = btn.getAttribute("data-id");
        const title = btn.getAttribute("data-title");
        if (!requireLogin("lưu địa điểm yêu thích")) return;
        const isSaved = await toggleFavorite("destination", id, title);
        btn.innerHTML = isSaved ? "★" : "☆";
        btn.classList.toggle("active", isSaved);
        showToast(isSaved ? `Đã lưu "${title}" vào mục Yêu thích!` : `Đã bỏ lưu "${title}"`, isSaved ? "success" : "info");
      });
    });

    applyTranslations();
  }

  searchInput?.addEventListener("input", debounce(render, 300));
  regionSelect?.addEventListener("change", render);
  sortSelect?.addEventListener("change", render);

  categoryPills.forEach(pill => {
    pill.addEventListener("click", () => {
      categoryPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentCategory = pill.getAttribute("data-category") || "all";
      render();
    });
  });

  document.addEventListener("app:language-changed", () => {
    render();
  });

  render();
}

/**
 * Khởi tạo trang Chi tiết Địa điểm (destination-detail.html)
 */
export async function initDestinationDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id") || "dest-1";
  const detail = await getItemById("destinations", id);

  if (!detail) {
    document.getElementById("detail-content").innerHTML = `
      <div class="container" style="padding: 4rem 1.5rem; text-align: center;">
        <h2>Không tìm thấy địa điểm du lịch này</h2>
        <p><a href="/destinations.html" class="btn btn-primary" style="margin-top: 1rem;">Quay lại danh sách</a></p>
      </div>
    `;
    return;
  }

  // Cập nhật tiêu đề trang
  document.title = `${detail.name} - Du Lịch Việt Nam`;

  const heroElem = document.getElementById("detail-hero");
  if (heroElem) {
    heroElem.style.backgroundImage = `url('${detail.image}')`;
    heroElem.innerHTML = `
      <div class="container detail-hero-content">
        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
          <span class="badge badge-primary">Miền ${detail.region}</span>
          <span class="badge badge-gold">${getCategoryName(detail.category)}</span>
          <span class="badge badge-emerald">${detail.province}</span>
        </div>
        <h1 style="color: white; margin-bottom: 0.5rem;">${detail.name}</h1>
        <p style="color: #f1f5f9; font-size: 1.15rem; max-width: 720px; font-weight: 300;">
          ${detail.location} • ⭐ ${detail.rating} (${detail.reviewsCount || 0} lượt đánh giá)
        </p>
      </div>
    `;
  }

  const contentElem = document.getElementById("detail-content");
  if (contentElem) {
    const isFav = isItemFavorited("destination", detail.id);

    contentElem.innerHTML = `
      <div class="container">
        <div class="detail-grid">
          <!-- Main details -->
          <div>
            <div class="detail-card">
              <h2 style="font-size: 1.6rem; margin-bottom: 1rem;">Giới thiệu tổng quan</h2>
              <p style="font-size: 1.05rem; line-height: 1.8; color: var(--color-text-main); margin-bottom: 1.5rem;">
                ${detail.description}
              </p>

              <h3 style="font-size: 1.3rem; margin-bottom: 0.85rem;">Trải nghiệm nổi bật</h3>
              <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.6rem;">
                ${(detail.highlights || []).map(h => `
                  <li style="display: flex; align-items: center; gap: 0.6rem; font-size: 1rem;">
                    <span style="color: var(--color-primary); font-size: 1.1rem;">•</span>
                    <span>${h}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <!-- Reviews Section Container -->
            <div class="detail-card" id="reviews-section-container">
              <h3 style="margin-bottom: 1.25rem;">Đánh giá & Bình luận từ du khách</h3>
              <div id="reviews-list"></div>
              <div id="review-form-wrap" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border);"></div>
            </div>
          </div>

          <!-- Sidebar information -->
          <div>
            <div class="detail-card" style="position: sticky; top: 96px;">
              <h3 style="font-size: 1.25rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;">Thông tin tham quan</h3>
              
              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Giá vé tham khảo</div>
                  <div style="font-weight: 700; color: var(--color-primary);">${detail.priceDisplay || (detail.ticketPrice ? `${detail.ticketPrice.toLocaleString()} VNĐ` : 'Miễn phí')}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Giờ mở cửa</div>
                  <div style="font-weight: 600;">${detail.openingHours || 'Mở cửa cả ngày'}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Thời điểm lý tưởng</div>
                  <div style="font-weight: 600;">${detail.bestTime || 'Quanh năm'}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Địa chỉ</div>
                  <div style="font-size: 0.95rem;">${detail.location}</div>
                </div>
              </div>

              <!-- Real Google Maps Card -->
              <div style="margin-top: 1.25rem; border-top: 1px solid var(--color-border); padding-top: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem;">
                  <span style="font-size: 0.85rem; font-weight: 700; color: var(--color-text-main);">
                    Vị trí trên Google Maps
                  </span>
                  <a href="https://www.google.com/maps/dir/?api=1&destination=${detail.lat},${detail.lng}&solution_id=gmp_mcp_codeassist_v1_aistudio" target="_blank" rel="noopener noreferrer" style="font-size: 0.78rem; font-weight: 600; color: var(--color-primary);">
                    Chỉ đường ↗
                  </a>
                </div>
                <div style="border-radius: var(--radius-md); overflow: hidden; height: 180px; border: 1px solid var(--color-border); margin-bottom: 0.75rem; background: #e2e8f0;">
                  <iframe 
                    src="https://www.google.com/maps?q=${detail.lat},${detail.lng}&hl=vi&z=14&output=embed&solution_id=gmp_mcp_codeassist_v1_aistudio" 
                    style="width: 100%; height: 100%; border: 0; display: block;" 
                    loading="lazy" 
                    allowfullscreen 
                    referrerpolicy="no-referrer-when-downgrade"
                    title="Bản đồ Google Maps ${detail.name}">
                  </iframe>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-top: 1rem;">
                <button class="btn btn-primary" id="btn-add-to-itinerary" style="width: 100%;">
                  Thêm vào Lịch Trình
                </button>
                <button class="btn btn-secondary ${isFav ? 'active' : ''}" id="btn-fav-detail" style="width: 100%;">
                  ${isFav ? '★ Đã lưu vào Yêu thích' : '☆ Lưu vào Yêu thích'}
                </button>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                  <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(detail.name + ' ' + detail.location)}&solution_id=gmp_mcp_codeassist_v1_aistudio" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="text-align: center;">
                    Google Maps ↗
                  </a>
                  <a href="/map.html?id=${detail.id}" class="btn btn-outline btn-sm" style="text-align: center;">
                    Bản đồ web →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    document.getElementById("btn-fav-detail")?.addEventListener("click", async () => {
      if (!requireLogin("lưu địa điểm yêu thích")) return;
      const isSaved = await toggleFavorite("destination", detail.id, detail.name);
      const btn = document.getElementById("btn-fav-detail");
      btn.innerHTML = isSaved ? '★ Đã lưu vào Yêu thích' : '☆ Lưu vào Yêu thích';
      showToast(isSaved ? `Đã lưu "${detail.name}" vào yêu thích!` : `Đã bỏ lưu`, "success");
    });

    document.getElementById("btn-add-to-itinerary")?.addEventListener("click", () => {
      window.location.href = `/itinerary.html?addId=${detail.id}&type=destination&name=${encodeURIComponent(detail.name)}`;
    });

    applyTranslations();
  }

  document.addEventListener("app:language-changed", () => {
    applyTranslations();
  });

  // Load reviews module for this destination
  import("./reviews.js").then(module => {
    module.renderReviewsSection("destination", detail.id);
  });
}

function getCategoryName(cat) {
  const map = {
    "danh-lam": "Danh lam thắng cảnh",
    "di-tich": "Di tích lịch sử",
    "bien-dao": "Biển đảo",
    "nui-rung": "Núi rừng",
    "check-in": "Điểm Check-in",
    "vui-choi": "Khu vui chơi"
  };
  return map[cat] || "Điểm đến";
}

function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}
