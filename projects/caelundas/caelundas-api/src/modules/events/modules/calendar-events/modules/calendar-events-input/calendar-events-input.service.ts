import { BadRequestException, Injectable } from "@nestjs/common";

import {
  CALENDAR_FIELD_IDS,
  TAG_FIELD_PREFIX,
  TIME_PERIOD_IDS,
} from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterCombinator } from "../../../../../filtering/modules/filterable/event-filter-combinator.entities";
import {
  ALL_TAGS_FIELD,
  MAXIMUM_GROUP_LEVELS,
  MAXIMUM_GROUP_TAGS,
} from "../../../../../grouping/grouping.constants";
import { GroupingService } from "../../../../../grouping/grouping.service";
import { GroupableService } from "../../../../../grouping/modules/groupable/groupable.service";
import { GroupingPeriodsService } from "../../../../../grouping/modules/grouping-periods/grouping-periods.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { TAG_ROOT_PREFIX } from "../../../../../tags/tags.constants";
import { SortKey } from "../../../../events.entities";
import { FilteringReadService } from "../../../filtering-read/filtering-read.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { RESERVED_METRIC_SLUGS } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";

import type { EventFilterRuleInputEntity } from "../../../../../filtering/modules/filterable/event-filter-rule.entities";
import type { EventFilterGroupInputEntity } from "../../../../../filtering/modules/filterable/event-filter.entities";
import type { EventGroupLevelEntity } from "../../../../../grouping/event-group-level.entities";
import type { EventGroupLevel } from "../../../../../grouping/grouping.types";
import type {
  CatalogMetric,
  MetricCatalog,
} from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { SortLevel } from "../../../sorting/sorting.types";
import type {
  FilterItemInputEntity,
  SelectionItemInputEntity,
  SortLevelInputEntity,
} from "../../calendar-events.inputs";
import type {
  CalendarEventsInput,
  CalendarSortLevel,
  ParsedCalendarEventsInput,
  ParsedCalendarSort,
  ParsedSelection,
} from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Validates and translates the five calendarEvents inputs into the internal
 * filter, grouping, sort, selection and page structures.
 */
@Injectable()
export class CalendarEventsInputService {
  // 🏗 Dependency Injection

  constructor(
    private readonly calendarFieldsService: EventFilterCalendarFieldsService,
    private readonly filteringReadService: FilteringReadService,
    private readonly groupableService: GroupableService,
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly periodsService: GroupingPeriodsService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  private readonly calendarFields = new Set<string>(
    Object.values(CALENDAR_FIELD_IDS),
  );

  private readonly reservedMetrics = new Set<string>(RESERVED_METRIC_SLUGS);

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Appends one FilterItemInput as a rule or nested group, pushing negation down via De Morgan.
   */
  private appendFilterItem(
    target: {
      groups: GraphQLData<EventFilterGroupInputEntity>[];
      rules: GraphQLData<EventFilterRuleInputEntity>[];
    },
    item: GraphQLData<FilterItemInputEntity>,
    inheritedNegate: boolean,
  ): void {
    const kind = this.classifyFilterItem(item);
    const negate = inheritedNegate !== (item.negated === true);

    if (kind === "rule") {
      target.rules.push(this.toFilterRule(item, negate));

      return;
    }

    target.groups.push(this.toNestedGroup(item, negate));
  }

  /**
   * Classifies one FilterItemInput as rule or group, rejecting mixed or empty items.
   */
  private classifyFilterItem(
    item: GraphQLData<FilterItemInputEntity>,
  ): "group" | "rule" {
    const hasRule = [item.field, item.operator, item.values].some(
      (value) => value !== undefined && value !== null,
    );
    const hasGroup = [item.combinator, item.items].some(
      (value) => value !== undefined && value !== null,
    );

    if (hasRule && hasGroup) {
      throw new BadRequestException(
        "A filter item must be either a rule or a group, not both.",
      );
    }

    if (!hasRule && !hasGroup) {
      throw new BadRequestException(
        "A filter item must provide an operator for a rule or a combinator for a group.",
      );
    }

    return hasRule ? "rule" : "group";
  }

  /**
   * Validates one SelectionItemInput and appends it to its matching bucket.
   */
  private collectSelectionItem(
    item: GraphQLData<SelectionItemInputEntity>,
    buckets: { columns: string[]; metrics: string[]; tags: string[] },
    index: TagIndex,
  ): void {
    const { column, metric, tag } = item;
    const chosen = [column, tag, metric].filter(
      (value): value is string => typeof value === "string",
    );

    if (chosen.length !== 1) {
      throw new BadRequestException(
        "A selection item must set exactly one of column, tag, or metric.",
      );
    }

    if (column !== null && column !== undefined) {
      buckets.columns.push(column);

      return;
    }

    if (metric !== null && metric !== undefined) {
      buckets.metrics.push(metric);

      return;
    }

    const rawTag = String(tag);
    const key = rawTag.replace(TAG_ROOT_PREFIX, "");

    if (!index.idByKey.has(key)) {
      throw new BadRequestException(`Unknown tag "${rawTag}".`);
    }

    buckets.tags.push(key);
  }

  /**
   * Whether a sort level targets a catalog-only metric on a grouped query.
   */
  private isCatalogMetricSort(
    level: GraphQLData<SortLevelInputEntity>,
    grouped: boolean,
  ): level is GraphQLData<SortLevelInputEntity> & { metric: string } {
    return (
      grouped &&
      level.sortKey === SortKey.METRIC &&
      typeof level.metric === "string" &&
      level.metric !== "" &&
      !this.reservedMetrics.has(level.metric)
    );
  }

  /**
   * Whether an entry names a known time period, time key, or tag key.
   */
  private isValidGroupEntry(entry: string, index: TagIndex): boolean {
    return (
      this.timePeriods.has(this.periodsService.normalizeField(entry)) ||
      this.calendarFieldsService.parseTimeKey(entry) !== null ||
      index.idByKey.has(entry)
    );
  }

  /**
   * Parses one sort level as either a catalog metric sort (when grouped) or a standard sort.
   */
  private parseSortLevel(
    level: GraphQLData<SortLevelInputEntity>,
    options: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: TagIndex;
    }>,
  ): CalendarSortLevel {
    if (this.isCatalogMetricSort(level, options.grouped)) {
      const [metric] = this.measuresService.resolveMetrics(options.catalog, [
        level.metric,
      ]);

      if (metric !== undefined) {
        return {
          direction: level.sortDirection ?? "asc",
          kind: "catalog-metric",
          metric,
        };
      }
    }

    const [standard] = this.sortingService.sanitize([level], options.index);

    return {
      kind: "standard",
      level: standard ?? { direction: "asc", key: "order" },
    };
  }

