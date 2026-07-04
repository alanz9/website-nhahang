// ============================================================
// Hương Việt Quán — tương tác trang
// ============================================================

// ---------- Nav đổi nền khi cuộn ----------
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Menu di động (burger) ----------
const burger = document.querySelector('[data-burger]');
const navLinks = document.querySelector('.nav__links');
burger.addEventListener('click', () => {
  burger.classList.toggle('is-open');
  navLinks.classList.toggle('is-open');
});
navLinks.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
  });
});

// ---------- Panel thực đơn trượt ngang ----------
const menuOverlay = document.querySelector('[data-menu-overlay]');
const openMenu = () => {
  menuOverlay.classList.add('is-open');
  menuOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
};
const closeMenu = () => {
  menuOverlay.classList.remove('is-open');
  menuOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};
document.querySelectorAll('[data-open-menu]').forEach(btn => btn.addEventListener('click', openMenu));
document.querySelectorAll('[data-close-menu]').forEach(btn => btn.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// ---------- Hiện dần khi cuộn ----------
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ---------- Đếm số liệu ----------
const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const duration = 1600;
    const start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('vi-VN');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(el => countObserver.observe(el));

// ---------- Video hero: phát khi khách cuộn xuống ----------
const heroVideo = document.querySelector('[data-hero-video]');
if (heroVideo) {
  let started = false;
  const tryPlay = () => heroVideo.play().catch(() => {});

  const startOnScroll = () => {
    if (started) return;
    started = true;
    tryPlay();
    window.removeEventListener('scroll', startOnScroll);
    window.removeEventListener('wheel', startOnScroll);
    window.removeEventListener('touchmove', startOnScroll);
  };
  window.addEventListener('scroll', startOnScroll, { passive: true });
  window.addEventListener('wheel', startOnScroll, { passive: true });
  window.addEventListener('touchmove', startOnScroll, { passive: true });

  // tiết kiệm tài nguyên: tạm dừng khi hero ra khỏi màn hình
  new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!started) return;
      entry.isIntersecting ? tryPlay() : heroVideo.pause();
    });
  }, { threshold: 0.15 }).observe(heroVideo);
}

// ---------- Carousel đánh giá ----------
const track = document.querySelector('[data-slider-track]');
if (track) {
  const cards = track.children.length;
  const dotsWrap = document.querySelector('[data-slider-dots]');
  let index = 0;
  let timer;

  for (let i = 0; i < cards; i++) {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Đánh giá ${i + 1}`);
    dot.addEventListener('click', () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
  }
  const dots = [...dotsWrap.children];

  const goTo = i => {
    index = (i + cards) % cards;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle('is-active', j === index));
  };
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), 5000);
  };
  goTo(0);
  restart();
}

// ---------- Form đặt bàn (demo) ----------
const form = document.querySelector('[data-booking-form]');
if (form) {
  // không cho chọn ngày quá khứ
  const dateInput = form.querySelector('input[name="ngay"]');
  dateInput.min = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const success = form.querySelector('[data-booking-success]');
    success.hidden = false;
    form.querySelector('button[type="submit"]').disabled = true;
    setTimeout(() => {
      form.reset();
      form.querySelector('button[type="submit"]').disabled = false;
    }, 400);
  });
}
