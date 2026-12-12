/**
 * Vietnam Travel, Food & Culture - Admin Module (js/admin.js)
 * Quản trị toàn diện: Thống kê, CRUD Địa điểm, Món ăn, Quán ăn, Văn hóa, Bài viết, Đánh giá, Người dùng.
 */

import { 
  getCollectionData, 
  addCollectionItem, 
  updateCollectionItem, 
  deleteCollectionItem, 
  PROVINCES 
} from "./data-store.js";
import { 
  getCurrentUser, 
  isAdmin, 
  getAllRegisteredUsers, 
  updateUserRole, 
  deleteRegisteredUser,
  logoutUser
} from "./auth.js";
import { showToast } from "./ui.js";
import { applyTranslations } from "./i18n.js";

/**
 * Kiểm tra quyền Admin khi vào trang quản trị
 */
export function checkAdminAuth() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin") {
    alert("Khu vực quản trị chỉ dành cho Admin. Bạn sẽ được chuyển về trang đăng nhập.");
    window.location.href = "/login.html";
    return false;
  }
  return true;
}

/**
 * Render Sidebar Quản Trị
 * Sidebar đã được vẽ đồng bộ bởi /js/admin-shell.js ngay khi trang tải (chống giật sáng).
 * Hàm này chỉ vẽ lại khi cần (fallback) và áp dụng dịch thuật.
 */
export function renderAdminSidebar(activeTab = "dashboard") {
  const sidebar = document.getElementById("admin-sidebar");
  if (!sidebar) return;

  const alreadyRendered = !!sidebar.querySelector(".admin-nav");
  if (!alreadyRendered && window.VEAdminShell) {
    window.VEAdminShell.renderSidebar(activeTab);
  }
  applyTranslations();
}

/**
 * Render Topbar Quản Trị (kèm menu avatar → Đăng xuất có hộp thoại xác nhận)
 */
export function renderAdminTopbar(title = "Bảng điều khiển Quản trị") {
  const topbar = document.getElementById("admin-topbar");
  if (!topbar) return;

  const alreadyRendered = !!topbar.querySelector(".admin-topbar-title");
  if (!alreadyRendered && window.VEAdminShell) {
    window.VEAdminShell.renderTopbar(title);
  }

  const logoutBtn = document.getElementById("admin-logout-btn");
  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = "1";
    logoutBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      window.VEAdminShell?.closeUserMenu();
      openConfirmDialog({
        title: "Đăng xuất",
        message: "Bạn có chắc chắn muốn đăng xuất khỏi trang quản trị?",
        confirmText: "Đăng xuất",
        cancelText: "Hủy",
        isDanger: true,
        onConfirm: async () => {
          await logoutUser({ redirectTo: "/login.html" });
        }
      });
    });
  }
  applyTranslations();
}

/**
 * Hộp thoại xác nhận thao tác (Custom Confirm Modal hoạt động 100% tin cậy trong iFrame và trình duyệt)
 */
export function openConfirmDialog({
  title = "Xác nhận thao tác",
  message = "Bạn có chắc chắn muốn thực hiện thao tác này?",
  confirmText = "Xác nhận xóa",
  cancelText = "Hủy bỏ",
  isDanger = true,
  onConfirm
}) {
  let modal = document.getElementById("admin-confirm-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-confirm-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 440px; padding: 1.75rem; text-align: center; border-radius: 16px;">
      <div style="width: 52px; height: 52px; border-radius: 50%; background: ${isDanger ? '#fee2e2' : '#e0f2fe'}; color: ${isDanger ? '#ef4444' : '#0284c7'}; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.2rem auto; font-size: 1.6rem; font-weight: bold;">
        ${isDanger ? '!' : '?'}
      </div>
      <h3 style="margin: 0 0 0.6rem 0; font-size: 1.25rem; color: var(--color-text-main, #0f172a);">${title}</h3>
      <p style="margin: 0 0 1.5rem 0; color: var(--color-text-muted, #64748b); font-size: 0.95rem; line-height: 1.6;">
        ${message}
      </p>
      <div style="display: flex; gap: 0.75rem; justify-content: center;">
        <button type="button" class="btn btn-secondary" id="btn-cancel-confirm" style="min-width: 105px; padding: 0.6rem 1.2rem;">
          ${cancelText}
        </button>
        <button type="button" class="btn btn-primary" id="btn-action-confirm" style="${isDanger ? 'background: #dc2626; border-color: #dc2626; color: #ffffff;' : ''} min-width: 125px; padding: 0.6rem 1.2rem;">
          ${confirmText}
        </button>
      </div>
    </div>
  `;

  modal.classList.add("open");

  const closeModal = () => {
    modal.classList.remove("open");
  };

  document.getElementById("btn-cancel-confirm")?.addEventListener("click", closeModal);
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  const actionBtn = document.getElementById("btn-action-confirm");
  if (actionBtn) {
    actionBtn.onclick = async () => {
      closeModal();
      if (typeof onConfirm === "function") {
        await onConfirm();
      }
    };
  }
}

/**
 * Khởi tạo Dashboard Tổng Quan (admin/index.html)
 */
export async function initAdminDashboard() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("dashboard");
  renderAdminTopbar("Tổng quan hệ thống Du lịch – Ẩm thực – Văn hóa");

  const [destinations, foods, restaurants, culture, posts, reviews] = await Promise.all([
    getCollectionData("destinations"),
    getCollectionData("foods"),
    getCollectionData("restaurants"),
    getCollectionData("culture"),
    getCollectionData("posts"),
    getCollectionData("reviews")
  ]);

  const statsContainer = document.getElementById("admin-stats");
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="stat-card">
        <div>
          <div class="stat-number">${destinations.length}</div>
          <div class="stat-label">Địa điểm du lịch</div>
        </div>
        <div class="stat-icon-wrap stat-icon-red">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-number">${foods.length}</div>
          <div class="stat-label">Món ăn đặc sản</div>
        </div>
        <div class="stat-icon-wrap stat-icon-amber">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-number">${restaurants.length}</div>
          <div class="stat-label">Quán ăn liên kết</div>
        </div>
        <div class="stat-icon-wrap stat-icon-emerald">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-number">${culture.length}</div>
          <div class="stat-label">Di sản & Làng nghề</div>
        </div>
        <div class="stat-icon-wrap stat-icon-blue">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="22" x2="21" y2="22"></line><line x1="6" y1="18" x2="6" y2="11"></line><line x1="10" y1="18" x2="10" y2="11"></line><line x1="14" y1="18" x2="14" y2="11"></line><line x1="18" y1="18" x2="18" y2="11"></line><polygon points="12 2 20 7 4 7"></polygon></svg>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-number">${posts.length}</div>
          <div class="stat-label">Bài viết trải nghiệm</div>
        </div>
        <div class="stat-icon-wrap stat-icon-amber">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
        </div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-number">${reviews.length}</div>
          <div class="stat-label">Đánh giá từ du khách</div>
        </div>
        <div class="stat-icon-wrap stat-icon-red">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        </div>
      </div>
    `;
  }
}

