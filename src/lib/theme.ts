// Theme choice persistence. Two explicit modes, Light or Dark; Light is the
// default. The choice sticks in localStorage and is reflected on <html> via
// data-theme, which the dark token overrides key off (see index.css).
export type ThemeChoice = "light" | "dark";

const KEY = "theme";

export function getThemeChoice(): ThemeChoice {
  try {
    if (localStorage.getItem(KEY) === "dark") return "dark";
  } catch {
    /* localStorage unavailable */
  }
  return "light";
}

export function applyTheme(choice: ThemeChoice): void {
  document.documentElement.dataset.theme = choice;
}

export function setThemeChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* localStorage unavailable */
  }
  // Play a brief crossfade only on explicit toggles (see .theme-transition).
  const root = document.documentElement;
  root.classList.add("theme-transition");
  applyTheme(choice);
  window.setTimeout(() => root.classList.remove("theme-transition"), 440);
}
