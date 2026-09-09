(() => {
  "use strict";

  const md = window.markdownit();

  const editor = document.getElementById("editor");
  const preview = document.getElementById("preview");
  const paneContainer = document.getElementById("pane-container");
  const viewModeSelect = document.getElementById("view-mode-select");

  const settingsButton = document.getElementById("settings-button");
  const settingsDialog = document.getElementById("settings-dialog");
  const settingsResetButton = document.getElementById("settings-reset-button");
  const scrollSyncSetting = document.getElementById("setting-scroll-sync");
  const themeSetting = document.getElementById("setting-theme");

  const aboutButton = document.getElementById("about-button");
  const aboutDialog = document.getElementById("about-dialog");

  // --- Settings (persisted to localStorage; Markdown content never is) ---

  const SETTINGS_KEY = "mdpad:settings";
  const DEFAULT_SETTINGS = {
    scrollSync: false, // Preview does not follow Input's scroll by default.
    theme: "system", // "system" | "light" | "dark"
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        scrollSync:
          typeof parsed.scrollSync === "boolean"
            ? parsed.scrollSync
            : DEFAULT_SETTINGS.scrollSync,
        theme:
          parsed.theme === "light" || parsed.theme === "dark"
            ? parsed.theme
            : DEFAULT_SETTINGS.theme,
      };
    } catch {
      // localStorage unavailable (e.g. private mode) or corrupt data.
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage failures; settings just won't persist.
    }
  }

  function clearSettings() {
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {
      // Ignore storage failures.
    }
  }

  let settings = loadSettings();

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  function syncSettingsUI() {
    scrollSyncSetting.checked = settings.scrollSync;
    themeSetting.value = settings.theme;
    applyTheme(settings.theme);
  }

  syncSettingsUI();

  // --- Rendering ---
  // The preview always reflects the input immediately as you type.

  function render() {
    preview.innerHTML = md.render(editor.value);
  }

  editor.addEventListener("input", render);

  // Initial render (in case the textarea has default content).
  render();

  // --- Scroll sync (Preview follows Input's scroll position) ---

  function syncPreviewScroll() {
    const scrollable = editor.scrollHeight - editor.clientHeight;
    const ratio = scrollable > 0 ? editor.scrollTop / scrollable : 0;
    const previewScrollable = preview.scrollHeight - preview.clientHeight;
    preview.scrollTop = ratio * previewScrollable;
  }

  editor.addEventListener("scroll", () => {
    if (settings.scrollSync) syncPreviewScroll();
  });

  // --- View mode: Both / Text only / Preview only (display-only, not
  // persisted — always starts back at "Both" on reload). ---

  viewModeSelect.addEventListener("change", () => {
    const mode = viewModeSelect.value;
    paneContainer.classList.toggle("view-input", mode === "input");
    paneContainer.classList.toggle("view-preview", mode === "preview");
  });

  // --- Settings dialog ---

  settingsButton.addEventListener("click", () => {
    syncSettingsUI();
    settingsDialog.showModal();
  });

  // --- About dialog ---

  aboutButton.addEventListener("click", () => {
    aboutDialog.showModal();
  });

  scrollSyncSetting.addEventListener("change", () => {
    settings = { ...settings, scrollSync: scrollSyncSetting.checked };
    saveSettings(settings);
    if (settings.scrollSync) syncPreviewScroll();
  });

  themeSetting.addEventListener("change", () => {
    settings = { ...settings, theme: themeSetting.value };
    applyTheme(settings.theme);
    saveSettings(settings);
  });

  settingsResetButton.addEventListener("click", () => {
    clearSettings();
    settings = { ...DEFAULT_SETTINGS };
    syncSettingsUI();
  });
})();
