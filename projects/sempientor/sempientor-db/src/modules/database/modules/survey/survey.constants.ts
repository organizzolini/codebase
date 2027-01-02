// 🔐 Private Constants

// 🔑 Public Constants

/** The kind of gap a survey looks for. */
export const surveyKind = {
  morphological: "morphological",
} as const;

/** The survey kinds, as the enum column lists them. */
export const surveyKinds = Object.values(surveyKind);
