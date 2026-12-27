import { Injectable } from "@nestjs/common";

import { AspectCalculationSupportService } from "../../../aspects-utilities/modules/aspect-calculation-support/aspect-calculation-support.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { Aspect, AspectBodies } from "../../../../aspects.types";
import type {
  Adjacency,
  CompoundShape,
  ShapeBoundary,
} from "./compound-shapes.types";
import type { Moment } from "moment-timezone";

/**
 * Finds compound patterns declared as shapes, positions joined by aspects, in
 * aspect snapshots, and the minutes they form and dissolve.
 */
@Injectable()
export class CompoundShapesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly aspectGraphService: AspectGraphService,
    private readonly aspectCalculationSupportService: AspectCalculationSupportService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Indexes edges by both bodies, so a pair's aspects are one lookup. */
  private buildAdjacency(edges: readonly AspectBodies[]): Adjacency {
    const adjacency: Adjacency = new Map();
    const link = (from: Body, to: Body, aspect: Aspect): void => {
      const neighbors = adjacency.get(from) ?? new Map<Body, Set<Aspect>>();
      const aspects = neighbors.get(to) ?? new Set<Aspect>();
      aspects.add(aspect);
      neighbors.set(to, aspects);
      adjacency.set(from, neighbors);
    };

    for (const { aspect, bodies } of edges) {
      link(bodies[0], bodies[1], aspect);
      link(bodies[1], bodies[0], aspect);
    }

    return adjacency;
  }

  /** The bodies that could fill `position`, from an aspect to a placed one. */
  private candidatesFor(args: {
    adjacency: Adjacency;
    assigned: readonly Body[];
    position: number;
    shape: CompoundShape<string>;
  }): Body[] {
    const { adjacency, assigned, position, shape } = args;
    const anchor = shape.edges.find(
      ([from, to]) => to === position && from < to,
    );
    if (anchor === undefined) {
      return [...adjacency.keys()];
    }

    const [from, , aspect] = anchor;
    const placed = assigned[from];
    const neighbors = placed === undefined ? undefined : adjacency.get(placed);
    return [...(neighbors ?? [])]
      .filter(([, aspects]) => aspects.has(aspect))
      .map(([body]) => body);
  }

  /** Whether every edge among the placed positions is in the adjacency. */
  private holdsUpTo(
    adjacency: Adjacency,
    shape: CompoundShape<string>,
    assigned: readonly Body[],
  ): boolean {
    return shape.edges.every(([from, to, aspect]) => {
      const first = assigned[from];
      const second = assigned[to];
      return (
        first === undefined ||
        second === undefined ||
        adjacency.get(first)?.get(second)?.has(aspect) === true
      );
    });
  }

  /** One key per body set and focal body, so a symmetric shape is found once. */
  private placementKey(
    shape: CompoundShape<string>,
    assigned: readonly Body[],
  ): string {
    const focal = assigned.filter((_body, index) => index === shape.focal);
    return `${this.aspectGraphService.canonicalBodyOrder(assigned).join(",")}|${focal.join("")}`;
  }

  /** Every placement of `shape` in a prebuilt adjacency, once per body set. */
  private placementsOf(
    shape: CompoundShape<string>,
    adjacency: Adjacency,
  ): Body[][] {
    const found = new Map<string, Body[]>();
    this.placeNextPosition({ adjacency, assigned: [], found, shape });
    return [...found.values()];
  }

  /** Places the next position in every way the edges allow, recording each full placement. */
  private placeNextPosition(args: {
    adjacency: Adjacency;
    assigned: Body[];
    found: Map<string, Body[]>;
    shape: CompoundShape<string>;
  }): void {
    const { adjacency, assigned, found, shape } = args;
    const position = assigned.length;

    if (position === shape.size) {
      found.set(this.placementKey(shape, assigned), [...assigned]);
      return;
    }

    for (const body of this.candidatesFor({
      adjacency,
      assigned,
      position,
      shape,
    })) {
      if (assigned.includes(body)) {
        continue;
      }
      assigned.push(body);
      if (this.holdsUpTo(adjacency, shape, assigned)) {
        this.placeNextPosition({ adjacency, assigned, found, shape });
      }
      assigned.pop();
    }
  }

  // 🌎 Public Methods

  /**
   * The shapes that formed or dissolved at `minute`, from the edges of the
   * minute before and the minute itself.
   */
  detect<Name extends string>(args: {
    currentAspectBodies: AspectBodies[];
    minute: Moment;
    previousAspectBodies: AspectBodies[];
    shapes: readonly CompoundShape<Name>[];
  }): ShapeBoundary<Name>[] {
    const { currentAspectBodies, minute, previousAspectBodies, shapes } = args;
    const unionEdges = this.aspectGraphService.unionAspectBodies(
      currentAspectBodies,
      previousAspectBodies,
    );

    const adjacency = this.buildAdjacency(unionEdges);

    return shapes.flatMap((shape) =>
      this.placementsOf(shape, adjacency).flatMap((placement) => {
        const result =
          this.aspectCalculationSupportService.determineCompoundPhaseFromSnapshots(
            {
              checkPatternExists: (edges) =>
                this.holdsUpTo(this.buildAdjacency(edges), shape, placement),
              currentAspectBodies,
              currentMinute: minute,
              patternBodies: placement,
              previousAspectBodies,
            },
          );

        if (!result) {
          return [];
        }

        const focalBody =
          shape.focal === undefined ? undefined : placement[shape.focal];
        return [
          {
            bodies: this.aspectGraphService.canonicalBodyOrder(placement),
            ...(focalBody === undefined ? {} : { focalBody }),
            name: shape.name,
            phase: result.phase,
            timestamp: result.eventMinute,
          },
        ];
      }),
    );
  }

  /**
   * Every placement of `shape` in `edges`, by position, once per body set and
   * focal body however many symmetries the shape has.
   */
  matchShape(
    shape: CompoundShape<string>,
    edges: readonly AspectBodies[],
  ): Body[][] {
    return this.placementsOf(shape, this.buildAdjacency(edges));
  }
}
