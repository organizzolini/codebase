import { getDataSourceToken, getRepositoryToken } from "@nestjs/typeorm";

import { Attribute } from "@codebase/caelundas-db";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../../src/modules/attributes/attributes.service";
import { AttributeRowsService } from "../../src/modules/attributes/modules/attribute-rows/attribute-rows.service";
import { NaturalOrderService } from "../../src/modules/attributes/modules/natural-order/natural-order.service";

import type { AttributeIndex } from "../../src/modules/attributes/attributes.types";
import type { GraphRepositoryEdge, GraphSubgraph } from "@codebase/persistence";

/** The menu flags of an attribute, true unless a test says otherwise. */
type AttributeFlags = Partial<
  Record<
    | "isDefaultGroup"
    | "isFilterable"
    | "isGroupable"
    | "isSelectable"
    | "isSortable",
    boolean
  >
>;

/** The attribute service and the repository it reads, for a test of a service that injects it. */
export const ATTRIBUTES_PROVIDERS = [
  AnalyticalAnswersService,
  AttributeRowsService,
  NaturalOrderService,
  AttributesService,
  { provide: AnalyticalIngestService, useValue: {} },
  { provide: getDataSourceToken(), useValue: {} },
  { provide: getRepositoryToken(Attribute), useValue: {} },
];

/** An attribute to put in a test's graph, with the attributes beneath it. */
export interface AttributeSpec {
  children?: readonly AttributeSpec[];
  flags?: AttributeFlags;
  id: string;
  key?: string;
  name: string;
  rank?: number;
  section?: string;
  slug?: string;
}

/** The graph a test reads, through the real `AttributesService`. */
export async function createAttributeIndex(
  roots: readonly AttributeSpec[],
): Promise<AttributeIndex> {
  const { index } = await createAttributes(roots);

  return index;
}

/**
 * Builds the real `AttributesService` over a graph repository that answers with the
 * given fields and their values, each field under the root its `section`
 * names, and reads the graph through it.
 */
export async function createAttributes(
  roots: readonly AttributeSpec[],
): Promise<{ index: AttributeIndex; service: AttributesService }> {
  const service = await createAttributesService(async () => {
    await Promise.resolve();

    return [toGraph(roots)];
  });

  return { index: await service.index(), service };
}

/**
 * The real `AttributesService` over what `read` answers, the copies standing at
 * the snapshot `snapshot` gives.
 */
export async function createAttributesService(
  read: () => Promise<GraphSubgraph<Attribute>[]>,
  snapshot: () => string = () => "1",
): Promise<AttributesService> {
  const { instance } = await buildTestingModule(AttributesService, {
    providers: [
      AnalyticalAnswersService,
      AttributeRowsService,
      NaturalOrderService,
      {
        provide: AnalyticalIngestService,
        useValue: {
          readSnapshot: async (): Promise<string> => {
            await Promise.resolve();

            return snapshot();
          },
        },
      },
      {
        provide: getRepositoryToken(Attribute),
        useValue: { findConnectedComponents: read },
      },
      { provide: getDataSourceToken(), useValue: {} },
    ],
  });

  return instance;
}

/** A spec as the stored attribute, a field storing no heading of its own. */
function toAttribute(spec: AttributeSpec, isField = false): Attribute {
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

/** Specs as the nodes and edges a graph repository returns, each once. */
function toGraph(roots: readonly AttributeSpec[]): GraphSubgraph<Attribute> {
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

    nodes.set(id, toAttribute({ id, key: `root_${name.toLowerCase()}`, name }));
    link(id, field.id);
  }

  const fields = new Set(roots.map(({ id }) => id));

  for (const spec of pending) {
    nodes.set(spec.id, toAttribute(spec, fields.has(spec.id)));

    for (const child of spec.children ?? []) {
      link(spec.id, child.id);
      pending.push(child);
    }
  }

  return { edges: [...edges.values()], nodes: [...nodes.values()] };
}
