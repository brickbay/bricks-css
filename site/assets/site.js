/* bricks-css docs site behavior. No dependencies, no network requests. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  var THEME_KEY = "bb-site-theme";
  var MODE_KEY = "bb-site-mode";
  var THEMES = [
    "bricks", "shadcn", "material", "bootstrap",
    "between", "botanical", "brutalist", "terminal", "pastel", "newspaper"
  ];
  var MODES = ["system", "light", "dark"];

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }
  function safeSet(key, value) {
    try {
      if (value === null || value === undefined) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (err) { /* storage unavailable: ignore */ }
  }
  function toArray(list) {
    return Array.prototype.slice.call(list);
  }

  /* --------------------------------------------------- theme and color mode */

  function currentTheme() {
    var value = root.getAttribute("data-bb-theme");
    return THEMES.indexOf(value) >= 0 ? value : "bricks";
  }
  function currentMode() {
    var value = root.getAttribute("data-bb-mode");
    return MODES.indexOf(value) >= 0 ? value : "system";
  }
  function syncThemeControls() {
    var theme = currentTheme();
    var mode = currentMode();
    doc.querySelectorAll("[data-theme-select]").forEach(function (select) {
      select.value = theme;
    });
    doc.querySelectorAll("[data-theme-set]").forEach(function (button) {
      var on = button.getAttribute("data-theme-set") === theme;
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    doc.querySelectorAll("[data-mode-set]").forEach(function (button) {
      var on = button.getAttribute("data-mode-set") === mode;
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function withThemeSwitch(change) {
    root.classList.add("bb-theme-switching");
    change();
    syncThemeControls();
    var clear = function () {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          root.classList.remove("bb-theme-switching");
        });
      });
    };
    clear();
  }
  function applyTheme(theme) {
    if (THEMES.indexOf(theme) < 0) theme = "bricks";
    withThemeSwitch(function () {
      root.setAttribute("data-bb-theme", theme);
      safeSet(THEME_KEY, theme);
    });
  }
  function applyMode(mode) {
    if (MODES.indexOf(mode) < 0) mode = "system";
    withThemeSwitch(function () {
      if (mode === "system") root.removeAttribute("data-bb-mode");
      else root.setAttribute("data-bb-mode", mode);
      safeSet(MODE_KEY, mode);
    });
  }
  function preloadThemeFonts() {
    if (!doc.fonts || !doc.fonts.load) return;
    ["Fraunces", "Manrope", "IBM Plex Mono", "Cormorant Garamond", "Karla",
      "Archivo Black", "Space Grotesk", "Space Mono", "Nunito", "Playfair Display", "Lora"
    ].forEach(function (family) {
      try { doc.fonts.load('16px "' + family + '"'); } catch (err) { /* ignore */ }
    });
  }
  function initTheme() {
    preloadThemeFonts();
    var storedTheme = safeGet(THEME_KEY);
    if (storedTheme && THEMES.indexOf(storedTheme) >= 0) root.setAttribute("data-bb-theme", storedTheme);
    var storedMode = safeGet(MODE_KEY);
    if (storedMode === "light" || storedMode === "dark") root.setAttribute("data-bb-mode", storedMode);
    else if (storedMode === "system") root.removeAttribute("data-bb-mode");
    syncThemeControls();
  }

  doc.addEventListener("change", function (event) {
    var select = event.target.closest ? event.target.closest("[data-theme-select]") : null;
    if (select) applyTheme(select.value);
  });
  doc.addEventListener("click", function (event) {
    if (!event.target.closest) return;
    var themeButton = event.target.closest("[data-theme-set]");
    if (themeButton) {
      applyTheme(themeButton.getAttribute("data-theme-set"));
      return;
    }
    var modeButton = event.target.closest("[data-mode-set]");
    if (modeButton) applyMode(modeButton.getAttribute("data-mode-set"));
  });

  /* --------------------------------------------------------------- copying */

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var area = doc.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        area.style.opacity = "0";
        doc.body.appendChild(area);
        area.select();
        var ok = doc.execCommand("copy");
        doc.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }
  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function flash(el, label, doneLabel) {
    if (!el) return;
    if (!el.dataset.originalLabel) el.dataset.originalLabel = el.textContent;
    el.textContent = label;
    el.classList.add("is-copied");
    window.setTimeout(function () {
      el.textContent = el.dataset.originalLabel || "";
      el.classList.remove("is-copied");
    }, 1400);
    if (doneLabel) el.setAttribute("data-copied", doneLabel);
  }

  function initCopyButtons() {
    doc.addEventListener("click", function (event) {
      if (!event.target.closest) return;

      var codeButton = event.target.closest(".code .copy");
      if (codeButton) {
        var block = codeButton.closest(".code");
        var pre = block ? block.querySelector("pre") : null;
        if (pre) {
          var text = (pre.innerText || pre.textContent || "").replace(/\s+$/, "");
          copyText(text).then(function () { flash(codeButton, "copied"); }, function () { flash(codeButton, "copy failed"); });
        }
        return;
      }

      var swatch = event.target.closest("[data-copy-var]");
      if (swatch) {
        var name = swatch.getAttribute("data-copy-var");
        var state = swatch.querySelector(".sw-state");
        copyText("var(" + name + ")").then(function () {
          swatch.classList.add("is-copied");
          if (state) flash(state, "copied", "var(" + name + ")");
          window.setTimeout(function () { swatch.classList.remove("is-copied"); }, 1400);
        }, function () {
          if (state) flash(state, "copy failed");
        });
        return;
      }

      var plain = event.target.closest("[data-copy]");
      if (plain) {
        copyText(plain.getAttribute("data-copy") || "").then(function () { flash(plain, "copied"); }, function () { flash(plain, "copy failed"); });
      }
    });
  }

  /* ----------------------------------------------------------- mobile menu */

  function initMobileNav() {
    var menuButton = doc.querySelector(".menu-btn");
    var sidebar = doc.getElementById("sidebar");
    if (!menuButton) return;
    function setOpen(open) {
      doc.body.classList.toggle("nav-open", open);
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    }
    menuButton.addEventListener("click", function () {
      setOpen(!doc.body.classList.contains("nav-open"));
    });
    if (sidebar) {
      sidebar.addEventListener("click", function (event) {
        if (event.target.closest && event.target.closest("a") && window.matchMedia("(max-width: 900px)").matches) setOpen(false);
      });
    }
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && doc.body.classList.contains("nav-open")) {
        setOpen(false);
        menuButton.focus();
      }
    });
  }

  /* --------------------------------------------------- sidebar active link */

  function normalizePath(pathname) {
    var clean = pathname.replace(/index\.html$/, "");
    if (clean.length > 1 && clean.charAt(clean.length - 1) === "/") clean = clean.slice(0, -1);
    return clean;
  }
  function initSidebarActive() {
    if (!window.location) return;
    var here = normalizePath(window.location.pathname);
    doc.querySelectorAll(".sidebar a[href]").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      var url;
      try { url = new URL(href, window.location.href); } catch (err) { return; }
      if (url.origin !== window.location.origin) return;
      if (normalizePath(url.pathname) === here) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ----------------------------------------------------- component filter */

  function initComponentFilter() {
    var input = doc.querySelector("[data-component-filter]");
    if (!input) return;
    var links = toArray(doc.querySelectorAll(".sidebar a[data-comp]"));
    var sections = toArray(doc.querySelectorAll("section[data-comp]"));
    var groups = toArray(doc.querySelectorAll(".sidebar .nav-group")).filter(function (group) {
      return Boolean(group.querySelector("a[data-comp]"));
    });
    var empty = doc.querySelector("[data-filter-empty]");
    function apply() {
      var query = input.value.trim().toLowerCase();
      var visible = 0;
      links.forEach(function (link) {
        var name = (link.getAttribute("data-comp") || "").toLowerCase();
        var match = !query || name.indexOf(query) !== -1;
        link.hidden = !match;
        if (match) visible += 1;
      });
      groups.forEach(function (group) {
        var any = toArray(group.querySelectorAll("a[data-comp]")).some(function (link) { return !link.hidden; });
        group.hidden = !any;
      });
      sections.forEach(function (section) {
        var name = (section.getAttribute("data-comp") || "").toLowerCase();
        section.classList.toggle("is-hidden", Boolean(query) && name.indexOf(query) === -1);
      });
      if (empty) empty.hidden = visible !== 0;
    }
    input.addEventListener("input", apply);
    apply();
  }

  /* ----------------------------------------------------- color customizer */

  function initCustomizer() {
    var container = doc.querySelector("[data-customizer]");
    if (!container) return;
    var controls = toArray(container.querySelectorAll("[data-css-var]"));
    var output = container.querySelector("[data-custom-css]");

    function readValue(el) {
      var unit = el.getAttribute("data-unit") || "";
      return String(el.value) + unit;
    }
    function defaultValue(el) {
      return (el.getAttribute("data-default") || "") + (el.getAttribute("data-unit") || "");
    }
    function update() {
      var lines = [];
      controls.forEach(function (el) {
        var name = el.getAttribute("data-css-var");
        var value = readValue(el);
        if (value === defaultValue(el)) {
          root.style.removeProperty(name);
        } else {
          root.style.setProperty(name, value);
          lines.push("  " + name + ": " + value + ";");
        }
        var out = container.querySelector('[data-out-for="' + name + '"]');
        if (out) out.textContent = value;
      });
      if (output) {
        output.textContent = lines.length
          ? ":root {\n" + lines.join("\n") + "\n}"
          : "/* Change a control to generate :root overrides. */";
      }
    }
    controls.forEach(function (el) {
      el.addEventListener("input", update);
      el.addEventListener("change", update);
    });
    var reset = container.querySelector("[data-custom-reset]");
    if (reset) {
      reset.addEventListener("click", function () {
        controls.forEach(function (el) {
          el.value = el.getAttribute("data-default") || "";
        });
        update();
      });
    }
    update();
  }

  /* ------------------------------------------------------ component demos */

  function initTabs() {
    doc.querySelectorAll("[data-bb-tabs]").forEach(function (tabs) {
      var triggers = toArray(tabs.querySelectorAll("[data-bb-tab]"));
      var panels = toArray(tabs.querySelectorAll("[data-bb-tab-panel]"));
      var orientation = tabs.getAttribute("data-bb-orientation") || "horizontal";
      var prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
      var nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";

      function activate(id, focus) {
        triggers.forEach(function (trigger) {
          var on = trigger.getAttribute("data-bb-tab") === id;
          trigger.setAttribute("aria-selected", on ? "true" : "false");
          trigger.setAttribute("tabindex", on ? "0" : "-1");
          trigger.classList.toggle("bb-tabs__trigger--active", on);
          if (on && focus) trigger.focus();
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-bb-tab-panel") !== id;
        });
      }
      function enabledFrom(start, step) {
        var count = triggers.length;
        var index = start;
        for (var tries = 0; tries < count; tries += 1) {
          if (triggers[index] && !triggers[index].disabled) return index;
          index = (index + step + count) % count;
        }
        return -1;
      }

      triggers.forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          if (!trigger.disabled) activate(trigger.getAttribute("data-bb-tab"), true);
        });
        trigger.addEventListener("keydown", function (event) {
          var index = triggers.indexOf(trigger);
          var next = -1;
          if (event.key === prevKey) next = enabledFrom((index - 1 + triggers.length) % triggers.length, -1);
          else if (event.key === nextKey) next = enabledFrom((index + 1) % triggers.length, 1);
          else if (event.key === "Home") next = enabledFrom(0, 1);
          else if (event.key === "End") next = enabledFrom(triggers.length - 1, -1);
          else return;
          event.preventDefault();
          if (next >= 0) activate(triggers[next].getAttribute("data-bb-tab"), true);
        });
      });
    });
  }

  function initAccordions() {
    doc.querySelectorAll("[data-bb-accordion]").forEach(function (accordion) {
      var multiple = accordion.getAttribute("data-bb-multiple") === "true";
      var collapsible = accordion.getAttribute("data-bb-collapsible") !== "false";
      var toggles = toArray(accordion.querySelectorAll("[data-bb-accordion-toggle]"));
      function setOpen(toggle, open) {
        var id = toggle.getAttribute("data-bb-accordion-toggle");
        var item = toggle.closest(".bb-accordion__item");
        var panel = accordion.querySelector('[data-bb-accordion-panel="' + id + '"]');
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (item) item.classList.toggle("bb-accordion__item--open", open);
        if (panel) panel.hidden = !open;
      }
      toggles.forEach(function (toggle) {
        toggle.addEventListener("click", function () {
          if (toggle.disabled) return;
          var open = toggle.getAttribute("aria-expanded") === "true";
          if (open && !collapsible) return;
          if (!open && !multiple) {
            toggles.forEach(function (other) {
              if (other !== toggle) setOpen(other, false);
            });
          }
          setOpen(toggle, !open);
        });
      });
    });
  }

  function closeDropdown(dropdown) {
    var menu = dropdown.querySelector("[data-bb-dropdown-menu]");
    var trigger = dropdown.querySelector("[data-bb-dropdown-trigger]");
    if (menu) menu.hidden = true;
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }
  function initDropdowns() {
    doc.querySelectorAll("[data-bb-dropdown]").forEach(function (dropdown) {
      var trigger = dropdown.querySelector("[data-bb-dropdown-trigger]");
      var menu = dropdown.querySelector("[data-bb-dropdown-menu]");
      if (!trigger || !menu) return;
      function items() {
        return toArray(menu.querySelectorAll("[data-bb-dropdown-item]:not(:disabled)"));
      }
      function openMenu(focusFirst) {
        doc.querySelectorAll("[data-bb-dropdown]").forEach(function (other) {
          if (other !== dropdown) closeDropdown(other);
        });
        menu.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        if (focusFirst && items()[0]) items()[0].focus();
      }
      trigger.addEventListener("click", function () {
        if (menu.hidden) openMenu(false);
        else closeDropdown(dropdown);
      });
      trigger.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (menu.hidden) openMenu(true);
          else if (items()[0]) items()[0].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (menu.hidden) {
            openMenu(false);
            var list = items();
            if (list[list.length - 1]) list[list.length - 1].focus();
          }
        } else if (event.key === "Escape") {
          closeDropdown(dropdown);
        }
      });
      menu.addEventListener("keydown", function (event) {
        var list = items();
        var index = list.indexOf(doc.activeElement);
        if (event.key === "Escape") {
          event.preventDefault();
          closeDropdown(dropdown);
          trigger.focus();
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          if (list.length) list[(index + 1 + list.length) % list.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (list.length) list[(index - 1 + list.length) % list.length].focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          if (list[0]) list[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          if (list.length) list[list.length - 1].focus();
        } else if (event.key === "Tab") {
          closeDropdown(dropdown);
        }
      });
      menu.addEventListener("click", function (event) {
        var item = event.target.closest ? event.target.closest("[data-bb-dropdown-item]") : null;
        if (!item || item.disabled) return;
        closeDropdown(dropdown);
        trigger.focus();
      });
    });
  }

  function closePopover(popover) {
    var content = popover.querySelector("[data-bb-popover-content]");
    var trigger = popover.querySelector("[data-bb-popover-trigger]");
    if (content) content.hidden = true;
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }
  function initPopovers() {
    doc.querySelectorAll("[data-bb-popover]").forEach(function (popover) {
      var trigger = popover.querySelector("[data-bb-popover-trigger]");
      var content = popover.querySelector("[data-bb-popover-content]");
      if (!trigger || !content) return;
      trigger.addEventListener("click", function () {
        var open = content.hidden;
        doc.querySelectorAll("[data-bb-popover]").forEach(function (other) {
          if (other !== popover) closePopover(other);
        });
        content.hidden = !open;
        trigger.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) {
          var focusable = content.querySelector("button, a[href], input, select, textarea");
          if (focusable) focusable.focus();
        }
      });
      popover.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closePopover(popover);
          trigger.focus();
        }
      });
    });
  }

  function initOverlays() {
    doc.querySelectorAll("dialog.bb-dialog, dialog.bb-drawer").forEach(function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
      var closeForm = dialog.querySelector("form[method='dialog']");
      if (closeForm) {
        closeForm.addEventListener("submit", function () {
          window.setTimeout(function () {
            var openerId = dialog.getAttribute("data-opener");
            var opener = openerId ? doc.getElementById(openerId) : null;
            if (opener) opener.focus();
          }, 0);
        });
      }
    });
  }

  function initGlobalDismiss() {
    doc.addEventListener("click", function (event) {
      if (!event.target.closest) return;
      doc.querySelectorAll("[data-bb-dropdown]").forEach(function (dropdown) {
        if (!dropdown.contains(event.target)) closeDropdown(dropdown);
      });
      doc.querySelectorAll("[data-bb-popover]").forEach(function (popover) {
        if (!popover.contains(event.target)) closePopover(popover);
      });

      var dismiss = event.target.closest("[data-bb-toast-dismiss]");
      if (dismiss) {
        var toast = dismiss.closest(".bb-toast");
        if (toast) toast.remove();
      }

      var opener = event.target.closest("[data-bb-dialog-open], [data-bb-drawer-open]");
      if (opener) {
        var id = opener.getAttribute("data-bb-dialog-open") || opener.getAttribute("data-bb-drawer-open");
        var dialog = id ? doc.getElementById(id) : null;
        if (dialog && typeof dialog.showModal === "function") {
          event.preventDefault();
          if (opener.id) dialog.setAttribute("data-opener", opener.id);
          dialog.showModal();
        }
      }
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      doc.querySelectorAll("[data-bb-dropdown]").forEach(function (dropdown) {
        var trigger = dropdown.querySelector("[data-bb-dropdown-trigger]");
        var menu = dropdown.querySelector("[data-bb-dropdown-menu]");
        if (menu && !menu.hidden && menu.contains(doc.activeElement)) return;
        closeDropdown(dropdown);
      });
      doc.querySelectorAll("[data-bb-popover]").forEach(function (popover) {
        var trigger = popover.querySelector("[data-bb-popover-trigger]");
        var content = popover.querySelector("[data-bb-popover-content]");
        if (content && content.contains(doc.activeElement)) return;
        closePopover(popover);
      });
    });
  }

  /* ----------------------------------------------------- theme token tables */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function initThemeTables() {
    var containers = toArray(doc.querySelectorAll("[data-theme-table]"));
    var data = window.BB_THEME_DATA;
    if (!containers.length || !data || !data.themes) return;
    containers.forEach(function (container) {
      var theme = container.getAttribute("data-theme-table");
      var tokens = data.themes[theme];
      if (!tokens) return;
      var names = Object.keys(tokens);
      var rows = names.map(function (name) {
        var token = tokens[name];
        var isColor = name.indexOf("--bb-color-") === 0;
        function cell(value) {
          var text = "<code>" + escapeHtml(value) + "</code>";
          if (!isColor) return text;
          return '<span class="tok-cell"><span class="tok-chip" style="background:' + escapeHtml(value) + '"></span>' + text + "</span>";
        }
        return "<tr><td><code>" + escapeHtml(name) + "</code></td><td>" + cell(token.light) + "</td><td>" + cell(token.dark) + "</td></tr>";
      });
      container.innerHTML =
        '<div class="table-wrap"><table class="token-table">' +
        "<caption><b>" + escapeHtml(theme) + "</b> — " + names.length + " tokens (themes/" + escapeHtml(theme) + ".css)</caption>" +
        "<thead><tr><th>Token</th><th>Light</th><th>Dark</th></tr></thead>" +
        "<tbody>" + rows.join("") + "</tbody></table></div>";
    });
  }

  /* ------------------------------------------------------------------ init */

  initTheme();
  initSidebarActive();
  initMobileNav();
  initCopyButtons();
  initComponentFilter();
  initCustomizer();
  initTabs();
  initAccordions();
  initDropdowns();
  initPopovers();
  initOverlays();
  initGlobalDismiss();
  initThemeTables();
})();