  /**
   * Converts an optional rule field into a FilteringService path array.
   */
  private toFilterPath(field: null | string | undefined): string[] {
    if (field === null || field === undefined || field === "") {
      return [];
    }

    if (
      this.calendarFields.has(field) ||
      this.timePeriods.has(this.periodsService.normalizeField(field)) ||
      field.startsWith(TAG_FIELD_PREFIX)
    ) {
      return [field];
    }

    return [`${TAG_FIELD_PREFIX}${field}`];
  }

  /**
   * Converts one rule FilterItemInput into an EventFilterRuleInputEntity.
   */
  private toFilterRule(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
  ): GraphQLData<EventFilterRuleInputEntity> {
    if (item.operator === null || item.operator === undefined) {
      throw new BadRequestException("A filter rule requires an operator.");
    }

    return {
      filterOperator: item.operator,
      ...(negated ? { negated: true } : {}),
      path: this.toFilterPath(item.field),
      values: item.values ?? [],
    };
  }

  /**
   * Converts one grouping level's entries into an EventGroupLevelEntity.
   */
  private toGroupLevel(
    entries: readonly string[],
    index: TagIndex,
  ): GraphQLData<EventGroupLevelEntity> {
    if (entries.length === 0) {
      throw new BadRequestException(
        "A grouping level must contain at least one tag or time key.",
      );
    }

    if (entries.length > MAXIMUM_GROUP_TAGS) {
      throw new BadRequestException(
        `A grouping level may name at most ${String(MAXIMUM_GROUP_TAGS)} entries.`,
      );
    }

    const [first] = entries;

    if (entries.length === 1 && first !== undefined) {
      return this.toSingleEntryLevel(first, index);
    }

    for (const entry of entries) {
      if (!this.isValidGroupEntry(entry, index)) {
        throw new BadRequestException(`Unknown grouping entry "${entry}".`);
      }
    }

    return { field: ALL_TAGS_FIELD, tags: [...entries] };
  }

  /**
   * Converts one nested group FilterItemInput into an EventFilterGroupInputEntity.
   */
  private toNestedGroup(
    item: GraphQLData<FilterItemInputEntity>,
    negated: boolean,
  ): GraphQLData<EventFilterGroupInputEntity> {
    if (item.combinator === null || item.combinator === undefined) {
      throw new BadRequestException("A filter group requires a combinator.");
    }

    const combinator = negated
      ? item.combinator === EventFilterCombinator.AND
        ? EventFilterCombinator.OR
        : EventFilterCombinator.AND
      : item.combinator;
    const child = {
      combinator,
      groups: [] as GraphQLData<EventFilterGroupInputEntity>[],
      rules: [] as GraphQLData<EventFilterRuleInputEntity>[],
    };

    for (const nested of item.items ?? []) {
      this.appendFilterItem(child, nested, negated);
    }

    return child;
  }

