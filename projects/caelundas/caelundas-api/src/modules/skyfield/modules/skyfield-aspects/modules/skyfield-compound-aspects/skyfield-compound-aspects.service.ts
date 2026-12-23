import { Injectable } from "@nestjs/common";

import {
  collectSubsetEdges,
  combinations,
  getIndexedEdge,
  minimumVertexDegree,
  pairKey,
} from "./skyfield-compound-aspects.utilities";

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
    compoundSlug: string,
  ): void {
    for (const edge of edges ?? []) {
      target.set(pairKey(edge.bodyA.slug, edge.bodyB.slug), {
        ...edge,
        compoundSlug,
        group: "compound",
      });
    }
  }

  /** Adds the wanted 3-body patterns one triple forms. */
  private addTripleEdges(
    triple: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
    want: Readonly<{ trine: boolean; tSquare: boolean; yod: boolean }>,
  ): void {
    if (want.trine) {
      this.addEdges(
        context.matches,
        this.matchTriangle(context.index, triple, "trine"),
        "grand_trine",
      );
    }

    if (want.tSquare) {
      this.addEdges(
        context.matches,
        this.matchApexTriple(triple, {
          ...context,
          base: "opposite",
          legs: "square",
        }),
        "t_square",
      );
    }

    if (want.yod) {
      this.addEdges(
        context.matches,
        this.matchApexTriple(triple, {
          ...context,
          base: "sextile",
          legs: "quincunx",
        }),
        "yod",
      );
    }
  }

  /** Detects hexagrams (two disjoint grand trines). */
  private collectHexagrams(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const trines: { edges: SkyfieldAspectPlacement[]; slugs: string[] }[] = [];

    for (const triple of combinations(bodies, 3)) {
      const edges = this.matchTriangle(context.index, triple, "trine");

      if (edges !== undefined) {
        trines.push({ edges, slugs: triple.map((body) => body.slug) });
      }
    }

    for (const [left, first] of trines.entries()) {
      for (const second of trines.slice(left + 1)) {
        if (first.slugs.every((slug) => !second.slugs.includes(slug))) {
          this.addEdges(
            context.matches,
            [...first.edges, ...second.edges],
            "hexagram",
          );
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
    for (const group of combinations(bodies, 5)) {
      const edges = collectSubsetEdges(group, context.index, [
        "quintile",
        "biquintile",
      ]);

      if (edges.length >= 5 && minimumVertexDegree(group, edges) >= 2) {
        this.addEdges(context.matches, edges, "pentagram");
      }
    }
  }

  /** Detects grand crosses and kites among all 4-body combinations. */
  private collectQuadruples(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const focalOnly = this.isFocalOnlyRequest(context);
    const wantCross = this.wants(context.wanted, [
      "compound",
      "quadruple",
      "grand_cross",
    ]);
    const wantKite =
      focalOnly ||
      this.wants(context.wanted, ["compound", "quadruple", "kite"]);

    if (!wantCross && !wantKite) {
      return;
    }

    for (const quadruple of combinations(bodies, 4)) {
      if (wantCross) {
        this.addEdges(
          context.matches,
          this.matchGrandCross(quadruple, context.index),
          "grand_cross",
        );
      }

      if (wantKite) {
        this.addEdges(
          context.matches,
          this.matchKite(quadruple, context),
          "kite",
        );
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

      for (const group of combinations(bodies, size)) {
        const edges = collectSubsetEdges(group, context.index, ["conjunct"]);

        if (edges.length === needed) {
          this.addEdges(context.matches, edges, "stellium");
        }
      }
    }
  }

  /** Detects grand trines, T-squares, and yods among all 3-body combinations. */
  private collectTriples(
    bodies: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): void {
    const focalOnly = this.isFocalOnlyRequest(context);
    const wantTrine = this.wants(context.wanted, [
      "compound",
      "triple",
      "grand_trine",
    ]);
    const wantTSquare =
      focalOnly ||
      this.wants(context.wanted, ["compound", "triple", "t_square"]);
    const wantYod =
      focalOnly || this.wants(context.wanted, ["compound", "triple", "yod"]);

    if (!wantTrine && !wantTSquare && !wantYod) {
      return;
    }

    for (const triple of combinations(bodies, 3)) {
      this.addTripleEdges(triple, context, {
        trine: wantTrine,
        tSquare: wantTSquare,
        yod: wantYod,
      });
    }
  }

  /** Whether the user selected only `*_focal` tags without naming a specific pattern. */
  private isFocalOnlyRequest(context: PatternContext): boolean {
    if (context.focalFilter.size === 0) {
      return false;
    }

    return !this.wants(context.wanted, [
      "compound",
      "triple",
      "quadruple",
      "grand_trine",
      "t_square",
      "yod",
      "grand_cross",
      "kite",
    ]);
  }

  /** Checks whether a 3-body set forms an apex pattern (T-square or Yod). */
  private matchApexTriple(
    triple: readonly SkyfieldBodyPlacement[],
    context: PatternContext & Readonly<{ base: string; legs: string }>,
  ): SkyfieldAspectPlacement[] | undefined {
    const slugs = triple.map((body) => body.slug);

    for (const [leftIndex, rightIndex, apexIndex] of [
      [0, 1, 2],
      [0, 2, 1],
      [1, 2, 0],
    ] as const) {
      const [left, right, apex] = [
        slugs[leftIndex],
        slugs[rightIndex],
        slugs[apexIndex],
      ];

      if (
        context.focalFilter.size > 0 &&
        (apex === undefined || !context.focalFilter.has(apex))
      ) {
        continue;
      }

      const edges = [
        getIndexedEdge(context.index, context.base, [left, right]),
        getIndexedEdge(context.index, context.legs, [left, apex]),
        getIndexedEdge(context.index, context.legs, [right, apex]),
      ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

      if (edges.length === 3) {
        return edges;
      }
    }

    return undefined;
  }

  /** Checks whether 4 bodies form a Grand Cross (2 oppositions + 4 squares). */
  private matchGrandCross(
    quadruple: readonly SkyfieldBodyPlacement[],
    index: EdgeIndex,
  ): SkyfieldAspectPlacement[] | undefined {
    const slugs = quadruple.map((body) => body.slug);

    for (const [first, second, third, fourth] of [
      [0, 1, 2, 3],
      [0, 2, 1, 3],
      [0, 3, 1, 2],
    ] as const) {
      const [a, b, c, d] = [
        slugs[first],
        slugs[second],
        slugs[third],
        slugs[fourth],
      ];
      const edges = [
        getIndexedEdge(index, "opposite", [a, b]),
        getIndexedEdge(index, "opposite", [c, d]),
        getIndexedEdge(index, "square", [a, c]),
        getIndexedEdge(index, "square", [a, d]),
        getIndexedEdge(index, "square", [b, c]),
        getIndexedEdge(index, "square", [b, d]),
      ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

      if (edges.length === 6) {
        return edges;
      }
    }

    return undefined;
  }

  /** Checks whether 4 bodies form a Kite (Grand Trine + focal body opposite one, sextile two). */
  private matchKite(
    quadruple: readonly SkyfieldBodyPlacement[],
    context: PatternContext,
  ): SkyfieldAspectPlacement[] | undefined {
    for (const [focalIndex, focal] of quadruple.entries()) {
      if (
        context.focalFilter.size > 0 &&
        !context.focalFilter.has(focal.slug)
      ) {
        continue;
      }

      const others = quadruple.filter((_, index) => index !== focalIndex);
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

    for (const [oppositeIndex, oppositeSlug] of slugs.entries()) {
      const [wingA, wingB] = slugs.filter(
        (_, index_) => index_ !== oppositeIndex,
      );
      const edges = [
        getIndexedEdge(index, "opposite", [focalSlug, oppositeSlug]),
        getIndexedEdge(index, "sextile", [focalSlug, wingA]),
        getIndexedEdge(index, "sextile", [focalSlug, wingB]),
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
      getIndexedEdge(index, aspectSlug, [a, b]),
      getIndexedEdge(index, aspectSlug, [b, c]),
      getIndexedEdge(index, aspectSlug, [a, c]),
    ].filter((edge): edge is SkyfieldAspectPlacement => edge !== undefined);

    return edges.length === 3 ? edges : undefined;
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
