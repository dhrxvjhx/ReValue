const KEY = "theme";
const device = window.matchMedia("(prefers-color-scheme: dark)");

// "system" (default), "light" or "dark"
export const getTheme = () => {
    try {
        return localStorage.getItem(KEY) || "system";
    } catch {
        return "system";
    }
};

const apply = (theme) => {
    const dark = theme === "dark" || (theme === "system" && device.matches);
    document.documentElement.classList.toggle("dark", dark);
    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#191c1a" : "#f8faf6");
};

export const setTheme = (theme) => {
    try {
        localStorage.setItem(KEY, theme);
    } catch {
        // storage blocked: the choice lasts until reload
    }
    apply(theme);
};

apply(getTheme());
device.addEventListener("change", () => apply(getTheme()));
