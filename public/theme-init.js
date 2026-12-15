// Sets the stored theme before first paint, so there is no flash of the wrong
// theme. It is an external file so the CSP needs no 'unsafe-inline'.
// Keep the colours in step with THEME_COLOR in src/theme/theme.ts.
(function () {
    var theme = "dark";
    try {
        if (localStorage.getItem("theme") === "light") theme = "light";
    } catch (e) {
        /* storage blocked: use the default */
    }
    var root = document.documentElement;
    root.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#F1F0EB" : "#101113");
})();
