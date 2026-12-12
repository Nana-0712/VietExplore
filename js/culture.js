/**
 * Vietnam Travel, Food & Culture - Culture Module (js/culture.js)
 * Quản lý Di sản, Lễ hội, Làng nghề, Nghệ thuật truyền thống ("Hiểu gì?").
 */

import { getCollectionData, getItemById, toggleFavorite, isItemFavorited } from "./data-store.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations } from "./i18n.js";

/**
 * Khởi tạo trang Văn hóa (culture.html)
 */
export async function initCulturePage() {
  const container = document.getElementById("culture-list");
  if (!container) return;

  const searchInput = document.getElementById("search-input");
  const typePills = document.querySelectorAll(".pill-tab");
  const regionSelect = document.getElementById("region-select");

  let currentType = "all";

  async function render() {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="loading-spinner"></div></div>`;

    let items = await getCollectionData("culture");
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const selectedRegion = regionSelect ? regionSelect.value : "all";

    if (keyword) {
      items = items.filter(c => 
        c.title.toLowerCase().includes(keyword) || 
        c.province.toLowerCase().includes(keyword) ||
        (c.description && c.description.toLowerCase().includes(keyword))
      );
    }

    if (selectedRegion !== "all") {
      items = items.filter(c => c.region === selectedRegion || c.region === "Toàn quốc");
    }

    if (currentType !== "all") {
      items = items.filter(c => c.type === currentType);
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">★</div>
          <h3>Không tìm thấy nội dung văn hóa nào phù hợp</h3>
          <p style="color: var(--color-text-muted);">Hãy thử đổi danh mục hoặc từ khóa tìm kiếm.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(item => {
      const isFav = isItemFavorited("culture", item.id);
      return `
        <div class="item-card">
          <div class="card-img-wrap">
            <img src="${item.image}" alt="${item.title}" class="card-img" loading="lazy" />
            <div class="card-badges">
              <span class="badge badge-primary">${getCultureTypeName(item.type)}</span>
              <span class="badge badge-emerald">${item.province}</span>
            </div>
            <button class="btn-fav ${isFav ? 'active' : ''}" data-id="${item.id}" data-title="${item.title}" title="Yêu thích">
              ${isFav ? '★' : '☆'}
            </button>
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>${item.timeOfYear || 'Quanh năm'}</span>
            </div>
            <h3 class="card-title">
              <a href="/culture-detail.html?id=${item.id}">${item.title}</a>
            </h3>
            <p class="card-desc">${item.description}</p>
            <div class="card-footer">
              <span style="font-size: 0.85rem; color: var(--color-text-muted);">${item.location ? item.location.split(',')[0] : 'Việt Nam'}</span>
              <a href="/culture-detail.html?id=${item.id}" class="btn btn-outline btn-sm">Tìm hiểu di sản →</a>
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
        if (!requireLogin("lưu mục yêu thích")) return;
        const isSaved = await toggleFavorite("culture", id, title);
        btn.innerHTML = isSaved ? "★" : "☆";
        btn.classList.toggle("active", isSaved);
        showToast(isSaved ? `Đã lưu di sản "${title}"!` : `Đã bỏ lưu`, isSaved ? "success" : "info");
      });
    });

    applyTranslations();
  }

  searchInput?.addEventListener("input", render);
  regionSelect?.addEventListener("change", render);

  typePills.forEach(pill => {
    pill.addEventListener("click", () => {
      typePills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentType = pill.getAttribute("data-type") || "all";
      render();
    });
  });

  document.addEventListener("app:language-changed", () => {
    render();
  });

  render();
}

/**
 * Khởi tạo trang Chi tiết Văn hóa (culture-detail.html)
 */
