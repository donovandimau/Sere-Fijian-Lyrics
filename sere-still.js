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
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
