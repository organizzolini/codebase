// 🌎 Public Functions

/**
 * Returns the object keys as a typed array of the object's known keys. Plain,
 * not a service method: the symbol constants call it while they load, where no
 * injection exists.
 */
export function typedObjectKeys<T extends object>(object: T): (keyof T)[] {
  // type-coverage:ignore-next-line
  return Object.keys(object) as (keyof T)[];
}

/**
 * A typed `Object.fromEntries` that keeps the key union; the cast lives here
 * so callers need none.
 */
export function typedRecord<K extends string, V>(
  entries: readonly (readonly [K, V])[],
): Record<K, V> {
  // type-coverage:ignore-next-line
  return Object.fromEntries(entries) as Record<K, V>;
}

// 🔏 Private Functions
