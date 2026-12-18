import { Injectable } from "@nestjs/common";

import type {
  SkyfieldAspectPlacement,
  SkyfieldBodyPlacement,
} from "../../../../skyfield.types";
import type {
  EdgeIndex,
  EdgeMap,
  PatternContext,
} from "./skyfield-compound-aspects.types";

/**
 * Detects multi-body compound planetary aspect patterns (grand trine, T-square, yod, grand cross, kite, pentagram, hexagram, stellium).
 */
@Injectable()
export class SkyfieldCompoundAspectsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds compound aspect edges for a matched pattern when present. */
  private addEdges(
    target: EdgeMap,
    edges: readonly SkyfieldAspectPlacement[] | undefined,
  ): void {
    for (const edge of edges ?? []) {
      target.set(this.pairKey(edge.bodyA.slug, edge.bodyB.slug), {
        ...edge,
        group: "compound",
      });
    }
  }

  /** Detects hexagrams (two disjoint grand trines). */
  private collectHexagrams(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const trines: { edges: SkyfieldAspectPlacement[]; slugs: string[] }[] = [];

    for (const triple of this.combinations(bodies, 3)) {
      const edges = this.matchTriangle(context.index, triple, "trine");

      if (edges !== undefined) {
        trines.push({ edges, slugs: triple.map((body) => body.slug) });
      }
    }

    for (const [left, first] of trines.entries()) {
      for (const second of trines.slice(left + 1)) {
        if (first.slugs.every((slug) => !second.slugs.includes(slug))) {
          this.addEdges(context.matches, [...first.edges, ...second.edges]);
        }
      }
    }
  }

  /** Detects pentagrams (5-body), hexagrams (6-body), and stelliums (3–7 bodies). */
  private collectHigher(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    if (this.wants(context.wanted, ["compound", "quintuple", "pentagram"])) {
      this.collectPentagrams(bodies, context);
    }

    if (this.wants(context.wanted, ["compound", "sextuple", "hexagram"])) {
      this.collectHexagrams(bodies, context);
    }

    if (
      this.wants(context.wanted, [
        "compound",
        "stellium",
        "3_body",
        "4_body",
        "5_body",
        "6_body",
        "7_body",
      ])
    ) {
      this.collectStelliums(bodies, context);
    }
  }

  /** Detects pentagrams (5 bodies linked by quintile/biquintile aspects with degree at least 2). */
  private collectPentagrams(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    for (const group of this.combinations(bodies, 5)) {
      const edges = this.collectSubsetEdges(group, context.index, [
        "quintile",
        "biquintile",
      ]);

      if (edges.length >= 5 && this.minimumVertexDegree(group, edges) >= 2) {
        this.addEdges(context.matches, edges);
      }
    }
  }

  /** Detects grand crosses and kites among all 4-body combinations. */
  private collectQuadruples(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const wantCross = this.wants(context.wanted, [
      "compound",
      "quadruple",
      "grand_cross",
    ]);
    const wantKite = this.wants(context.wanted, [
      "compound",
      "quadruple",
      "kite",
    ]);

    if (!wantCross && !wantKite) {
      return;
    }

    for (const quad of this.combinations(bodies, 4)) {
      if (wantCross) {
        this.addEdges(
          context.matches,
          this.matchGrandCross(quad, context.index),
        );
      }

      if (wantKite) {
        this.addEdges(context.matches, this.matchKite(quad, context));
      }
    }
  }

  /** Detects conjunction stellium cliques matching the requested body counts. */
  private collectStelliums(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const anyCount = this.wants(context.wanted, ["compound", "stellium"]);

    for (let size = 7; size >= 3; size -= 1) {
      if (!anyCount && !context.wanted.has(`${String(size)}_body`)) {
        continue;
      }

      const needed = (size * (size - 1)) / 2;

      for (const group of this.combinations(bodies, size)) {
        const edges = this.collectSubsetEdges(group, context.index, [
          "conjunct",
        ]);

        if (edges.length === needed) {
          this.addEdges(context.matches, edges);
        }
      }
    }
  }

  /** Collects matching aspect edges across all pairs inside a body subset. */
  private collectSubsetEdges(
    subset: readonly SkyfieldBodyPlacement[],
    index: EdgeIndex,
    slugs: readonly string[],
  ): SkyfieldAspectPlacement[] {
    const edges: SkyfieldAspectPlacement[] = [];

    for (const [left, bodyA] of subset.entries()) {
      for (const bodyB of subset.slice(left + 1)) {
        const key = this.pairKey(bodyA.slug, bodyB.slug);

        for (const aspectSlug of slugs) {
          const hit = index.get(`${aspectSlug}|${key}`);

          if (hit !== undefined) {
            edges.push(hit);

            break;
          }
        }
      }
    }

    return edges;
  }

  /** Detects grand trines, T-squares, and yods among all 3-body combinations. */
  private collectTriples(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const wantTrine = this.wants(context.wanted, [
      "compound",
      "triple",
      "grand_trine",
    ]);
    const wantTSquare = this.wants(context.wanted, [
      "compound",
      "triple",
      "t_square",
    ]);
    const wantYod = this.wants(context.wanted, ["compound", "triple", "yod"]);

    if (!wantTrine && !wantTSquare && !wantYod) {
      return;
    }

    for (const triple of this.combinations(bodies, 3)) {
      if (wantTrine) {
        this.addEdges(
          context.matches,
          this.matchTriangle(context.index, triple, "trine"),
        );
      }

      if (wantTSquare) {
        this.addEdges(
          context.matches,
          this.matchApexTriple(triple, {
            ...context,
            base: "opposite",
            legs: "square",
          }),
        );
      }

      if (wantYod) {
        this.addEdges(
          context.matches,
          this.matchApexTriple(triple, {
            ...context,
            base: "sextile",
            legs: "quincunx",
          }),
        );
      }
    }
  }

  /** Generates all k-element combinations of `items`. */
  private combinations<T>(items: readonly T[], count: number): T[][] {
    const results: T[][] = [];
    const pick = (start: number, current: T[]): void => {
      if (current.length === count) {
        results.push([...current]);

        return;
      }

      const limit = items.length - (count - current.length) + 1;

      for (const [offset, item] of items.slice(start, limit).entries()) {
        current.push(item);
        pick(start + offset + 1, current);
        current.pop();
      }
    };

    pick(0, []);

    return results;
  }

  /** Looks up one specific aspect edge between two body slugs. */
  private getEdge(
    index: EdgeIndex,
    aspectSlug: string,
    pair: readonly [string | undefined, string | undefined],
  ): SkyfieldAspectPlacement | undefined {
    const [left, right] = pair;

    return left === undefined || right === undefined
      ? undefined
      : index.get(`${aspectSlug}|${this.pairKey(left, right)}`);
  }

  /** Checks whether a 3-body set forms an apex pattern (T-square or Yod). */
  private matchApexTriple(
    triple: readonly SkyfieldBodyPlacement[],
    context: PatternContext & Readonly<{ base: string; legs: string }>,
  ): SkyfieldAspectPlacement[] | undefined {
    const slugs = triple.map((body) => body.slug);

    for (const [li, ri, ai] of [
      [0, 1, 2],
      [0, 2, 1],
      [1, 2, 0],
    ] as const) {
      const [left, right, apex] = [slugs[li], slugs[ri], slugs[ai]];

      if (
        context.focalFilter.size > 0 &&
        (apex === undefined || !context.focalFilter.has(apex))
      ) {
        continue;
      }

      const edges = [
        this.getEdge(context.index, context.base, [left, right]),
        this.getEdge(context.index, context.legs, [left, apex]),
        this.getEdge(context.index, context.legs, [right, apex]),
      ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

      if (edges.length === 3) {
        return edges;
      }
    }

    return undefined;
  }

  /** Checks whether 4 bodies form a Grand Cross (2 oppositions + 4 squares). */
  private matchGrandCross(
    quad: readonly SkyfieldBodyPlacement[],
    index: EdgeIndex,
  ): SkyfieldAspectPlacement[] | undefined {
    const slugs = quad.map((body) => body.slug);

    for (const [index_, index__, index___, l] of [
      [0, 1, 2, 3],
      [0, 2, 1, 3],
      [0, 3, 1, 2],
    ] as const) {
      const [a, b, c, d] = [
        slugs[index_],
        slugs[index__],
        slugs[index___],
        slugs[l],
      ];
      const edges = [
        this.getEdge(index, "opposite", [a, b]),
        this.getEdge(index, "opposite", [c, d]),
        this.getEdge(index, "square", [a, c]),
        this.getEdge(index, "square", [a, d]),
        this.getEdge(index, "square", [b, c]),
        this.getEdge(index, "square", [b, d]),
      ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

      if (edges.length === 6) {
        return edges;
      }
    }

    return undefined;
  }

  /** Checks whether 4 bodies form a Kite (Grand Trine + focal body opposite one, sextile two). */
  private matchKite(
    quad: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): SkyfieldAspectPlacement[] | undefined {
    for (const [focalIndex, focal] of quad.entries()) {
      if (
        context.focalFilter.size > 0 &&
        !context.focalFilter.has(focal.slug)
      ) {
        continue;
      }

      const others = quad.filter((_, index) => index !== focalIndex);
      const trine = this.matchTriangle(context.index, others, "trine");
      const tail =
        trine === undefined
          ? undefined
          : this.matchKiteTail(context.index, focal.slug, others);

      if (trine !== undefined && tail !== undefined) {
        return [...trine, ...tail];
      }
    }

    return undefined;
  }

  /** Matches the opposition + two sextiles from a kite's focal body to its grand trine. */
  private matchKiteTail(
    index: EdgeIndex,
    focalSlug: string,
    trine: readonly SkyfieldBodyPlacement[],
  ): SkyfieldAspectPlacement[] | undefined {
    const slugs = trine.map((body) => body.slug);

    for (const [oppIndex, oppSlug] of slugs.entries()) {
      const [wingA, wingB] = slugs.filter((_, index_) => index_ !== oppIndex);
      const edges = [
        this.getEdge(index, "opposite", [focalSlug, oppSlug]),
        this.getEdge(index, "sextile", [focalSlug, wingA]),
        this.getEdge(index, "sextile", [focalSlug, wingB]),
      ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

      if (edges.length === 3) {
        return edges;
      }
    }

    return undefined;
  }

  /** Checks whether all 3 pairs of a triple share the same aspect slug. */
  private matchTriangle(
    index: EdgeIndex,
    triple: readonly SkyfieldBodyPlacement[],
    aspectSlug: string,
  ): SkyfieldAspectPlacement[] | undefined {
    const [a, b, c] = triple.map((body) => body.slug);
    const edges = [
      this.getEdge(index, aspectSlug, [a, b]),
      this.getEdge(index, aspectSlug, [b, c]),
      this.getEdge(index, aspectSlug, [a, c]),
    ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

    return edges.length === 3 ? edges : undefined;
  }

  /** Computes the minimum vertex degree among `group` for `edges`. */
  private minimumVertexDegree(
    group: readonly SkyfieldBodyPlacement[],
    edges: readonly SkyfieldAspectPlacement[],
  ): number {
    const counts = new Map<string, number>(group.map((body) => [body.slug, 0]));

    for (const edge of edges) {
      counts.set(edge.bodyA.slug, (counts.get(edge.bodyA.slug) ?? 0) + 1);
      counts.set(edge.bodyB.slug, (counts.get(edge.bodyB.slug) ?? 0) + 1);
    }

    return Math.min(...counts.values());
  }

  /** Canonical order-independent pair key for two body slugs. */
  private pairKey(slugA: string, slugB: string): string {
    return slugA < slugB ? `${slugA}|${slugB}` : `${slugB}|${slugA}`;
  }

  /** Extracts optional focal-body slugs from `*_focal` filter tags. */
  private readFocalBodies(wanted: ReadonlySet<string>): Set<string> {
    const focal = new Set<string>();

    for (const slug of wanted) {
      if (slug.endsWith("_focal")) {
        focal.add(slug.slice(0, -"_focal".length));
      }
    }

    return focal;
  }

  /** Whether any of `candidates` (or `"all"`) is in `wanted`. */
  private wants(
    wanted: ReadonlySet<string>,
    candidates: readonly string[],
  ): boolean {
    return (
      wanted.has("all") || candidates.some((candidate) => wanted.has(candidate))
    );
  }

  // 🌎 Public Methods

  /**
   * Detects all requested compound aspect patterns from an indexed map of simple aspect edges.
   */
  public detect(
    bodies: readonly SkyfieldBodyPlacement[],
    index: EdgeIndex,
    wanted: ReadonlySet<string>,
  ): EdgeMap {
    const matches: EdgeMap = new Map();
    const context: PatternContext = {
      focalFilter: this.readFocalBodies(wanted),
      index,
      matches,
      wanted,
    };

    this.collectTriples(bodies, context);
    this.collectQuadruples(bodies, context);
    this.collectHigher(bodies, context);

    return matches;
  }
}
