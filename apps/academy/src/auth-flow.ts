export function getAcademyNextPath(search: string, origin: string, fallback = "/apply"): string {
  const requestedPath = new URLSearchParams(search).get("next");
  if (!requestedPath) return fallback;

  try {
    const destination = new URL(requestedPath, origin);
    if (destination.origin !== origin) return fallback;
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}
