import { Inject, Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { LibraryTextsService } from "../../../../../library/modules/library-texts/library-texts.service";

import type { LibraryEntry } from "../../literature.types";

/**
 * Scans `library_texts` and returns the literature texts it holds.
 */
@Injectable()
export class LiteratureLibraryScanService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryTextsService)
    private readonly libraryTextsService: LibraryTextsService,
    @Inject(LoggerService) private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LiteratureLibraryScanService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Qualifies the slug of every entry another provider also supplies, so each collection keeps its Text; the first provider keeps the plain slug. */
  private qualifyDuplicateSlugs(texts: LibraryEntry[]): LibraryEntry[] {
    const groups = _.groupBy(texts, (entry) =>
      [entry.authorSlug, ...entry.pathParts, entry.textSlug].join("/"),
    );
    const plainProvider = _.mapValues(groups, (group) =>
      _.min(group.map((entry) => entry.provider)),
    );
    return texts.map((entry) => {
      const key = [entry.authorSlug, ...entry.pathParts, entry.textSlug].join(
        "/",
      );
      const isDuplicate = (groups[key]?.length ?? 0) > 1;
      return isDuplicate && entry.provider !== plainProvider[key]
        ? { ...entry, textSlug: `${entry.textSlug}--${entry.provider}` }
        : entry;
    });
  }

  // 🌎 Public Methods

  /**
   * Lists every stored text, without its content.
   */
  public async scanLibrary(): Promise<LibraryEntry[]> {
    const keys = await this.libraryTextsService.listKeys();
    return this.qualifyDuplicateSlugs(
      keys.map(({ author, path, source }) => {
        const parts = path.split("/");
        const textSlug = parts.pop() ?? "";
        return {
          authorSlug: author,
          path,
          pathParts: parts,
          provider: source,
          textSlug,
          title: _.startCase(textSlug),
        };
      }),
    );
  }
}
