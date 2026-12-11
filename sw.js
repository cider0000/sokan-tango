// 総監 単語帳のサービスワーカー。アプリのファイルを端末に保存し、通信のない場所でも開けるようにする。
// 学習記録と単語帳の内容には、触れない（それらは、ブラウザの保存領域にある）。
const CACHE = 'sokan-kw-7d47ab35d59e';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('sokan-kw-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// 保存したものを先に返す。保存にないものだけ、通信で取りに行く。新しい版は、このファイル（sw.js）が変わったときに入れ替わる
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).catch(() => caches.match('./index.html'))),
  );
});
