import type { AttributePath } from "../../../attributes/attributes.types";

// 🌎 Public Functions

/** The kind an event is, under the raw tag naming that kind. */
export function eventSubtype(
  values: Readonly<Record<string, string>>,
): Record<string, readonly AttributePath[]> {
  return Object.fromEntries(
    Object.entries(values).map(([rawTag, value]) => [
      rawTag,
      [["Event Subtype", value]],
    ]),
  );
}

/** Each value of a field under the raw tag of the same name. */
export function named(
  field: string,
  names: readonly string[],
): Record<string, readonly AttributePath[]> {
  return Object.fromEntries(names.map((name) => [name, [[field, name]]]));
}

/** Raw tags that classify nothing on their own. */
export function none(
  names: readonly string[],
): Record<string, readonly AttributePath[]> {
  return Object.fromEntries(names.map((name) => [name, []]));
}

/** Each raw tag under the value of a field that `values` renames it to. */
export function renamed(
  field: string,
  values: Readonly<Record<string, string>>,
): Record<string, readonly AttributePath[]> {
  return Object.fromEntries(
    Object.entries(values).map(([rawTag, value]) => [rawTag, [[field, value]]]),
  );
}

// 🔏 Private Functions
