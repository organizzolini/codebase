import { Injectable } from "@nestjs/common";

import type { MeasuredCallable } from "../call-stacks/call-stacks.types";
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
   * The last callable on an entry point's path that is new, gone, or of another
   * depth: what moved the stack. One the other side never reached says nothing.
   */
  private findCause(
    entry: string,
    side: ComparisonSide,
    other: ComparisonSide,
  ): string {
    const cause = side.paths.get(entry)?.findLast((key) => {
      const own = side.callables.get(key);
      const counterpart = other.callables.get(key);

      return counterpart === undefined
        ? !other.unreached.has(String(own?.projectName))
        : counterpart.depth !== own?.depth;
    });

    return cause ?? entry;
  }

  /** The entry points each moved stack's cause accounts for, by the cause. */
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
      const moved = causes.get(cause) ?? [];

      causes.set(cause, cause === key ? moved : [...moved, now.address]);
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
        },
      ];
    });

    return this.sort(changes, ({ depth }) => depth.value);
  }

  /** One row for each callable that moved stacks or whose breadth differs. */
  private listUpdates(
    after: ComparisonSide,
    before: ComparisonSide,
    scope: ReadonlySet<string>,
  ): CallStackUpdate[] {
    const causes = this.listCauses(after, before, scope);
    const keys = new Set([...after.callables.keys(), ...causes.keys()]);
    const updates = [...keys].flatMap((key): CallStackUpdate[] => {
      const now = after.callables.get(key);
      const then = before.callables.get(key);
      const moved = causes.get(key);
      const callable = now ?? then;
      const isWider =
        now !== undefined &&
        then !== undefined &&
        scope.has(now.projectName) &&
        now.breadth !== then.breadth;

      if (callable === undefined || (moved === undefined && !isWider)) {
        return [];
      }

      return [
        {
          address: callable.address,
          ...(isWider
            ? { breadth: { after: now.breadth, before: then.breadth } }
            : {}),
          ...(moved === undefined
            ? {}
            : {
                depth: {
                  after: now && this.toDepth(now),
                  before: then && this.toDepth(then),
                },
              }),
          entryPoints: (moved ?? []).toSorted((first, second) =>
            first.localeCompare(second),
          ),
          projectName: callable.projectName,
        },
      ];
    });

    return this.sort(updates, (update) => this.measureUpdate(update));
  }

  /** How far a row moved: the larger of its depth and breadth changes. */
  private measureUpdate({ breadth, depth }: CallStackUpdate): number {
    const deeper = (depth?.after?.value ?? 0) - (depth?.before?.value ?? 0);
    const wider = (breadth?.after ?? 0) - (breadth?.before ?? 0);

    return Math.max(Math.abs(deeper), Math.abs(wider));
  }

  /** Keys one measurement's call stacks so the two sides pair up. */
  private readSide(
    { callStacks }: CompareCallStacksArguments["after"],
    renames: ReadonlyMap<string, string>,
  ): ComparisonSide {
    const seen = new Map<string, number>();
    const callables = new Map<string, MeasuredCallable>();
    const keys = callStacks.callables.map((callable) => {
      const separator = callable.address.indexOf("#");
      const file = callable.address.slice(0, separator);
      const address = `${renames.get(file) ?? file}${callable.address.slice(separator)}`;
      const occurrence = seen.get(address) ?? 0;
      const key = `${address}\n${String(occurrence)}`;

      seen.set(address, occurrence + 1);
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
      unreached: new Set(callStacks.unreachedProjectNames),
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
      updated: this.listUpdates(now, then, scope),
    };
  }
}