/**
 * Quản trị Địa điểm du lịch (admin/destinations.html)
 */
export async function initAdminDestinations() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("destinations");
  renderAdminTopbar("Quản lý Địa điểm Du lịch");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search");
  const btnAdd = document.getElementById("btn-add-destination");

  async function render() {
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    let list = await getCollectionData("destinations");

    if (keyword) {
      list = list.filter(d => d.name.toLowerCase().includes(keyword) || d.province.toLowerCase().includes(keyword));
    }

    tableBody.innerHTML = list.map(d => `
      <tr>
        <td>
          <img src="${d.image}" class="table-thumb" alt="${d.name}" />
        </td>
        <td>
          <strong>${d.name}</strong>
          <div style="font-size: 0.8rem; color: var(--color-text-muted);">${d.location}</div>
        </td>
        <td><span class="badge badge-primary">Miền ${d.region}</span></td>
        <td>${d.province}</td>
        <td>${d.rating} / 5</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-secondary btn-sm btn-edit" data-id="${d.id}">Sửa</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${d.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const targetItem = list.find(d => d.id === id);
        const name = targetItem ? targetItem.name : "địa điểm này";
        openConfirmDialog({
          title: "Xóa địa điểm du lịch",
          message: `Bạn có chắc chắn muốn xóa "${name}"? Thao tác này sẽ đồng bộ ngay lập tức với trang khám phá.`,
          onConfirm: async () => {
            await deleteCollectionItem("destinations", id);
            showToast("Đã xóa địa điểm du lịch thành công!", "info");
            render();
          }
        });
      });
    });

    tableBody.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const listAll = await getCollectionData("destinations");
        const item = listAll.find(d => d.id === id);
        if (item) openDestinationModal(item, render);
      });
    });
  }

  btnAdd?.addEventListener("click", () => openDestinationModal(null, render));
  searchInput?.addEventListener("input", render);
  render();
}

function openDestinationModal(item, onSuccess) {
  let modal = document.getElementById("admin-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const isEdit = !!item;

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 650px;">
      <div class="modal-header">
        <h3 style="margin: 0;">${isEdit ? 'Chỉnh sửa Địa điểm' : 'Thêm Địa điểm Du lịch Mới'}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-dest-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="dest-admin-form">
          <div class="form-group">
            <label class="form-label">Tên địa điểm</label>
            <input type="text" class="form-control" id="form-dest-name" value="${item?.name || ''}" required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Tỉnh / Thành phố</label>
              <input type="text" class="form-control" id="form-dest-province" value="${item?.province || 'Hà Nội'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Vùng miền</label>
              <select class="form-control" id="form-dest-region">
                <option value="Bắc" ${item?.region === 'Bắc' ? 'selected' : ''}>Miền Bắc</option>
                <option value="Trung" ${item?.region === 'Trung' ? 'selected' : ''}>Miền Trung</option>
                <option value="Nam" ${item?.region === 'Nam' ? 'selected' : ''}>Miền Nam</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Loại hình</label>
              <select class="form-control" id="form-dest-cat">
                <option value="danh-lam" ${item?.category === 'danh-lam' ? 'selected' : ''}>Danh lam thắng cảnh</option>
                <option value="di-tich" ${item?.category === 'di-tich' ? 'selected' : ''}>Di tích lịch sử</option>
                <option value="bien-dao" ${item?.category === 'bien-dao' ? 'selected' : ''}>Biển đảo</option>
                <option value="nui-rung" ${item?.category === 'nui-rung' ? 'selected' : ''}>Núi rừng</option>
                <option value="check-in" ${item?.category === 'check-in' ? 'selected' : ''}>Check-in</option>
                <option value="vui-choi" ${item?.category === 'vui-choi' ? 'selected' : ''}>Vui chơi giải trí</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Giá vé tham khảo</label>
              <input type="number" class="form-control" id="form-dest-price" value="${item?.ticketPrice || 0}" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">URL Hình ảnh</label>
            <input type="url" class="form-control" id="form-dest-img" value="${item?.image || 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80'}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Mô tả chi tiết</label>
            <textarea class="form-control" id="form-dest-desc" required>${item?.description || ''}</textarea>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%;">
            ${isEdit ? 'Cập nhật' : 'Thêm mới'}
          </button>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");
  document.getElementById("btn-close-dest-modal")?.addEventListener("click", () => modal.classList.remove("open"));

  document.getElementById("dest-admin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById("form-dest-name").value.trim(),
      province: document.getElementById("form-dest-province").value.trim(),
      region: document.getElementById("form-dest-region").value,
      category: document.getElementById("form-dest-cat").value,
      ticketPrice: Number(document.getElementById("form-dest-price").value) || 0,
      image: document.getElementById("form-dest-img").value.trim(),
      description: document.getElementById("form-dest-desc").value.trim(),
      rating: item?.rating || 4.8,
      reviewsCount: item?.reviewsCount || 10,
      location: `${document.getElementById("form-dest-name").value.trim()}, ${document.getElementById("form-dest-province").value.trim()}`
    };

    if (isEdit) {
      await updateCollectionItem("destinations", item.id, data);
      showToast("Đã cập nhật địa điểm!", "success");
    } else {
      await addCollectionItem("destinations", data);
      showToast("Đã thêm địa điểm mới thành công!", "success");
    }

    modal.classList.remove("open");
    onSuccess();
  });
}

/**
 * Quản trị Món ăn (admin/foods.html)
 */
export async function initAdminFoods() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("foods");
  renderAdminTopbar("Quản lý Món ăn Đặc sản");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search");
  const btnAdd = document.getElementById("btn-add-food");

  async function render() {
    const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
    let list = await getCollectionData("foods");

    if (keyword) {
      list = list.filter(f => f.name.toLowerCase().includes(keyword) || (f.province && f.province.toLowerCase().includes(keyword)));
    }

    tableBody.innerHTML = list.map(f => `
      <tr>
        <td><img src="${f.image}" class="table-thumb" alt="${f.name}" /></td>
        <td>
          <strong>${f.name}</strong>
          <div style="font-size: 0.8rem; color: var(--color-text-muted);">${f.origin || f.province || ''}</div>
        </td>
        <td><span class="badge badge-gold">Miền ${f.region || 'Bắc'}</span></td>
        <td>${f.priceRange || 'Tham khảo'}</td>
        <td>${f.rating || 4.8} / 5</td>
        <td style="text-align: right;">
          <div class="action-btns" style="justify-content: flex-end;">
            <button class="btn btn-secondary btn-sm btn-edit" data-id="${f.id}">Sửa</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${f.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const targetItem = list.find(f => f.id === id);
        const name = targetItem ? targetItem.name : "món ăn này";
        openConfirmDialog({
          title: "Xóa món ăn đặc sản",
          message: `Bạn có chắc chắn muốn xóa món "${name}"? Dữ liệu sẽ được cập nhật đồng bộ toàn website.`,
          onConfirm: async () => {
            await deleteCollectionItem("foods", id);
            showToast("Đã xóa món ăn thành công!", "info");
            render();
          }
        });
      });
    });

    tableBody.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const listAll = await getCollectionData("foods");
        const item = listAll.find(f => f.id === id);
        if (item) openFoodModal(item, render);
      });
    });
  }

  btnAdd?.addEventListener("click", () => openFoodModal(null, render));
  searchInput?.addEventListener("input", render);
  render();
}

