import { getRepositoryToken } from "@nestjs/typeorm";

import { Attribute } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetsService } from "../../src/modules/tags/modules/facets/facets.service";
import { NaturalOrderService } from "../../src/modules/tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../src/modules/tags/tags.service";

import type { TagIndex } from "../../src/modules/tags/tags.types";
import type { GraphRepositoryEdge, GraphSubgraph } from "@codebase/persistence";

/** The menu flags of a tag, true unless a test says otherwise. */
type TagFlags = Partial<
  Record<
    | "isDefaultGroup"
    | "isFilterable"
    | "isGroupable"
    | "isSelectable"
    | "isSortable",
    boolean
  >
>;

/** The tag service and the repository it reads, for a test of a service that injects it. */
export const TAGS_PROVIDERS = [
  FacetsService,
  NaturalOrderService,
  TagsService,
  { provide: getRepositoryToken(Attribute), useValue: {} },
];

/** A tag to put in a test's graph, with the tags beneath it. */
export interface TagSpec {
  children?: readonly TagSpec[];
  flags?: TagFlags;
  id: string;
  key?: string;
  name: string;
  rank?: number;
  section?: string;
  slug?: string;
}

/** The graph a test reads, through the real `TagsService`. */
export async function createTagIndex(
  roots: readonly TagSpec[],
): Promise<TagIndex> {
  const { index } = await createTags(roots);

  return index;
}

/**
 * Builds the real `TagsService` over a graph repository that answers with the
 * given fields and their values, each field under the root its `section`
 * names, and reads the graph through it.
 */
export async function createTags(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: TagsService }> {
  const { instance } = await buildTestingModule(TagsService, {
    providers: [
      FacetsService,
      NaturalOrderService,
      {
        provide: getRepositoryToken(Attribute),
        useValue: {
          findConnectedComponents: async () => {
            await Promise.resolve();

            return [toGraph(roots)];
          },
        },
      },
    ],
  });

  return { index: await instance.index(), service: instance };
}

/** Specs as the nodes and edges a graph repository returns, each once. */
function toGraph(roots: readonly TagSpec[]): GraphSubgraph<Attribute> {
  const edges = new Map<string, GraphRepositoryEdge>();
  const nodes = new Map<string, Attribute>();
  const pending = [...roots];
  const link = (source: string, target: string): void => {
    edges.set(`${source} ${target}`, {
      label: null,
      source,
      target,
      weight: null,
    });
  };

  for (const field of roots) {
    const name = field.section ?? "Root";
    const id = `root:${name}`;

    nodes.set(id, toTag({ id, key: `root_${name.toLowerCase()}`, name }));
    link(id, field.id);
  }

  const fields = new Set(roots.map(({ id }) => id));

  for (const spec of pending) {
    nodes.set(spec.id, toTag(spec, fields.has(spec.id)));

    for (const child of spec.children ?? []) {
      link(spec.id, child.id);
      pending.push(child);
    }
  }

  return { edges: [...edges.values()], nodes: [...nodes.values()] };
}

/** A spec as the stored tag, a field storing no heading of its own. */
function toTag(spec: TagSpec, isField = false): Attribute {
  return Object.assign(new Attribute(), {
    icon: null,
    id: spec.id,
    isDefaultGroup: spec.flags?.isDefaultGroup ?? true,
    isFilterable: spec.flags?.isFilterable ?? true,
    isGroupable: spec.flags?.isGroupable ?? true,
    isSelectable: spec.flags?.isSelectable ?? true,
    isSortable: spec.flags?.isSortable ?? true,
    key: spec.key ?? spec.id,
    name: spec.name,
    note: null,
    rank: spec.rank ?? 0,
    section: isField ? null : (spec.section ?? null),
    slug: spec.slug ?? spec.name.toLowerCase().replaceAll(" ", "-"),
  });
}
