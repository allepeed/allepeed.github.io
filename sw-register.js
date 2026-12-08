// sw-register.js
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered:', registration);
      })
      .catch((error) => {
        console.log('SW registration failed:', error);
      });
  });

  // Automatically reload when a new version takes over
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('New Service Worker active, reloading for latest content.');
    window.location.reload();
  });
}