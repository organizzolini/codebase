import { ConfigurationService } from "@coinagerie/input";
import { Injectable } from "@nestjs/common";

import { VocabularyService } from "../../../vocabulary/vocabulary.service";

import type { ReadProject } from "./measurement.types";
import type { LoadConfigurationArguments } from "@coinagerie/input";

/**
 * Reads what a project is: its configuration and the words its code uses, which
 * checking, writing, printing and comparing all start from.
 */
@Injectable()
export class MeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly vocabularyService: VocabularyService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** One project's configuration, loaded, and the words collected under it. */
  async readProject(args: LoadConfigurationArguments): Promise<ReadProject> {
    const configuration =
      await this.configurationService.loadConfiguration(args);

    return {
      configuration,
      words: await this.vocabularyService.collect(configuration),
    };
  }
}
