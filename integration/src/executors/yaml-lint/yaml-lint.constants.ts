// 🔐 Private Constants

// 🔑 Public Constants

/** Default uv project supplying yamllint. */
export const DEFAULT_UV_PROJECT = "configuration/python";

/** Matches one parsable yamllint error line (`path:line:column: [error] ...`). */
export const ERROR_FINDING = /^([^\s:]+):\d+:\d+:\s+\[error\]/gmu;
