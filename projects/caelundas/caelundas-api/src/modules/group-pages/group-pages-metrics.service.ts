import { Injectable } from "@nestjs/common";

import type { GroupNode } from "../grouping/grouping.types";
import type { MetricGroupEntity } from "../metrics/modules/results/metric-group.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Lines the groups of a metric tree up with the tree the events make, so each
 * group of a page can carry its values.
 */
@Injectable()
export class GroupPagesMetricsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A group the events lack, as a group of no events: one only the previous days had.
   */
  private empty(group: GraphQLData<MetricGroupEntity>): GroupNode {
    const children = this.merge([], group.children);

    return {
      children,
      count: 0,
      events: [],
      hasChildren: children.length > 0,
      id: group.id,
      key: group.key,
      label: group.label,
      level: group.level,
      rank: group.rank ?? "",
      tagPath: group.path,
    };
  }

  // 🌎 Public Methods

  /**
   * Each group's values by its id, through every level.
   */
  public index(
    groups: readonly GraphQLData<MetricGroupEntity>[],
    found = new Map<string, GraphQLData<MetricGroupEntity>>(),
  ): ReadonlyMap<string, GraphQLData<MetricGroupEntity>> {
    for (const group of groups) {
      found.set(group.id, group);
      this.index(group.children, found);
    }

    return found;
  }

  /**
   * The nodes with the groups the metrics hold and the events lack, each
   * placed after the group that precedes it among the metrics' groups.
   */
  public merge(
    nodes: readonly GroupNode[],
    groups: readonly GraphQLData<MetricGroupEntity>[],
  ): GroupNode[] {
    const merged = nodes.map((node) => {
      const group = groups.find(({ id }) => id === node.id);

      return group === undefined
        ? node
        : { ...node, children: this.merge(node.children, group.children) };
    });
    let anchor = -1;

    for (const group of groups) {
      if (group.isPreview) {
        continue;
      }

      const place = merged.findIndex(({ id }) => id === group.id);

      if (place === -1) {
        anchor += 1;
        merged.splice(anchor, 0, this.empty(group));
      } else {
        anchor = place;
      }
    }

    return merged;
  }
}
