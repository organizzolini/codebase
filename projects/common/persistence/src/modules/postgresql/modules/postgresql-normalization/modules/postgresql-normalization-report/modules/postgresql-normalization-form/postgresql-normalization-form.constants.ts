import type { PostgresNormalizationForm } from "../../../../postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Every normal form, lowest first. */
export const POSTGRES_NORMALIZATION_FORMS: readonly PostgresNormalizationForm[] =
  [
    "First Normal Form",
    "Second Normal Form",
    "Third Normal Form",
    "Boyce-Codd Normal Form",
    "Fourth Normal Form",
    "Fifth Normal Form",
  ];
