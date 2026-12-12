/**
 * Vietnam Travel, Food & Culture - Itinerary Module (js/itinerary.js)
 * Tạo lịch trình theo ngày, kết hợp địa điểm + món ăn + quán + văn hóa,
 * thêm/xóa/sắp xếp, tính tổng chi phí tự động và lưu trữ vào Firebase / LocalStorage.
 */

import { getCollectionData, addCollectionItem, deleteCollectionItem } from "./data-store.js";
import { getCurrentUser } from "./auth.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations, tr } from "./i18n.js";

// Trạng thái lịch trình đang chỉnh sửa — bắt đầu trống, không tự tạo hoạt động mẫu
function createEmptyItinerary() {
  return {
    title: "",
    destination: "",
    daysCount: 1,
    estimatedCost: 0,
    days: [{ day: 1, title: "Ngày 1", items: [] }]
  };
}

let activeItinerary = createEmptyItinerary();

export async function initItineraryPage() {
  const container = document.getElementById("itinerary-builder");
  if (!container) return;

  // Mỗi lần mở trang là một lịch trình trống mới
  activeItinerary = createEmptyItinerary();

  // Kiểm tra nếu có param addId từ trang chi tiết
  const urlParams = new URLSearchParams(window.location.search);
  const addName = urlParams.get("name");
  const addType = urlParams.get("type") || "destination";

  if (addName) {
    activeItinerary.days[0].items.push({
      type: addType,
      name: decodeURIComponent(addName),
      time: "15:00 - 17:00",
      cost: 100000
    });
    showToast(`Đã thêm "${decodeURIComponent(addName)}" vào Ngày 1!`, "success");
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  calculateTotalCost();
  renderItineraryBuilder();
  renderSavedItineraries();

  // Attach control buttons
  document.getElementById("btn-add-day")?.addEventListener("click", () => {
    const newDayNum = activeItinerary.days.length + 1;
    activeItinerary.days.push({
      day: newDayNum,
      title: `Ngày ${newDayNum}`,
      items: []
    });
    activeItinerary.daysCount = activeItinerary.days.length;
    renderItineraryBuilder();
    showToast(`Đã thêm Ngày ${newDayNum}!`, "info");
  });

  document.getElementById("btn-save-itinerary")?.addEventListener("click", saveCurrentItinerary);
  document.getElementById("btn-reset-itinerary")?.addEventListener("click", () => {
    if (confirm("Bạn có chắc chắn muốn làm mới lịch trình này không?")) {
      activeItinerary = createEmptyItinerary();
      renderItineraryBuilder();
      showToast("Đã làm mới lịch trình!", "info");
    }
  });

  document.addEventListener("app:language-changed", () => {
    renderItineraryBuilder();
    renderSavedItineraries();
  });
}

// Tiêu đề mặc định "Ngày N" được hiển thị theo ngôn ngữ đang chọn; tên do người dùng tự đặt giữ nguyên
function escapeAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function calculateTotalCost() {
  let total = 0;
  activeItinerary.days.forEach(day => {
    day.items.forEach(item => {
      total += Number(item.cost) || 0;
    });
  });
  activeItinerary.estimatedCost = total;

  const costDisplay = document.getElementById("itinerary-total-cost");
  if (costDisplay) {
    costDisplay.innerText = `${total.toLocaleString()} VNĐ`;
  }
}

function renderItineraryBuilder() {
  const container = document.getElementById("itinerary-days-container");
  if (!container) return;

  const titleInput = document.getElementById("itinerary-title-input");
  if (titleInput) {
    titleInput.value = activeItinerary.title || "";
    titleInput.oninput = (e) => { activeItinerary.title = e.target.value; };
  }

  const destInput = document.getElementById("itinerary-dest-input");
  if (destInput) {
    destInput.value = activeItinerary.destination || "";
    destInput.oninput = (e) => { activeItinerary.destination = e.target.value; };
  }

  container.innerHTML = activeItinerary.days.map((day, dayIndex) => `
    <div class="itinerary-day-card" data-day-index="${dayIndex}">
      <div class="itinerary-day-header">
        <div style="display: flex; align-items: center; gap: 0.75rem; flex: 1;">
          <span class="badge badge-primary">Ngày ${day.day}</span>
          <input type="text" class="form-control day-title-input" value="${escapeAttr(/^Ngày \d+$/.test(day.title || "") ? tr(day.title) : (day.title || ""))}" style="max-width: 380px; padding: 0.35rem 0.6rem; font-weight: 600;" placeholder="Tiêu đề ngày này..." />
        </div>
        <div style="display: flex; gap: 0.4rem;">
          <button class="btn btn-secondary btn-sm btn-add-item" data-day-index="${dayIndex}">Thêm hoạt động</button>
          ${activeItinerary.days.length > 1 ? `
            <button class="btn btn-secondary btn-sm btn-delete-day" data-day-index="${dayIndex}" style="color: #ef4444;" title="Xóa ngày">Xóa ngày</button>
          ` : ''}
        </div>
      </div>

      <div class="itinerary-items-list" id="day-items-${dayIndex}">
        ${day.items.length === 0 ? `
          <div style="text-align: center; padding: 1.5rem; color: var(--color-text-muted); font-size: 0.9rem;">
            Chưa có địa điểm hay món ăn nào. Nhấn "Thêm hoạt động" để bắt đầu ngày này!
          </div>
        ` : day.items.map((item, itemIndex) => `
          <div class="itinerary-item">
            <div class="itinerary-item-info">
              <span style="font-size: 1.25rem; color: var(--color-accent-gold);">★</span>
              <div>
                <strong style="font-size: 0.95rem;">${item.name}</strong>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">${item.time || 'Cả ngày'} • ${Number(item.cost || 0).toLocaleString()} VNĐ</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.4rem;">
              <button class="btn btn-secondary btn-sm btn-delete-item" data-day-index="${dayIndex}" data-item-index="${itemIndex}" title="Xóa">Xóa</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  // Attach handlers
  container.querySelectorAll(".day-title-input").forEach((inp, idx) => {
    inp.addEventListener("input", (e) => {
      activeItinerary.days[idx].title = e.target.value;
    });
  });

  container.querySelectorAll(".btn-delete-day").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-day-index"), 10);
      activeItinerary.days.splice(idx, 1);
      // Re-index days
      activeItinerary.days.forEach((d, i) => d.day = i + 1);
      activeItinerary.daysCount = activeItinerary.days.length;
      calculateTotalCost();
      renderItineraryBuilder();
    });
  });

  container.querySelectorAll(".btn-add-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const dayIdx = parseInt(btn.getAttribute("data-day-index"), 10);
      openAddItemModal(dayIdx);
    });
  });

  container.querySelectorAll(".btn-delete-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const dayIdx = parseInt(btn.getAttribute("data-day-index"), 10);
      const itemIdx = parseInt(btn.getAttribute("data-item-index"), 10);
      activeItinerary.days[dayIdx].items.splice(itemIdx, 1);
      calculateTotalCost();
      renderItineraryBuilder();
    });
  });

  calculateTotalCost();
  applyTranslations();
}

