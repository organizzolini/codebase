import { Injectable } from "@nestjs/common";

import { DataSource, IngestionCheckpoint } from "@codebase/sempientor-db";

import { RESUMABLE_BATCH_SIZE } from "./resumable-lines.constants";
import { splitLines } from "./resumable-lines.utilities";

import type {
  ResumableLinesInput,
  ResumableLinesResult,
} from "./resumable-lines.types";

/**
 * Reads a line stream in batches that each commit in one transaction with the
 * stream's checkpoint, so an interrupted run resumes after its last committed
 * batch and a finished stream is not read twice. What a batch writes is up to
 * the caller.
 */
@Injectable()
export class ResumableLinesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The lines of `checkpoint`'s stream that earlier runs committed. */
  private async committedLines(checkpoint: string): Promise<number> {
    const row = await this.dataSource
      .getRepository(IngestionCheckpoint)
      .findOneBy({ source: checkpoint });

    return row?.committedLines ?? 0;
  }

  // 🌎 Public Methods

  /**
   * Reads `stream` after the lines already committed, committing every
   * `batchSize` lines and the remainder; an error leaves the last commit.
   */
  async read<Result>({
    batchSize = RESUMABLE_BATCH_SIZE,
    checkpoint,
    commit,
    stream,
  }: ResumableLinesInput<Result>): Promise<ResumableLinesResult<Result>> {
    const resumedFrom = await this.committedLines(checkpoint);
    const batches: Result[] = [];
    let batch: string[] = [];
    let lineNumber = 0;

    const flush = async (): Promise<void> => {
      const lines = batch;
      const committedLines = lineNumber;

      batches.push(
        await this.dataSource.transaction(async (manager) => {
          const result = await commit(lines, manager);

          await manager.upsert(
            IngestionCheckpoint,
            { committedLines, source: checkpoint },
            ["source"],
          );

          return result;
        }),
      );
      batch = [];
    };

    for await (const line of splitLines(stream)) {
      lineNumber += 1;

      if (lineNumber > resumedFrom) {
        batch.push(line);
      }

      if (batch.length >= batchSize) {
        await flush();
      }
    }

    if (batch.length > 0) {
      await flush();
    }

    return { batches, resumedFrom };
  }
}
