import { z } from "zod";

// 🔏 Private Constants

// 🌎 Public Constants

/** Most words one skill description may hold. */
export const MAXIMUM_DESCRIPTION_WORDS = 128;

/** Most characters all authored descriptions may hold together in the listing. */
export const MAXIMUM_TOTAL_DESCRIPTION_CHARACTERS = 12_288;

/** Where every installed skill lives, relative to the workspace root. */
export const SKILLS_DIRECTORY = ".agents/skills";

/** The lockfile naming each skill installed from a source. */
export const SKILLS_LOCK_PATH = "skills-lock.json";

/** The lockfile source of a skill this repository authors and publishes. */
export const AUTHORED_SOURCE = "organizzolini/codebase";

/** Where a locked local source starts when it names an authored skill. */
export const AUTHORED_LOCAL_PREFIX = "./projects/";

/** The file each skill folder holds its front matter in. */
export const SKILL_FILE_NAME = "SKILL.md";

/** Matches a front matter block and captures its contents. */
export const FRONT_MATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---/u;

/** Schema for the parts of `skills-lock.json` this check reads. */
export const SKILLS_LOCK_SCHEMA = z.looseObject({
  skills: z.record(
    z.string(),
    z.looseObject({
      skillPath: z.string().optional(),
      source: z.string(),
    }),
  ),
});
