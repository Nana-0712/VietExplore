/**
 * Vietnam Travel, Food & Culture - Foods Module (js/foods.js)
 * Quản lý danh sách, bộ lọc, chi tiết món ăn ("Ăn gì?") & gợi ý quán ăn theo món.
 */

import { getCollectionData, getItemById, toggleFavorite, isItemFavorited } from "./data-store.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations } from "./i18n.js";

/**
 * Khởi tạo trang Danh sách Ẩm thực (foods.html)
 */
export async function initFoodsPage() {
  const container = document.getElementById("foods-list");
  if (!container) return;

  const searchInput = document.getElementById("search-input");
  const regionSelect = document.getElementById("region-select");
  const categoryPills = document.querySelectorAll(".pill-tab");
  const sortSelect = document.getElementById("sort-select");

  let currentCategory = "all";

  async function render() {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="loading-spinner"></div></div>`;
    
    let items = await getCollectionData("foods");
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedRegion = regionSelect ? regionSelect.value : "all";
    const sortVal = sortSelect ? sortSelect.value : "rating";

    if (keyword) {
      items = items.filter(f => 
        f.name.toLowerCase().includes(keyword) || 
        f.province.toLowerCase().includes(keyword) ||
        (f.description && f.description.toLowerCase().includes(keyword))
      );
    }

    if (selectedRegion !== "all") {
      items = items.filter(f => f.region === selectedRegion);
    }

    if (currentCategory !== "all") {
      items = items.filter(f => f.category === currentCategory);
    }

    if (sortVal === "rating") {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sortVal === "price-asc") {
      items.sort((a, b) => (a.minPrice || 0) - (b.minPrice || 0));
    } else if (sortVal === "price-desc") {
      items.sort((a, b) => (b.minPrice || 0) - (a.minPrice || 0));
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">★</div>
          <h3>Không tìm thấy món ăn nào phù hợp</h3>
          <p style="color: var(--color-text-muted);">Hãy thử tìm kiếm với tên món khác hoặc thay đổi bộ lọc.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(food => {
      const isFav = isItemFavorited("food", food.id);
      return `
        <div class="item-card">
          <div class="card-img-wrap">
            <img src="${food.image}" alt="${food.name}" class="card-img" loading="lazy" />
            <div class="card-badges">
              <span class="badge badge-primary">Miền ${food.region}</span>
              <span class="badge badge-gold">${getFoodCategoryName(food.category)}</span>
            </div>
            <button class="btn-fav ${isFav ? 'active' : ''}" data-id="${food.id}" data-title="${food.name}" title="Yêu thích">
              ${isFav ? '★' : '☆'}
            </button>
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>${food.province}</span>
              <span>•</span>
              <span>⭐ ${food.rating}</span>
            </div>
            <h3 class="card-title">
              <a href="/food-detail.html?id=${food.id}">${food.name}</a>
            </h3>
            <p class="card-desc">${food.description}</p>
            <div class="card-footer">
              <div class="price-text">${food.priceRange}</div>
              <a href="/food-detail.html?id=${food.id}" class="btn btn-outline btn-sm">Xem quán ngon →</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll(".btn-fav").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        const id = btn.getAttribute("data-id");
        const title = btn.getAttribute("data-title");
        if (!requireLogin("lưu món yêu thích")) return;
        const isSaved = await toggleFavorite("food", id, title);
        btn.innerHTML = isSaved ? "★" : "☆";
        btn.classList.toggle("active", isSaved);
        showToast(isSaved ? `Đã lưu món "${title}" vào mục Yêu thích!` : `Đã bỏ lưu món "${title}"`, isSaved ? "success" : "info");
      });
    });

    applyTranslations();
  }

  searchInput?.addEventListener("input", render);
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
 * Khởi tạo trang Chi tiết Món ăn (food-detail.html)
 */
