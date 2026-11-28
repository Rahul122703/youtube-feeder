export type ThemePref = "system" | "light" | "dark";

export const THEME_KEY = "favvideos:theme";

export const isTheme = (v: unknown): v is ThemePref => v === "system" || v === "light" || v === "dark";

/** Inline <head> script: applies the saved theme before first paint so there is no flash. */
export const themeInitScript = `try{var t=JSON.parse(localStorage.getItem("${THEME_KEY}"));if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
