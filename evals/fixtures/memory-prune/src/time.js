export function formatLocal(isoUtc, locale = 'en-US') {
  return new Date(isoUtc).toLocaleString(locale);
}
