// Sent with every response. They tell browsers not to guess file types, not to show the site inside another site's frame,
// to always use HTTPS, and to keep the address of the page (which can hold a secret key on /confirm) out of other sites' logs.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

export default {
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // the homepage answers Markdown or HTML depending on Accept (see middleware.ts), so caches must vary on it
      { source: "/", headers: [{ key: "Vary", value: "Accept" }] },
      // the owner's confirm page has the secret key in its address: never send that address anywhere, never cache it
      { source: "/confirm", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};
