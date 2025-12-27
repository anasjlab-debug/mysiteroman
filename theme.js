(function () {
  const toggle = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("theme");

  function apply(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    if (toggle) toggle.textContent = theme === "dark" ? "☼" : "☾";
    localStorage.setItem("theme", theme);
  }

  if (!saved) {
    const hour = new Date().getHours();
    apply(hour >= 18 || hour < 6 ? "dark" : "light");
  } else {
    apply(saved);
  }

  if (toggle) {
    toggle.addEventListener("click", () => {
      const isDark = document.body.classList.contains("dark");
      apply(isDark ? "light" : "dark");
    });
  }
})();
