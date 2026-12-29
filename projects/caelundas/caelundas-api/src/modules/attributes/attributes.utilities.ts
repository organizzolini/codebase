// 🌎 Public Functions

/** A stored key as every name outside the database writes it. */
export function toExternalKey(key: string): string {
  return key.replaceAll("_", "-");
}

// 🔏 Private Functions
