import type {
  SkyfieldAspectPlacement,
  SkyfieldBodyPlacement,
} from "../../../../skyfield.types";
import type { EdgeIndex } from "./skyfield-compound-aspects.types";

// 🌎 Public Functions

/** Collects matching aspect edges across all pairs inside a body subset. */
export function collectSubsetEdges(
  subset: readonly SkyfieldBodyPlacement[],
  index: EdgeIndex,
  slugs: readonly string[],
): SkyfieldAspectPlacement[] {
  const edges: SkyfieldAspectPlacement[] = [];

  for (const [left, bodyA] of subset.entries()) {
    for (const bodyB of subset.slice(left + 1)) {
      const key = pairKey(bodyA.slug, bodyB.slug);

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

/** Generates all k-element combinations of `items`. */
export function combinations<T>(items: readonly T[], count: number): T[][] {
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
export function getIndexedEdge(
  index: EdgeIndex,
  aspectSlug: string,
  pair: readonly [string | undefined, string | undefined],
): SkyfieldAspectPlacement | undefined {
  const [left, right] = pair;

  return left === undefined || right === undefined
    ? undefined
    : index.get(`${aspectSlug}|${pairKey(left, right)}`);
}

/** Computes the minimum vertex degree among `group` for `edges`. */
export function minimumVertexDegree(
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
export function pairKey(slugA: string, slugB: string): string {
  return slugA < slugB ? `${slugA}|${slugB}` : `${slugB}|${slugA}`;
}

// 🔏 Private Functions