export async function initFoodDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id") || "food-1";
  const detail = await getItemById("foods", id);

  if (!detail) {
    document.getElementById("detail-content").innerHTML = `
      <div class="container" style="padding: 4rem 1.5rem; text-align: center;">
        <h2>Không tìm thấy món ăn này</h2>
        <p><a href="/foods.html" class="btn btn-primary" style="margin-top: 1rem;">Quay lại danh sách món</a></p>
      </div>
    `;
    return;
  }

  document.title = `${detail.name} - Ẩm Thực Việt Nam`;

  const heroElem = document.getElementById("detail-hero");
  if (heroElem) {
    heroElem.style.backgroundImage = `url('${detail.image}')`;
    heroElem.innerHTML = `
      <div class="container detail-hero-content">
        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
          <span class="badge badge-primary">Miền ${detail.region}</span>
          <span class="badge badge-gold">${getFoodCategoryName(detail.category)}</span>
          <span class="badge badge-emerald">${detail.province}</span>
        </div>
        <h1 style="color: white; margin-bottom: 0.5rem;">${detail.name}</h1>
        <p style="color: #f1f5f9; font-size: 1.15rem; max-width: 720px; font-weight: 300;">
          Nguồn gốc: ${detail.origin} • Giá tham khảo: ${detail.priceRange}
        </p>
      </div>
    `;
  }

  // Lấy các quán ăn đề xuất cho món này
  const allRestaurants = await getCollectionData("restaurants");
  const recommended = allRestaurants.filter(r => (detail.recommendedRestaurantIds || []).includes(r.id) || (r.foodIds || []).includes(detail.id));

  const contentElem = document.getElementById("detail-content");
  if (contentElem) {
    const isFav = isItemFavorited("food", detail.id);

    contentElem.innerHTML = `
      <div class="container">
        <div class="detail-grid">
          <div>
            <div class="detail-card">
              <h2 style="font-size: 1.6rem; margin-bottom: 1rem;">Hương vị & Xuất xứ</h2>
              <p style="font-size: 1.05rem; line-height: 1.8; margin-bottom: 1.5rem;">
                ${detail.description}
              </p>

              <h3 style="font-size: 1.3rem; margin-bottom: 0.85rem;">Quán ăn nức tiếng nên thử</h3>
              ${recommended.length > 0 ? `
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                  ${recommended.map(rest => `
                    <div style="display: flex; gap: 1rem; padding: 1rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-bg); align-items: center;">
                      <img src="${rest.image}" style="width: 80px; height: 80px; border-radius: var(--radius-sm); object-fit: cover;" alt="${rest.name}" />
                      <div style="flex: 1;">
                        <h4 style="margin: 0 0 0.25rem 0;"><a href="/restaurants.html?search=${encodeURIComponent(rest.name)}">${rest.name}</a></h4>
                        <div style="font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 0.35rem;">${rest.address}</div>
                        <div style="font-size: 0.85rem; color: var(--color-primary); font-weight: 600;">⭐ ${rest.rating} (${rest.reviewsCount || 0} reviews) • ${rest.priceRange}</div>
                      </div>
                      <a href="/restaurants.html?search=${encodeURIComponent(rest.name)}" class="btn btn-secondary btn-sm">Xem vị trí</a>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <p style="color: var(--color-text-muted);">Đang cập nhật thêm danh sách quán ăn địa phương.</p>
              `}
            </div>

            <!-- Reviews -->
            <div class="detail-card" id="reviews-section-container">
              <h3 style="margin-bottom: 1.25rem;">Cảm nhận của thực khách</h3>
              <div id="reviews-list"></div>
              <div id="review-form-wrap" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border);"></div>
            </div>
          </div>

          <!-- Sidebar -->
          <div>
            <div class="detail-card" style="position: sticky; top: 96px;">
              <h3 style="font-size: 1.25rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;">Thông tin ẩm thực</h3>
              
              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Mức giá trung bình</div>
                  <div style="font-weight: 700; color: var(--color-primary);">${detail.priceRange}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Nguồn gốc / Bản quán</div>
                  <div style="font-weight: 600;">${detail.origin}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Thời điểm ăn ngon nhất</div>
                  <div style="font-weight: 600;">${detail.season || 'Quanh năm'}</div>
                </div>
              </div>

              <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1.75rem;">
                <button class="btn btn-primary" id="btn-add-food-itinerary" style="width: 100%;">
                  Thêm vào Lịch Trình Ăn Uống
                </button>
                <button class="btn btn-secondary ${isFav ? 'active' : ''}" id="btn-fav-food" style="width: 100%;">
                  ${isFav ? '★ Đã lưu Món Yêu thích' : '☆ Lưu Món Yêu thích'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-fav-food")?.addEventListener("click", async () => {
      if (!requireLogin("lưu món yêu thích")) return;
      const isSaved = await toggleFavorite("food", detail.id, detail.name);
      const btn = document.getElementById("btn-fav-food");
      btn.innerHTML = isSaved ? '★ Đã lưu Món Yêu thích' : '☆ Lưu Món Yêu thích';
      showToast(isSaved ? `Đã lưu món "${detail.name}"!` : `Đã bỏ lưu`, "success");
    });

    document.getElementById("btn-add-food-itinerary")?.addEventListener("click", () => {
      if (!requireLogin("thêm món ăn vào lịch trình ăn uống")) return;
      window.location.href = `/itinerary.html?addId=${detail.id}&type=food&name=${encodeURIComponent(detail.name)}`;
    });

    applyTranslations();
  }

  document.addEventListener("app:language-changed", () => {
    applyTranslations();
  });

  import("./reviews.js").then(module => {
    module.renderReviewsSection("food", detail.id);
  });
}

function getFoodCategoryName(cat) {
  const map = {
    "truyen-thong": "Món truyền thống",
    "street-food": "Ẩm thực đường phố",
    "do-uong": "Đồ uống & Trà",
    "dac-san": "Đặc sản nức tiếng",
    "theo-mua": "Món ngon theo mùa"
  };
  return map[cat] || "Đặc sản";
}
