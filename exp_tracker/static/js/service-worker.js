self.addEventListener('install', e => {
  e.waitUntil(
    caches.open('tracker-cache').then(cache => {
      return cache.addAll([
        '/',
        '/static/css/smartwatch.css'
      ])
    })
  );
});
