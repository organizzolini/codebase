import { Injectable } from "@nestjs/common";

import {
  SKYFIELD_ASPECTS,
  SKYFIELD_COMPOUND_SLUGS,
} from "../../skyfield.constants";

import { SkyfieldCompoundAspectsService } from "./modules/skyfield-compound-aspects/skyfield-compound-aspects.service";

import type {
  SkyfieldAspectDefinition,
  SkyfieldAspectPlacement,
  SkyfieldBodyPlacement,
} from "../../skyfield.types";

/**
 * Computes simple (major, minor, specialty) and compound planetary aspect placements for the skyfield.
 */
@Injectable()
export class SkyfieldAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldCompoundAspectsService: SkyfieldCompoundAspectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds a lookup of active simple aspect placements keyed by `<slug>|<bodyA>|<bodyB>`. */
  private buildEdgeIndex(
    bodies: readonly SkyfieldBodyPlacement[],
  ): Map<string, SkyfieldAspectPlacement> {
    const index = new Map<string, SkyfieldAspectPlacement>();

    for (const [left, bodyA] of bodies.entries()) {
      for (const bodyB of bodies.slice(left + 1)) {
        for (const definition of SKYFIELD_ASPECTS) {
          const placed = this.evaluateDefinition(bodyA, bodyB, definition);

          if (placed !== undefined) {
            index.set(
              `${definition.slug}|${this.pairKey(bodyA.slug, bodyB.slug)}`,
              placed,
            );
          }
        }
      }
    }

    return index;
  }

  /** Tests one aspect definition against a body pair, returning a placement if within orb. */
  private evaluateDefinition(
    bodyA: SkyfieldBodyPlacement,
    bodyB: SkyfieldBodyPlacement,
    definition: SkyfieldAspectDefinition,
  ): SkyfieldAspectPlacement | undefined {
    const rawDifference = Math.abs(
      ((((bodyA.eclipticLongitudeDegrees -
        bodyB.eclipticLongitudeDegrees +
        540) %
        360) +
        360) %
        360) -
        180,
    );
    const orbDegrees = Math.abs(rawDifference - definition.angleDegrees);

    if (orbDegrees > definition.orbDegrees) {
      return undefined;
    }

    return {
      actualAngleDegrees: rawDifference,
      bodyA,
      bodyB,
      color: definition.color,
      exactAngleDegrees: definition.angleDegrees,
      glyph: definition.glyph,
      group: definition.group,
      name: definition.name,
      orbDegrees,
      slug: definition.slug,
    };
  }

  /** Matches the tightest selected simple aspect between two bodies, if within orb. */
  private matchBestSimple(
    bodyA: SkyfieldBodyPlacement,
    bodyB: SkyfieldBodyPlacement,
    selected: readonly SkyfieldAspectDefinition[],
  ): SkyfieldAspectPlacement | undefined {
    let best: SkyfieldAspectPlacement | undefined;

    for (const definition of selected) {
      const candidate = this.evaluateDefinition(bodyA, bodyB, definition);

      if (
        candidate !== undefined &&
        (best === undefined || candidate.orbDegrees < best.orbDegrees)
      ) {
        best = candidate;
      }
    }

    return best;
  }

  /** Matches each body pair's tightest selected simple aspect, keyed by pair. */
  private matchSimplePairs(
    bodies: readonly SkyfieldBodyPlacement[],
    selected: readonly SkyfieldAspectDefinition[],
  ): Map<string, SkyfieldAspectPlacement> {
    const matches = new Map<string, SkyfieldAspectPlacement>();

    if (selected.length === 0) {
      return matches;
    }

    for (const [left, bodyA] of bodies.entries()) {
      for (const bodyB of bodies.slice(left + 1)) {
        const matched = this.matchBestSimple(bodyA, bodyB, selected);

        if (matched !== undefined) {
          matches.set(this.pairKey(bodyA.slug, bodyB.slug), matched);
        }
      }
    }

    return matches;
  }

  /** Canonical order-independent pair key for two body slugs. */
  private pairKey(slugA: string, slugB: string): string {
    return slugA < slugB ? `${slugA}|${slugB}` : `${slugB}|${slugA}`;
  }

  /** Resolves requested simple aspect definitions (`all`, `simple`, `major`, `minor`, `specialty`, or slugs). */
  private resolveSimpleDefinitions(
    wanted: ReadonlySet<string>,
  ): readonly SkyfieldAspectDefinition[] {
    if (wanted.has("all") || wanted.has("simple")) {
      return SKYFIELD_ASPECTS;
    }

    return SKYFIELD_ASPECTS.filter(
      (definition) =>
        wanted.has(definition.slug) || wanted.has(definition.group),
    );
  }

  /** Whether any compound aspect pattern or focal-body slug is requested. */
  private wantsCompound(wanted: ReadonlySet<string>): boolean {
    if (wanted.has("all")) {
      return true;
    }

    for (const slug of wanted) {
      if (SKYFIELD_COMPOUND_SLUGS.has(slug) || slug.endsWith("_focal")) {
        return true;
      }
    }

    return false;
  }

  // 🌎 Public Methods

  /**
   * Computes active simple and compound planetary aspects between plotted bodies for the requested filters.
   */
  public compute(
    bodies: readonly SkyfieldBodyPlacement[],
    requested: readonly string[],
  ): SkyfieldAspectPlacement[] {
    if (requested.length === 0 || bodies.length < 2) {
      return [];
    }

    const wanted = new Set(requested);
    const merged = this.matchSimplePairs(
      bodies,
      this.resolveSimpleDefinitions(wanted),
    );

    if (this.wantsCompound(wanted)) {
      for (const [key, placement] of this.skyfieldCompoundAspectsService.detect(
        bodies,
        this.buildEdgeIndex(bodies),
        wanted,
      )) {
        merged.set(key, placement);
      }
    }

    return [...merged.values()];
  }
}
