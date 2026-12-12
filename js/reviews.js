/**
 * Vietnam Travel, Food & Culture - Reviews Module (js/reviews.js)
 * Quản lý đánh giá sao, bình luận và phản hồi từ người dùng cho từng địa điểm / món ăn.
 */

import { getCollectionData, addCollectionItem } from "./data-store.js";
import { getCurrentUser } from "./auth.js";
import { showToast } from "./ui.js";
import { applyTranslations } from "./i18n.js";

/**
 * Hiển thị danh sách đánh giá và form thêm đánh giá
 */
export async function renderReviewsSection(targetType, targetId) {
  const listElem = document.getElementById("reviews-list");
  const formElem = document.getElementById("review-form-wrap");
  if (!listElem) return;

  async function loadReviews() {
    const allReviews = await getCollectionData("reviews");
    const filtered = allReviews.filter(r => r.targetType === targetType && r.targetId === targetId);

    if (filtered.length === 0) {
      listElem.innerHTML = `
        <div style="padding: 1.5rem; text-align: center; color: var(--color-text-muted); background: var(--color-bg); border-radius: var(--radius-md);">
          Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ cảm nhận!
        </div>
      `;
    } else {
      listElem.innerHTML = filtered.map(rev => `
        <div class="review-item">
          <div class="review-header">
            <div class="review-user">
              <img src="${rev.userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}" class="review-avatar" alt="${rev.userName}" />
              <div>
                <strong style="font-size: 0.95rem;">${rev.userName || 'Lữ khách'}</strong>
                <div style="font-size: 0.75rem; color: var(--color-text-muted);">${rev.createdAt || 'Gần đây'}</div>
              </div>
            </div>
            <div class="rating-box" style="font-size: 0.9rem;">
              ${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}
            </div>
          </div>
          <p style="font-size: 0.95rem; line-height: 1.6; color: var(--color-text-main); margin: 0;">
            ${rev.content}
          </p>
        </div>
      `).join('');
    }
    applyTranslations();
  }

  // Khách vãng lai: chỉ xem đánh giá, không có form gửi cảm nhận
  if (formElem && !getCurrentUser()) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    formElem.innerHTML = `
      <p style="margin: 0; font-size: 0.9rem; color: var(--color-text-muted);">
        <a href="/login.html?next=${next}" style="color: var(--color-primary); font-weight: 600;">Đăng nhập</a>
        để gửi cảm nhận và đánh giá của bạn.
      </p>
    `;
  }

  // Render form (chỉ dành cho thành viên đã đăng nhập)
  if (formElem && getCurrentUser()) {
    const user = getCurrentUser();
    let currentRating = 5;

    formElem.innerHTML = `
      <h4 style="font-size: 1.1rem; margin-bottom: 0.75rem;">Gửi cảm nhận & đánh giá của bạn</h4>
      <form id="review-submit-form">
        <div class="form-group" style="margin-bottom: 0.75rem;">
          <label class="form-label" style="font-size: 0.85rem;">Mức độ hài lòng:</label>
          <div id="star-rating-picker" style="font-size: 1.6rem; color: var(--color-accent-gold); cursor: pointer; display: flex; gap: 0.25rem;">
            <span data-star="1">★</span>
            <span data-star="2">★</span>
            <span data-star="3">★</span>
            <span data-star="4">★</span>
            <span data-star="5">★</span>
          </div>
        </div>

        <div class="form-group" style="margin-bottom: 0.75rem;">
          <textarea class="form-control" id="review-content" placeholder="Chia sẻ kinh nghiệm, mẹo nhỏ hoặc cảm xúc của bạn khi trải nghiệm tại đây..." style="min-height: 90px;" required></textarea>
        </div>

        <button type="submit" class="btn btn-primary btn-sm">
          Gửi đánh giá
        </button>
      </form>
    `;

    // Star rating picker logic
    const stars = formElem.querySelectorAll("#star-rating-picker span");
    stars.forEach(star => {
      star.addEventListener("click", () => {
        currentRating = parseInt(star.getAttribute("data-star"), 10);
        stars.forEach((s, idx) => {
          s.innerText = idx < currentRating ? "★" : "☆";
        });
      });
    });

    document.getElementById("review-submit-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!getCurrentUser()) return;
      const content = document.getElementById("review-content").value.trim();

      await addCollectionItem("reviews", {
        targetType,
        targetId,
        userId: user ? user.uid : "guest",
        userName: user ? user.displayName : "Lữ khách ẩn danh",
        userAvatar: user ? user.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80",
        rating: currentRating,
        content,
        createdAt: new Date().toLocaleDateString("vi-VN")
      });

      document.getElementById("review-content").value = "";
      showToast("Cảm ơn bạn đã gửi đánh giá!", "success");
      loadReviews();
    });
  }

  loadReviews();
}
