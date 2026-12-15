/* Sere: Discover deck at the top of the home page (14 Dec 2026, the owner's approved design, shared dimau-deck.js).
   Real photos only, 1200x900 (ratio 900/1200, so nothing is cropped). No song words on any card.
   Each card opens a real part of Sere, in its own words: "Fijian songbook" (the song search, #q),
   "Create a lyric video" (studio.html) and "Practise a song" (practice.html). */
(function () {
  var items = [
    { title: 'Fijian songbook', sub: 'Search songs by title, artist or lyrics', src: '/sere-discover-songbook.webp',
      alt: 'A woman looks up a hymn on her phone in a church hall', href: '#q', track: 'home-deck-songbook' },
    { title: 'Create a lyric video', sub: 'Turn your music into a lyric video', src: '/sere-discover-family-singing.webp',
      alt: 'A family sings together on the porch of their village home', href: '/studio.html', track: 'home-deck-studio' },
    { title: 'Practise a song', sub: 'Starting note, guitar and ukulele chord shapes, and a click to keep time', src: '/sere-discover-ukulele.webp',
      alt: 'A young man practises a song on the ukulele under a mango tree', href: '/practice.html', track: 'home-deck-practise' }
  ];
  function start() {
    var el = document.getElementById('sereDeck');
    if (!el || !window.DimauDeck || el.dataset.mounted) return;
    el.dataset.mounted = '1';
    window.DimauDeck.mount(el, items, { ratio: 900 / 1200, label: 'Discover Sere' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
