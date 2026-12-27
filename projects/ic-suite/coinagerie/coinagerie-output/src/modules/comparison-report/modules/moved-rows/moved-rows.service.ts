import { Injectable } from "@nestjs/common";

import {
  formatDefinition,
  formatProjects,
  formatWord,
  groupWords,
  lacksDefinition,
  listGroupRows,
  projectsOf,
  toRow,
} from "../../comparison-report.constants";

import type { ComparisonRow } from "../comparison-layout/comparison-layout.types";
import type { MovedWord, WordListing } from "@coinagerie/interface";

/**
 * Lists the moved words: those that mean the same grouped by their route, the
 * others each with what it meant before and after.
 */
@Injectable()
export class MovedRowsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where a word left and where it went. */
  private describeRoute({ after, before }: MovedWord): string {
    return `${formatProjects(projectsOf(before))} → ${formatProjects(projectsOf(after))}`;
  }

  /** One side's definitions, naming projects where they differ. */
  private describeSide(
    label: string,
    listings: readonly WordListing[],
  ): string {
    return listings
      .map(({ definition, projects }) => {
        const owners =
          listings.length > 1 ? ` (${formatProjects(projects)})` : "";

        return `\n  - ${label}${owners}: ${formatDefinition(definition)}`;
      })
      .join("");
  }

  /** Whether a word means the same where it went, or as little everywhere. */
  private isUnchanged({ after, before }: MovedWord): boolean {
    const isMixed =
      lacksDefinition(after) &&
      after.some(({ definition }) => definition !== "");

    return (
      !isMixed && this.listDefinitions(after) === this.listDefinitions(before)
    );
  }

  /** The words whose definition moved with them. */
  private listChanged(
    moved: readonly MovedWord[],
    isOpen: boolean,
  ): ComparisonRow[] {
    const rows: ComparisonRow[] = [];

    for (const entry of moved) {
      if (!this.isUnchanged(entry)) rows.push(this.toMovedRow(entry, isOpen));
    }

    return rows;
  }

  /** The definitions of a side, in an order of their own. */
  private listDefinitions(listings: readonly WordListing[]): string {
    return JSON.stringify(
      listings.map(({ definition }) => definition).toSorted(),
    );
  }

  /** The words that mean what they did, by route. */
  private listSame(
    moved: readonly MovedWord[],
    isOpen: boolean,
  ): ComparisonRow[] {
    const same = moved.filter((entry) => this.isUnchanged(entry));
    const note = isOpen ? " (undefined)" : "";
    const groups = groupWords(
      same,
      (entry) => `${this.describeRoute(entry)}${note}`,
    );

    return listGroupRows(groups, "Moved", isOpen);
  }

  /** A word whose definition changed with it. */
  private toMovedRow(entry: MovedWord, isOpen: boolean): ComparisonRow {
    const sides = [
      this.describeSide("before", entry.before),
      this.describeSide("after", entry.after),
    ].join("");

    return toRow(
      "Moved",
      `- ${formatWord(entry.word)}: ${this.describeRoute(entry)}${sides}`,
      isOpen,
    );
  }

  // 🌎 Public Methods

  /** The rows of the moved words, first those nothing defines where they went. */
  list(moved: readonly MovedWord[]): ComparisonRow[] {
    const bare = moved.filter(({ after }) => lacksDefinition(after));
    const defined = moved.filter(({ after }) => !lacksDefinition(after));

    return [
      ...this.listSame(bare, true),
      ...this.listChanged(bare, true),
      ...this.listSame(defined, false),
      ...this.listChanged(defined, false),
    ];
  }
}
