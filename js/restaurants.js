/**
 * Vietnam Travel, Food & Culture - Restaurants Module (js/restaurants.js)
 * Quản lý danh sách, tìm kiếm quán ăn theo món, vị trí, giá, rating và khoảng cách.
 */

import { getCollectionData, toggleFavorite, isItemFavorited } from "./data-store.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations } from "./i18n.js";

export async function initRestaurantsPage() {
  const container = document.getElementById("restaurants-list");
  if (!container) return;

  const searchInput = document.getElementById("search-input");
  const provinceSelect = document.getElementById("province-select");
  const ratingFilter = document.getElementById("rating-filter");
  const sortSelect = document.getElementById("sort-select");

  // Check query params if search came from another page
  const urlParams = new URLSearchParams(window.location.search);
  const initialSearch = urlParams.get("search");
  if (initialSearch && searchInput) {
    searchInput.value = initialSearch;
  }

  async function render() {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="loading-spinner"></div></div>`;
    
    let items = await getCollectionData("restaurants");
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedProvince = provinceSelect ? provinceSelect.value : "all";
    const minRating = ratingFilter ? parseFloat(ratingFilter.value) || 0 : 0;
    const sortVal = sortSelect ? sortSelect.value : "rating";

    if (keyword) {
      items = items.filter(r => 
        r.name.toLowerCase().includes(keyword) || 
        r.address.toLowerCase().includes(keyword) ||
        (r.specialty && r.specialty.toLowerCase().includes(keyword))
      );
    }

    if (selectedProvince !== "all") {
      items = items.filter(r => r.province === selectedProvince);
    }

    if (minRating > 0) {
      items = items.filter(r => r.rating >= minRating);
    }

    if (sortVal === "rating") {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sortVal === "distance") {
      items.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
    } else if (sortVal === "reviews") {
      items.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">★</div>
          <h3>Không tìm thấy quán ăn nào phù hợp</h3>
          <p style="color: var(--color-text-muted);">Hãy thử tìm kiếm với địa chỉ hoặc tên món khác.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(rest => {
      const isFav = isItemFavorited("restaurant", rest.id);
      return `
        <div class="item-card">
          <div class="card-img-wrap">
            <img src="${rest.image}" alt="${rest.name}" class="card-img" loading="lazy" />
            <div class="card-badges">
              <span class="badge badge-primary">${rest.province}</span>
              ${rest.distanceKm ? `<span class="badge badge-emerald">~${rest.distanceKm} km</span>` : ''}
            </div>
            <button class="btn-fav ${isFav ? 'active' : ''}" data-id="${rest.id}" data-title="${rest.name}" title="Yêu thích">
              ${isFav ? '★' : '☆'}
            </button>
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>⭐ ${rest.rating} (${rest.reviewsCount || 0} reviews)</span>
              <span>•</span>
              <span>${rest.openTime}</span>
            </div>
            <h3 class="card-title">${rest.name}</h3>
            <p style="font-size: 0.9rem; font-weight: 600; color: var(--color-primary); margin-bottom: 0.4rem;">
              Đặc sản: ${rest.specialty || 'Món ăn đặc sắc'}
            </p>
            <p class="card-desc">${rest.address}</p>
            <div class="card-footer">
              <div class="price-text">${rest.priceRange}</div>
              <div style="display: flex; gap: 0.4rem;">
                <a href="tel:${rest.phone}" class="btn btn-secondary btn-sm" title="Gọi điện">${rest.phone ? rest.phone : 'Liên hệ'}</a>
                <a href="/map.html?lat=${rest.lat}&lng=${rest.lng}&zoom=16" class="btn btn-outline btn-sm">Bản đồ</a>
              </div>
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
        if (!requireLogin("lưu quán ăn yêu thích")) return;
        const isSaved = await toggleFavorite("restaurant", id, title);
        btn.innerHTML = isSaved ? "★" : "☆";
        btn.classList.toggle("active", isSaved);
        showToast(isSaved ? `Đã lưu quán "${title}"!` : `Đã bỏ lưu`, isSaved ? "success" : "info");
      });
    });

    applyTranslations();
  }

  searchInput?.addEventListener("input", render);
  provinceSelect?.addEventListener("change", render);
  ratingFilter?.addEventListener("change", render);
  sortSelect?.addEventListener("change", render);

  document.addEventListener("app:language-changed", () => {
    render();
  });

  render();
}
