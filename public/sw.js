self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = { title: "Lokjyot News", body: event.data.text(), url: "/" };
  }

  const title = data.title || "Lokjyot News";
  const options = {
    body: data.body || "Tap to read the latest update.",
    icon: data.icon || "/images/jalnalokjyot.png",
    badge: data.badge || "/images/jalnalokjyot.png",
    ...(data.image ? { image: data.image } : {}),
    tag: data.newsId
      ? `lokjyot-news-${data.newsId}`
      : data.type === "breaking"
      ? "lokjyot-breaking"
      : "lokjyot-news",
    data: {
      url: data.url || "/",
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const rawUrl = event.notification?.data?.url || "/";
  const targetUrl = new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
