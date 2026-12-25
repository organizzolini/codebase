import _ from "lodash";

import type {
  AttributeDefinition,
  AttributeFieldDefinition,
} from "../../attributes.types";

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
): AttributeDefinition[] {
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
  values: readonly AttributeDefinition[],
): AttributeFieldDefinition {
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
): AttributeDefinition[] {
  return entries.map(([name, icon, note]) => ({
    icon,
    name,
    note,
    ...(section !== undefined && { section }),
  }));
}

// 🔏 Private Functions
