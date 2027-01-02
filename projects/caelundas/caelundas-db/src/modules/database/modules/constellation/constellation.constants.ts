import type { ValueTransformer } from "typeorm";

// 🔐 Private Constants

// 🔑 Public Constants

/** A Postgres `bigint` read as a number; it arrives as text. */
export const BIGINT_NUMBER_TRANSFORMER: ValueTransformer = {
  from: (value?: null | string): null | number | undefined =>
    value === null || value === undefined ? value : Number(value),
  to: (value?: null | number): null | number | undefined => value,
};
