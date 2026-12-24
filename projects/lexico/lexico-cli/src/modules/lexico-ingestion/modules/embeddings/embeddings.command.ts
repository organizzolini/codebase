import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { EmbeddingsService } from "./embeddings.service";

/**
 * Embeds each lemma's translations with the configured hosted model.
 */
@Command({
  description:
    "Embed each lemma's translations with OPENROUTER_EMBEDDING_MODEL, skipping those already embedded from the same text",
  name: "embeddings",
})
@Injectable()
export class EmbeddingsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configuration: ConfigService,
    private readonly embeddingsService: EmbeddingsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(EmbeddingsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads a variable this command cannot do without. */
  private require(name: string): string {
    const value = this.configuration.get<string>(name);

    if (!value) {
      throw new Error(`Set ${name} to embed translations`);
    }

    return value;
  }

  // 🌎 Public Methods

  /** Embeds what has no current vector, refusing to start without both variables. */
  async run(): Promise<void> {
    this.require("OPENROUTER_API_KEY");
    const model = this.require("OPENROUTER_EMBEDDING_MODEL");

    this.logger.info("🧭 Embedding translations", undefined, { model });
    await this.embeddingsService.embed(model);
  }
}
