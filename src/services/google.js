export function isGoogleConfigured() {
  return !!import.meta.env.VITE_GOOGLE_CLIENT_ID
}
