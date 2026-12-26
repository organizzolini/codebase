import path from "node:path";

import { Injectable } from "@nestjs/common";

import type { ComparisonItem, FoundStack } from "./comparison-items.types";
import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
} from "@callidescope/interface";

/**
 * Lays a comparison out as the rows, stacks and names a report shows, in the
 * order it keeps them when there is not room for all.
 */
@Injectable()
export class ComparisonItemsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The callables wider and narrower. */
  private countBreadths(
    updated: readonly CallStackUpdate[],
  ): (readonly [number, string])[] {
    const changes = updated.map(
      ({ breadth }) => (breadth?.after ?? 0) - (breadth?.before ?? 0),
    );

    return [
      [changes.filter((change) => change > 0).length, "wider"],
      [changes.filter((change) => change < 0).length, "narrower"],
    ];
  }

  /**
   * The rows whose depth rose and fell, each saying how many entry points those
   * rows moved when that is another number.
   */
  private countDepths(
    updated: readonly CallStackUpdate[],
  ): (readonly [number, string])[] {
    return (["deeper", "shallower"] as const).map((word) => {
      const rows = updated.filter(({ depth }) => {
        const change = (depth?.after.value ?? 0) - (depth?.before.value ?? 0);

        return word === "deeper" ? change > 0 : change < 0;
      });
      const moved = new Set(
        rows.flatMap(({ address, entryPoints, movedOwnStack }) =>
          movedOwnStack === true ? [address, ...entryPoints] : entryPoints,
        ),
      ).size;
      const points = moved === 1 ? "entry point" : "entry points";

      return [
        rows.length,
        moved === 0 || moved === rows.length
          ? word
          : `${word} (${String(moved)} ${points})`,
      ];
    });
  }

  /** The entry points that only started or stopped being one. */
  private countRoles(
    items: readonly ComparisonItem[],
  ): (readonly [number, string])[] {
    const entries = items.filter((item) => item.kind === "entry");
    const started = entries.filter((item) => item.started).length;
    const stopped = entries.length - started;

    return [
      [started, started === 1 ? "now an entry point" : "now entry points"],
      [
        stopped,
        stopped === 1 ? "no longer an entry point" : "no longer entry points",
      ],
    ];
  }

  /** The stacks created and deleted. */
  private countRows(
    items: readonly ComparisonItem[],
  ): (readonly [number, string])[] {
    const changes = items.filter((item) => item.kind === "change");
    const created = changes.filter(({ side }) => side === "created").length;

    return [
      [created, "created"],
      [changes.length - created, "deleted"],
    ];
  }

  /** The stacks of what was created or got deeper. */
  private findStacks({
    created,
    updated,
  }: CallidescopeComparison): FoundStack[] {
    const rows = [
      ...created
        .filter((change) => !this.isEntryOnly(change))
        .map((change) => ({
          ...change,
          framesProjectName: change.projectName,
          marked: [],
        })),
      ...updated.map((update) => ({ ...update, marked: [update.address] })),
    ];

    return rows.flatMap(
      ({ frames = [], framesProjectName, marked, projectName }) =>
        frames.length === 0
          ? []
          : [
              {
                frames,
                marked,
                projectName,
                startProjectName: framesProjectName ?? projectName,
              },
            ],
    );
  }

  /**
   * One stack for each chain no longer chain of its project ends with, marking
   * what any of the chains folded into it marked.
   */
  private foldTails(found: readonly FoundStack[]): FoundStack[] {
    const keyOf = (
      { projectName }: FoundStack,
      frames: readonly string[],
    ): string => [projectName, ...frames].join("\n");
    const marks = new Map<string, string[]>();

    for (const stack of found) {
      const key = keyOf(stack, stack.frames);

      marks.set(key, [...(marks.get(key) ?? []), ...stack.marked]);
    }

    const tails = new Set<string>();
    const stacks = new Map(
      found.map((stack) => [keyOf(stack, stack.frames), stack]),
    );
    const folded = [...stacks].map(([key, stack]) => {
      const marked = [...(marks.get(key) ?? [])];

      // A stack is no longer than the depth limit, so its tails are few.
      for (let from = 1; from < stack.frames.length; from += 1) {
        const tail = keyOf(stack, stack.frames.slice(from));

        tails.add(tail);
        marked.push(...(marks.get(tail) ?? []));
      }

      return { key, stack: { ...stack, marked } };
    });

    return folded
      .filter(({ key }) => !tails.has(key))
      .map(({ stack }) => stack);
  }

  /** Whether a stack appeared or went only as its callable's role changed. */
  private isEntryOnly({ remains }: CallStackChange): boolean {
    return remains === "not-an-entry-point";
  }

  /** What stacks equal but for their entry point have in common. */
  private keyShared({
    frames,
    projectName,
    startProjectName,
  }: {
    readonly frames: readonly string[];
    readonly projectName: string;
    readonly startProjectName: string;
  }): string {
    // A chain of one frame has no tail to share.
    const shared = frames.length > 1 ? frames.slice(1) : frames;

    return [projectName, startProjectName, ...shared].join("\n");
  }

  /** What was created or deleted: table rows, and entry points alone. */
  private listChanges({ created, deleted }: CallidescopeComparison): {
    entries: ComparisonItem[];
    rows: ComparisonItem[];
  } {
    const changes = [
      ...created.map((change) => ({ change, side: "created" as const })),
      ...deleted.map((change) => ({ change, side: "deleted" as const })),
    ];

    return {
      entries: changes
        .filter(({ change }) => this.isEntryOnly(change))
        .map(({ change, side }) => ({
          change,
          kind: "entry" as const,
          projectName: change.projectName,
          started: side === "created",
        })),
      rows: changes
        .filter(({ change }) => !this.isEntryOnly(change))
        .map((item) => ({
          ...item,
          kind: "change" as const,
          projectName: item.change.projectName,
        })),
    };
  }

  /** The projects each name the report shows belongs to. */
  private listProjectsByName(
    { created, deleted, updated }: CallidescopeComparison,
    stacks: readonly FoundStack[],
  ): Map<string, Set<string>> {
    const projects = new Map<string, Set<string>>();
    const named = [
      ...created,
      ...deleted,
      ...updated,
      ...stacks.map(({ frames, startProjectName }) => ({
        address: String(frames[0]),
        projectName: startProjectName,
      })),
    ];

    for (const { address, projectName } of named) {
      const name = this.shortenAddress(address);

      projects.set(name, (projects.get(name) ?? new Set()).add(projectName));
    }

    return projects;
  }

  /** The stacks to show, saying where one starts when its heading does not. */
  private listStacks(comparison: CallidescopeComparison): ComparisonItem[] {
    const stacks = this.foldTails(this.findStacks(comparison));
    const projects = this.listProjectsByName(comparison, stacks);

    const sorted = stacks.toSorted(
      (first, second) =>
        second.frames.length - first.frames.length ||
        this.keyShared(first).localeCompare(this.keyShared(second)) ||
        String(first.frames[0]).localeCompare(String(second.frames[0])),
    );

    return sorted.map(({ frames, marked, projectName, startProjectName }) => ({
      frames,
      kind: "stack" as const,
      marked,
      projectName,
      startProjectName,
      startsIn:
        startProjectName !== projectName ||
        Number(projects.get(this.shortenAddress(String(frames[0])))?.size) > 1
          ? startProjectName
          : undefined,
    }));
  }

  /** Each declared entry point that resolved to no single callable, once. */
  private listUnresolved({
    unresolved,
  }: CallidescopeComparison): ComparisonItem[] {
    const found = new Map<string, ComparisonItem & { kind: "unresolved" }>();
    const declarations = new Map<string, Set<string | undefined>>();

    for (const { address, kind, projectName, side } of unresolved) {
      const key = [kind, address, projectName].join("\n");
      const shared = `${kind}\n${address}`;

      declarations.set(
        shared,
        (declarations.get(shared) ?? new Set()).add(projectName),
      );
      found.set(key, {
        address,
        declaredBy: projectName,
        kind: "unresolved",
        projectName: "",
        reason: kind,
        sides: found.has(key) ? "before and after" : `${side} only`,
      });
    }

    return [...found.values()].map((item) =>
      Number(declarations.get(`${item.reason}\n${item.address}`)?.size) > 1
        ? item
        : { ...item, declaredBy: undefined },
    );
  }

  // 🌎 Public Methods

  /** The stacks that read as one line, in the order they were listed. */
  public groupStacks(
    items: readonly ComparisonItem[],
  ): (ComparisonItem & { kind: "stack" })[][] {
    const groups = new Map<string, (ComparisonItem & { kind: "stack" })[]>();

    for (const item of items) {
      if (item.kind === "stack") {
        const key = this.keyShared(item);
        const group = groups.get(key) ?? [];

        group.push(item);
        groups.set(key, group);
      }
    }

    return [...groups.values()];
  }

  /** Each count worth saying, in words and in order. */
  public listCounts(
    { updated }: CallidescopeComparison,
    items: readonly ComparisonItem[],
  ): string[] {
    // A list, not an object, so the words keep this order.
    const counts = [
      ...this.countRows(items),
      ...this.countDepths(updated),
      ...this.countBreadths(updated),
      ...this.countRoles(items),
    ];

    return counts
      .filter(([count]) => count > 0)
      .map(([count, words]) => `${String(count)} ${words}`);
  }

  /** Every row, stack and name there is to show, the last to be dropped first. */
  public listItems(comparison: CallidescopeComparison): ComparisonItem[] {
    const { entries, rows } = this.listChanges(comparison);

    return [
      ...comparison.updated.map((update) => ({
        kind: "updated" as const,
        projectName: update.projectName,
        update,
      })),
      ...rows,
      ...this.listUnresolved(comparison),
      ...this.listStacks(comparison),
      ...entries,
    ];
  }

  /**
   * The comparison with each project named by its folder, or by its path where
   * another project's folder has the same name.
   */
  public nameProjects(
    comparison: CallidescopeComparison,
  ): CallidescopeComparison {
    const { created, deleted, unresolved, updated } = comparison;
    const rows = [...created, ...deleted, ...updated];
    const paths = new Set(
      [
        ...rows,
        ...unresolved,
        ...updated.map(({ framesProjectName }) => ({
          projectName: framesProjectName,
        })),
      ].flatMap(({ projectName }) => projectName ?? []),
    );
    const folders = new Map<string, number>();

    for (const each of paths) {
      const folder = path.posix.basename(each);

      folders.set(folder, (folders.get(folder) ?? 0) + 1);
    }

    const name = (projectName: string): string => {
      const folder = path.posix.basename(projectName);

      return folders.get(folder) === 1 ? folder : projectName;
    };
    const rename = <Row extends { projectName: string }>(row: Row): Row => ({
      ...row,
      projectName: name(row.projectName),
    });

    return {
      created: created.map((row) => rename(row)),
      deleted: deleted.map((row) => rename(row)),
      unresolved: unresolved.map((row) =>
        row.projectName === undefined
          ? row
          : { ...row, projectName: name(row.projectName) },
      ),
      updated: updated.map((row) => ({
        ...rename(row),
        ...(row.framesProjectName === undefined
          ? {}
          : { framesProjectName: name(row.framesProjectName) }),
      })),
    };
  }

  /** The `Type.member` of an address. */
  public shortenAddress(address: string): string {
    return address.slice(address.indexOf("#") + 1);
  }
}
