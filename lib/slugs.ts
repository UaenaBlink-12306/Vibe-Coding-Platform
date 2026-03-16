export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export function buildSlug(title: string) {
  const base = slugify(title) || "untitled-work";
  const suffix = crypto.randomUUID().slice(0, 6);
  return `${base}-${suffix}`;
}
