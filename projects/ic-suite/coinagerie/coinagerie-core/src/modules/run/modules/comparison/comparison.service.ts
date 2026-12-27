import { Injectable } from "@nestjs/common";

import {
  collapse,
  compareKeys,
  listByDefinition,
  listRedefinitions,
} from "./comparison.constants";

import type {
  CompareArguments,
  ComparedProject,
  WordChanges,
} from "./comparison.types";
import type {
  CoinagerieComparison,
  CoinagerieMeasurement,
  CreatedWord,
  DeletedWord,
  MovedWord,
  RedefinedWord,
} from "@coinagerie/interface";

/**
 * Says which words one measurement has that another lacks, and which changed
 * home or definition. Pure: projects are matched first, then words. Words are
 * data, such as `constructor`, so they are only ever keys of maps.
 */
@Injectable()
export class ComparisonService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sorts each word's changes into the four lists. */
  private classify(
    words: ReadonlyMap<string, WordChanges>,
    { glossaries = [] }: CoinagerieMeasurement,
  ): CoinagerieComparison {
    const created: CreatedWord[] = [];
    const deleted: DeletedWord[] = [];
    const moved: MovedWord[] = [];
    const redefined: RedefinedWord[] = [];
    const sorted = [...words].toSorted(([first], [second]) =>
      compareKeys(first, second),
    );

    for (const [word, changes] of sorted) {
      const before = listByDefinition(changes.left);
      const after = listByDefinition(changes.joined);

      if (before.length > 0 && after.length > 0) {
        moved.push({ after, before, word });
      } else if (after.length > 0) {
        const listed = glossaries.filter((other) => other.words.includes(word));
        const alsoIn = [...changes.kept, ...listed.map(({ name }) => name)];

        created.push({
          alsoIn: alsoIn.toSorted(compareKeys),
          listings: after,
          word,
        });
      } else if (before.length > 0) {
        deleted.push({ listings: before, word });
      }

      redefined.push(...listRedefinitions(word, changes.redefined));
    }

    return { created, deleted, moved, redefined };
  }

  /** What one project did with one word. */
  private gatherWord(
    changes: WordChanges,
    project: string,
    {
      after,
      before,
    }: { after?: string | undefined; before?: string | undefined },
  ): void {
    if (before === undefined) {
      changes.joined.push({ definition: collapse(String(after)), project });
    } else if (after === undefined) {
      changes.left.push({ definition: collapse(before), project });
    } else {
      changes.kept.push(project);

      if (collapse(before) !== collapse(after)) {
        changes.redefined.push({
          after: collapse(after),
          before: collapse(before),
          project,
        });
      }
    }
  }

  /** Every word's changes, over the projects by name. */
  private gatherWords(
    projects: readonly ComparedProject[],
  ): Map<string, WordChanges> {
    const words = new Map<string, WordChanges>();
    const sorted = projects.toSorted((first, second) =>
      compareKeys(first.name, second.name),
    );

    for (const { after, before, name } of sorted) {
      for (const word of new Set([...before.keys(), ...after.keys()])) {
        const changes = words.get(word) ?? {
          joined: [],
          kept: [],
          left: [],
          redefined: [],
        };
        words.set(word, changes);
        this.gatherWord(changes, name, {
          after: after.get(word),
          before: before.get(word),
        });
      }
    }

    return words;
  }

  /**
   * The projects of both sides, a pair under the after side's name, less
   * any that moved to a folder not measured.
   */
  private matchProjects({
    after,
    before,
    moves,
  }: CompareArguments): ComparedProject[] {
    const none = new Map<string, string>();
    const former = new Map(
      before.projects.map(({ root, words }) => [moves.get(root), words]),
    );

    return [
      ...after.projects.map(({ name, root, words }) => ({
        after: words,
        before: former.get(root) ?? none,
        name,
      })),
      ...before.projects
        .filter(({ root }) => moves.get(root) === undefined)
        .map(({ name, words }) => ({ after: none, before: words, name })),
    ];
  }

  // 🌎 Public Methods

  /** What the after side's words differ from the before's in. */
  compare(args: CompareArguments): CoinagerieComparison {
    const words = this.gatherWords(this.matchProjects(args));

    return this.classify(words, args.after);
  }
}
