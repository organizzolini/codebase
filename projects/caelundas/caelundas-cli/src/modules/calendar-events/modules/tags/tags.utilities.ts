// 🌎 Public Functions

/**
 * A tag name as its `tags.slug` column holds it: lowercase, runs of other
 * characters as one `-`, trimmed. Throws when nothing is left.
 */
export function tagSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replaceAll(/[^a-z\d]+/gu, "-")
    .replaceAll(/^-|-$/gu, "");

  if (slug === "") {
    throw new Error(
      `🚫 The tag name "${name}" has no letters or digits to slug.`,
    );
  }

  return slug;
}

/**
 * A path of tag names as one string: the slug of each, joined by `_`.
 */
export function tagSlugPath(path: readonly string[]): string {
  return path.map((name) => tagSlug(name)).join("_");
}

// 🔏 Private Functions