function openFoodModal(item, onSuccess) {
  let modal = document.getElementById("admin-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const isEdit = !!item;

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 620px;">
      <div class="modal-header">
        <h3 style="margin: 0;">${isEdit ? 'Chỉnh sửa Món Ăn Đặc Sản' : 'Thêm Món Ăn Mới'}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-food-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="food-admin-form">
          <div class="form-group">
            <label class="form-label">Tên món ăn</label>
            <input type="text" class="form-control" id="form-food-name" value="${item?.name || ''}" placeholder="Ví dụ: Phở bò, Bún chả..." required />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Tỉnh / Nguồn gốc</label>
              <input type="text" class="form-control" id="form-food-province" value="${item?.province || item?.origin || 'Hà Nội'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Vùng miền</label>
              <select class="form-control" id="form-food-region">
                <option value="Bắc" ${item?.region === 'Bắc' ? 'selected' : ''}>Miền Bắc</option>
                <option value="Trung" ${item?.region === 'Trung' ? 'selected' : ''}>Miền Trung</option>
                <option value="Nam" ${item?.region === 'Nam' ? 'selected' : ''}>Miền Nam</option>
                <option value="Tây Nguyên" ${item?.region === 'Tây Nguyên' ? 'selected' : ''}>Tây Nguyên</option>
              </select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Mức giá tham khảo</label>
              <input type="text" class="form-control" id="form-food-price" value="${item?.priceRange || '35.000 - 65.000 VNĐ'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Phân loại</label>
              <select class="form-control" id="form-food-cat">
                <option value="truyen-thong" ${item?.category === 'truyen-thong' ? 'selected' : ''}>Món truyền thống</option>
                <option value="dac-san" ${item?.category === 'dac-san' ? 'selected' : ''}>Đặc sản nức tiếng</option>
                <option value="street-food" ${item?.category === 'street-food' ? 'selected' : ''}>Ẩm thực đường phố</option>
                <option value="do-uong" ${item?.category === 'do-uong' ? 'selected' : ''}>Đồ uống</option>
                <option value="theo-mua" ${item?.category === 'theo-mua' ? 'selected' : ''}>Món theo mùa</option>
              </select>
            </div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Mùa / Thời điểm ngon nhất</label>
              <input type="text" class="form-control" id="form-food-season" value="${item?.season || 'Quanh năm'}" placeholder="Ví dụ: Quanh năm, Thu Đông..." />
            </div>
            <div class="form-group">
              <label class="form-label">URL Hình ảnh</label>
              <input type="url" class="form-control" id="form-food-img" value="${item?.image || 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80'}" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Mô tả hương vị & Đặc trưng</label>
            <textarea class="form-control" id="form-food-desc" rows="3" required>${item?.description || ''}</textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">
            ${isEdit ? 'Cập nhật món ăn' : 'Lưu món ăn mới'}
          </button>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");
  document.getElementById("btn-close-food-modal")?.addEventListener("click", () => modal.classList.remove("open"));

  document.getElementById("food-admin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById("form-food-name").value.trim(),
      province: document.getElementById("form-food-province").value.trim(),
      origin: document.getElementById("form-food-province").value.trim(),
      region: document.getElementById("form-food-region").value,
      priceRange: document.getElementById("form-food-price").value.trim(),
      category: document.getElementById("form-food-cat").value,
      image: document.getElementById("form-food-img").value.trim(),
      season: document.getElementById("form-food-season").value.trim() || "Quanh năm",
      description: document.getElementById("form-food-desc").value.trim(),
      rating: item?.rating || 4.8
    };

    if (isEdit) {
      await updateCollectionItem("foods", item.id, data);
      showToast("Đã cập nhật món ăn!", "success");
    } else {
      await addCollectionItem("foods", data);
      showToast("Đã thêm món ăn mới thành công!", "success");
    }
    modal.classList.remove("open");
    onSuccess();
  });
}

