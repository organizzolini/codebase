import { Injectable } from "@nestjs/common";

import {
  collapse,
  compareKeys,
  followProject,
  listByDefinition,
  listRedefinitions,
  nameByRoot,
} from "./comparison.constants";

import type {
  CompareArguments,
  ComparedProject,
  WordChanges,
} from "./comparison.types";
import type {
  CoinagerieComparison,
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
        created.push({ alsoIn: changes.kept, listings: after, word });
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
    projects: ReadonlyMap<string, ComparedProject>,
  ): Map<string, WordChanges> {
    const words = new Map<string, WordChanges>();
    const sorted = [...projects].toSorted(([first], [second]) =>
      compareKeys(first, second),
    );

    for (const [project, { after, before }] of sorted) {
      for (const word of new Set([...before.keys(), ...after.keys()])) {
        const changes = words.get(word) ?? {
          joined: [],
          kept: [],
          left: [],
          redefined: [],
        };
        words.set(word, changes);
        this.gatherWord(changes, project, {
          after: after.get(word),
          before: before.get(word),
        });
      }
    }

    return words;
  }

  /**
   * The projects of both sides under the after side's names: one is matched by
   * its folder, followed through git's renames, else by its name.
   */
  private matchProjects({
    after,
    before,
    renames = new Map(),
  }: CompareArguments): Map<string, ComparedProject> {
    const names = nameByRoot(after.projects);
    const projects = new Map<string, ComparedProject>(
      after.projects.map(({ name, words }) => [
        name,
        { after: words, before: new Map<string, string>() },
      ]),
    );

    for (const { name, root, words } of before.projects) {
      const current = names.get(followProject(root, renames)) ?? name;
      const project = projects.get(current) ?? {
        after: new Map<string, string>(),
        before: new Map<string, string>(),
      };
      projects.set(current, { ...project, before: words });
    }

    return projects;
  }

  // 🌎 Public Methods

  /** What the after side's words differ from the before's in. */
  compare(args: CompareArguments): CoinagerieComparison {
    return this.classify(this.gatherWords(this.matchProjects(args)));
  }
}
