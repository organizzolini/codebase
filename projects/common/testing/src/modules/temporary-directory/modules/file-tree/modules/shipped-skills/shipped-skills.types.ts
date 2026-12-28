// 🏷️ Types

/** One shipped skill, as it will exist once installed. */
export interface ShippedSkill {
  readonly body: string;
  readonly description: unknown;
  /** The directory's name, which the skill's own name must match. */
  readonly directory: string;
  readonly name: unknown;
  /** The skill directory's absolute path. */
  readonly root: string;
}