function getItemTypeIcon(type) {
  return "★";
}

function openAddItemModal(dayIndex) {
  let modal = document.getElementById("add-item-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "add-item-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 540px;">
      <div class="modal-header">
        <h3 style="margin: 0; font-size: 1.25rem;">Thêm hoạt động vào Ngày ${dayIndex + 1}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-add-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="add-item-form">
          <div class="form-group">
            <label class="form-label">Loại hoạt động</label>
            <select class="form-control" id="item-type-select">
              <option value="destination">Địa điểm du lịch / Danh thắng</option>
              <option value="food">Món ăn đặc sản</option>
              <option value="restaurant">Quán ăn / Nhà hàng</option>
              <option value="culture">Di sản văn hóa / Làng nghề</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Tên địa điểm / món ăn</label>
            <input type="text" class="form-control" id="item-name-input" placeholder="Ví dụ: Phở Bát Đàn, Vịnh Hạ Long, ..." required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Khung giờ</label>
              <input type="text" class="form-control" id="item-time-input" placeholder="Ví dụ: 08:30 - 11:30" />
            </div>
            <div class="form-group">
              <label class="form-label">Chi phí dự kiến (VNĐ)</label>
              <input type="number" class="form-control" id="item-cost-input" placeholder="50000" min="0" step="10000" />
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;">
            Thêm vào lịch trình
          </button>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");

  document.getElementById("btn-close-add-modal")?.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  document.getElementById("add-item-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("item-type-select").value;
    const name = document.getElementById("item-name-input").value.trim();
    const time = document.getElementById("item-time-input").value.trim() || "Trong ngày";
    const cost = Number(document.getElementById("item-cost-input").value) || 0;

    activeItinerary.days[dayIndex].items.push({ type, name, time, cost });
    calculateTotalCost();
    modal.classList.remove("open");
    renderItineraryBuilder();
    showToast(`Đã thêm "${name}" vào Ngày ${dayIndex + 1}!`, "success");
  });
}

