// 🔐 Private Constants

// 🔑 Public Constants

/** Matches the front matter block and captures its contents. */
export const FRONT_MATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---/u;

/** Matches every inline markdown link target. */
export const LINK_PATTERN = /\]\(([^)\s]+)\)/gu;

/** Longest a SKILL.md body may be, in lines. */
export const MAXIMUM_BODY_LINES = 500;

/** Longest a skill description may be, in characters. */
export const MAXIMUM_DESCRIPTION_LENGTH = 1024;

/** Longest a skill name may be, in characters. */
export const MAXIMUM_NAME_LENGTH = 64;
