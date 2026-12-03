import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ResearchService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import {
  INFERENCE_SETTING_NAMES,
  MissingInferenceSettingsError,
} from "./preflight.constants";

/**
 * The checks `generate-affirmations` and `semantics` make before any subject starts. The
 * OpenRouter settings are optional in the CLI's environment schema, so that
 * `seed` runs without them; the commands that call a model check them here.
 */
@Injectable()
export class PreflightService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configuration: ConfigService,
    private readonly research: ResearchService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PreflightService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Fails naming each OpenRouter setting that is not set. */
  requireInferenceSettings(): void {
    const missing = INFERENCE_SETTING_NAMES.filter(
      (name) => !this.configuration.get<string>(name),
    );

    if (missing.length > 0) {
      throw new MissingInferenceSettingsError(missing);
    }
  }

  /** Fails with the research service's error, which names `nx run infrastructure:searxng:up`, unless SearxNG answers. */
  async requireSearxng(): Promise<void> {
    await this.research.requireSearxng();
  }
}
