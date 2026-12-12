// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The most levels a grouping may nest, as the API allows.
 */
export const MAXIMUM_GROUP_LEVELS = 4;

/**
 * The shape fields a grouping may name, each with what it holds.
 */
export const SHAPE_GROUP_FIELDS = [
  {
    description: "How many rows the meander has",
    key: "rows",
    label: "Rows",
  },
  {
    description: "How many columns the meander has",
    key: "columns",
    label: "Columns",
  },
] as const;

/**
 * The shape fields a sort may name, each with what it holds.
 */
export const SHAPE_SORT_FIELDS = [
  {
    description: "How many rows the meander has",
    key: "rows",
    label: "Rows",
  },
  {
    description: "How many columns the meander has",
    key: "columns",
    label: "Columns",
  },
  {
    description: "Which lattice the meander sits on",
    key: "lattice",
    label: "Lattice",
  },
  {
    description: "How many times the meander repeats",
    key: "repeats",
    label: "Repeats",
  },
  {
    description: "Whether the meander comes from the historical corpus",
    key: "isHardcoded",
    label: "Hardcoded",
  },
  { description: "The meander's code", key: "code", label: "Code" },
] as const;
