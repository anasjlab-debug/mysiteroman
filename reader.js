(function () {
  // =========================
  // Helpers
  // =========================
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function pad3(n) {
    return String(n).padStart(3, "0");
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  // =========================
  // Params
  // =========================
  const novelId = getParam("id");
  const chapterParam = getParam("ch");

  if (!novelId) {
    document.body.innerHTML = "<p>معرّف الرواية غير موجود.</p>";
    return;
  }

  const chapterNum = clamp(parseInt(chapterParam || "1", 10), 1, 50);
  const chapterCode = pad3(chapterNum);

  // =========================
  // Elements
  // =========================
  const reader = document.getElementById("reader");
  const novelTitleEl = document.getElementById("reader-novel-title");
  const chapterTitleEl = document.getElementById("reader-chapter-title");

  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const prevBtn2 = document.getElementById("prev-btn2");
  const nextBtn2 = document.getElementById("next-btn2");

  const tocBtn = document.getElementById("toc-btn");
  const tocBtn2 = document.getElementById("toc-btn2");

  // =========================
  // Titles
  // =========================
  if (novelTitleEl) {
    novelTitleEl.textContent = novelId;
  }

  if (chapterTitleEl) {
    chapterTitleEl.textContent = `الفصل ${chapterNum}`;
  }

  // =========================
  // Save last read chapter
  // =========================
  localStorage.setItem(`${novelId}_last_chapter`, chapterCode);

  // =========================
  // Load chapter content
  // =========================
  const chapterPath = `/content/${novelId}/chapters/${chapterCode}.html`;

  fetch(chapterPath)
    .then(res => {
      if (!res.ok) throw new Error("Chapter not found");
      return res.text();
    })
    .then(html => {
      reader.innerHTML = html;
    })
    .catch(() => {
      reader.innerHTML = `
        <p style="color:#a00">
          لم يتم العثور على ملف الفصل.<br>
          المسار المتوقع:<br>
          <code>${chapterPath}</code>
        </p>
      `;
    });

  // =========================
  // Navigation
  // =========================
  function goToChapter(n) {
    const target = clamp(n, 1, 50);
    window.location.href =
      `/pages/reader.html?id=${encodeURIComponent(novelId)}&ch=${pad3(target)}`;
  }

  if (prevBtn) prevBtn.onclick = () => goToChapter(chapterNum - 1);
  if (nextBtn) nextBtn.onclick = () => goToChapter(chapterNum + 1);
  if (prevBtn2) prevBtn2.onclick = () => goToChapter(chapterNum - 1);
  if (nextBtn2) nextBtn2.onclick = () => goToChapter(chapterNum + 1);

  // =========================
  // Table of contents
  // =========================
  function goToTOC() {
    window.location.href =
      `/pages/novel.html?id=${encodeURIComponent(novelId)}`;
  }

  if (tocBtn) tocBtn.onclick = goToTOC;
  if (tocBtn2) tocBtn2.onclick = goToTOC;

})();
