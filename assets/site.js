// Shared site script: theme toggle, active nav link, Plugins and Themes pages.
(function () {
  "use strict";

  var THEME_KEY = "raven-theme";
  var RAW_BASE = "https://raw.githubusercontent.com/ravenwo/website/main/themes/";

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  // Theme toggle

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      // Storage can be off; the page still switches for this visit.
    }
    var button = $(".theme-toggle");
    if (button) {
      button.setAttribute(
        "aria-label",
        theme === "light" ? "Switch to dark theme" : "Switch to light theme"
      );
      button.setAttribute("title", theme === "light" ? "Dark theme" : "Light theme");
    }
  }

  var toggle = $(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      setTheme(current === "light" ? "dark" : "light");
    });
  }

  // Active nav link

  var path = window.location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  if (path.length > 1) {
    path = path.replace(/\/$/, "");
  }
  var here = path === "/" ? "home" : path.replace(/^\//, "");
  $all(".site-nav a[data-nav]").forEach(function (link) {
    if (link.getAttribute("data-nav") === here) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });

  // Plugins page

  var pluginGrid = $("#plugin-grid");
  if (pluginGrid && Array.isArray(window.RAVEN_PLUGINS)) {
    var plugins = window.RAVEN_PLUGINS;
    var state = { query: "", kind: "all", platform: "all" };
    var countEl = $("#plugin-count");
    var searchEl = $("#plugin-search");
    var kindChips = $all("[data-filter-kind]");
    var platformEl = $("#plugin-platform");

    var platforms = [];
    plugins.forEach(function (plugin) {
      if (platforms.indexOf(plugin.platform) === -1) {
        platforms.push(plugin.platform);
      }
    });
    platforms.sort();
    if (platformEl) {
      platforms.forEach(function (platform) {
        var option = document.createElement("option");
        option.value = platform;
        option.textContent = platform;
        platformEl.appendChild(option);
      });
    }

    function matches(plugin) {
      if (state.kind === "on" && plugin.default !== "On") return false;
      if (state.kind === "off" && plugin.default !== "Off") return false;
      if (state.platform !== "all" && plugin.platform !== state.platform) return false;
      if (!state.query) return true;
      var haystack = (plugin.name + " " + plugin.description + " " + plugin.author + " " + plugin.platform).toLowerCase();
      return haystack.indexOf(state.query) !== -1;
    }

    function renderPlugins() {
      var shown = plugins.filter(matches);
      var total = plugins.length;
      var html = shown
        .map(function (plugin) {
          var on = plugin.default === "On";
          return (
            '<article class="plugin-card">' +
            '<div class="plugin-top">' +
            '<code class="plugin-name">' + esc(plugin.name) + "</code>" +
            '<span class="badge ' + (on ? "badge-on" : "badge-off") + '">' + (on ? "On by default" : "Off by default") + "</span>" +
            "</div>" +
            '<p class="plugin-desc">' + esc(plugin.description) + "</p>" +
            '<div class="plugin-meta">' +
            '<span class="badge">' + esc(plugin.platform) + "</span>" +
            '<span class="plugin-author">by ' + esc(plugin.author) + "</span>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
      if (!shown.length) {
        html = '<div class="empty">No plugins match your search. Try another word or filter.</div>';
      }
      pluginGrid.innerHTML = html;
      if (countEl) {
        countEl.textContent =
          "Showing " + shown.length + " of " + total + " bundled plugins";
      }
    }

    if (searchEl) {
      searchEl.addEventListener("input", function () {
        state.query = searchEl.value.trim().toLowerCase();
        renderPlugins();
      });
    }
    kindChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.kind = chip.getAttribute("data-filter-kind");
        kindChips.forEach(function (other) {
          other.classList.toggle("is-active", other === chip);
          other.setAttribute("aria-pressed", other === chip ? "true" : "false");
        });
        renderPlugins();
      });
    });
    if (platformEl) {
      platformEl.addEventListener("change", function () {
        state.platform = platformEl.value;
        renderPlugins();
      });
    }
    renderPlugins();
  }

  // Themes

  function themePreview(theme) {
    var c = theme.colors;
    return (
      '<div class="theme-preview" style="background:' + esc(c.bg) + '" aria-hidden="true">' +
      '<div class="tp-side" style="background:' + esc(c.side) + '">' +
      '<span class="tp-dot" style="background:' + esc(c.accent) + '"></span>' +
      '<span class="tp-bar" style="background:' + esc(c.muted) + '"></span>' +
      '<span class="tp-bar short" style="background:' + esc(c.muted) + '"></span>' +
      '<span class="tp-bar" style="background:' + esc(c.muted) + '"></span>' +
      "</div>" +
      '<div class="tp-main" style="background:' + esc(c.card) + '">' +
      '<span class="tp-title" style="background:' + esc(c.text) + '"></span>' +
      '<span class="tp-bubble" style="background:' + esc(c.side) + '"></span>' +
      '<span class="tp-bubble second" style="background:' + esc(c.accent) + '"></span>' +
      '<span class="tp-button" style="background:' + esc(c.accent) + '"></span>' +
      "</div>" +
      "</div>"
    );
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  var themeGrid = $("#theme-grid");
  if (themeGrid && Array.isArray(window.RAVEN_THEMES)) {
    themeGrid.innerHTML = window.RAVEN_THEMES.map(function (theme) {
      var url = RAW_BASE + theme.file;
      return (
        '<article class="theme-card">' +
        themePreview(theme) +
        '<div class="theme-body">' +
        '<div class="theme-title-row">' +
        "<h3>" + esc(theme.name) + "</h3>" +
        '<span class="badge">' + (theme.mode === "light" ? "Light" : "Dark") + " · v" + esc(theme.version) + "</span>" +
        "</div>" +
        "<p>" + esc(theme.description) + "</p>" +
        '<span class="theme-byline">by ' + esc(theme.author) + "</span>" +
        '<div class="theme-actions">' +
        '<a class="btn btn-primary btn-sm" href="/themes/' + esc(theme.file) + '" download>Download</a>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-copy-url="' + esc(url) + '">Copy URL</button>' +
        "</div>" +
        "</div>" +
        "</article>"
      );
    }).join("");
  }

  var themeTeaser = $("#theme-teaser");
  if (themeTeaser && Array.isArray(window.RAVEN_THEMES)) {
    themeTeaser.innerHTML = window.RAVEN_THEMES.map(function (theme) {
      return (
        '<a class="card-link" href="/themes">' +
        '<article class="theme-card">' +
        themePreview(theme) +
        '<div class="theme-body">' +
        '<div class="theme-title-row">' +
        "<h3>" + esc(theme.name) + "</h3>" +
        '<span class="badge">' + (theme.mode === "light" ? "Light" : "Dark") + "</span>" +
        "</div>" +
        "<p>" + esc(theme.description) + "</p>" +
        "</div>" +
        "</article>" +
        "</a>"
      );
    }).join("");
  }

  $all("[data-copy-url]").forEach(function (button) {
    button.addEventListener("click", function () {
      var url = button.getAttribute("data-copy-url");
      var label = button.textContent;
      copyText(url).then(
        function () {
          button.textContent = "Copied";
          window.setTimeout(function () {
            button.textContent = label;
          }, 1600);
        },
        function () {
          window.prompt("Copy this theme URL:", url);
        }
      );
    });
  });
})();
