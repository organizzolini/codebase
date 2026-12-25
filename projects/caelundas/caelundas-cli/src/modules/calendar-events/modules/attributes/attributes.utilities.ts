// 🌎 Public Functions

/**
 * An attribute name as its `attributes.slug` column holds it: lowercase, runs of other
 * characters as one `-`, trimmed. Throws when nothing is left.
 */
export function attributeSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replaceAll(/[^a-z\d]+/gu, "-")
    .replaceAll(/^-|-$/gu, "");

  if (slug === "") {
    throw new Error(
      `🚫 The attribute name "${name}" has no letters or digits to slug.`,
    );
  }

  return slug;
}

/**
 * A path of attribute names as one string: the slug of each, joined by `_`.
 */
export function attributeSlugPath(path: readonly string[]): string {
  return path.map((name) => attributeSlug(name)).join("_");
}

// 🔏 Private Functions
