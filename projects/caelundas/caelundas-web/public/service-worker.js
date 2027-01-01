// Shows the notifications caelundas-api sends, and opens the page each names.
// Registered when a person turns notifications on. It keeps no page or file, so
// the site never runs from an old copy.

globalThis.addEventListener("push", (event) => {
  const { actions, body, navigate, tag, title } =
    event.data.json().notification;

  event.waitUntil(
    globalThis.registration.showNotification(title, {
      actions: actions?.map((action) => ({
        action: action.action,
        title: action.title,
      })),
      body,
      data: { navigate },
      icon: "/icon-192.png",
      // One that takes another's place still makes itself known.
      renotify: true,
      tag,
    }),
  );
});

globalThis.addEventListener("notificationclick", (event) => {
  const { pathname, search } = new URL(event.notification.data.navigate);

  event.notification.close();
  // On this site whatever host sent it, so it opens the same page locally.
  event.waitUntil(
    globalThis.clients.openWindow(
      new URL(pathname + search, globalThis.location.origin),
    ),
  );
});
