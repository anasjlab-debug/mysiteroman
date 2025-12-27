(function () {
  const NOVELS_URL = "../data/novels.json";

  function getParam(name) {
    return new URLSearchParams(location.search).get(name) || "";
  }

  function pad3(n) {
    const s = String(n);
    return s.length === 1 ? "001" : s.length === 2 ? "0" + s : s;
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  async function main() {
    const id = getParam("id") || "novel1";
    const titleTop = document.getElementById("novel-title");
    const titleBig = document.getElementById("novel-title-big");
    const sub = document.getElementById("novel-sub");
    const desc = document.getElementById("novel-desc");
    const statusEl = document.getElementById("novel-status");
    const grid = document.getElementById("chapters-grid");
    const continueBtn = document.getElementById("continue-btn");

    let novels = [];
    try {
      const res = await fetch(NOVELS_URL, { cache: "no-store" });
      novels = await res.json();
    } catch {
      if (grid) grid.innerHTML = `<div class="card card-elevated">تعذر تحميل بيانات الرواية.</div>`;
      return;
    }

    const novel = novels.find(n => n.id === id) || novels[0];
    const statusTxt = (novel.status === "daily") ? "نشر يومي" : "مكتملة";

    if (titleTop) titleTop.textContent = novel.title_ar;
    if (titleBig) titleBig.textContent = novel.title_ar;
    if (sub) sub.textContent = `${statusTxt} — فهرس 50 فصل`;
    if (desc) desc.textContent = novel.description_ar || "";
    if (statusEl) statusEl.textContent = statusTxt;

    const lastKey = `${novel.id}_last_chapter`;
    const last = localStorage.getItem(lastKey) || "001";

    if (continueBtn) {
      continueBtn.addEventListener("click", () => {
        location.href = `reader.html?id=${encodeURIComponent(novel.id)}&ch=${encodeURIComponent(last)}`;
      });
    }

    // generate 50 chapter cards
    const chaptersCount = 50;
    let html = "";
    for (let i = 1; i <= chaptersCount; i++) {
      const ch = pad3(i);
      const isLast = (ch === last);
      html += `
        <a class="chapter-card" href="reader.html?id=${encodeURIComponent(novel.id)}&ch=${ch}">
          <div class="chapter-num">الفصل ${i}</div>
          <div class="chapter-sub">${isLast ? "آخر ما قرأته" : "اضغط للقراءة"}</div>
        </a>
      `;
    }
    grid.innerHTML = html;
  }

  document.addEventListener("DOMContentLoaded", main);
})();
