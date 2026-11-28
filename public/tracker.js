// First-party page-view tracker: sends one beacon per page to /api/track.
// It is loaded by the ClearDP SDK only after "analytics" is granted (see app/layout.tsx),
// and it re-checks consent before every hit, so a withdrawal stops it at once.
(function () {
  if (window.__tnTracker) return;
  window.__tnTracker = true;
  var vid = localStorage.getItem("tn_vid");
  if (!vid) {
    vid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("tn_vid", vid);
  }
  function allowed() {
    var s = window.ClearDP && window.ClearDP.getState();
    return !!(s && s.analytics && s.analytics.status === "GRANTED" && !s.analytics.stale);
  }
  var last = null;
  function hit() {
    if (location.pathname === last) return;
    last = location.pathname;
    if (!allowed()) return;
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
