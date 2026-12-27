import { Injectable } from "@nestjs/common";

import { bodies } from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { Aspect, AspectBodies } from "../../../../aspects.types";

/**
 * Shared helpers for aspect-edge graph queries used by compound-aspect services.
 */
@Injectable()
export class AspectGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Order-insensitive identity of one edge: its aspect and its two bodies. */
  private edgeKey(edge: AspectBodies): string {
    const [first, second] = edge.bodies;

    return first <= second
      ? `${edge.aspect}\u001F${first}\u001F${second}`
      : `${edge.aspect}\u001F${second}\u001F${first}`;
  }

  // 🌎 Public Methods

  /**
   * Returns the bodies in the order `bodies` declares them, so a pattern found
   * from edges in any order is titled the same way.
   */
  canonicalBodyOrder(patternBodies: readonly Body[]): Body[] {
    return patternBodies.toSorted(
      (first, second) => bodies.indexOf(first) - bodies.indexOf(second),
    );
  }

  /**
   * Returns neighbors of `body` connected by the requested aspect type.
   */
  findBodiesWithAspectTo(
    body: Body,
    aspectType: Aspect,
    edges: AspectBodies[],
  ): Body[] {
    return edges
      .filter(
        (edge) =>
          edge.aspect === aspectType &&
          (edge.bodies[0] === body || edge.bodies[1] === body),
      )
      .map((edge) =>
        edge.bodies[0] === body ? edge.bodies[1] : edge.bodies[0],
      );
  }

  /**
   * Every three bodies the edges join pairwise, each once, in canonical order.
   * Follows shared neighbors, as trying every triplet is slow.
   */
  findTriangles(edges: readonly AspectBodies[]): [Body, Body, Body][] {
    const later = new Map<Body, Set<Body>>();
    for (const edge of edges) {
      const [first = edge.bodies[0], second = edge.bodies[1]] =
        this.canonicalBodyOrder(edge.bodies);
      later.set(first, (later.get(first) ?? new Set()).add(second));
    }

    return this.canonicalBodyOrder([...later.keys()]).flatMap((first) => {
      const neighbors = later.get(first) ?? new Set<Body>();

      return this.canonicalBodyOrder([...neighbors]).flatMap((second) =>
        this.canonicalBodyOrder(
          [...neighbors].filter((body) => later.get(second)?.has(body)),
        ).map((third): [Body, Body, Body] => [first, second, third]),
      );
    });
  }

  /**
   * Groups aspect edges by aspect type.
   */
  groupAspectsByType<T extends AspectBodies>(edges: T[]): Map<Aspect, T[]> {
    const edgesByAspect = new Map<Aspect, T[]>();
    for (const edge of edges) {
      const group = edgesByAspect.get(edge.aspect);
      if (group) {
        group.push(edge);
      } else {
        edgesByAspect.set(edge.aspect, [edge]);
      }
    }
    return edgesByAspect;
  }

  /**
   * Returns `true` when an undirected body pair has the requested aspect in the edge set.
   */
  haveAspect(args: {
    aspectType: Aspect;
    body1: Body;
    body2: Body;
    edges: AspectBodies[];
  }): boolean {
    const { aspectType, body1, body2, edges } = args;
    return edges.some(
      (edge) =>
        edge.aspect === aspectType &&
        ((edge.bodies[0] === body1 && edge.bodies[1] === body2) ||
          (edge.bodies[0] === body2 && edge.bodies[1] === body1)),
    );
  }

  /**
   * The combinations that hold both bodies of an aspect only one registry
   * has: no other pattern can have formed or dissolved.
   */
  keepChangedCombinations(args: {
    combinations: Body[][];
    currentAspectBodies: AspectBodies[];
    previousAspectBodies: AspectBodies[];
  }): Body[][] {
    const { combinations, currentAspectBodies, previousAspectBodies } = args;
    const current = new Set(
      currentAspectBodies.map((edge) => this.edgeKey(edge)),
    );
    const previous = new Set(
      previousAspectBodies.map((edge) => this.edgeKey(edge)),
    );
    const changed = [
      ...currentAspectBodies.filter(
        (edge) => !previous.has(this.edgeKey(edge)),
      ),
      ...previousAspectBodies.filter(
        (edge) => !current.has(this.edgeKey(edge)),
      ),
    ];

    return combinations.filter((combination) =>
      changed.some(
        ({ bodies: [first, second] }) =>
          combination.includes(first) && combination.includes(second),
      ),
    );
  }

  /**
   * Merges both registries, holding each edge once regardless of body order; an
   * edge in both would compose patterns twice.
   */
  unionAspectBodies(
    currentAspectBodies: AspectBodies[],
    previousAspectBodies: AspectBodies[],
  ): AspectBodies[] {
    const edgesByKey = new Map<string, AspectBodies>();
    for (const edge of [...currentAspectBodies, ...previousAspectBodies]) {
      const key = this.edgeKey(edge);
      if (!edgesByKey.has(key)) {
        edgesByKey.set(key, edge);
      }
    }
    return [...edgesByKey.values()];
  }
}
