/**
 * Vietnam Travel, Food & Culture - Hero Slider Module (js/slider.js)
 * Cung cấp slider hình ảnh phong cảnh Việt Nam chất lượng cao,
 * chuyển động mượt mà, tự động đổi slide, hỗ trợ nút bấm và vuốt chạm.
 */

export function initHeroSlider() {
  const slider = document.getElementById("hero-slider");
  if (!slider) return;

  const slides = slider.querySelectorAll(".hero-slide");
  const dotsContainer = document.getElementById("slider-dots");
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");

  if (!slides.length) return;

  let currentIndex = 0;
  let timer = null;
  const slideDuration = 6000; // 6 giây mỗi slide

  // Tạo dots chỉ báo slide
  if (dotsContainer) {
    dotsContainer.innerHTML = Array.from(slides).map((_, i) => `
      <button class="slider-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Slide ${i + 1}">
        <span class="dot-fill"></span>
      </button>
    `).join('');

    dotsContainer.querySelectorAll(".slider-dot").forEach(dot => {
      dot.addEventListener("click", (e) => {
        const idx = parseInt(dot.getAttribute("data-index"), 10);
        goToSlide(idx);
        restartTimer();
      });
    });
  }

  function goToSlide(index) {
    slides[currentIndex]?.classList.remove("active");
    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll(".slider-dot");
      dots[currentIndex]?.classList.remove("active");
    }

    currentIndex = (index + slides.length) % slides.length;

    slides[currentIndex]?.classList.add("active");
    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll(".slider-dot");
      dots[currentIndex]?.classList.add("active");
    }
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startTimer() {
    stopTimer();
    timer = setInterval(nextSlide, slideDuration);
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function restartTimer() {
    startTimer();
  }

  // Nút Prev / Next
  prevBtn?.addEventListener("click", () => {
    prevSlide();
    restartTimer();
  });

  nextBtn?.addEventListener("click", () => {
    nextSlide();
    restartTimer();
  });

  // Tạm dừng khi rê chuột vào hero
  slider.addEventListener("mouseenter", stopTimer);
  slider.addEventListener("mouseleave", startTimer);

  // Điều hướng bằng phím mũi tên
  document.addEventListener("keydown", (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      return;
    }
    if (e.key === "ArrowLeft") {
      prevSlide();
      restartTimer();
    } else if (e.key === "ArrowRight") {
      nextSlide();
      restartTimer();
    }
  });

  // Hỗ trợ cảm ứng vuốt trên điện thoại
  let touchStartX = 0;
  let touchEndX = 0;

  slider.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  slider.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) {
      nextSlide();
      restartTimer();
    } else if (touchEndX - touchStartX > 50) {
      prevSlide();
      restartTimer();
    }
  }, { passive: true });

  // Khởi động chạy tự động
  startTimer();
}
