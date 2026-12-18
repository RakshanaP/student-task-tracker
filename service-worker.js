
const CACHE_NAME = "student-tracker-v3";

const FILES_TO_CACHE = [
    "/student-task-tracker/",
    "/student-task-tracker/index.html",
    "/student-task-tracker/style.css",
    "/student-task-tracker/script.js"
];

// INSTALL
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
    );

    self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

// FETCH
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        fetch(event.request).catch(async () => {
            return await caches.match(event.request) ||
                Response.error();
        })
    );
});

// PUSH NOTIFICATION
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
                icon: "/student-task-tracker/icon.png",
                badge: "/student-task-tracker/icon.png",
                tag: "task-reminder",
                data: {
                    url: "/student-task-tracker/"
                }
            }
        )
    );
});

// NOTIFICATION CLICK
self.addEventListener("notificationclick", event => {
    event.notification.close();

    const url = event.notification.data?.url ||
        "/student-task-tracker/";

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(windowClients => {
            for (const client of windowClients) {
                if ("focus" in client) {
                    return client.focus();
                }
            }

            return clients.openWindow(url);
        })
    );
});
