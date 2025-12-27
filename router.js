(function () {

  function navigateTo(url) {
    history.pushState(null, null, url);
    router();
  }

  function router() {
    const routes = [
      { path: "/", view: "index.html" },
      { path: "/novel", view: "pages/novel.html" },
      { path: "/read", view: "pages/reader.html" }
    ];

    const potentialMatches = routes.map(route => {
      return {
        route,
        isMatch: location.pathname.startsWith(route.path)
      };
    });

    let match = potentialMatches.find(m => m.isMatch);

    if (!match) {
      match = { route: routes[0] };
    }

    fetch(match.route.view)
      .then(res => res.text())
      .then(html => {
        document.body.innerHTML = html;
      });
  }

  window.addEventListener("popstate", router);

  document.addEventListener("click", e => {
    if (e.target.matches("[data-link]")) {
      e.preventDefault();
      navigateTo(e.target.href);
    }
  });

  router();

})();
