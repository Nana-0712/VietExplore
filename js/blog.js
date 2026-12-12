/**
 * Vietnam Travel, Food & Culture - Blog Module (js/blog.js)
 * Danh sách bài viết, chia sẻ kinh nghiệm du lịch và form đăng bài viết mới.
 */

import { getCollectionData, addCollectionItem } from "./data-store.js";
import { getCurrentUser } from "./auth.js";
import { showToast, requireLogin } from "./ui.js";
import { applyTranslations } from "./i18n.js";

export async function initBlogPage() {
  const container = document.getElementById("posts-list");
  if (!container) return;

  const categoryPills = document.querySelectorAll(".pill-tab");
  let currentCategory = "all";

  async function render() {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><div class="loading-spinner"></div></div>`;
    
    let posts = await getCollectionData("posts");

    if (currentCategory !== "all") {
      posts = posts.filter(p => p.category === currentCategory);
    }

    if (posts.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-state-icon">★</div>
          <h3>Chưa có bài viết nào trong chuyên mục này</h3>
          <p style="color: var(--color-text-muted);">Hãy là người đầu tiên chia sẻ cảm nhận của bạn!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = posts.map(post => `
      <article class="item-card">
        <div class="card-img-wrap">
          <img src="${post.image}" alt="${post.title}" class="card-img" loading="lazy" />
          <div class="card-badges">
            <span class="badge badge-primary">${post.category}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${post.date}</span>
            <span>•</span>
            <span>${post.readTime || '5 phút đọc'}</span>
          </div>
          <h3 class="card-title">${post.title}</h3>
          <p class="card-desc">${post.excerpt || post.content}</p>
          
          <div class="card-footer" style="padding-top: 1rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <img src="${post.authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}" style="width: 28px; height: 28px; border-radius: 50%; object-fit: cover;" alt="${post.authorName}" />
              <span style="font-size: 0.85rem; font-weight: 600;">${post.authorName || 'Tác giả'}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              <button class="btn btn-secondary btn-sm btn-like-post" data-id="${post.id}" data-likes="${post.likes || 0}">
                ★ <span>${post.likes || 0}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `).join('');

    container.querySelectorAll(".btn-like-post").forEach(btn => {
      btn.addEventListener("click", () => {
        // Khách vãng lai chỉ được xem bài viết
        if (!requireLogin("thích bài viết")) return;
        let count = parseInt(btn.getAttribute("data-likes"), 10) + 1;
        btn.setAttribute("data-likes", count);
        btn.querySelector("span").innerText = count;
        btn.style.color = "var(--color-accent-gold)";
        showToast("Đã thích bài viết!", "success");
      });
    });

    applyTranslations();
  }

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

  // Modal / Form đăng bài viết mới — chỉ thành viên đã đăng nhập mới thấy nút
  const createBtn = document.getElementById("btn-open-create-post");
  if (!getCurrentUser()) {
    if (createBtn) createBtn.style.display = "none";
  } else {
    if (createBtn) createBtn.style.display = "";
    createBtn?.addEventListener("click", () => {
      if (!requireLogin("đăng bài chia sẻ")) return;
      openCreatePostModal(render);
    });

    // Mở sẵn form khi đi từ menu avatar "Viết bài chia sẻ" (blog.html#new-post)
    if (window.location.hash === "#new-post") {
      openCreatePostModal(render);
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  render();
}

function openCreatePostModal(onSuccess) {
  let modal = document.getElementById("create-post-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "create-post-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }

  const user = getCurrentUser();

  modal.innerHTML = `
    <div class="modal-box" style="max-width: 650px;">
      <div class="modal-header">
        <h3 style="margin: 0; font-size: 1.25rem;">Đăng Bài Viết & Chia Sẻ Trải Nghiệm</h3>
        <button class="btn btn-secondary btn-sm" id="btn-close-post-modal">Đóng</button>
      </div>
      <div class="modal-body">
        <form id="create-post-form">
          <div class="form-group">
            <label class="form-label">Tiêu đề bài viết</label>
            <input type="text" class="form-control" id="post-title" placeholder="Ví dụ: Một ngày săn mây Y Tý..." required />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">Chuyên mục</label>
              <select class="form-control" id="post-category" required>
                <option value="Cẩm nang du lịch">Cẩm nang du lịch</option>
                <option value="Ẩm thực phố phường">Ẩm thực phố phường</option>
                <option value="Văn hóa & Di sản">Văn hóa & Di sản</option>
                <option value="Kinh nghiệm phượt">Kinh nghiệm phượt</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Link ảnh bìa (URL)</label>
              <input type="url" class="form-control" id="post-image" value="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Tóm tắt ngắn (Excerpt)</label>
            <input type="text" class="form-control" id="post-excerpt" placeholder="Mô tả tóm tắt nội dung bài viết trong 1-2 câu..." required />
          </div>

          <div class="form-group">
            <label class="form-label">Nội dung chi tiết</label>
            <textarea class="form-control" id="post-content" style="min-height: 150px;" placeholder="Kể về hành trình, các mẹo đi lại, quán ăn ngon bạn đã ghé qua..." required></textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;">
            Đăng bài ngay
          </button>
        </form>
      </div>
    </div>
  `;

  modal.classList.add("open");

  document.getElementById("btn-close-post-modal")?.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });

  document.getElementById("create-post-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("post-title").value.trim();
    const category = document.getElementById("post-category").value;
    const image = document.getElementById("post-image").value.trim();
    const excerpt = document.getElementById("post-excerpt").value.trim();
    const content = document.getElementById("post-content").value.trim();

    await addCollectionItem("posts", {
      title,
      category,
      image,
      excerpt,
      content,
      authorName: user?.displayName || "Lữ khách",
      authorAvatar: user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80",
      date: new Date().toLocaleDateString("vi-VN"),
      readTime: "5 phút đọc",
      likes: 1,
      commentsCount: 0
    });

    modal.classList.remove("open");
    showToast("Đã đăng bài viết thành công!", "success");
    if (onSuccess) onSuccess();
  });
}