  /**
   * Converts a single-entry grouping level into an EventGroupLevelEntity.
   */
  private toSingleEntryLevel(
    entry: string,
    index: TagIndex,
  ): GraphQLData<EventGroupLevelEntity> {
    const normalized = this.periodsService.normalizeField(entry);

    if (this.timePeriods.has(normalized)) {
      return { field: normalized };
    }

    if (this.calendarFieldsService.parseTimeKey(entry) !== null) {
      return { field: ALL_TAGS_FIELD, tags: [entry] };
    }

    const id = index.idByKey.get(entry);

    if (id === undefined) {
      throw new BadRequestException(`Unknown grouping entry "${entry}".`);
    }

    return (index.children.get(id)?.length ?? 0) > 0
      ? { field: ALL_TAGS_FIELD, parent: entry }
      : { field: ALL_TAGS_FIELD, tags: [entry] };
  }

  // 🌎 Public Methods

  /**
   * Validates and parses all five calendarEvents arguments.
   */
  public parse(
    input: CalendarEventsInput,
    index: TagIndex,
    catalog: MetricCatalog,
  ): ParsedCalendarEventsInput {
    const filterGroup = this.toFilterGroup(input.filtering);
    const { dates, filter } = this.filteringReadService.read(
      { filter: filterGroup },
      index,
      { required: false },
    );
    const firstLevel = this.toGrouping(input.grouping, index);
    const grouped = firstLevel.length > 0;
    const selection = this.toSelection(input.selection, index, catalog);
    const sort = this.toSort(input.sorting, { catalog, grouped, index });
    const page = this.paginationService.sanitize(input.pagination);

    return { dates, filter, firstLevel, grouped, page, selection, sort };
  }

  /**
   * Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInputEntity.
   */
  public toFilterGroup(
    items: null | readonly GraphQLData<FilterItemInputEntity>[] | undefined,
  ): GraphQLData<EventFilterGroupInputEntity> | null {
    if (items === null || items === undefined || items.length === 0) {
      return null;
    }

    const root = {
      combinator: EventFilterCombinator.AND,
      groups: [] as GraphQLData<EventFilterGroupInputEntity>[],
      rules: [] as GraphQLData<EventFilterRuleInputEntity>[],
    };

    for (const item of items) {
      this.appendFilterItem(root, item, false);
    }

    return root;
  }

  /**
   * Validates every grouping level against GroupableService and returns only the parsed first level.
   */
  public toGrouping(
    grouping: null | readonly (readonly string[])[] | undefined,
    index: TagIndex,
  ): EventGroupLevel[] {
    if (grouping === null || grouping === undefined || grouping.length === 0) {
      return [];
    }

    if (grouping.length > MAXIMUM_GROUP_LEVELS) {
      throw new BadRequestException(
        `A grouping may have at most ${String(MAXIMUM_GROUP_LEVELS)} levels.`,
      );
    }

    const rawLevels = grouping.map((level) => this.toGroupLevel(level, index));
    const { levels } = this.groupableService.sanitize(index, rawLevels);

    return this.groupingService.parse({
      levels: (levels ?? []).slice(0, 1),
    });
  }

  /**
   * Validates selection items into event columns, tags, and catalog metrics.
   */
  public toSelection(
    selection:
      | null
      | readonly GraphQLData<SelectionItemInputEntity>[]
      | undefined,
    index: TagIndex,
    catalog: MetricCatalog,
  ): ParsedSelection {
    const buckets = {
      columns: [] as string[],
      metrics: [] as string[],
      tags: [] as string[],
    };

    for (const item of selection ?? []) {
      this.collectSelectionItem(item, buckets, index);
    }

    const columns = [...new Set(buckets.columns)];
    const tags = [...new Set(buckets.tags)];
    const eventSelection = this.selectionService.sanitize(
      {
        columns: columns.length > 0 ? columns : null,
        tags: tags.length > 0 ? tags : null,
      },
      index,
    );
    const metrics =
      buckets.metrics.length > 0
        ? this.measuresService.resolveMetrics(catalog, buckets.metrics)
        : [];

    return { columns, eventSelection, metrics, tags };
  }

  /**
   * Validates sorting levels for events and first-level groups.
   */
  public toSort(
    sorting: null | readonly GraphQLData<SortLevelInputEntity>[] | undefined,
    options: Readonly<{
      catalog: MetricCatalog;
      grouped: boolean;
      index: TagIndex;
    }>,
  ): ParsedCalendarSort {
    const groupLevels: CalendarSortLevel[] = [];
    const eventLevels: SortLevel[] = [];
    const metricMap = new Map<string, CatalogMetric>();

    for (const level of sorting ?? []) {
      const parsed = this.parseSortLevel(level, options);

      groupLevels.push(parsed);

      if (parsed.kind === "standard") {
        eventLevels.push(parsed.level);
      } else {
        metricMap.set(parsed.metric.slug, parsed.metric);
      }
    }

    return {
      eventLevels,
      groupLevels,
      sortMetrics: [...metricMap.values()],
    };
  }
}
