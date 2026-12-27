export const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'self'; script-src 'self' blob:; connect-src 'self' https://apps.sarvam.ai wss://apps.sarvam.ai; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; media-src 'self' blob: data:; img-src 'self' data:; frame-ancestors 'none'",
};
