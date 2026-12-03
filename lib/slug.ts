/** Lowercase, turn spaces into hyphens, and drop other punctuation. */
export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Keep a trailing hyphen while the admin is still typing. Save with slugify. */
export function slugDraft(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "");
}

export function coachSlug(name: string) {
  return slugify(name);
}

export function findCoachBySlug(names: string[], slug: string) {
  const wanted = slugify(slug);
  if (!wanted) return null;
  return names.find((name) => slugify(name) === wanted) ?? null;
}
