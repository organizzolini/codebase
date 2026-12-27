import { Injectable } from "@nestjs/common";

import type { MeasuredCallable } from "../callidescope/modules/call-stacks/call-stacks.types";
import type {
  CompareCallStacksArguments,
  ComparisonSide,
} from "./comparison.types";
import type {
  CallidescopeComparison,
  CallStackChange,
  CallStackUpdate,
  ComparedDepth,
} from "@callidescope/interface";
import type { Moves } from "@codebase/processes";

/**
 * Compares the call stacks of two measurements. Pure: nothing is read.
 *
 * A stack is its entry point's address, and exists when it makes a call.
 */
@Injectable()
export class ComparisonService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The last callable of the deeper stack, there on both sides, whose depth
   * moved as the stack's did. A cycle names one member.
   */
  private findCause(
    entry: string,
    deeper: ComparisonSide,
    other: ComparisonSide,
  ): string {
    const path = deeper.paths.get(entry) ?? [];
    const moved = (key: string): boolean =>
      Number(deeper.callables.get(key)?.depth) >
      Number(other.callables.get(key)?.depth);
    // The entry point moved, so the path always holds one.
    const cause = String(path.findLast((key) => moved(key)));
    const cycle = deeper.callables.get(cause)?.cycle;

    if (cycle === undefined) {
      return cause;
    }

    const rankWider = (key: string): number =>
      Number(
        deeper.callables.get(key)?.breadth !==
          other.callables.get(key)?.breadth,
      );
    // The same member whichever one a path enters the cycle by.
    const members = path
      .filter((key) => deeper.callables.get(key)?.cycle === cycle && moved(key))
      .toSorted(
        (first, second) =>
          rankWider(second) - rankWider(first) || first.localeCompare(second),
      );

    return String(members[0]);
  }

  /** The entry points each cause moved, itself included, by the cause. */
  private listCauses(
    after: ComparisonSide,
    before: ComparisonSide,
    scope: ReadonlySet<string>,
  ): Map<string, string[]> {
    const causes = new Map<string, string[]>();

    for (const key of after.paths.keys()) {
      const now = after.callables.get(key);
      const then = before.callables.get(key);

      if (
        now === undefined ||
        then === undefined ||
        now.depth === then.depth ||
        !this.roots(after, key, scope) ||
        !this.roots(before, key, scope)
      ) {
        continue;
      }

      // Deeper stacks are explained by the path after, shallower by the one before.
      const cause =
        now.depth > then.depth
          ? this.findCause(key, after, before)
          : this.findCause(key, before, after);
      causes.set(cause, [...(causes.get(cause) ?? []), key]);
    }

    return causes;
  }

  /** The stacks one side has and the other lacks. */
  private listChanges(
    side: ComparisonSide,
    other: ComparisonSide,
    scope: ReadonlySet<string>,
  ): CallStackChange[] {
    const changes = [...side.paths.keys()].flatMap((key): CallStackChange[] => {
      const callable = side.callables.get(key);

      if (
        callable === undefined ||
        !this.roots(side, key, scope) ||
        this.roots(other, key, scope)
      ) {
        return [];
      }

      const remains = other.paths.has(key)
        ? "calls-nothing"
        : "not-an-entry-point";

      return [
        {
          address: callable.address,
          depth: this.toDepth(callable),
          projectName: callable.projectName,
          ...(other.callables.has(key) ? { remains } : {}),
          frames: this.listFrames(side, key).frames ?? [],
        },
      ];
    });

    return this.sort(changes, ({ depth }) => depth.value);
  }

  /**
   * The cause each callable on a moved stack is counted under: only one whose
   * stack moved the callable's own way.
   */
  private listCountedCauses(
    after: ComparisonSide,
    before: ComparisonSide,
    causes: ReadonlyMap<string, readonly string[]>,
  ): Map<string, string> {
    const moves = (entry: string): number =>
      Math.sign(
        Number(after.callables.get(entry)?.depth) -
          Number(before.callables.get(entry)?.depth),
      );
    const stacks = [...causes.keys()]
      .toSorted((first, second) => first.localeCompare(second))
      .flatMap((cause) =>
        (causes.get(cause) ?? []).map((entry) => ({ cause, entry })),
      );
    const counted = new Map<string, string>();

    for (const { cause, entry } of stacks) {
      const side = moves(entry) > 0 ? after : before;

      for (const key of side.paths.get(entry) ?? []) {
        if (!counted.has(key) && moves(key) === moves(entry)) {
          counted.set(key, String(after.callables.get(cause)?.address));
        }
      }
    }

    return counted;
  }

  /** The path that shows the stack through a callable, and where it starts. */
  private listFrames(
    side: ComparisonSide,
    key: string,
  ): Pick<CallStackUpdate, "frames" | "framesProjectName"> {
    const path =
      side.paths.get(key) ??
      [...side.paths.values()].find((keys) => keys.includes(key)) ??
      [];

    const start = side.callables.get(String(path[0]))?.projectName;

    return {
      frames: path.flatMap((frame) => side.callables.get(frame)?.address ?? []),
      ...(start === undefined ? {} : { framesProjectName: start }),
    };
  }

  /** One row for each callable that moved stacks or whose breadth differs. */
  private listUpdates(
    after: ComparisonSide,
    before: ComparisonSide,
    scope: ReadonlySet<string>,
  ): CallStackUpdate[] {
    const causes = this.listCauses(after, before, scope);
    const counted = this.listCountedCauses(after, before, causes);
    const keys = new Set([...after.callables.keys(), ...causes.keys()]);
    const updates = [...keys].flatMap((key): CallStackUpdate[] => {
      const now = after.callables.get(key);
      const then = before.callables.get(key);

      // New and gone callables are stacks' business, not rows of their own.
      if (now === undefined || then === undefined) {
        return [];
      }

      const moved = causes.get(key);
      const isWider =
        scope.has(now.projectName) && now.breadth !== then.breadth;

      if (moved === undefined && !isWider) {
        return [];
      }

      const countedCause = moved === undefined ? counted.get(key) : undefined;

      return [
        {
          address: now.address,
          ...(isWider
            ? { breadth: { after: now.breadth, before: then.breadth } }
            : {}),
          ...(now.depth === then.depth
            ? {}
            : {
                ...(countedCause === undefined ? {} : { countedCause }),
                depth: {
                  after: this.toDepth(now),
                  before: this.toDepth(then),
                },
              }),
          ...(now.depth > then.depth ? this.listFrames(after, key) : {}),
          ...(moved?.includes(key) === true ? { movedOwnStack: true } : {}),
          entryPoints: (moved ?? [])
            .flatMap((entry) =>
              entry === key ? [] : (after.callables.get(entry)?.address ?? []),
            )
            .toSorted((first, second) => first.localeCompare(second)),
          projectName: now.projectName,
        },
      ];
    });

    return this.sort(updates, (update) => this.measureUpdate(update));
  }

  /** How far a row moved: the larger of its depth and breadth changes. */
  private measureUpdate({ breadth, depth }: CallStackUpdate): number {
    const deeper = (depth?.after.value ?? 0) - (depth?.before.value ?? 0);
    const wider = (breadth?.after ?? 0) - (breadth?.before ?? 0);

    return Math.max(Math.abs(deeper), Math.abs(wider));
  }

  /** Keys one measurement's call stacks so the two sides pair up. */
  private readSide(
    { callStacks }: CompareCallStacksArguments["after"],
    renames: Moves,
  ): ComparisonSide {
    const seen = new Map<string, number>();
    const callables = new Map<string, MeasuredCallable>();
    const keys = callStacks.callables.map((callable) => {
      const separator = callable.address.indexOf("#");
      const file = callable.address.slice(0, separator);
      const address = `${renames.get(file) ?? file}${callable.address.slice(separator)}`;
      // A file whose project is gone matches no other project's at its path.
      const isGone = renames.has(file) && renames.get(file) === undefined;
      const place = isGone ? `${address}\ngone` : address;
      const occurrence = seen.get(place) ?? 0;
      const key = `${place}\n${String(occurrence)}`;

      seen.set(place, occurrence + 1);
      callables.set(key, { ...callable, address });

      return key;
    });

    return {
      callables,
      paths: new Map(
        callStacks.entryPoints.map((path) => {
          const own = path.flatMap((position) => keys[position] ?? []);

          // A path holds its entry point first, so it is never empty.
          return [String(own[0]), own];
        }),
      ),
    };
  }

  /** Whether a side has a stack at this entry point, in a project compared. */
  private roots(
    side: ComparisonSide,
    key: string,
    scope: ReadonlySet<string>,
  ): boolean {
    const callable = side.callables.get(key);

    return (
      side.paths.has(key) &&
      callable !== undefined &&
      // An entry point that calls nothing is one frame, which is no stack.
      callable.depth > 1 &&
      scope.has(callable.projectName)
    );
  }

  /** Rows by project, then the biggest first, then address. */
  private sort<Row extends { address: string; projectName: string }>(
    rows: Row[],
    size: (row: Row) => number,
  ): Row[] {
    return rows.toSorted(
      (first, second) =>
        first.projectName.localeCompare(second.projectName) ||
        size(second) - size(first) ||
        first.address.localeCompare(second.address),
    );
  }

  /** A callable's depth, with its floor flag. */
  private toDepth({ depth, isLowerBound }: MeasuredCallable): ComparedDepth {
    return { isLowerBound, value: depth };
  }

  // 🌎 Public Methods

  /** What changed from the measurement before to the one after. */
  public compare({
    after,
    before,
    renames,
  }: CompareCallStacksArguments): CallidescopeComparison {
    const scope = new Set([
      ...after.callStacks.projectNames,
      ...before.callStacks.projectNames,
    ]);
    const now = this.readSide(after, new Map());
    const then = this.readSide(before, renames);

    return {
      created: this.listChanges(now, then, scope),
      deleted: this.listChanges(then, now, scope),
      unresolved: [
        ...before.unresolved.map((address) => ({
          ...address,
          side: "before" as const,
        })),
        ...after.unresolved.map((address) => ({
          ...address,
          side: "after" as const,
        })),
      ],
      updated: this.listUpdates(now, then, scope),
    };
  }
}
