import _ from "lodash";

import type { TagDefinition, TagFieldDefinition } from "./tags.types";

// 🌎 Public Functions

/** The last word of a name, looked up in `icons`. */
export function byLastWord(
  icons: Readonly<Record<string, string>>,
): (name: string) => string {
  return (name) => icons[name.slice(name.lastIndexOf(" ") + 1)] ?? "";
}

/** Values sharing an icon or an icon rule, from names to notes. */
export function family(
  icon: ((name: string) => string) | string,
  notes: readonly (readonly [name: string, note: string])[],
  section?: string,
): TagDefinition[] {
  return notes.map(([name, note]) => ({
    icon: typeof icon === "string" ? icon : icon(name),
    name,
    note,
    ...(section !== undefined && { section }),
  }));
}

/** One field from its heading, name, icon, note and values. */
export function field(
  section: string,
  [name, icon, note]: readonly [string, string, string],
  values: readonly TagDefinition[],
): TagFieldDefinition {
  return { icon, name, note, section, values };
}

/** Each name with its note, in the names' order. */
export function noted(
  names: readonly string[],
  notes: Readonly<Record<string, string>>,
): (readonly [name: string, note: string])[] {
  return names.map((name) => {
    const title = _.startCase(name);

    return [title, notes[title] ?? ""];
  });
}

/** Values written out, one `[name, icon, note]` each. */
export function rows(
  entries: readonly (readonly [string, string, string])[],
  section?: string,
): TagDefinition[] {
  return entries.map(([name, icon, note]) => ({
    icon,
    name,
    note,
    ...(section !== undefined && { section }),
  }));
}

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
