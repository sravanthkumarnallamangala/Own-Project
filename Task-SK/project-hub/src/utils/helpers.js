export function formatTime(time) {
  if (!time) return '';
  const [h, m] = time.split(':');
  return `${h}:${m}`;
}