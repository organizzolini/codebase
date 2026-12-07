// 🔐 Private Constants

// 🔑 Public Constants

/** The settings every command that calls the model needs. */
export const INFERENCE_SETTING_NAMES = [
  "OPENROUTER_API_KEY",
  "OPENROUTER_MODEL",
] as const;

/** A setting a command needs is missing, so it fails before it does any work. */
export class MissingInferenceSettingsError extends Error {
  constructor(missing: readonly string[]) {
    super(
      `${missing.join(" and ")} ${missing.length === 1 ? "is" : "are"} not set. Set ${missing.length === 1 ? "it" : "them"} in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.`,
    );
    this.name = "MissingInferenceSettingsError";
  }
}
