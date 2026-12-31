import type { AttributePath } from "../../../attributes/attributes.types";

// 🌎 Public Functions

/** The Event Type of the events a raw tag marks, and what else it implies. */
export function eventType(
  rawTag: string,
  type: string,
  implied: readonly AttributePath[] = [],
): Record<string, readonly AttributePath[]> {
  return { [rawTag]: [["Event Type", type], ...implied] };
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
