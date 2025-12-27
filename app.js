(function () {
  const NOVELS_URL = "data/novels.json";
  const STORAGE_KEY = "aa_feedback";

  function pad3(n) {
    const s = String(n);
    return s.length === 1 ? "001" : s.length === 2 ? "0" + s : s;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function loadFeedback() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveFeedback(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderFeedbackList(container, items) {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = `<div class="muted tiny">لا توجد آراء بعد.</div>`;
      return;
    }

    const latest = items.slice(-6).reverse();
    container.innerHTML = latest.map(x => {
      return `
        <div class="fb-item">
          <div class="fb-meta">
            <span>${escapeHtml(x.novelTitle)} — فصل ${escapeHtml(x.chapter)}</span>
            <span>${new Date(x.ts).toLocaleString()}</span>
          </div>
          <div class="fb-text">${escapeHtml(x.text)}</div>
        </div>
      `;
    }).join("");
  }

  async function main() {
    // cards of novels
    const novelsGrid = document.getElementById("novels-grid");
    const fbNovelSelect = document.getElementById("fb-novel");
    const fbChapter = document.getElementById("fb-chapter");
    const fbText = document.getElementById("fb-text");
    const fbForm = document.getElementById("feedback-form");
    const fbClear = document.getElementById("fb-clear");
    const fbStatus = document.getElementById("fb-status");
    const fbList = document.getElementById("fb-list");

    let novels = [];
    try {
      const res = await fetch(NOVELS_URL, { cache: "no-store" });
      novels = await res.json();
    } catch (e) {
      if (novelsGrid) novelsGrid.innerHTML = `<div class="card card-elevated">تعذر تحميل الروايات.</div>`;
      return;
    }

    if (novelsGrid) {
      novelsGrid.innerHTML = novels.map(n => {
        const status = n.status === "daily" ? "نشر يومي" : "مكتملة";
        return `
          <article class="card card-elevated">
            <div class="card-head">
              <h3>${escapeHtml(n.title_ar)}</h3>
              <span class="pill">${escapeHtml(status)}</span>
            </div>
            <p class="muted">${escapeHtml(n.description_ar || "")}</p>
            <div class="card-actions">
              <a class="btn btn-primary" href="pages/novel.html?id=${encodeURIComponent(n.id)}">فتح الفهرس (50 فصل)</a>
              <a class="btn btn-ghost" href="pages/reader.html?id=${encodeURIComponent(n.id)}&ch=001">ابدأ القراءة</a>
            </div>
          </article>
        `;
      }).join("");
    }

    // feedback select novels
    if (fbNovelSelect) {
      fbNovelSelect.innerHTML = novels.map(n => {
        return `<option value="${escapeHtml(n.id)}">${escapeHtml(n.title_ar)}</option>`;
      }).join("");
    }

    // load list
    const existing = loadFeedback();
    renderFeedbackList(fbList, existing);

    // submit feedback
    if (fbForm) {
      fbForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const novelId = fbNovelSelect.value;
        const novel = novels.find(x => x.id === novelId);
        const chapterNum = Math.max(1, parseInt(fbChapter.value || "1", 10));
        const text = (fbText.value || "").trim();

        if (!text) {
          fbStatus.textContent = "اكتب رأيًا أولًا.";
          return;
        }

        const items = loadFeedback();
        items.push({
          ts: nowISO(),
          novelId,
          novelTitle: novel ? novel.title_ar : novelId,
          chapter: String(chapterNum),
          text
        });
        saveFeedback(items);

        fbText.value = "";
        fbStatus.textContent = "تم حفظ رأيك محليًا على هذا الجهاز.";
        renderFeedbackList(fbList, items);
      });
    }

    // clear all feedback
    if (fbClear) {
      fbClear.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        if (fbStatus) fbStatus.textContent = "تم مسح كل الآراء المحفوظة.";
        renderFeedbackList(fbList, []);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", main);
})();
