export default {
  // the homepage answers Markdown or HTML depending on Accept (see middleware.ts), so caches must vary on it
  async headers() {
    return [{ source: "/", headers: [{ key: "Vary", value: "Accept" }] }];
  },
};
