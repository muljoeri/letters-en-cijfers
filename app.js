'use strict';
// Alleen voor de webversie: spelen zonder internet, en de terugknop van Android.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});

// Terug gaat eerst naar het menu, zodat de app niet per ongeluk sluit.
let vast = false;
addEventListener('pointerdown', () => {
  if (!vast) { vast = true; history.pushState({ spel: 1 }, ''); }
}, { capture: true });
addEventListener('popstate', () => {
  vast = false;
  if (Ouder.isOpen) Ouder.sluit();
  else if (!pauzeBezig && huidig !== 'start') toonMenu();
});