export async function initCultureDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id") || "cult-1";
  const detail = await getItemById("culture", id);

  if (!detail) {
    document.getElementById("detail-content").innerHTML = `
      <div class="container" style="padding: 4rem 1.5rem; text-align: center;">
        <h2>Không tìm thấy di sản văn hóa này</h2>
        <p><a href="/culture.html" class="btn btn-primary" style="margin-top: 1rem;">Quay lại danh mục Văn hóa</a></p>
      </div>
    `;
    return;
  }

  document.title = `${detail.title} - Di Sản Văn Hóa Việt Nam`;

  const heroElem = document.getElementById("detail-hero");
  if (heroElem) {
    heroElem.style.backgroundImage = `url('${detail.image}')`;
    heroElem.innerHTML = `
      <div class="container detail-hero-content">
        <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
          <span class="badge badge-primary">${getCultureTypeName(detail.type)}</span>
          <span class="badge badge-emerald">${detail.province}</span>
        </div>
        <h1 style="color: white; margin-bottom: 0.5rem;">${detail.title}</h1>
        <p style="color: #f1f5f9; font-size: 1.15rem; max-width: 720px; font-weight: 300;">
          Thời điểm diễn ra: ${detail.timeOfYear || 'Quanh năm'} • Địa điểm: ${detail.location || detail.province}
        </p>
      </div>
    `;
  }

  const contentElem = document.getElementById("detail-content");
  if (contentElem) {
    const isFav = isItemFavorited("culture", detail.id);

    contentElem.innerHTML = `
      <div class="container">
        <div class="detail-grid">
          <div>
            <div class="detail-card">
              <h2 style="font-size: 1.6rem; margin-bottom: 1rem;">Giá trị di sản & Tinh hoa</h2>
              <p style="font-size: 1.05rem; line-height: 1.8; margin-bottom: 1.5rem;">
                ${detail.description}
              </p>

              <h3 style="font-size: 1.3rem; margin-bottom: 0.85rem;">Điểm nhấn trải nghiệm văn hóa</h3>
              <ul style="list-style: none; display: flex; flex-direction: column; gap: 0.6rem;">
                ${(detail.highlights || []).map(h => `
                  <li style="display: flex; align-items: center; gap: 0.6rem; font-size: 1rem;">
                    <span style="color: var(--color-accent-gold); font-size: 1.1rem;">★</span>
                    <span>${h}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <!-- Reviews -->
            <div class="detail-card" id="reviews-section-container">
              <h3 style="margin-bottom: 1.25rem;">Cảm nhận & Đóng góp từ cộng đồng</h3>
              <div id="reviews-list"></div>
              <div id="review-form-wrap" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border);"></div>
            </div>
          </div>

          <!-- Sidebar -->
          <div>
            <div class="detail-card" style="position: sticky; top: 96px;">
              <h3 style="font-size: 1.25rem; margin-bottom: 1.25rem; border-bottom: 1px solid var(--color-border); padding-bottom: 0.75rem;">Thông tin di sản</h3>
              
              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Loại hình</div>
                  <div style="font-weight: 700; color: var(--color-primary);">${getCultureTypeName(detail.type)}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Thời gian diễn ra / Đẹp nhất</div>
                  <div style="font-weight: 600;">${detail.timeOfYear || 'Quanh năm'}</div>
                </div>
              </div>

              <div class="info-item">
                <div class="info-icon">★</div>
                <div>
                  <div style="font-size: 0.8rem; color: var(--color-text-muted);">Vị trí / Không gian</div>
                  <div style="font-size: 0.95rem;">${detail.location || detail.province}</div>
                </div>
              </div>

              <!-- Real Google Maps Card for Culture -->
              ${detail.lat && detail.lng ? `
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
                      title="Bản đồ Google Maps ${detail.title}">
                    </iframe>
                  </div>
                </div>
              ` : ''}

              <div style="display: flex; flex-direction: column; gap: 0.65rem; margin-top: 1rem;">
                <button class="btn btn-primary" id="btn-add-culture-itinerary" style="width: 100%;">
                  Thêm vào Lịch Trình Khám Phá
                </button>
                <button class="btn btn-secondary ${isFav ? 'active' : ''}" id="btn-fav-culture" style="width: 100%;">
                  ${isFav ? '★ Đã lưu Di sản' : '☆ Lưu Di sản'}
                </button>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
                  <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(detail.title + ' ' + (detail.location || detail.province))}&solution_id=gmp_mcp_codeassist_v1_aistudio" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" style="text-align: center;">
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

    document.getElementById("btn-fav-culture")?.addEventListener("click", async () => {
      if (!requireLogin("lưu mục yêu thích")) return;
      const isSaved = await toggleFavorite("culture", detail.id, detail.title);
      const btn = document.getElementById("btn-fav-culture");
      btn.innerHTML = isSaved ? '★ Đã lưu Di sản' : '☆ Lưu Di sản';
      showToast(isSaved ? `Đã lưu di sản "${detail.title}"!` : `Đã bỏ lưu`, "success");
    });

    document.getElementById("btn-add-culture-itinerary")?.addEventListener("click", () => {
      window.location.href = `/itinerary.html?addId=${detail.id}&type=culture&name=${encodeURIComponent(detail.title)}`;
    });

    applyTranslations();
  }

  document.addEventListener("app:language-changed", () => {
    applyTranslations();
  });

  import("./reviews.js").then(module => {
    module.renderReviewsSection("culture", detail.id);
  });
}

function getCultureTypeName(type) {
  const map = {
    "le-hoi": "Lễ hội truyền thống",
    "lang-nghe": "Làng nghề thủ công",
    "nghe-thuat": "Nghệ thuật dân gian",
    "phong-tuc": "Phong tục & Tập quán",
    "trang-phuc": "Trang phục dân tộc",
    "tin-nguong": "Tín ngưỡng dân gian",
    "di-san": "Di sản văn hóa",
    "bao-tang": "Bảo tàng lịch sử"
  };
  return map[type] || "Văn hóa Việt Nam";
}
