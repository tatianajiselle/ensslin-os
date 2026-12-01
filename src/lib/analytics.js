export function track(event, data) {
  if (window.umami) window.umami.track(event, data);
}
