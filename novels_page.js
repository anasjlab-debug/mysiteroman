(function () {
  const NOVELS_URL = "../data/novels.json";

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  async function main() {
    const grid = document.getElementById("novels-grid");
    if (!grid) return;

    let novels = [];
    try {
      const res = await fetch(NOVELS_URL, { cache: "no-store" });
      novels = await res.json();
    } catch {
      grid.innerHTML = `<div class="card card-elevated">تعذر تحميل الروايات.</div>`;
      return;
    }

    grid.innerHTML = novels.map(n => {
      const status = n.status === "daily" ? "نشر يومي" : "مكتملة";
      return `
        <article class="card card-elevated">
          <div class="card-head">
            <h3>${escapeHtml(n.title_ar)}</h3>
            <span class="pill">${escapeHtml(status)}</span>
          </div>
          <p class="muted">${escapeHtml(n.description_ar || "")}</p>
          <div class="card-actions">
            <a class="btn btn-primary" href="novel.html?id=${encodeURIComponent(n.id)}">فتح فهرس الفصول</a>
            <a class="btn btn-ghost" href="reader.html?id=${encodeURIComponent(n.id)}&ch=001">ابدأ القراءة</a>
          </div>
        </article>
      `;
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", main);
})();
