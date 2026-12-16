import { Injectable } from "@nestjs/common";

import { DURATION_BUCKETS } from "../filtering/modules/predicates/event-filter-fields.constants";
import { UUID_PATTERN } from "../filtering/modules/values/event-filter-values.constants";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";

import {
  CALENDAR_GROUP_IDS,
  COVERED_PERIODS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  eventGroupingSchema,
  TAG_PREFIX,
} from "./grouping.constants";
import { GroupingLabelsService } from "./modules/labels/grouping-labels.service";
import { GroupingPeriodsService } from "./modules/periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/tree/grouping-tree.service";

import type { EventRecord } from "../events/events.types";
import type { DateRange } from "../filtering/filtering.types";
import type { TagIndex, TagPath } from "../tags/tags.types";
import type { EventGroupKeyEntity } from "./event-group-key.entities";
import type { EventGroupLevel, GroupLevel, GroupNode } from "./grouping.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Validates the grouping a query was given and reads each event's group keys
 * at each level, in the zone the event was observed in.
 */
@Injectable()
export class GroupingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly labelsService: GroupingLabelsService,
    private readonly naturalOrder: NaturalOrderService,
    private readonly periodsService: GroupingPeriodsService,
    private readonly treeService: GroupingTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Every path to a tag, the first by rank first.
   */
  private byRank(index: TagIndex, id: string): TagPath[] {
    return (index.paths.get(id) ?? []).toSorted((left, right) =>
      this.naturalOrder.compareText(left.rankPath, right.rankPath),
    );
  }

  /**
   * Copies the nodes, keeping children `depth - 1` levels below each one.
   */
  private clip(nodes: readonly GroupNode[], depth: number): GroupNode[] {
    return nodes.map((node) => ({
      ...node,
      children: depth > 1 ? this.clip(node.children, depth - 1) : [],
    }));
  }

  /**
   * The days of an event within the dates asked for, or its own days when none are.
   */
  private coveredDays(
    event: EventRecord,
    dates: DateRange | null | undefined,
  ): DateRange {
    let first = event.startLocalDay;
    let last = event.endLocalDay;

    if (dates !== undefined && dates !== null) {
      if (dates[0] > first) {
        first = dates[0];
      }

      if (dates[1] < last) {
        last = dates[1];
      }
    }

    return [first, last];
  }

  /**
   * The keys of a derived field: one value as text, one per period covered for
   * a During field, or none for an unknown field.
   */
  private deriveKeys(
    field: string,
    event: EventRecord,
    dates: DateRange | null | undefined,
  ): GraphQLData<EventGroupKeyEntity>[] {
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === field);

    if (id === undefined) {
      return [];
    }

    const during = COVERED_PERIODS.find(
      (period) => id === `${DURING_FIELD_PREFIX}${period}`,
    );

    if (during !== undefined) {
      return this.periodsService
        .listKeys(during, this.coveredDays(event, dates))
        .map((key) => ({ key, label: null, path: null, rank: null }));
    }

    const ended = id.startsWith(END_FIELD_PREFIX);
    const day = ended ? event.endLocalDay : event.startLocalDay;
    const hour = ended ? event.endLocalHour : event.startLocalHour;
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    const period = ended ? id.slice(END_FIELD_PREFIX.length) : id;
    const keys: Readonly<Record<string, () => string>> = {
      day: () => day,
      duration: () =>
        DURATION_BUCKETS.find(
          (bucket) =>
            event.durationMinutes >= bucket.minimum &&
            event.durationMinutes <= bucket.maximum,
        )?.value ?? "",
      hour: () => String(hour).padStart(2, "0"),
      month: () => day.slice(0, 7),
      week: () =>
        new Date(Date.parse(`${day}T00:00:00Z`) - weekday * 86_400_000)
          .toISOString()
          .slice(0, 10),
      weekday: () => String(weekday),
      year: () => day.slice(0, 4),
    };

    return [
      { key: keys[period]?.() ?? "", label: null, path: null, rank: null },
    ];
  }

  /**
   * Whether none of the tags put directly on the event lies beneath a tag.
   */
  private isLeaf(id: string, event: EventRecord, index: TagIndex): boolean {
    return !event.directTagIds.some(
      (direct) => direct !== id && index.ancestors.get(direct)?.has(id),
    );
  }

  /**
   * The paths of the event's tags that sit directly beneath a parent tag.
   */
  private pickBeneath(
    parent: string,
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];

    for (const id of event.allTagIds) {
      const path = this.byRank(index, id).find(
        (candidate) => candidate.parentId === parent,
      );

      if (path !== undefined) {
        picked.push(path);
      }
    }

    return picked;
  }

  /**
   * The paths of the event's tags at the level's depth beneath its root, a shallower leaf standing in for a missing deeper tag.
   */
  private pickByDepth(
    level: EventGroupLevel,
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];
    const root = level.field.slice(TAG_PREFIX.length);
    const depth = level.depth ?? 1;

    for (const id of event.allTagIds) {
      const placed = this.byRank(index, id).filter(
        (path) =>
          path.rootId === root &&
          path.depth > 0 &&
          (path.depth === depth ||
            (path.depth < depth && this.isLeaf(id, event, index))),
      );
      const path =
        placed.find((candidate) => candidate.depth === depth) ?? placed[0];

      if (path !== undefined) {
        picked.push(path);
      }
    }

    return picked;
  }

  /**
   * The paths of the picked tags the event carries, dropping what is no tag id.
   */
  private pickNamed(
    tags: readonly string[],
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];

    for (const id of tags) {
      const path = UUID_PATTERN.test(id) ? index.primary.get(id) : undefined;

      if (path !== undefined && event.allTagIds.has(id)) {
        picked.push(path);
      }
    }

    return picked;
  }

  /**
   * The keys of a tag level: the tags the event carries, with ancestors, that the level groups by.
   */
  private tagKeys(
    level: EventGroupLevel,
    event: EventRecord,
    index: TagIndex,
  ): EventGroupKeyEntity[] {
    let picked: TagPath[];

    if (level.parent !== undefined) {
      picked = this.pickBeneath(level.parent, event, index);
    } else if (level.tags.length > 0) {
      picked = this.pickNamed(level.tags, event, index);
    } else {
      picked = this.pickByDepth(level, event, index);
    }

    return picked
      .toSorted((left, right) =>
        this.naturalOrder.compareText(left.path, right.path),
      )
      .map((path) => this.toKey(path));
  }

  /**
   * One tag at one place, as a group key.
   */
  private toKey(path: TagPath): GraphQLData<EventGroupKeyEntity> {
    return {
      key: path.tagId,
      label: path.name,
      path: path.path,
      rank: path.rankPath,
    };
  }

  // 🌎 Public Methods

  /**
   * Reads each event's keys at every level, one list a level, onto the event.
   */
  public annotate(
    events: readonly EventRecord[],
    grouping: readonly EventGroupLevel[],
    options: { dates?: DateRange | null; index: TagIndex },
  ): void {
    for (const event of events) {
      event.groups = grouping.map((level) =>
        level.field.startsWith(TAG_PREFIX)
          ? this.tagKeys(level, event, options.index)
          : this.deriveKeys(level.field, event, options.dates),
      );
    }
  }

  /**
   * The children of each parent, or the top level with no parent, kept `depth`
   * levels deep: an unknown parent has no nodes.
   */
  public level(
    tree: readonly GroupNode[],
    options: { depth: number; parents: readonly string[] },
  ): GroupLevel[] {
    if (options.parents.length === 0) {
      return [{ nodes: this.clip(tree, options.depth), parent: null }];
    }

    return options.parents.map((parent) => ({
      nodes: this.clip(
        this.locate(tree, parent)?.children ?? [],
        options.depth,
      ),
      parent,
    }));
  }

  /**
   * The node with an id, searched through the whole tree; undefined for an id the tree lacks.
   */
  public locate(
    nodes: readonly GroupNode[],
    id: string,
  ): GroupNode | undefined {
    for (const node of nodes) {
      const found = node.id === id ? node : this.locate(node.children, id);

      if (found !== undefined) {
        return found;
      }
    }

    return undefined;
  }

  /**
   * Validates a grouping and appends the color level last. Throws a `ZodError`
   * for more than three levels.
   */
  public parse(grouping: unknown): EventGroupLevel[] {
    const { colorBy, levels } = eventGroupingSchema.parse(grouping ?? {});

    return colorBy === undefined ? levels : [...levels, colorBy];
  }

  /**
   * The events grouped into a tree, a level each, in default order.
   */
  public tree(
    events: readonly EventRecord[],
    grouping: readonly EventGroupLevel[],
    names: ReadonlyMap<string, string>,
  ): GroupNode[] {
    return this.treeService.buildGroupTree(events, grouping, {
      format: (field, key) => this.labelsService.formatDerivedKey(field, key),
      names,
    });
  }
}
