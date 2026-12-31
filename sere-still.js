// Sere home: sere-still.css keeps room for the photo deck, its dots and Volau's guide while the page loads.
// If the deck or the guide has not come by the time the page has loaded (offline, blocked, an outage),
// let that room go, so no empty gap is left. Volau draws its guide while its script runs, before the
// page's load event; the short wait covers a guide that is one frame behind.
(function () {
  function settle() {
    var root = document.documentElement;
    var deck = document.getElementById('sereDeck');
    if (deck && !deck.firstChild) root.classList.add('sere-no-deck');
    if (!document.querySelector('.discover [data-dimau-topic-panel]')) root.classList.add('sere-no-guide');
  }
  function later() { setTimeout(settle, 400); }
  // One bar of signal: Volau never answers, so the load event never comes. Once nothing at all has arrived for 4 seconds, and 8 have passed,
  // the guide's room goes. A line that is only slow keeps it. If the guide comes after all, it is still shown.
  function weak() {
    if (document.readyState === 'complete' || document.querySelector('.discover [data-dimau-topic-panel]')) return;
    var last = 0;
    try { performance.getEntriesByType('resource').forEach(function (r) { last = Math.max(last, r.responseEnd); }); } catch (e) {}
    if (performance.now() < 8000 || performance.now() - last < 4000) return void setTimeout(weak, 500);
    document.documentElement.classList.add('sere-no-guide');
  }
  setTimeout(weak, 4000);
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
