import { Injectable } from "@nestjs/common";

/**
 * Tells a model failure the user can fix from one to raise.
 */
@Injectable()
export class ModelFailuresService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Whether a model error is a missing variable: a configuration key Nest cannot read. */
  public isConfigurationFailure(error: unknown): boolean {
    return (
      error instanceof Error &&
      error.message.startsWith('Configuration key "OPENROUTER_')
    );
  }
}
