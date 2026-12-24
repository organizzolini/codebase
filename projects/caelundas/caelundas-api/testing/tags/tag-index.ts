import { getRepositoryToken } from "@nestjs/typeorm";

import { Tag } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FacetsService } from "../../src/modules/tags/modules/facets/facets.service";
import { NaturalOrderService } from "../../src/modules/tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../src/modules/tags/tags.service";

import type { TagIndex } from "../../src/modules/tags/tags.types";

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
  { provide: getRepositoryToken(Tag), useValue: {} },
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

/** The tree a graph repository answers for one tag. */
interface TagTree {
  children: TagTree[];
  icon: null;
  id: string;
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  key: string;
  name: string;
  note: null;
  rank: number;
  section: null | string;
  slug: string;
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
 * given fields and their values, and reads the graph through it.
 */
export async function createTags(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: TagsService }> {
  const trees = new Map(roots.map((root) => [root.id, toTree(root)]));
  const { instance } = await buildTestingModule(TagsService, {
    providers: [
      FacetsService,
      NaturalOrderService,
      {
        provide: getRepositoryToken(Tag),
        useValue: {
          findDescendantsTree: async (root: { id: string }) => {
            await Promise.resolve();

            return trees.get(root.id);
          },
          getRoots: async () => {
            await Promise.resolve();

            return [...trees.values()];
          },
        },
      },
    ],
  });

  return { index: await instance.index(), service: instance };
}

/** A spec as the tree a graph repository returns. */
function toTree(spec: TagSpec): TagTree {
  return {
    children: (spec.children ?? []).map((child) => toTree(child)),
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
    section: spec.section ?? null,
    slug: spec.slug ?? spec.name.toLowerCase().replaceAll(" ", "-"),
  };
}
