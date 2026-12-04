export function getAppBaseUrl(request: Request) {
  const configuredUrl = process.env.NEXT_PUBLIC_BASE_URL?.trim().replace(/\/$/, '');
  if (configuredUrl && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredUrl)) {
    return configuredUrl;
  }

  // A stale localhost value in a Vercel environment must not leak into auth/payment links.
  return new URL(request.url).origin;
}
