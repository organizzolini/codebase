import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { LibrarySource } from "@codebase/lexico-db";

import { LEXICO_INGESTION_BY_ID } from "../../../lexico-ingestion/lexico-ingestion.constants";
import { StoredTextService } from "../../../stored-text/stored-text.service";

import type { LibrarySourceRange } from "./library-sources.types";

/**
 * Reads, lists and saves `library_sources`, ordering paths by their bytes.
 */
@Injectable()
export class LibrarySourcesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(LibrarySource)
    private readonly sourceRepository: Repository<LibrarySource>,
    private readonly storedTextService: StoredTextService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Compares two paths by their bytes, as `COLLATE "C"` does. */
  private compare(left: string, right: string): number {
    return Buffer.compare(Buffer.from(left), Buffer.from(right));
  }

  // 🌎 Public Methods

  /**
   * Fails a run the site refused, which would otherwise report success.
   *
   * @param outcomes - Whether each item fetched was stored.
   * @throws When there were items and none was stored.
   */
  public assertAnyStored(source: string, outcomes: boolean[]): void {
    if (outcomes.length > 0 && !outcomes.includes(true)) {
      throw new Error(
        `Every fetch failed (${outcomes.length}), so nothing of ${source} was stored`,
      );
    }
  }

  /** The stored file, or `null` when there is none. */
  public async findContent(
    source: string,
    path: string,
  ): Promise<null | string> {
    const row = await this.sourceRepository.findOneBy({ path, source });
    return row?.content ?? null;
  }

  /** The paths stored for a source, in byte order, without their files. */
  public async listPaths(source: string): Promise<string[]> {
    const rows = await this.sourceRepository
      .createQueryBuilder("file")
      .select("file.path", "path")
      .where("file.source = :source", { source })
      .orderBy('file.path COLLATE "C"')
      .getRawMany<{ path: string }>();
    return rows.map((row) => row.path);
  }

  /**
   * A file `listPaths` named.
   *
   * @throws When it is no longer stored.
   */
  public async readContent(source: string, path: string): Promise<string> {
    const content = await this.findContent(source, path);
    if (content === null) {
      throw new Error(`No stored file ${path} of ${source}`);
    }
    return content;
  }

  /** Adds the file, or replaces the one stored if it changed. */
  public async save(
    source: string,
    path: string,
    content: string,
  ): Promise<void> {
    await this.sourceRepository.upsert(
      {
        content: this.storedTextService.stripNulCharacters(content),
        createdBy: LEXICO_INGESTION_BY_ID,
        path,
        source,
        updatedBy: LEXICO_INGESTION_BY_ID,
      },
      {
        conflictPaths: ["source", "path"],
        skipUpdateIfNoValuesChanged: true,
      },
    );
  }

  /** The paths from `start` to `end`, both included, in byte order. */
  public selectRange(
    paths: string[],
    { end, start }: LibrarySourceRange,
  ): string[] {
    return paths
      .filter(
        (path) =>
          (start === undefined || this.compare(path, start) >= 0) &&
          (end === undefined || this.compare(path, end) <= 0),
      )
      .toSorted((left, right) => this.compare(left, right));
  }
}