/**
 * Quản trị Quán ăn (admin/restaurants.html)
 */
export async function initAdminRestaurants() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("restaurants");
  renderAdminTopbar("Quản lý Quán ăn & Nhà hàng");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search");
  const btnAdd = document.getElementById("btn-add-restaurant");

  async function render() {
    let list = await getCollectionData("restaurants");
    const kw = searchInput ? searchInput.value.toLowerCase().trim() : "";
    if (kw) list = list.filter(r => r.name.toLowerCase().includes(kw) || (r.address && r.address.toLowerCase().includes(kw)) || (r.province && r.province.toLowerCase().includes(kw)));

    tableBody.innerHTML = list.map(r => `
      <tr>
        <td><img src="${r.image}" class="table-thumb" alt="${r.name}" /></td>
        <td>
          <strong>${r.name}</strong>
          ${r.specialty ? `<div style="font-size: 0.8rem; color: var(--color-text-muted);">${r.specialty}</div>` : ''}
        </td>
        <td>${r.address || ''}</td>
        <td>${r.priceRange || 'Tham khảo'}</td>
        <td>${r.rating || 4.8} / 5</td>
        <td style="text-align: right;">
          <div class="action-btns" style="justify-content: flex-end;">
            <button class="btn btn-secondary btn-sm btn-edit" data-id="${r.id}">Sửa</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${r.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const targetItem = list.find(r => r.id === id);
        const name = targetItem ? targetItem.name : "quán ăn này";
        openConfirmDialog({
          title: "Xóa quán ăn / nhà hàng",
          message: `Bạn có chắc chắn muốn xóa quán "${name}"? Dữ liệu sẽ được gỡ bỏ ngay khỏi danh sách.`,
          onConfirm: async () => {
            await deleteCollectionItem("restaurants", id);
            showToast("Đã xóa quán ăn thành công!", "info");
            render();
          }
        });
      });
    });

    tableBody.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const listAll = await getCollectionData("restaurants");
        const item = listAll.find(r => r.id === id);
        if (item) openRestaurantModal(item, render);
      });
    });
  }

  btnAdd?.addEventListener("click", () => openRestaurantModal(null, render));
  searchInput?.addEventListener("input", render);
  render();
}

function openRestaurantModal(item, onSuccess) {
  let modal = document.getElementById("admin-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const isEdit = !!item;

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 620px;">
      <div class="modal-header">
        <h3 style="margin: 0;">${isEdit ? 'Chỉnh sửa Quán Ăn / Nhà Hàng' : 'Thêm Quán Ăn / Nhà Hàng Mới'}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-rest-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="rest-admin-form">
          <div class="form-group">
            <label class="form-label">Tên quán ăn / Nhà hàng</label>
            <input type="text" class="form-control" id="form-rest-name" value="${item?.name || ''}" placeholder="Ví dụ: Phở Bát Đàn, Bánh Mì Phượng..." required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Tỉnh / Thành phố</label>
              <input type="text" class="form-control" id="form-rest-province" value="${item?.province || 'Hà Nội'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Món đặc trưng / Chuyên món</label>
              <input type="text" class="form-control" id="form-rest-specialty" value="${item?.specialty || ''}" placeholder="Ví dụ: Phở bò tái nạm gia truyền" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Địa chỉ chi tiết</label>
            <input type="text" class="form-control" id="form-rest-address" value="${item?.address || ''}" placeholder="Số nhà, đường, phường, quận..." required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Mức giá tham khảo</label>
              <input type="text" class="form-control" id="form-rest-price" value="${item?.priceRange || '40.000 - 80.000 VNĐ'}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Giờ mở cửa / Giờ phục vụ</label>
              <input type="text" class="form-control" id="form-rest-time" value="${item?.openTime || '07:00 - 22:00'}" placeholder="06:00 - 21:30" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Số điện thoại liên hệ</label>
              <input type="text" class="form-control" id="form-rest-phone" value="${item?.phone || ''}" placeholder="024 3828 xxxx" />
            </div>
            <div class="form-group">
              <label class="form-label">URL Hình ảnh quán ăn</label>
              <input type="url" class="form-control" id="form-rest-img" value="${item?.image || 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80'}" required />
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%;">
            ${isEdit ? 'Cập nhật quán ăn' : 'Lưu quán ăn mới'}
          </button>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");
  document.getElementById("btn-close-rest-modal")?.addEventListener("click", () => modal.classList.remove("open"));

  document.getElementById("rest-admin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById("form-rest-name").value.trim(),
      province: document.getElementById("form-rest-province").value.trim(),
      address: document.getElementById("form-rest-address").value.trim(),
      specialty: document.getElementById("form-rest-specialty").value.trim(),
      priceRange: document.getElementById("form-rest-price").value.trim(),
      openTime: document.getElementById("form-rest-time").value.trim() || "07:00 - 22:00",
      phone: document.getElementById("form-rest-phone").value.trim(),
      image: document.getElementById("form-rest-img").value.trim(),
      rating: item?.rating || 4.8,
      reviewsCount: item?.reviewsCount || 10
    };

    if (isEdit) {
      await updateCollectionItem("restaurants", item.id, data);
      showToast("Đã cập nhật thông tin quán ăn!", "success");
    } else {
      await addCollectionItem("restaurants", data);
      showToast("Đã thêm quán ăn mới thành công!", "success");
    }
    modal.classList.remove("open");
    onSuccess();
  });
}

/**
 * Quản trị Văn hóa & Di sản (admin/culture.html)
 */
export async function initAdminCulture() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("culture");
  renderAdminTopbar("Quản lý Di sản & Văn hóa");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search");
  const btnAdd = document.getElementById("btn-add-culture");

  async function render() {
    let list = await getCollectionData("culture");
    const kw = searchInput ? searchInput.value.toLowerCase().trim() : "";
    if (kw) {
      list = list.filter(c => 
        (c.title && c.title.toLowerCase().includes(kw)) || 
        (c.province && c.province.toLowerCase().includes(kw)) ||
        (c.type && c.type.toLowerCase().includes(kw))
      );
    }

    if (list.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">
            Không tìm thấy mục di sản hoặc văn hóa nào.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = list.map(c => `
      <tr>
        <td><img src="${c.image}" class="table-thumb" alt="${c.title}" onerror="this.src='https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'" /></td>
        <td>
          <strong>${c.title}</strong>
          ${c.location ? `<div style="font-size: 0.78rem; color: var(--color-text-muted); margin-top: 2px;">${c.location}</div>` : ''}
        </td>
        <td><span class="badge badge-emerald">${getCultureTypeLabel(c.type)}</span></td>
        <td>${c.province} <span style="font-size: 0.75rem; color: #94a3b8;">(${c.region || 'Toàn quốc'})</span></td>
        <td>${c.timeOfYear || 'Quanh năm'}</td>
        <td style="text-align: right;">
          <div class="action-btns" style="justify-content: flex-end;">
            <button class="btn btn-secondary btn-sm btn-edit" data-id="${c.id}">Sửa</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${c.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const targetItem = list.find(c => c.id === id);
        const itemTitle = targetItem ? targetItem.title : "mục này";
        openConfirmDialog({
          title: "Xóa di sản & văn hóa",
          message: `Bạn có chắc chắn muốn xóa "${itemTitle}"? Dữ liệu trang Văn hóa & Di sản sẽ được đồng bộ ngay lập tức.`,
          onConfirm: async () => {
            await deleteCollectionItem("culture", id);
            showToast("Đã xóa di sản thành công!", "info");
            render();
          }
        });
      });
    });

    tableBody.querySelectorAll(".btn-edit").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const targetItem = list.find(c => c.id === id);
        if (targetItem) openCultureModal(targetItem, render);
      });
    });
  }

  btnAdd?.addEventListener("click", () => openCultureModal(null, render));
  searchInput?.addEventListener("input", render);
  render();
}

