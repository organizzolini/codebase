import { Injectable } from "@nestjs/common";

import { SievesService } from "../sieves/sieves.service";

import {
  ASPIRING_ROOT_GAPS,
  CYCLE_TAGS,
  FATE_TAGS,
  MAX_SEQUENCE_NUMBER,
  MAX_SEQUENCE_TERM,
  OPEN_ROOT_GAPS,
  SOCIALLY_ASPIRING_ROOT_GAPS,
} from "./sequences.constants";

import type { TagSlug } from "../classify/classify.types";
import type {
  FateTable,
  SequenceFate,
  SequenceFates,
  SequenceKind,
  SequenceWalk,
} from "./sequences.types";

/**
 * Walks aliquot and quasi-aliquot sequences to the fate each one meets.
 */
@Injectable()
export class SequencesService {
  // 🏗 Dependency Injection

  constructor(private readonly sievesService: SievesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Stores the fate of a cycle's members, and gives the fate of joining it. */
  private closeCycle(members: number[], walk: SequenceWalk): SequenceFate {
    const { length } = members;
    for (const member of members) {
      walk.cycleLengths.set(member, length);
      this.store(walk.table, member, {
        length: length - 1,
        tag: this.cycleTag(walk.kind, "holdsN", length),
      });
    }

    return {
      length: length - 1,
      tag: this.cycleTag(walk.kind, "missesN", length),
    };
  }

  /** The tag of a cycle of this size, for a number it holds or misses. */
  private cycleTag(
    kind: SequenceKind,
    holds: "holdsN" | "missesN",
    size: number,
  ): TagSlug {
    const shape = size === 1 ? "one" : size === 2 ? "two" : "longer";

    return CYCLE_TAGS[kind][holds][shape];
  }

  /** The fate already decided at a term, if any. */
  private knownFate(
    term: number,
    walk: SequenceWalk,
  ): SequenceFate | undefined {
    const isAliquot = walk.kind === "aliquot";
    // Only 0 ends a sequence, and quasi-aliquot 1 steps past it to -1, so the length is the term.
    if (term <= 0) {
      const tag = isAliquot ? "terminates" : "quasi-terminates";

      return { length: term, tag };
    }
    const published = walk.published.get(term);
    if (published !== undefined) return { length: null, tag: published };
    const size = walk.cycleLengths.get(term);
    if (size !== undefined) {
      return {
        length: size - 1,
        tag: this.cycleTag(walk.kind, "missesN", size),
      };
    }
    const stored = this.storedFate(walk.table, term);
    if (stored !== undefined || term <= MAX_SEQUENCE_TERM) return stored;

    // Every aliquot number that passes the limit and does not end at 0 is published.
    return { length: null, tag: isAliquot ? "terminates" : "quasi-unresolved" };
  }

  /** The published roots: every number that does not terminate past the limit. */
  private publishedRoots(): Map<number, TagSlug> {
    const roots = new Map<number, TagSlug>();
    const lists: [string, TagSlug][] = [
      [ASPIRING_ROOT_GAPS, "aspiring"],
      [OPEN_ROOT_GAPS, "unresolved"],
      [SOCIALLY_ASPIRING_ROOT_GAPS, "socially-aspiring"],
    ];
    for (const [gaps, tag] of lists) {
      for (const root of this.rootsOfGaps(gaps)) roots.set(root, tag);
    }

    return roots;
  }

  /** Walks from n to a known fate, then stores the fate of n and each term on the way. */
  private settle(n: number, walk: SequenceWalk): void {
    const path: number[] = [];
    const positions = new Map<number, number>();
    const offset = walk.kind === "aliquot" ? 0 : 1;
    let term = n;
    let end = this.knownFate(term, walk);
    while (end === undefined) {
      positions.set(term, path.length);
      path.push(term);
      term =
        this.sievesService.divisorSumByPrimes(term, walk.primes) -
        term -
        offset;
      const first = positions.get(term);
      end =
        first === undefined
          ? this.knownFate(term, walk)
          : this.closeCycle(path.splice(first), walk);
    }

    // A published n has no path, so its fate is the end itself.
    if (walk.table.tags[n] === 0) this.store(walk.table, n, end);
    let { length } = end;
    for (const earlier of path.toReversed()) {
      length = length === null ? null : length + 1;
      this.store(walk.table, earlier, { length, tag: end.tag });
    }
  }

  /** Writes a term's fate, unless the term is past the table. */
  private store(table: FateTable, term: number, fate: SequenceFate): void {
    if (term >= table.tags.length) return;
    table.tags[term] = FATE_TAGS.indexOf(fate.tag) + 1;
    table.lengths[term] = fate.length ?? -1;
  }

  /** The fate the table holds for a term, if any. */
  private storedFate(table: FateTable, term: number): SequenceFate | undefined {
    const tag = FATE_TAGS[(table.tags[term] ?? 0) - 1];
    const length = table.lengths[term];
    if (tag === undefined || length === undefined) return undefined;

    return { length: length === -1 ? null : length, tag };
  }

  // 🌎 Public Methods

  /** The roots a gap list spells. Throws a RangeError for a gap that is not a positive integer. */
  public rootsOfGaps(gaps: string): number[] {
    let root = 0;

    return gaps
      .trim()
      .split(/\s+/u)
      .map((word) => {
        const gap = Number(word);
        if (!Number.isInteger(gap) || gap <= 0) {
          throw new RangeError(`"${word}" is not a gap between roots`);
        }
        root += gap;

        return root;
      });
  }

  /** The fate of n's sequence. Throws a RangeError for n outside the built range. */
  public sequenceFateOf(
    fates: SequenceFates,
    kind: SequenceKind,
    n: number,
  ): SequenceFate {
    const fate = n >= 1 ? this.storedFate(fates[kind], n) : undefined;
    if (fate === undefined) {
      throw new RangeError(`no ${kind} fate was built for ${n}`);
    }

    return fate;
  }

  /** Both kinds' fates for 1 to `maximum`. Throws a RangeError past what the published roots cover. */
  public sequenceFates(maximum: number): SequenceFates {
    if (maximum > MAX_SEQUENCE_NUMBER) {
      throw new RangeError(
        `fates are published up to ${MAX_SEQUENCE_NUMBER}, not ${maximum}`,
      );
    }
    const primes = this.sievesService.primesUpTo(Math.sqrt(MAX_SEQUENCE_TERM));
    const fatesOf = (
      kind: SequenceKind,
      published: ReadonlyMap<number, TagSlug>,
    ): FateTable => {
      const table = {
        lengths: new Int16Array(maximum + 1),
        tags: new Uint8Array(maximum + 1),
      };
      const walk = {
        cycleLengths: new Map<number, number>(),
        kind,
        primes,
        published,
        table,
      };
      // Ascending, so most walks stop at the first smaller term.
      for (let n = 1; n <= maximum; n++) {
        if (table.tags[n] === 0) this.settle(n, walk);
      }

      return table;
    };

    return {
      aliquot: fatesOf("aliquot", this.publishedRoots()),
      "quasi-aliquot": fatesOf("quasi-aliquot", new Map()),
    };
  }
}
