document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const mobileToggle = document.getElementById("mobileToggle");
  const menuItems = document.querySelectorAll(".menu-item");

  /* =======================
       SET ACTIVE BY HASH
  ======================== */
  function setActive() {
    const hash = window.location.hash || menuItems[0]?.getAttribute("href");

    menuItems.forEach(item => {
      item.classList.toggle("active", item.getAttribute("href") === hash);
    });
  }
  setActive();
  window.addEventListener("hashchange", setActive);



  /* =======================
       MOBILE TOGGLE
  ======================== */
  // tombol hamburger (mobileToggle)
  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      sidebar.classList.toggle("active");
      mobileToggle.classList.toggle("active");
    });
  }

  // tombol sidebarToggle (untuk collapse desktop & mobile toggle fallback)
  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", (e) => {
      e.stopPropagation();

      // jika desktop → collapse
      if (window.innerWidth > 991) {
        sidebar.classList.toggle("collapsed");
      }
      // jika mobile → buka/tutup sidebar
      else {
        sidebar.classList.toggle("active");
      }
    });
  }



  /* =======================
       MENU CLICK HANDLER
  ======================== */
  menuItems.forEach(item => {
    item.addEventListener("click", () => {
      const href = item.getAttribute("href");

      // Update active
      menuItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");

      // Update hash URL
      if (href && href !== "#") {
        window.location.hash = href;
      }

      // Auto close sidebar di mobile
      if (window.innerWidth <= 991) {
        sidebar.classList.remove("active");
        mobileToggle?.classList.remove("active");
      }
    });
  });



  /* =======================
       RESET SAAT DESKTOP
  ======================== */
  window.addEventListener("resize", () => {
    if (window.innerWidth > 991) {
      sidebar.classList.remove("active");
      mobileToggle?.classList.remove("active");
    }
  });
});