async function saveCurrentItinerary() {
  const user = getCurrentUser();
  // Khách vãng lai: không lưu vào hệ thống
  if (!user) {
    requireLogin("lưu lịch trình vào hệ thống (lịch trình hiện tại của bạn chỉ tồn tại trên trang này)");
    return;
  }
  const author = user.displayName || "Lữ khách";

  calculateTotalCost();

  const saved = await addCollectionItem("itineraries", {
    title: (activeItinerary.title || "").trim() || "Lịch trình du lịch Việt Nam",
    destination: activeItinerary.destination || "Việt Nam",
    daysCount: activeItinerary.days.length,
    estimatedCost: activeItinerary.estimatedCost,
    authorName: author,
    userId: user.uid || user.email || "",
    days: activeItinerary.days
  });

  showToast("Đã lưu lịch trình thành công!", "success");
  renderSavedItineraries();
}

async function renderSavedItineraries() {
  const container = document.getElementById("saved-itineraries-list");
  if (!container) return;

  // Khách vãng lai không có lịch trình đã lưu
  if (!getCurrentUser()) {
    const next = encodeURIComponent(window.location.pathname);
    container.innerHTML = `
      <div style="color: var(--color-text-muted); font-size: 0.9rem; text-align: center; padding: 1.5rem 1rem;">
        <a href="/login.html?next=${next}" style="color: var(--color-primary); font-weight: 600;">Đăng nhập</a>
        để lưu và xem lại các lịch trình của bạn.
      </div>
    `;
    return;
  }

  const itineraries = await getCollectionData("itineraries");
  if (itineraries.length === 0) {
    container.innerHTML = `
      <div style="color: var(--color-text-muted); font-size: 0.9rem; text-align: center; padding: 2rem;">
        Chưa có lịch trình nào được lưu.
      </div>
    `;
    return;
  }

  container.innerHTML = itineraries.map(itin => `
    <div style="padding: 1rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); background-color: var(--color-surface); margin-bottom: 0.85rem; box-shadow: var(--shadow-sm);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem;">
        <h4 style="margin: 0; font-size: 1.05rem;">${itin.title}</h4>
        <span class="badge badge-primary">${itin.daysCount || 2} ngày</span>
      </div>
      <div style="font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 0.5rem;">
        ${itin.destination || 'Việt Nam'} • ${Number(itin.estimatedCost || 0).toLocaleString()} VNĐ • Tạo bởi: ${itin.authorName || 'Người dùng'}
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 0.4rem;">
        <button class="btn btn-secondary btn-sm btn-load-itin" data-id="${itin.id}">Tải & Sửa</button>
        <button class="btn btn-secondary btn-sm btn-del-itin" data-id="${itin.id}" style="color: #ef4444;">Xóa</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll(".btn-load-itin").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const found = itineraries.find(i => i.id === id);
      if (found) {
        activeItinerary = JSON.parse(JSON.stringify(found));
        renderItineraryBuilder();
        showToast(`Đã mở lịch trình "${found.title}"!`, "success");
      }
    });
  });

  container.querySelectorAll(".btn-del-itin").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (confirm("Bạn có chắc muốn xóa lịch trình này?")) {
        const id = btn.getAttribute("data-id");
        await deleteCollectionItem("itineraries", id);
        showToast("Đã xóa lịch trình!", "info");
        renderSavedItineraries();
      }
    });
  });

  applyTranslations();
}
