/**
 * VietExplore AI Travel Assistant Chatbot (js/ai-chat.js)
 * Chuyên tư vấn du lịch Việt Nam:
 * - Điểm đến đẹp phù hợp với giá tiền / ngân sách
 * - Lập lịch trình chi tiết (2N1Đ, 3N2Đ, 4N3Đ...)
 * - Món ăn ngon, đặc sản trứ danh 3 miền
 * - Guardrail nghiêm ngặt: Chỉ giải đáp du lịch/ẩm thực/văn hóa Việt Nam
 */

import { getCurrentUser } from "./auth.js";
import { getCurrentLanguage } from "./i18n.js";
import { showToast } from "./ui.js";

const CHAT_STORAGE_KEY = "vietexplore_ai_chat_history";
const CHAT_OPEN_KEY = "vietexplore_ai_chat_is_open";

// Các gợi ý câu hỏi phổ biến
const QUICK_PROMPTS = [
  { text: "Đi đâu đẹp dưới 2 triệu?" },
  { text: "Lịch trình Đà Nẵng 3N2Đ" },
  { text: "Món ngon đặc sản ở Huế" },
  { text: "Nghỉ dưỡng Phú Quốc cao cấp" },
];

let isGenerating = false;

/**
 * Khởi tạo Chatbot Widget trên trang
 */
export function initAiChatbot() {
  let container = document.getElementById("floating-bottom-tools");
  if (!container) {
    container = document.createElement("div");
    container.id = "floating-bottom-tools";
    container.className = "floating-bottom-tools";
    document.body.appendChild(container);
  }

  let chatWindow = document.getElementById("ai-chat-window");
  if (!chatWindow) {
    chatWindow = document.createElement("div");
    chatWindow.id = "ai-chat-window";
    chatWindow.className = "ai-chat-window";
    chatWindow.style.display = "none";
    
    // Đặt khung chat lên trên control-bar
    container.insertBefore(chatWindow, container.firstChild);
    renderChatWindowContent(chatWindow);
    setupChatbotEvents(chatWindow);
    restoreChatHistory();
  }

  // Gắn sự kiện cho nút trigger ở thanh bar
  const toggleBtn = document.getElementById("btn-toggle-ai-chat");
  if (toggleBtn && !toggleBtn.dataset.hasListener) {
    toggleBtn.dataset.hasListener = "true";
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const currentWin = document.getElementById("ai-chat-window");
      const isHidden = !currentWin || currentWin.style.display === "none";
      toggleChatWindow(isHidden);
    });
  }

  // Khôi phục trạng thái mở nếu trước đó người dùng đang chat
  const wasOpen = sessionStorage.getItem(CHAT_OPEN_KEY) === "true";
  if (wasOpen) {
    toggleChatWindow(true);
  }

  // Lắng nghe sự kiện đăng nhập / đăng xuất để cập nhật ngữ cảnh
  window.addEventListener("app:auth-changed", () => {
    updateChatUserGreeting();
  });
}

/**
 * Render cấu trúc nội dung cho Khung Chat
 */
