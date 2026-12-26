(function () {
  var root = document.documentElement;
  var toggles = document.querySelectorAll("[data-theme-toggle]");

  function syncButtons() {
    var isDark = root.getAttribute("data-theme") === "dark";
    toggles.forEach(function (btn) {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute("title", isDark ? "切换到浅色主题" : "切换到深色主题");
    });
  }

  function setTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("ob-theme", theme);
    } catch (e) {}
    syncButtons();
  }

  toggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  });

  syncButtons();

  var backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    var updateBackToTop = function () {
      backToTop.style.display = window.scrollY > 420 ? "flex" : "none";
    };
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
