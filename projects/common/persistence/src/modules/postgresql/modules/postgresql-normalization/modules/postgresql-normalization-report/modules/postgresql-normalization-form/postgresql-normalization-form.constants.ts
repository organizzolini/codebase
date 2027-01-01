import type { PostgresNormalizationBrokenForm } from "./postgresql-normalization-form.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a broken rule may leave, lowest first. */
export const POSTGRES_NORMALIZATION_BROKEN_FORMS: readonly PostgresNormalizationBrokenForm[] =
  ["1NF", "2NF", "3NF", "BCNF"];
