import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../../../ingestion-run/ingestion-run.service";

import type { IngestTextArguments, LibraryEntry } from "../../literature.types";
import type { Text } from "@codebase/lexico-db";

/** Ingest a single text entry and emit consistent progress/error logs. */
@Injectable()
export class LiteratureTextIngestionService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LoggerService) private readonly logger: LoggerService,
    @Inject(IngestionRunService)
    private readonly ingestionRunService: IngestionRunService,
  ) {
    this.logger.setContext(LiteratureTextIngestionService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds hierarchy prefix for literature ingestion.
   */
  private buildHierarchyPrefix(
    authorSlug: string,
    parentText: Text | undefined,
  ): string {
    if (!parentText) {
      return "";
    }

    return `${parentText.slug.replace(`${authorSlug}/`, "")} / `;
  }

  /** Resolves the parent text for the current entry path, if present. */
  private resolveParentText(args: {
    authorSlug: string;
    parentTexts: Map<string, Text>;
    textEntry: LibraryEntry;
  }): Text | undefined {
    const { authorSlug, parentTexts, textEntry } = args;
    if (textEntry.pathParts.length === 0) {
      return undefined;
    }

    const currentPath = [authorSlug, ...textEntry.pathParts].join("/");
    return parentTexts.get(currentPath);
  }

  // 🌎 Public Methods

  /** Runs ingestion for one text entry with standardized start, error, and completion logs. */
  public async ingestTextWithLogging(
    dependencies: {
      ingestText: (args: IngestTextArguments) => Promise<void>;
    },
    argumentsObject: {
      authorEntity: IngestTextArguments["author"];
      authorSlug: string;
      currentText: number;
      parentTexts: Map<string, Text>;
      textEntry: LibraryEntry;
      totalTexts: number;
    },
  ): Promise<void> {
    const {
      authorEntity,
      authorSlug,
      currentText,
      parentTexts,
      textEntry,
      totalTexts,
    } = argumentsObject;

    const parentText = this.resolveParentText({
      authorSlug,
      parentTexts,
      textEntry,
    });
    const hierarchy = this.buildHierarchyPrefix(authorSlug, parentText);
    const key = {
      author: textEntry.authorSlug,
      path: textEntry.path,
      source: textEntry.provider,
    };

    const position = `${key.author}/${key.path}`;
    this.logger.info("📍 Reached position", undefined, { position });

    this.logger.info("📜 Ingesting text", undefined, {
      hierarchy,
      provider: textEntry.provider,
      title: textEntry.title,
    });

    try {
      await dependencies.ingestText({
        author: authorEntity,
        key,
        parentText,
        textSlugName: textEntry.textSlug,
        title: textEntry.title,
      });
    } catch (error: unknown) {
      if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
      this.logger.error(
        "📜 Failed processing text",
        this.ingestionRunService.describeError(error),
        {
          hierarchy,
          position,
          provider: textEntry.provider,
          title: textEntry.title,
        },
      );
    }

    this.logger.info("📜 Ingested text", undefined, {
      count: currentText,
      hierarchy,
      percent: Number(((currentText / totalTexts) * 100).toFixed(2)),
      provider: textEntry.provider,
      title: textEntry.title,
      total: totalTexts,
    });
  }
}
