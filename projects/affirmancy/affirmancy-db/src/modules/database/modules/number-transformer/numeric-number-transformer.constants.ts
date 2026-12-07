import type { ValueTransformer } from "typeorm";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reads numeric columns as numbers; Postgres sends them as strings. */
export const NUMERIC_NUMBER_TRANSFORMER = {
  from: (value: null | string): null | number =>
    value === null ? null : Number(value),
  to: (value: unknown): unknown => value,
} satisfies ValueTransformer;