function getCultureTypeLabel(type) {
  const map = {
    'le-hoi': 'Lễ hội truyền thống',
    'lang-nghe': 'Làng nghề thủ công',
    'nghe-thuat': 'Nghệ thuật dân gian',
    'di-san': 'Di sản thế giới',
    'phong-tuc': 'Phong tục & Tập quán',
    'trang-phuc': 'Trang phục truyền thống',
    'tin-nguong': 'Tín ngưỡng tâm linh',
    'bao-tang': 'Bảo tàng & Di tích'
  };
  return map[type] || type || 'Văn hóa & Di sản';
}

function openCultureModal(item, onSuccess) {
  let modal = document.getElementById("admin-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const isEdit = !!item;
  const highlightsText = Array.isArray(item?.highlights) ? item.highlights.join('\n') : (item?.highlights || '');

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 680px;">
      <div class="modal-header">
        <h3 style="margin: 0;">${isEdit ? 'Chỉnh sửa Di sản & Văn hóa' : 'Thêm Di sản / Lễ hội Mới'}</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-cult-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="cult-admin-form">
          <div class="form-group">
            <label class="form-label">Tên di sản / Lễ hội / Làng nghề</label>
            <input type="text" class="form-control" id="form-cult-title" value="${item?.title || ''}" placeholder="VD: Lễ hội Đền Hùng, Làng gốm Bát Tràng..." required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Loại hình văn hóa</label>
              <select class="form-control" id="form-cult-type">
                <option value="le-hoi" ${item?.type === 'le-hoi' ? 'selected' : ''}>Lễ hội truyền thống</option>
                <option value="lang-nghe" ${item?.type === 'lang-nghe' ? 'selected' : ''}>Làng nghề thủ công</option>
                <option value="nghe-thuat" ${item?.type === 'nghe-thuat' ? 'selected' : ''}>Nghệ thuật dân gian</option>
                <option value="di-san" ${item?.type === 'di-san' ? 'selected' : ''}>Di sản thế giới / UNESCO</option>
                <option value="phong-tuc" ${item?.type === 'phong-tuc' ? 'selected' : ''}>Phong tục & Tập quán</option>
                <option value="trang-phuc" ${item?.type === 'trang-phuc' ? 'selected' : ''}>Trang phục truyền thống</option>
                <option value="tin-nguong" ${item?.type === 'tin-nguong' ? 'selected' : ''}>Tín ngưỡng tâm linh</option>
                <option value="bao-tang" ${item?.type === 'bao-tang' ? 'selected' : ''}>Bảo tàng & Di tích</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Vùng miền</label>
              <select class="form-control" id="form-cult-region">
                <option value="Bắc" ${item?.region === 'Bắc' ? 'selected' : ''}>Miền Bắc</option>
                <option value="Trung" ${item?.region === 'Trung' ? 'selected' : ''}>Miền Trung</option>
                <option value="Nam" ${item?.region === 'Nam' ? 'selected' : ''}>Miền Nam</option>
                <option value="Tây Nguyên" ${item?.region === 'Tây Nguyên' ? 'selected' : ''}>Tây Nguyên</option>
                <option value="Toàn quốc" ${item?.region === 'Toàn quốc' ? 'selected' : ''}>Toàn quốc</option>
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Tỉnh / Thành phố</label>
              <input type="text" class="form-control" id="form-cult-province" value="${item?.province || ''}" placeholder="VD: Phú Thọ, Hà Nội, Huế..." required />
            </div>
            <div class="form-group">
              <label class="form-label">Thời gian diễn ra / Lý tưởng</label>
              <input type="text" class="form-control" id="form-cult-time" value="${item?.timeOfYear || 'Quanh năm'}" placeholder="VD: Mùng 10/3 Âm lịch, Quanh năm..." />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Địa chỉ / Vị trí cụ thể</label>
            <input type="text" class="form-control" id="form-cult-location" value="${item?.location || ''}" placeholder="VD: Núi Nghĩa Lĩnh, Xã Hy Cương, TP Việt Trì..." />
          </div>

          <div class="form-group">
            <label class="form-label">URL Hình ảnh</label>
            <input type="url" class="form-control" id="form-cult-img" value="${item?.image || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80'}" required />
          </div>

          <div class="form-group">
            <label class="form-label">Điểm nổi bật (mỗi dòng một ý)</label>
            <textarea class="form-control" id="form-cult-highlights" rows="3" placeholder="Nghi lễ truyền thống trang nghiêm&#10;Trình diễn văn hóa nghệ thuật dân gian&#10;Hội thi và trải nghiệm độc đáo">${highlightsText}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Mô tả chi tiết & Ý nghĩa văn hóa</label>
            <textarea class="form-control" id="form-cult-desc" rows="4" placeholder="Nêu nguồn gốc, giá trị lịch sử và bản sắc văn hóa..." required>${item?.description || ''}</textarea>
          </div>

          <div class="modal-footer" style="padding-top: 1rem; border-top: 1px solid var(--color-border); margin-top: 1.5rem; display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" class="btn btn-secondary" id="btn-cancel-cult-modal">Hủy</button>
            <button type="submit" class="btn btn-primary">${isEdit ? 'Lưu thay đổi' : 'Thêm di sản'}</button>
          </div>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");

  const closeModal = () => modal.classList.remove("open");
  document.getElementById("btn-close-cult-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-cancel-cult-modal")?.addEventListener("click", closeModal);
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  document.getElementById("cult-admin-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const highlightsRaw = document.getElementById("form-cult-highlights").value.trim();
    const highlights = highlightsRaw 
      ? highlightsRaw.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean)
      : [];

    const data = {
      title: document.getElementById("form-cult-title").value.trim(),
      type: document.getElementById("form-cult-type").value,
      province: document.getElementById("form-cult-province").value.trim(),
      region: document.getElementById("form-cult-region").value,
      timeOfYear: document.getElementById("form-cult-time").value.trim() || 'Quanh năm',
      location: document.getElementById("form-cult-location").value.trim(),
      image: document.getElementById("form-cult-img").value.trim(),
      highlights: highlights.length > 0 ? highlights : (item?.highlights || []),
      description: document.getElementById("form-cult-desc").value.trim()
    };

    if (isEdit) {
      await updateCollectionItem("culture", item.id, data);
      showToast("Đã cập nhật thông tin di sản thành công!", "success");
    } else {
      await addCollectionItem("culture", data);
      showToast("Đã thêm di sản văn hóa mới thành công!", "success");
    }

    closeModal();
    if (onSuccess) onSuccess();
  });
}

