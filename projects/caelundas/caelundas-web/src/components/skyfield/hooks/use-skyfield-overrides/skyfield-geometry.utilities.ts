// 🌎 Public Functions

/** Normalizes a name or attribute to a lowercase ASCII underscore slug (`"Boötes"` → `"bootes"`). */
export function normalizeSlug(name: string): string {
  return name
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase()
    .replaceAll(/[\s-]+/gu, "_");
}

// 🔏 Private Functions
