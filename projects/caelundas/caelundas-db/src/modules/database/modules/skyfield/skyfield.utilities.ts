import type { ValueTransformer } from "typeorm";

// 🌎 Public Functions

/**
 * Carries a `bigint` column as a number. Postgres sends it as text, and every stored value is far below the largest safe integer.
 */
export function createBigintTransformer(): ValueTransformer {
  return {
    from: (value?: null | string): null | number | undefined =>
      value === null || value === undefined ? value : Number(value),
    to: (value?: null | number): null | number | undefined => value,
  };
}

// 🔏 Private Functions