/**
 * Quản trị Bài viết Blog (admin/posts.html)
 */
export async function initAdminPosts() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("posts");
  renderAdminTopbar("Quản lý Bài viết & Cẩm nang");

  const tableBody = document.getElementById("table-body");

  async function render() {
    let list = await getCollectionData("posts");
    tableBody.innerHTML = list.map(p => `
      <tr>
        <td><img src="${p.image}" class="table-thumb" alt="${p.title}" /></td>
        <td><strong>${p.title}</strong></td>
        <td><span class="badge badge-primary">${p.category}</span></td>
        <td>${p.authorName}</td>
        <td>${p.likes || 0}</td>
        <td style="text-align: right;">
          <div class="action-btns" style="justify-content: flex-end;">
            <button class="btn btn-secondary btn-sm btn-view" data-id="${p.id}">Xem</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${p.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    tableBody.querySelectorAll(".btn-view").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const post = list.find(p => p.id === id);
        if (post) openPostViewModal(post);
      });
    });

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const item = list.find(p => p.id === id);
        const title = item ? item.title : "bài viết này";
        openConfirmDialog({
          title: "Xóa bài viết",
          message: `Bạn có chắc chắn muốn xóa bài viết "${title}"? Thao tác này sẽ gỡ bài viết khỏi website.`,
          onConfirm: async () => {
            await deleteCollectionItem("posts", id);
            showToast("Đã xóa bài viết thành công!", "info");
            render();
          }
        });
      });
    });
  }

  render();
}

/**
 * Modal Xem chi tiết bài viết blog (chỉ đọc)
 */
function escapeAdminHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openPostViewModal(post) {
  let modal = document.getElementById("admin-post-view-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-post-view-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const labelStyle = "color: var(--color-text-muted, #64748b); display: block; font-size: 0.78rem; text-transform: uppercase; font-weight: 600; margin-bottom: 0.2rem;";

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 720px;">
      <div class="modal-header">
        <h3 style="margin: 0; font-size: 1.15rem; font-weight: 700;">Xem bài viết</h3>
        <button type="button" id="btn-close-post-view" class="btn btn-secondary btn-sm">Đóng</button>
      </div>

      <div class="modal-body" style="display: flex; flex-direction: column; gap: 1rem; font-size: 0.95rem;">
        ${post.image ? `<img src="${escapeAdminHtml(post.image)}" alt="" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 10px;" />` : ""}

        <div>
          <span class="badge badge-primary" style="margin-bottom: 0.5rem;">${escapeAdminHtml(post.category || "Bài viết")}</span>
          <h2 style="margin: 0.35rem 0 0; font-size: 1.35rem; line-height: 1.35;">${escapeAdminHtml(post.title)}</h2>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; padding: 0.85rem; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px;">
          <div><span style="${labelStyle}">Tác giả</span><strong>${escapeAdminHtml(post.authorName || "Ẩn danh")}</strong></div>
          <div><span style="${labelStyle}">Ngày đăng</span>${escapeAdminHtml(post.date || "Không rõ")}</div>
          <div><span style="${labelStyle}">Thời gian đọc</span>${escapeAdminHtml(post.readTime || "5 phút đọc")}</div>
          <div><span style="${labelStyle}">Lượt thích</span>${post.likes || 0}</div>
        </div>

        ${post.excerpt ? `
          <div>
            <span style="${labelStyle}">Tóm tắt</span>
            <p style="margin: 0; font-style: italic; color: var(--color-text-muted);">${escapeAdminHtml(post.excerpt)}</p>
          </div>
        ` : ""}

        <div>
          <span style="${labelStyle}">Nội dung</span>
          <div style="background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: 0.95rem; line-height: 1.7; white-space: pre-line;">${escapeAdminHtml(post.content || post.excerpt || "Không có nội dung.")}</div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add("open");
  const closeFn = () => modal.classList.remove("open");
  document.getElementById("btn-close-post-view")?.addEventListener("click", closeFn);
  modal.onclick = (e) => {
    if (e.target === modal) closeFn();
  };
}

/**
 * Quản trị Đánh giá & Reviews (admin/reviews.html)
 */
export async function initAdminReviews() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("reviews");
  renderAdminTopbar("Quản lý Đánh giá & Bình luận");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search-reviews");
  const countBadge = document.getElementById("reviews-count-badge");

  async function render() {
    let list = await getCollectionData("reviews");
    const kw = searchInput ? searchInput.value.toLowerCase().trim() : "";
    if (kw) {
      list = list.filter(r => 
        (r.userName && r.userName.toLowerCase().includes(kw)) || 
        (r.content && r.content.toLowerCase().includes(kw)) ||
        (r.targetType && r.targetType.toLowerCase().includes(kw)) ||
        (r.targetId && r.targetId.toLowerCase().includes(kw))
      );
    }

    if (countBadge) {
      countBadge.textContent = `${list.length} đánh giá`;
    }

    if (list.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">
            Chưa có đánh giá nào phù hợp.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = list.map(r => `
      <tr>
        <td><strong>${r.userName || 'Lữ khách'}</strong></td>
        <td><span class="badge badge-primary">${r.targetType || 'Mục'}: ${r.targetId}</span></td>
        <td><span style="font-weight: 700; color: var(--color-primary);">${r.rating} / 5</span></td>
        <td style="max-width: 280px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${r.content}">${r.content}</td>
        <td>${r.createdAt || 'Mới đây'}</td>
        <td style="text-align: right;">
          <div style="display: inline-flex; gap: 0.4rem; justify-content: flex-end;">
            <button class="btn btn-secondary btn-sm btn-preview" data-id="${r.id}">Xem trước</button>
            <button class="btn btn-secondary btn-sm btn-delete" data-id="${r.id}" style="color: #ef4444;">Xóa</button>
          </div>
        </td>
      </tr>
    `).join('');

    // Sự kiện Xem trước (Preview) không có dấu sao
    tableBody.querySelectorAll(".btn-preview").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const review = list.find(item => item.id === id);
        if (review) {
          openReviewPreviewModal(review);
        }
      });
    });

    tableBody.querySelectorAll(".btn-delete").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        openConfirmDialog({
          title: "Xóa đánh giá",
          message: "Bạn có chắc chắn muốn xóa đánh giá này khỏi hệ thống?",
          onConfirm: async () => {
            await deleteCollectionItem("reviews", id);
            showToast("Đã xóa đánh giá thành công!", "info");
            render();
          }
        });
      });
    });
  }

  searchInput?.addEventListener("input", render);
  render();
}

