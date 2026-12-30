import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { AnalyticalIngestService } from "../../analytical-ingest.service";

import type { OnApplicationBootstrap } from "@nestjs/common";

/**
 * Keeps answers read from the analytical copies until those change, and builds
 * each once as the application starts, so no visitor waits for the first.
 */
@Injectable()
export class AnalyticalAnswersService implements OnApplicationBootstrap {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(AnalyticalAnswersService.name);
  }

  // 🔐 Private Fields

  /** Every answer kept, to build at the start. */
  private readonly answers: (() => Promise<unknown>)[] = [];

  /** The snapshot read now in flight, shared by everything asked meanwhile. */
  private reading: Promise<string> | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The snapshot the copies are at, read once however many ask together. */
  private async snapshot(): Promise<string> {
    this.reading ??= this.analyticalIngestService
      .readSnapshot(this.dataSource)
      .finally(() => {
        this.reading = undefined;
      });

    return this.reading;
  }

  // 🌎 Public Methods

  /**
   * A reader of what `build` answers, which builds again only once the copies
   * change or a build fails. Call it in a constructor.
   */
  public keep<Answer>(build: () => Promise<Answer>): () => Promise<Answer> {
    let latest: undefined | { answer: Promise<Answer>; snapshot: string };

    const read = async (): Promise<Answer> => {
      // Read before the rows: a refresh in between only costs another build.
      const snapshot = await this.snapshot();

      // Nothing awaits between these lines, so callers arriving together share a build.
      if (latest?.snapshot !== snapshot) {
        const answer = build();

        latest = { answer, snapshot };
        // Once per build, not per caller: the first would clear it under the rest.
        answer.catch(() => {
          if (latest?.answer === answer) latest = undefined;
        });
      }

      return latest.answer;
    };

    this.answers.push(read);

    return read;
  }

  /** Builds every answer without holding up the start; a failed one waits for its first reader. */
  public onApplicationBootstrap(): void {
    for (const read of this.answers) {
      read().catch((error: unknown) => {
        this.logger.warn(
          "🔥 Failed building an answer at the start",
          undefined,
          {
            error: String(error),
          },
        );
      });
    }
  }
}
