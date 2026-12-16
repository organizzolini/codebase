import { z } from "zod";

import type { EventsApplication } from "../events-application";

/** One group of the pages, with its subgroups or else its previews. */
export interface MeasuredGroup {
  children: MeasuredGroup[];
  id: string;
  isPreview: boolean;
  key: null | string;
  label: string;
  level: number;
  values: MeasuredValue[];
}

/** One metric's value in a response. */
export interface MeasuredValue {
  metric: string;
  previous: null | number;
  value: null | number;
}

/** What to measure, as the metrics query's input, and the levels to group by. */
interface GroupsInput {
  compareToPrevious?: boolean | undefined;
  filter: unknown;
  grouping: { depth?: number; field: string; parent?: string }[];
  metrics: string[];
  tagRoot?: string | undefined;
}

/** One group as the eventGroupPages query answers it. */
interface NodeAnswer extends Omit<MeasuredGroup, "children" | "isPreview"> {
  childPage?: null | { nodes: NodeAnswer[] };
  previews: Omit<MeasuredGroup, "children">[];
}

const GROUP = "id key label level values { metric value previous }";
const NODE = `${GROUP} previews { isPreview ${GROUP} }`;

/** The query, three levels deep. */
const QUERY = `
  query Groups(
    $filter: EventFilterGroupInput
    $grouping: EventGroupingInput
    $extras: EventGroupExtrasInput
  ) {
    eventGroupPages(
      filter: $filter, grouping: $grouping, extras: $extras, depth: 3
      page: { limit: 1000, page: 1 }
    ) {
      nodes { ${NODE} childPage { nodes { ${NODE} childPage { nodes { ${NODE} } } } } }
    }
  }
`;

/**
 * The groups of a grouping with the metrics of each, every level open, and a
 * group the grouping does not split holding its previews.
 */
export async function measureGroups(
  application: EventsApplication,
  input: GroupsInput,
): Promise<MeasuredGroup[]> {
  const { filter, grouping, ...extras } = input;
  const body = await application.query(QUERY, {
    extras,
    filter,
    grouping: { levels: grouping },
  });

  if (body.errors !== undefined) {
    throw new Error(body.errors.map(({ message }) => message).join("; "));
  }

  const { eventGroupPages } = z
    .custom<{ eventGroupPages: { nodes: NodeAnswer[] }[] }>()
    .parse(body.data);

  return eventGroupPages.flatMap(({ nodes }) =>
    nodes.map((node) => toMeasuredGroup(node)),
  );
}

/** A group with its child page's groups beneath it, or its previews. */
function toMeasuredGroup(node: NodeAnswer): MeasuredGroup {
  const { childPage, previews, ...group } = node;

  return {
    ...group,
    children:
      childPage?.nodes.map((child) => toMeasuredGroup(child)) ??
      previews.map((preview) => ({ ...preview, children: [] })),
    isPreview: false,
  };
}
