import { Injectable } from "@nestjs/common";

import {
  formatDefinition,
  formatProjects,
  formatWord,
  groupWords,
  listGroupRows,
  projectsOf,
  toRow,
} from "../../comparison-report.constants";

import type { ComparisonRow } from "../comparison-layout/comparison-layout.types";
import type { CreatedWord, WordListing } from "@coinagerie/interface";

/**
 * Lists the created words: those nothing defines first, grouped by where they
 * are, then each with its definitions.
 */
@Injectable()
export class CreatedRowsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The note of the projects already listing a word. */
  private describeAlso({ alsoIn }: CreatedWord): string {
    return alsoIn.length === 0 ? "" : `also in ${formatProjects(alsoIn)}`;
  }

  /** Where a word with no definition is. */
  private describeBarePlace(entry: CreatedWord): string {
    const note = ["undefined", this.describeAlso(entry)]
      .filter(Boolean)
      .join(", ");

    return `${formatProjects(projectsOf(entry.listings))} (${note})`;
  }

  /** A word with its definitions. */
  private describeCreated(entry: CreatedWord): string {
    const also = this.describeAlso(entry);
    const note = also && ` (${also})`;
    const word = formatWord(entry.word);
    const [first] = entry.listings;

    return first && entry.listings.length === 1
      ? `- ${word} ${this.describeListing(first, note)}`
      : `- ${word}${note}:${this.describeListings(entry.listings)}`;
  }

  /** Projects, their note, and the definition they give. */
  private describeListing(
    { definition, projects }: WordListing,
    note: string,
  ): string {
    return `in ${formatProjects(projects)}${note}: ${formatDefinition(definition)}`;
  }

  /** Definitions that differ, one line each. */
  private describeListings(listings: readonly WordListing[]): string {
    let lines = "";

    for (const listing of listings) {
      lines += `\n  - ${this.describeListing(listing, "")}`;
    }

    return lines;
  }

  /** Whether nothing defines a word anywhere. */
  private isBare({ listings }: CreatedWord): boolean {
    return listings.every(({ definition }) => definition === "");
  }

  /** The words that only need naming, never folded. */
  private listBare(created: readonly CreatedWord[]): ComparisonRow[] {
    const bare = created.filter((entry) => this.isBare(entry));
    const groups = groupWords(bare, (entry) => this.describeBarePlace(entry));

    return listGroupRows(groups, "Created", true);
  }

  /** A row each, never folded while a definition is owed. */
  private listDefined(created: readonly CreatedWord[]): ComparisonRow[] {
    const rows: ComparisonRow[] = [];

    for (const entry of created) {
      if (!this.isBare(entry)) rows.push(this.toCreatedRow(entry));
    }

    return rows;
  }

  /** One word's own row. */
  private toCreatedRow(entry: CreatedWord): ComparisonRow {
    return toRow(
      "Created",
      this.describeCreated(entry),
      entry.listings.some(({ definition }) => definition === ""),
    );
  }

  // 🌎 Public Methods

  /** The rows of the created words. */
  list(created: readonly CreatedWord[]): ComparisonRow[] {
    return [...this.listBare(created), ...this.listDefined(created)];
  }
}
