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

export function getAcademyAuthRedirectUrl(origin: string, search: string): string {
  const redirect = new URL("/auth/callback", origin);
  redirect.searchParams.set("next", getAcademyNextPath(search, origin));
  return redirect.toString();
}