/**
 * Modal Xem trước (Preview) đánh giá - Hoàn toàn không có dấu sao
 */
function openReviewPreviewModal(review) {
  let modal = document.getElementById("admin-review-preview-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "admin-review-preview-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 520px;">
      <div class="modal-header">
        <h3 style="margin: 0; font-size: 1.15rem; font-weight: 700;">Xem trước nội dung Đánh giá</h3>
        <button id="btn-close-review-preview" class="btn btn-secondary btn-sm">Đóng</button>
      </div>

      <div class="modal-body" style="display: flex; flex-direction: column; gap: 1rem; font-size: 0.95rem;">
        <div>
          <span style="color: var(--color-text-muted, #64748b); display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">Người đánh giá</span>
          <strong style="font-size: 1.05rem;">${review.userName || 'Lữ khách ẩn danh'}</strong>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div>
            <span style="color: var(--color-text-muted, #64748b); display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">Mục đánh giá</span>
            <span>${review.targetType || 'Địa điểm'}: <strong>${review.targetId || 'N/A'}</strong></span>
          </div>
          <div>
            <span style="color: var(--color-text-muted, #64748b); display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">Điểm đánh giá</span>
            <span style="display: inline-block; padding: 2px 10px; background: #f1f5f9; border-radius: 6px; font-weight: 700; color: var(--color-primary, #b91c1c);">
              ${review.rating} / 5 điểm
            </span>
          </div>
        </div>

        <div>
          <span style="color: var(--color-text-muted, #64748b); display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">Thời gian gửi</span>
          <span>${review.createdAt || 'Mới đây'}</span>
        </div>

        <div>
          <span style="color: var(--color-text-muted, #64748b); display: block; font-size: 0.8rem; text-transform: uppercase; font-weight: 600; margin-bottom: 0.25rem;">Nội dung nhận xét</span>
          <div style="background: #f8fafc; border: 1px solid var(--color-border, #e2e8f0); border-radius: 8px; padding: 0.85rem; line-height: 1.6; color: #1e293b; white-space: pre-line;">
            ${review.content || 'Không có nội dung lời bình.'}
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button id="btn-dismiss-review-preview" class="btn btn-secondary">Đóng xem trước</button>
      </div>
    </div>
  `;

  modal.classList.add("open");

  const closeFn = () => {
    modal.classList.remove("open");
  };

  document.getElementById("btn-close-review-preview")?.addEventListener("click", closeFn);
  document.getElementById("btn-dismiss-review-preview")?.addEventListener("click", closeFn);
  modal.onclick = (e) => {
    if (e.target === modal) closeFn();
  };
}

/**
 * Quản trị Người dùng (admin/users.html)
 * Đọc dữ liệu tài khoản thật từ localStorage (vn_users) kèm tìm kiếm và xóa
 */
export async function initAdminUsers() {
  if (!checkAdminAuth()) return;
  renderAdminSidebar("users");
  renderAdminTopbar("Quản lý người dùng");

  const tableBody = document.getElementById("table-body");
  const searchInput = document.getElementById("admin-search-users");
  const countBadge = document.getElementById("users-count-badge");

  function render() {
    let users = getAllRegisteredUsers();
    const kw = searchInput ? searchInput.value.toLowerCase().trim() : "";

    if (kw) {
      users = users.filter(u => 
        (u.displayName && u.displayName.toLowerCase().includes(kw)) ||
        (u.email && u.email.toLowerCase().includes(kw))
      );
    }

    if (countBadge) {
      countBadge.textContent = `${users.length} tài khoản`;
    }

    if (users.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">
            Không tìm thấy tài khoản người dùng nào.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = users.map(u => {
      const isPrimaryAdmin = u.email && u.email.toLowerCase() === "admin@gmail.com";
      const isAdminRole = u.role === "admin";

      return `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #475569; font-size: 0.85rem; overflow: hidden;">
                ${u.avatar ? `<img src="${u.avatar}" style="width: 100%; height: 100%; object-fit: cover;" alt="" onerror="this.style.display='none'" />` : ''}
                <span>${(u.displayName || u.email || 'U').charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <strong>${u.displayName || 'Thành viên'}</strong>
                ${isPrimaryAdmin ? `<span style="font-size: 0.72rem; color: #b91c1c; font-weight: 600; margin-left: 4px;">(Chính)</span>` : ''}
              </div>
            </div>
          </td>
          <td>${u.email}</td>
          <td>
            <span class="badge ${isAdminRole ? 'badge-primary' : 'badge-gold'}">
              ${isAdminRole ? 'Admin' : 'Du khách'}
            </span>
          </td>
          <td>${u.createdAt || 'Mới tham gia'}</td>
          <td><span style="color: var(--color-accent-emerald, #10b981); font-weight: 600;">● Hoạt động</span></td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 0.35rem; justify-content: flex-end;">
              ${!isPrimaryAdmin ? `
                <button class="btn btn-secondary btn-sm btn-delete-user" data-uid="${u.uid || u.email}" data-name="${u.displayName || u.email}" style="color: #ef4444;" title="Xóa tài khoản người dùng">
                  Xóa
                </button>
              ` : `
                <span style="font-size: 0.8rem; color: #94a3b8; padding: 4px 8px;">Mặc định</span>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Sự kiện Xóa tài khoản người dùng
    tableBody.querySelectorAll(".btn-delete-user").forEach(btn => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-uid");
        const uname = btn.getAttribute("data-name") || "tài khoản này";
        openConfirmDialog({
          title: "Xóa người dùng",
          message: `Bạn có chắc chắn muốn xóa tài khoản "${uname}" khỏi hệ thống? Thao tác này không thể khôi phục.`,
          onConfirm: () => {
            deleteRegisteredUser(uid);
            showToast("Đã xóa người dùng thành công!", "info");
            render();
          }
        });
      });
    });
  }

  searchInput?.addEventListener("input", render);
  render();
}