function renderChatWindowContent(chatWindow) {
  const currentUser = getCurrentUser();
  const userName = currentUser ? (currentUser.displayName || currentUser.email?.split("@")[0] || "Thành viên") : "";

  chatWindow.innerHTML = `
    <!-- Header -->
    <div class="ai-chat-header">
      <div class="ai-chat-header-info">
        <div class="ai-avatar-wrapper">
          <span class="ai-avatar-text">AI</span>
          <span class="ai-avatar-badge-dot"></span>
        </div>
        <div class="ai-header-text">
          <div class="ai-header-title-row">
            <h4 class="ai-title">VietExplore AI</h4>
            <span class="ai-status-pill">Trực tuyến</span>
          </div>
          <p class="ai-subtitle">Trợ lý du lịch & ẩm thực 63 tỉnh thành</p>
        </div>
      </div>
      <div class="ai-header-actions">
        <button class="ai-action-btn" id="btn-reset-ai-chat" title="Làm mới cuộc trò chuyện" aria-label="Làm mới">
          Làm mới
        </button>
        <button class="ai-action-btn" id="btn-close-ai-chat" title="Thu nhỏ khung chat" aria-label="Đóng">
          Đóng
        </button>
      </div>
    </div>

    <!-- Scope Focus Banner -->
    <div class="ai-scope-banner">
      <div class="ai-scope-tag">
        <span>Tư vấn điểm đến theo ngân sách, lịch trình và món ăn đặc sản</span>
      </div>
    </div>

    <!-- Messages Body -->
    <div class="ai-chat-messages" id="ai-chat-messages">
      <!-- Tin nhắn chào mừng -->
      <div class="ai-message ai-message-assistant" id="ai-welcome-message">
        <div class="ai-bubble">
          <p id="ai-welcome-text">${getWelcomeMessageText(userName)}</p>
        </div>
      </div>

      <!-- Quick Suggestion Chips -->
      <div class="ai-quick-suggestions" id="ai-quick-suggestions">
        <div class="ai-suggestions-label">Gợi ý câu hỏi nhanh:</div>
        <div class="ai-chips-container">
          ${QUICK_PROMPTS.map(p => `
            <button class="ai-prompt-chip" data-prompt="${p.text}">
              ${p.text}
            </button>
          `).join("")}
        </div>
      </div>
    </div>

    <!-- Input Footer -->
    <div class="ai-chat-footer">
      <form class="ai-chat-input-form" id="ai-chat-form">
        <input 
          type="text" 
          id="ai-chat-input" 
          class="ai-chat-input" 
          placeholder="Hỏi về điểm đến, giá tiền, lịch trình, món ngon..." 
          autocomplete="off"
          maxlength="400"
        />
        <button type="submit" class="ai-send-btn" id="btn-send-chat" aria-label="Gửi tin nhắn">
          Gửi
        </button>
      </form>
      <div class="ai-chat-disclaimer">
        Trợ lý chỉ trả lời thông tin về du lịch, ẩm thực và văn hóa Việt Nam.
      </div>
    </div>
  `;
}

/**
 * Tạo nội dung câu chào mừng cá nhân hóa theo người dùng
 */
function getWelcomeMessageText(userName) {
  if (userName) {
    return `Xin chào <strong>${escapeHtml(userName)}</strong>!<br><br>
Tôi là <strong>VietExplore AI</strong> - Trợ lý du lịch ảo của bạn.<br>
Bạn đang chuẩn bị chuyến đi với ngân sách bao nhiêu? Tôi có thể hỗ trợ bạn:
<br>- <strong>Gợi ý điểm đến đẹp</strong> phù hợp túi tiền và sở thích
<br>- <strong>Lập lịch trình chi tiết</strong> sáng, trưa, chiều, tối
<br>- <strong>Món ngon đặc sản</strong> nức tiếng và địa chỉ chuẩn vị!`;
  }
  return `Xin chào bạn!<br><br>
Tôi là <strong>VietExplore AI</strong> - Trợ lý du lịch Việt Nam.<br>
Tôi có thể hỗ trợ bạn:
<br>- <strong>Tìm điểm đến đẹp</strong> theo mức giá tiền (tiết kiệm, vừa phải, cao cấp)
<br>- <strong>Lập lịch trình du lịch</strong> từng ngày tối ưu cung đường
<br>- <strong>Tư vấn món ngon đặc sản</strong> không thể bỏ lỡ tại 63 tỉnh thành!`;
}

/**
 * Cập nhật câu chào khi trạng thái đăng nhập thay đổi
 */
function updateChatUserGreeting() {
  const user = getCurrentUser();
  const userName = user ? (user.displayName || user.email?.split("@")[0] || "Thành viên") : "";
  const welcomeEl = document.getElementById("ai-welcome-text");
  if (welcomeEl) {
    welcomeEl.innerHTML = getWelcomeMessageText(userName);
  }
}

/**
 * Gắn các sự kiện cho chatbot
 */
