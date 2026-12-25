// 🔐 Private Constants

// 🔑 Public Constants

/** Characters a regular expression reads as syntax rather than as text. */
export const REGULAR_EXPRESSION_SYNTAX = /[$()*+.?[\\\]^{|}]/g;

/** A TypeScript file holding code, which a declaration file does not. */
export const TYPESCRIPT_SOURCE_PATTERN = /(?<!\.d)\.(?:[cm]?ts|tsx)$/;
