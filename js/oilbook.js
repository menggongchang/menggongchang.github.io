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

  /* ---------- reader tuner: font family & size ---------- */
  var readerFont = "sans";
  var readerScale = 1;
  try {
    var storedFont = localStorage.getItem("ob-reader-font");
    if (storedFont === "serif" || storedFont === "sans") readerFont = storedFont;
    var storedScale = parseFloat(localStorage.getItem("ob-reader-scale"));
    if (storedScale >= 0.8 && storedScale <= 1.3) readerScale = storedScale;
  } catch (e) {}

  var fontButtons = document.querySelectorAll("[data-reader-font]");
  var scaleRange = document.querySelector("[data-reader-scale]");
  var scaleValue = document.querySelector("[data-reader-scale-value]");

  function applyReaderSettings() {
    root.style.setProperty(
      "--reader-font",
      readerFont === "serif" ? "var(--serif)" : "var(--sans)"
    );
    root.style.setProperty("--reader-scale", readerScale);
    fontButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-reader-font") === readerFont;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (scaleRange) scaleRange.value = String(readerScale);
    if (scaleValue) scaleValue.textContent = Math.round(readerScale * 100) + "%";
  }

  fontButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      readerFont = btn.getAttribute("data-reader-font");
      try {
        localStorage.setItem("ob-reader-font", readerFont);
      } catch (e) {}
      applyReaderSettings();
    });
  });

  if (scaleRange) {
    scaleRange.addEventListener("input", function () {
      readerScale = parseFloat(scaleRange.value) || 1;
      try {
        localStorage.setItem("ob-reader-scale", String(readerScale));
      } catch (e) {}
      applyReaderSettings();
    });
  }

  var tuner = document.querySelector(".ob-tuner");
  var tunerTrigger = document.querySelector("[data-tuner-toggle]");
  var tunerPanel = document.querySelector("[data-tuner-panel]");
  if (tuner && tunerTrigger && tunerPanel) {
    var closeTuner = function () {
      tunerPanel.hidden = true;
      tunerTrigger.setAttribute("aria-expanded", "false");
    };
    tunerTrigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var willOpen = tunerPanel.hidden;
      tunerPanel.hidden = !willOpen;
      tunerTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
    document.addEventListener("click", function (event) {
      if (!tunerPanel.hidden && !event.target.closest(".ob-tuner")) {
        closeTuner();
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeTuner();
    });
  }

  applyReaderSettings();

  /* ---------- sticky article TOC active state ---------- */
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll(".ob-toc-list a[href^='#']")
  );
  if (tocLinks.length) {
    var linkMap = {};
    tocLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      try {
        id = decodeURIComponent(id);
      } catch (e) {}
      link.setAttribute("data-toc-target", id);
      if (!linkMap[id]) linkMap[id] = [];
      linkMap[id].push(link);
    });
    var headings = Array.prototype.slice
      .call(
        document.querySelectorAll(
          ".ob-prose h1[id], .ob-prose h2[id], .ob-prose h3[id], .ob-prose h4[id]"
        )
      )
      .filter(function (heading) {
        return Boolean(linkMap[heading.id]);
      });

    if (headings.length) {
      var tocTicking = false;
      var updateTocActive = function () {
        var activeId = null;
        headings.forEach(function (heading) {
          if (heading.getBoundingClientRect().top <= 140) {
            activeId = heading.id;
          }
        });
        tocLinks.forEach(function (link) {
          link.classList.toggle(
            "is-active",
            link.getAttribute("data-toc-target") === activeId
          );
        });
        tocTicking = false;
      };
      window.addEventListener(
        "scroll",
        function () {
          if (!tocTicking) {
            tocTicking = true;
            window.requestAnimationFrame(updateTocActive);
          }
        },
        { passive: true }
      );
      window.addEventListener("resize", updateTocActive);
      updateTocActive();
    }
  }

  /* ---------- inline links with favicon badges ---------- */
  var prose = document.querySelector(".ob-prose");
  if (prose) {
    var siteMark = "/icons/site-mark.svg";
    var fallbackIcon = "/icons/link.svg";
    var localFavicons = {
      "github.com": "/favicons/github.com.png",
      "www.github.com": "/favicons/github.com.png",
      "jianshu.com": "/favicons/www.jianshu.com.ico",
      "www.jianshu.com": "/favicons/www.jianshu.com.ico"
    };

    prose.querySelectorAll("a[href]").forEach(function (link) {
      if (link.classList.contains("ob-link-enhanced")) return;
      if (link.classList.contains("headerlink")) return;
      if (link.closest("pre")) return;
      if (link.querySelector("img")) return;
      var href = link.getAttribute("href");
      if (
        !href ||
        href.charAt(0) === "#" ||
        href.indexOf("mailto:") === 0 ||
        href.indexOf("javascript:") === 0
      ) {
        return;
      }

      var url;
      try {
        url = new URL(href, window.location.href);
      } catch (e) {
        return;
      }
      var isExternal = url.origin !== window.location.origin;
      var host = url.hostname;
      var bareHost = host.replace(/^www\./, "");
      var iconSrc = isExternal
        ? localFavicons[host] ||
          localFavicons[bareHost] ||
          "https://icons.duckduckgo.com/ip3/" +
            encodeURIComponent(host) +
            ".ico"
        : siteMark;

      if (isExternal) {
        if (!link.getAttribute("target")) link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }

      var badge = document.createElement("span");
      badge.className = "ob-link-favicon";
      badge.setAttribute("aria-hidden", "true");
      var img = document.createElement("img");
      img.src = iconSrc;
      img.alt = "";
      img.width = 14;
      img.height = 14;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () {
        if (img.getAttribute("data-fallback")) return;
        img.setAttribute("data-fallback", "1");
        img.src = fallbackIcon;
      });
      badge.appendChild(img);
      link.insertBefore(badge, link.firstChild);
      link.classList.add("ob-link-enhanced");
    });
  }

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
