/** Each leaf supplies private, page-specific metadata; never advertise business records. */
export function pageHead(page: string, description: string) {
  const title = `${page} — SUFISILK Business Hub`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
