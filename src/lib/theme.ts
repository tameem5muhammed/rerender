import type { CSSProperties } from "react";

export const THEME_NAMES = ["light", "dim", "dark"] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export const DEFAULT_THEME: ThemeName = "dim";

export const THEME_STORAGE_KEY = "twitter-theme";

export const THEME_LABELS: Record<ThemeName, string> = {
  light: "Default",
  dim: "Dim",
  dark: "Lights Out",
};

type Palette = {
  bg: string;
  text: string;
  border: string;
  muted: string;
  hover: string;
  follow: string;
  onFollow: string;
};

export const THEMES: Record<ThemeName, Palette> = {
  light: {
    bg: "#ffffff",
    text: "#0f1419",
    border: "#eff3f4",
    muted: "#536471",
    hover: "#f7f9f9",
    follow: "#0f1419",
    onFollow: "#ffffff",
  },
  dim: {
    bg: "#15202b",
    text: "#ffffff",
    border: "#38444d",
    muted: "#8b98a5",
    hover: "#1e2b38",
    follow: "#ffffff",
    onFollow: "#0f1419",
  },
  dark: {
    bg: "#000000",
    text: "#e7e9ea",
    border: "#2f3336",
    muted: "#71767b",
    hover: "#080808",
    follow: "#ffffff",
    onFollow: "#0f1419",
  },
};

export function isThemeName(value: string | null): value is ThemeName {
  return value === "light" || value === "dim" || value === "dark";
}

export function themeCss() {
  return (Object.entries(THEMES) as [ThemeName, Palette][])
    .map(([name, palette]) => {
      const selector = name === "light" ? `:root, [data-theme="light"]` : `[data-theme="${name}"]`;
      return `${selector}{--bg-color:${palette.bg};--text-color:${palette.text};--border-color:${palette.border};--text-muted:${palette.muted};--hover-bg:${palette.hover};--follow-bg:${palette.follow};--follow-text:${palette.onFollow}}`;
    })
    .join("");
}

export function remotionThemeStyle(theme: ThemeName): CSSProperties {
  const palette = THEMES[theme];
  return {
    backgroundColor: palette.bg,
    color: palette.text,
    "--bg-color": palette.bg,
    "--text-color": palette.text,
    "--border-color": palette.border,
    "--text-muted": palette.muted,
    "--hover-bg": palette.hover,
    "--color-twitter-bg": palette.bg,
    "--color-twitter-text": palette.text,
    "--color-twitter-border": palette.border,
    "--color-twitter-muted": palette.muted,
    "--color-twitter-hover": palette.hover,
    "--follow-bg": palette.follow,
    "--follow-text": palette.onFollow,
    "--color-twitter-follow": palette.follow,
    "--color-twitter-on-follow": palette.onFollow,
  } as CSSProperties;
}

export const themeBootScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dim"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

const themeListeners = new Set<() => void>();

function readStoredTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeName(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

export function getThemeSnapshot() {
  return readStoredTheme();
}

export function getServerThemeSnapshot(): ThemeName {
  return DEFAULT_THEME;
}

export function setStoredTheme(theme: ThemeName) {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.documentElement.setAttribute("data-theme", theme);
  themeListeners.forEach((listener) => listener());
}
