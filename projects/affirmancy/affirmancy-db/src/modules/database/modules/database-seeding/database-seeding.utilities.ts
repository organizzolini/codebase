// 🌎 Public Functions

/** Turns a name into its kebab-case slug: ASCII, lower case, hyphen separated. */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");
}

// 🔏 Private Functions