function setupChatbotEvents(chatWindow) {
  const closeBtn = chatWindow.querySelector("#btn-close-ai-chat");
  const resetBtn = chatWindow.querySelector("#btn-reset-ai-chat");
  const chatForm = chatWindow.querySelector("#ai-chat-form");
  const inputEl = chatWindow.querySelector("#ai-chat-input");
  const suggestionsContainer = chatWindow.querySelector("#ai-quick-suggestions");

  // Đóng khung chat
  closeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleChatWindow(false);
  });

  // Reset cuộc trò chuyện
  resetBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (confirm("Bạn có muốn xóa cuộc trò chuyện này và bắt đầu lại không?")) {
      clearChatHistory();
      showToast("Đã làm mới cuộc trò chuyện với AI", "info");
    }
  });

  // Submit form chat
  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text || isGenerating) return;
    sendMessage(text);
    inputEl.value = "";
  });

  // Click vào gợi ý nhanh
  suggestionsContainer?.addEventListener("click", (e) => {
    const chip = e.target.closest(".ai-prompt-chip");
    if (chip) {
      const prompt = chip.getAttribute("data-prompt");
      if (prompt && !isGenerating) {
        sendMessage(prompt);
      }
    }
  });
}

/**
 * Đóng hoặc mở khung chat
 */
export function toggleChatWindow(show) {
  const chatWindow = document.getElementById("ai-chat-window");
  const toggleBtn = document.getElementById("btn-toggle-ai-chat");
  const inputEl = document.getElementById("ai-chat-input");

  if (!chatWindow) return;

  if (show) {
    chatWindow.style.display = "flex";
    toggleBtn?.classList.add("active");
    sessionStorage.setItem(CHAT_OPEN_KEY, "true");
    scrollToBottom();
    setTimeout(() => {
      inputEl?.focus();
    }, 150);
  } else {
    chatWindow.style.display = "none";
    toggleBtn?.classList.remove("active");
    sessionStorage.setItem(CHAT_OPEN_KEY, "false");
  }
}

/**
 * Gửi tin nhắn đến server và nhận phản hồi từ AI
 */
async function sendMessage(userText) {
  if (!userText.trim()) return;
  isGenerating = true;

  // 1. Thêm tin nhắn User vào giao diện
  appendMessageToUI("user", userText);
  saveMessageToStorage("user", userText);

  // Ẩn thanh gợi ý nhanh sau khi hỏi câu đầu tiên
  const suggestions = document.getElementById("ai-quick-suggestions");
  if (suggestions) {
    suggestions.style.display = "none";
  }

  // 2. Hiển thị bóng chat đang tải (Typing indicator)
  const typingEl = appendTypingIndicator();
  scrollToBottom();

  try {
    const history = getChatHistory();
    const currentUser = getCurrentUser();

    const userContext = {
      isLoggedIn: !!currentUser,
      displayName: currentUser?.displayName || "",
      email: currentUser?.email || "",
      currentPageTitle: document.title,
      currentPath: window.location.pathname,
      // Ngôn ngữ đang chọn trên website → AI trả lời bằng đúng ngôn ngữ đó
      language: getCurrentLanguage()
    };

    // Gửi request lên server
    const response = await fetch("/api/ai-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: history.map(h => ({
          role: h.role === "user" ? "user" : "model",
          text: h.text
        })),
        userContext
      })
    });

    // Xóa typing indicator
    typingEl?.remove();

    if (!response.ok) {
      let errMsg = `Máy chủ trả về lỗi (${response.status}).`;
      try {
        const errData = await response.json();
        if (errData?.error) errMsg = errData.error;
      } catch (_) {}
      appendMessageToUI("assistant", errMsg);
      return;
    }

    const data = await response.json();
    const replyText = data.reply || "Xin lỗi bạn, tôi chưa nhận diện được yêu cầu. Bạn có thể hỏi lại về địa điểm, ngân sách hoặc lịch trình du lịch không?";

    // 3. Thêm tin nhắn AI vào giao diện
    appendMessageToUI("assistant", replyText);
    saveMessageToStorage("assistant", replyText);

  } catch (error) {
    console.error("Lỗi khi kết nối Chatbot AI:", error);
    typingEl?.remove();
    const errorReply = `Không thể kết nối tới dịch vụ AI lúc này. Bạn có thể thử lại sau hoặc khám phá trực tiếp tại [Khám Phá Điểm Đến](/destinations.html) và [Lập Lịch Trình](/itinerary.html).`;
    appendMessageToUI("assistant", errorReply);
  } finally {
    isGenerating = false;
    scrollToBottom();
  }
}

