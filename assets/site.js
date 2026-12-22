// Shared site script: theme toggle, latest release version, Plugins and Themes pages.
(function () {
  "use strict";

  var THEME_KEY = "raven-theme";
  var VERSION_KEY = "raven-latest-tag";
  var RAW_BASE = "https://raw.githubusercontent.com/ravenwo/website/main/themes/";

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Color theme toggle. The inline <head> script sets the first value.

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (err) {
      // Storage can be off; the page still switches for this visit.
    }
    var button = $(".theme-toggle");
    if (button) {
      var label = theme === "light" ? "Switch to dark theme" : "Switch to light theme";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    }
  }

  var toggle = $(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      setTheme(current === "light" ? "dark" : "light");
    });
  }

  // Active nav link.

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

  // Latest release tag from GitHub, so the version on the page stays correct.
  // The HTML has the version at build time as the fallback.

  function setVersion(tag) {
    $all("[data-raven-version]").forEach(function (node) {
      node.textContent = tag;
    });
  }

  var versionNodes = $all("[data-raven-version]");
  if (versionNodes.length && window.fetch) {
    var cached = null;
    try {
      cached = sessionStorage.getItem(VERSION_KEY);
    } catch (err) {}
    if (cached) {
      setVersion(cached);
    } else {
      fetch("https://api.github.com/repos/ravenwo/raven/releases/latest", {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then(function (response) {
          return response.ok ? response.json() : null;
        })
        .then(function (release) {
          if (!release || !release.tag_name) return;
          setVersion(release.tag_name);
          try {
            sessionStorage.setItem(VERSION_KEY, release.tag_name);
          } catch (err) {}
        })
        .catch(function () {});
    }
  }

  // Counts from the bundled plugin data, so they match the list.

  var plugins = Array.isArray(window.RAVEN_PLUGINS) ? window.RAVEN_PLUGINS : null;
  var onCount = 0;
  var offCount = 0;
  if (plugins) {
    onCount = plugins.filter(function (plugin) {
      return plugin.default === "On";
    }).length;
    offCount = plugins.length - onCount;
    $all("[data-plugin-count]").forEach(function (node) {
      node.textContent = String(plugins.length);
    });
    $all("[data-plugin-on]").forEach(function (node) {
      node.textContent = String(onCount);
    });
  }

  // Plugins page.

  var pluginRows = $("#plugin-rows");
  if (pluginRows && plugins) {
    var state = { query: "", kind: "all", platform: "all" };
    var countEl = $("#plugin-count");
    var searchEl = $("#plugin-search");
    var kindChips = $all("[data-filter-kind]");
    var platformEl = $("#plugin-platform");
    var platforms = [];
    plugins.forEach(function (plugin) {
      if (platforms.indexOf(plugin.platform) === -1) platforms.push(plugin.platform);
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

    var matches = function (plugin) {
      if (state.kind === "on" && plugin.default !== "On") return false;
      if (state.kind === "off" && plugin.default !== "Off") return false;
      if (state.platform !== "all" && plugin.platform !== state.platform) return false;
      if (!state.query) return true;
      var haystack = (plugin.name + " " + plugin.description + " " + plugin.author + " " + plugin.platform).toLowerCase();
      return haystack.indexOf(state.query) !== -1;
    };

    var renderPlugins = function () {
      var shown = plugins.filter(matches);
      if (!shown.length) {
        pluginRows.innerHTML = '<tr><td class="empty" colspan="5">No plugins match your search.</td></tr>';
      } else {
        pluginRows.innerHTML = shown
          .map(function (plugin) {
            var on = plugin.default === "On";
            return (
              "<tr>" +
              '<td><code class="pname">' + esc(plugin.name) + "</code></td>" +
              '<td class="pstate"><span class="state ' + (on ? "state-on" : "state-off") + '">' + (on ? "On" : "Off") + "</span></td>" +
              '<td class="pplatform">' + esc(plugin.platform) + "</td>" +
              '<td class="pauthor">' + esc(plugin.author) + "</td>" +
              '<td class="pdesc">' + esc(plugin.description) + "</td>" +
              "</tr>"
            );
          })
          .join("");
      }
      if (countEl) {
        countEl.textContent =
          "Showing " + shown.length + " of " + plugins.length + " plugins (" + onCount + " on by default, " + offCount + " off by default)";
      }
    };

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

  // Themes page.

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

  // Theme count and the theme list on the home page, from the same data.

  var themes = Array.isArray(window.RAVEN_THEMES) ? window.RAVEN_THEMES : null;
  if (themes) {
    $all("[data-theme-count]").forEach(function (node) {
      node.textContent = String(themes.length);
    });
    var themeList = $("#theme-list");
    if (themeList) {
      themeList.innerHTML = themes
        .map(function (theme) {
          var c = theme.colors;
          var swatch = "linear-gradient(180deg, " + c.side + " 0 34%, " + c.card + " 34% 67%, " + c.accent + " 67%)";
          return (
            "<li>" +
            '<span class="swatch" style="background: ' + esc(swatch) + '"></span>' +
            '<span class="theme-name">' + esc(theme.name) + "</span>" +
            '<span class="theme-meta">' + esc(theme.mode) + "</span>" +
            "</li>"
          );
        })
        .join("");
    }
  }

  var themeGrid = $("#theme-grid");
  if (themeGrid && themes) {
    themeGrid.innerHTML = window.RAVEN_THEMES.map(function (theme) {
      var url = RAW_BASE + theme.file;
      return (
        '<article class="theme-card">' +
        themePreview(theme) +
        '<div class="theme-body">' +
        '<div class="theme-head"><h3>' + esc(theme.name) + "</h3>" +
        '<span class="theme-badge">' + (theme.mode === "light" ? "light" : "dark") + " · v" + esc(theme.version) + "</span></div>" +
        "<p>" + esc(theme.description) + "</p>" +
        '<span class="byline">by ' + esc(theme.author) + "</span>" +
        '<div class="theme-actions">' +
        '<a class="btn btn-primary btn-sm" href="/themes/' + esc(theme.file) + '" download>Download</a>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-copy-url="' + esc(url) + '">Copy URL</button>' +
        "</div>" +
        "</div>" +
        "</article>"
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
