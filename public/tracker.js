// First-party page-view tracker: sends one beacon per page to /api/track.
(function () {
  if (window.__tnTracker) return;
  window.__tnTracker = true;
  var vid = localStorage.getItem("tn_vid");
  if (!vid) {
    vid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("tn_vid", vid);
  }
  var last = null;
  function hit() {
    if (location.pathname === last) return;
    last = location.pathname;
    navigator.sendBeacon("/api/track", JSON.stringify({ path: location.pathname, visitor: vid }));
  }
  // Next.js navigates client-side, so also count history changes.
  ["pushState", "replaceState"].forEach(function (m) {
    var orig = history[m];
    history[m] = function () {
      var r = orig.apply(this, arguments);
      setTimeout(hit, 0);
      return r;
    };
  });
  window.addEventListener("popstate", hit);
  hit();
})();
