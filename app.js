document.addEventListener("DOMContentLoaded", () => {
  initToastSystem();
  animateCards("#menuGrid");
  observeDynamicChanges();
});

// 1. نظام الإشعارات العائمة (Toast)
function initToastSystem() {
  const toast = document.createElement("div");
  toast.className = "cafe-toast";
  document.body.appendChild(toast);

  let toastTimer;
  window.showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  };

  window.alert = (msg) => window.showToast(msg);
}

// 2. ظهور متدرج للكروت
function animateCards(containerSelector) {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  Array.from(container.children).forEach((card, index) => {
    card.classList.remove("anim-card");
    void card.offsetWidth;
    card.style.animationDelay = `${index * 0.05}s`;
    card.classList.add("anim-card");
  });
}

// 3. مراقبة التحديثات الحية في الصفحة
function observeDynamicChanges() {
  ["#menuGrid", "#ordersList", "#topItemsList"].forEach((selector) => {
    const el = document.querySelector(selector);
    if (!el) return;
    new MutationObserver(() => animateCards(selector)).observe(el, { childList: true });
  });

  const cartCount = document.getElementById("cartCount");
  const cartBar = document.getElementById("cartBar");
  if (cartCount && cartBar) {
    new MutationObserver(() => {
      cartBar.classList.remove("anim-cart-pop");
      void cartBar.offsetWidth;
      cartBar.classList.add("anim-cart-pop");
    }).observe(cartCount, { childList: true, characterData: true, subtree: true });
  }
}

// 4. فتح وقفل الـ 3 شرط والقائمة الجانبية
window.toggleDrawer = () => {
  const btn = document.getElementById("hamburgerBtn");
  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("sideDrawerBackdrop");
  if (!btn || !drawer || !backdrop) return;

  const isArabic = document.documentElement.dir === "rtl";
  drawer.classList.toggle("right-0", isArabic);
  drawer.classList.toggle("left-0", !isArabic);

  const willOpen = drawer.classList.contains("is-closed");
  btn.classList.toggle("is-open", willOpen);
  drawer.classList.toggle("is-closed", !willOpen);
  drawer.classList.toggle("is-open", willOpen);
  backdrop.classList.toggle("hidden", !willOpen);
};
