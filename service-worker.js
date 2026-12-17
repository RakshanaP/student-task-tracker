
const CACHE_NAME = "student-tracker-v2";

const FILES_TO_CACHE = [
  "/student-task-tracker/",
  "/student-task-tracker/index.html",
  "/student-task-tracker/style.css",
  "/student-task-tracker/script.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES_TO_CACHE)
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request)
    )
  );
});

self.addEventListener("push", event => {
  let data = {
    title: "Student Task Tracker 💜",
    body: "You have a task reminder!"
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (error) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "Student Task Tracker 💜",
      {
        body: data.body || "You have a task reminder!",
        tag: "task-reminder"
      }
    )
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/student-task-tracker/")
  );
});
