// 🔐 Private Constants

// 🔑 Public Constants

/** Transformer that reads a bigint column back as a number. */
export const COUNT_TRANSFORMER = {
  from: Number,
  to: (value: number): number => value,
};

/** The kind of position a morpheme occupies in a word. */
export const morphemeKind = {
  circumfix: "circumfix",
  infix: "infix",
  interfix: "interfix",
  prefix: "prefix",
  root: "root",
  suffix: "suffix",
} as const;

/** The morpheme kinds, as the enum column lists them. */
export const morphemeKinds = Object.values(morphemeKind);