/**
 * Thêm tin nhắn vào giao diện
 */
function appendMessageToUI(role, rawText) {
  const container = document.getElementById("ai-chat-messages");
  if (!container) return;

  const msgDiv = document.createElement("div");
  msgDiv.className = `ai-message ai-message-${role}`;

  const bubble = document.createElement("div");
  bubble.className = "ai-bubble";
  // Nội dung hội thoại (người dùng gõ / AI trả lời) giữ nguyên, bộ dịch giao diện không can thiệp
  bubble.setAttribute("data-no-translate", "");

  if (role === "assistant") {
    bubble.innerHTML = formatMarkdown(rawText);
  } else {
    bubble.textContent = rawText;
  }

  msgDiv.appendChild(bubble);
  container.appendChild(msgDiv);
  scrollToBottom();
}

/**
 * Hiển thị hiệu ứng AI đang soạn câu trả lời
 */
function appendTypingIndicator() {
  const container = document.getElementById("ai-chat-messages");
  if (!container) return null;

  const typingDiv = document.createElement("div");
  typingDiv.className = "ai-message ai-message-assistant ai-typing-row";
  typingDiv.id = "ai-typing-indicator";

  typingDiv.innerHTML = `
    <div class="ai-bubble ai-typing-bubble">
      <div class="ai-typing-dots">
        <span></span><span></span><span></span>
      </div>
      <span class="ai-typing-label">VietExplore AI đang tư vấn...</span>
    </div>
  `;

  container.appendChild(typingDiv);
  return typingDiv;
}

/**
 * Cuộn khung chat xuống đáy mượt mà
 */
function scrollToBottom() {
  const container = document.getElementById("ai-chat-messages");
  if (container) {
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth"
    });
  }
}

/**
 * Quản lý Session Storage cho lịch sử chat
 */
function getChatHistory() {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveMessageToStorage(role, text) {
  try {
    const history = getChatHistory();
    history.push({ role, text, timestamp: Date.now() });
    sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn("Could not save chat history:", e);
  }
}

function clearChatHistory() {
  try {
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
    const container = document.getElementById("ai-chat-messages");
    if (container) {
      const currentUser = getCurrentUser();
      const userName = currentUser ? (currentUser.displayName || currentUser.email?.split("@")[0] || "Thành viên") : "";

      container.innerHTML = `
        <div class="ai-message ai-message-assistant" id="ai-welcome-message">
          <div class="ai-bubble">
            <p id="ai-welcome-text">${getWelcomeMessageText(userName)}</p>
          </div>
        </div>
        <div class="ai-quick-suggestions" id="ai-quick-suggestions">
          <div class="ai-suggestions-label">Gợi ý câu hỏi nhanh:</div>
          <div class="ai-chips-container">
            ${QUICK_PROMPTS.map(p => `
              <button class="ai-prompt-chip" data-prompt="${p.text}">
                ${p.text}
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }
  } catch (e) {
    console.warn("Could not clear chat history:", e);
  }
}

function restoreChatHistory() {
  const history = getChatHistory();
  if (!history || history.length === 0) return;

  const container = document.getElementById("ai-chat-messages");
  const suggestions = document.getElementById("ai-quick-suggestions");
  if (suggestions && history.length > 0) {
    suggestions.style.display = "none";
  }

  history.forEach(item => {
    appendMessageToUI(item.role, item.text);
  });
}

/**
 * Định dạng Markdown cơ bản
 */
function formatMarkdown(text) {
  if (!text) return "";
  let html = escapeHtml(text);

  // In đậm: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // In nghiêng: *text*
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");

  // Markdown links: [Title](URL)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="ai-chat-link" target="_self">$1</a>');

  // Bullet points: - item hoặc • item
  html = html.replace(/^[•\-]\s+(.*)$/gm, '<li class="ai-chat-bullet">$1</li>');

  // Gói <li> thành <ul>
  html = html.replace(/((?:<li class="ai-chat-bullet">.*?<\/li>\s*)+)/gs, '<ul class="ai-chat-list">$1</ul>');

  // Ngắt dòng
  html = html.replace(/\n\n/g, "<br><br>");
  html = html.replace(/\n/g, "<br>");

  return html;
}

function escapeHtml(str) {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
