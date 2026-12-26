import { Injectable } from "@nestjs/common";

import {
  collapse,
  compareKeys,
  followProject,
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
  MeasuredProject,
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
   * The projects of both sides, a pair under the after side's name. Each is in
   * one entry, so none takes another's words.
   */
  private matchProjects(args: CompareArguments): ComparedProject[] {
    const none = new Map<string, string>();
    const pairs = this.pairByFolder(args);
    const paired = new Set(pairs.values());
    const gone: ComparedProject[] = [];

    for (const project of args.before.projects) {
      if (paired.has(project)) continue;

      const namesake = args.after.projects.find(
        (other) => other.name === project.name && !pairs.has(other),
      );

      if (namesake) pairs.set(namesake, project);
      else
        gone.push({ after: none, before: project.words, name: project.name });
    }

    return [
      ...args.after.projects.map((project) => ({
        after: project.words,
        before: pairs.get(project)?.words ?? none,
        name: project.name,
      })),
      ...gone,
    ];
  }

  /**
   * Each after project with the before one its folder held, followed through
   * git's renames. A folder is not taken from a namesake elsewhere.
   */
  private pairByFolder({
    after,
    before,
    renames = new Map(),
  }: CompareArguments): Map<MeasuredProject, MeasuredProject> {
    const folders = new Map(
      after.projects.map((project) => [project.root, project]),
    );
    const names = new Set(before.projects.map(({ name }) => name));
    const pairs = new Map<MeasuredProject, MeasuredProject>();

    for (const project of before.projects) {
      const folder = followProject(project.root, renames);
      const held = folders.get(folder);

      if (
        held &&
        !pairs.has(held) &&
        (folder !== project.root ||
          held.name === project.name ||
          !names.has(held.name))
      ) {
        pairs.set(held, project);
      }
    }

    return pairs;
  }

  // 🌎 Public Methods

  /** What the after side's words differ from the before's in. */
  compare(args: CompareArguments): CoinagerieComparison {
    const words = this.gatherWords(this.matchProjects(args));

    return this.classify(words, args.after);
  }
}
