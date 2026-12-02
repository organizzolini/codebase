import { affirmancyEnvironmentSchema } from "@codebase/affirmancy-core";

/**
 * What every command validates at start: the database connection and the
 * SearxNG host, with their defaults, and the OpenRouter key and model when set.
 *
 * The two OpenRouter variables are optional here, though core requires them:
 * the module files load, and `ConfigModule` validates, wherever the workspace
 * tooling (`codependix-bound`) or the `seed` command runs with no key, and
 * `seed` calls no model. `InferenceService` reads them with `getOrThrow` on the
 * first model call, which fails naming the missing variable.
 */
export const environmentSchema = affirmancyEnvironmentSchema.partial({
  OPENROUTER_API_KEY: true,
  OPENROUTER_MODEL: true,
});
