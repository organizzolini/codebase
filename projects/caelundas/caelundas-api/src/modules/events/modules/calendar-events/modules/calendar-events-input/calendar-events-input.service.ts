import { BadRequestException, Injectable } from "@nestjs/common";

import { FilteringService } from "../../../../../filtering/filtering.service";
import {
  TAG_FIELD_PREFIX,
  TIME_PERIOD_IDS,
} from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { DATE_PATTERN } from "../../../../../filtering/modules/event-filter-values/event-filter-values.constants";
import { METRIC_ALIASES } from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { SortKey } from "../../../../events.entities";
import {
  ALL_TAGS_FIELD,
  MAXIMUM_GROUP_LEVELS,
  MAXIMUM_GROUP_TAGS,
} from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { RESERVED_METRIC_SLUGS } from "../../../sorting/sorting.constants";
import { SortingService } from "../../../sorting/sorting.service";
import { MAXIMUM_SPANS } from "../../calendar-events.constants";

import { CalendarEventsFilterService } from "./modules/calendar-events-filter/calendar-events-filter.service";

import type { EventFilterGroupInput } from "../../../../../filtering/filtering.types";
import type {
  CatalogMetric,
  MetricCatalog,
} from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventGroupLevel,
  EventGroupLevelInput,
} from "../../../grouping/grouping.types";
import type { SortLevel } from "../../../sorting/sorting.types";
import type {
  EventSpanInputEntity,
  FilterItemInputEntity,
  SelectionItemInputEntity,
  SortLevelInputEntity,
} from "../../calendar-events.entities";
import type {
  CalendarEventsInput,
  CalendarSortLevel,
  DaySpan,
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
    private readonly eventFilterCalendarFieldsService: EventFilterCalendarFieldsService,
    private readonly calendarEventsFilterService: CalendarEventsFilterService,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly groupingPeriodsService: GroupingPeriodsService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  private readonly reservedMetrics = new Set<string>(RESERVED_METRIC_SLUGS);

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Rejects tag keys that carry the legacy "tag:" prefix.
   */
  private assertBareTagKey(raw: string): void {
    if (raw.startsWith(TAG_FIELD_PREFIX)) {
      throw new BadRequestException(
        `Tag keys must not use the "${TAG_FIELD_PREFIX}" prefix: "${raw}".`,
      );
    }
  }

  /**
   * Rejects a selection tag that is prefixed, or that the tag index does not know.
   */
  private assertKnownTag(raw: string, index: TagIndex): void {
    this.assertBareTagKey(raw);

    if (!index.idByKey.has(raw)) {
      throw new BadRequestException(`Unknown tag "${raw}".`);
    }
  }

  /**
   * Rejects a selection item that sets other than exactly one of its fields.
   */
  private assertOneField(fields: readonly unknown[]): void {
    const chosen = fields.filter(
      (value) => value !== null && value !== undefined,
    );

    if (chosen.length !== 1) {
      throw new BadRequestException(
        "A selection item must set exactly one of column, tag, metric, or span.",
      );
    }
  }

  /**
   * Validates one SelectionItemInput and appends it to its matching bucket.
   */
  private collectSelectionItem(
    item: GraphQLData<SelectionItemInputEntity>,
    buckets: {
      columns: string[];
      metrics: string[];
      spans: DaySpan[];
      tags: string[];
    },
    index: TagIndex,
  ): void {
    const { column, metric, span, tag } = item;

    this.assertOneField([column, metric, span, tag]);

    if (column !== null && column !== undefined) {
      buckets.columns.push(column);

      return;
    }

    if (metric !== null && metric !== undefined) {
      buckets.metrics.push(metric);

      return;
    }

    if (span !== null && span !== undefined) {
      buckets.spans.push(this.toDaySpan(span));

      return;
    }

    const rawTag = String(tag);

    this.assertKnownTag(rawTag, index);
    buckets.tags.push(rawTag);
  }

  /**
   * Whether a grouped metric sort resolves through the metric catalog before reserved fallbacks.
   */
  private isCatalogMetricSort(
    level: GraphQLData<SortLevelInputEntity>,
    options: Readonly<{ catalog: MetricCatalog; grouped: boolean }>,
  ): level is GraphQLData<SortLevelInputEntity> & { metric: string } {
    if (
      !options.grouped ||
      level.sortKey !== SortKey.METRIC ||
      typeof level.metric !== "string" ||
      level.metric === ""
    ) {
      return false;
    }

    const slug = METRIC_ALIASES[level.metric] ?? level.metric;

    return options.catalog.metrics.has(slug) || !this.reservedMetrics.has(slug);
  }

  /**
   * Whether an entry names a known time period, time key, or tag key.
   */
  private isValidGroupEntry(entry: string, index: TagIndex): boolean {
    return (
      this.timePeriods.has(this.groupingPeriodsService.normalizeField(entry)) ||
      this.eventFilterCalendarFieldsService.parseTimeKey(entry) !== null ||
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
    if (this.isCatalogMetricSort(level, options)) {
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

    const normalized = this.validateSortTag(level, options.index);
    const [standard] = this.sortingService.sanitize(
      [normalized],
      options.index,
    );

    return {
      kind: "standard",
      level: standard ?? { direction: "asc", key: "order" },
    };
  }

  /**
   * Reads one YYYY-MM-DD day that is a real calendar day, or rejects it.
   */
  private readDay(raw: string): string {
    const instant = Date.parse(`${raw}T00:00:00Z`);

    if (
      !DATE_PATTERN.test(raw) ||
      !Number.isFinite(instant) ||
      new Date(instant).toISOString().slice(0, 10) !== raw
    ) {
      throw new BadRequestException(
        `A span day must be a real YYYY-MM-DD date: "${raw}".`,
      );
    }

    return raw;
  }

  /**
   * Validates one span's first and last days, which must be real and in order.
   */
  private toDaySpan(span: GraphQLData<EventSpanInputEntity>): DaySpan {
    const first = this.readDay(span.first);
    const last = this.readDay(span.last);

    if (first > last) {
      throw new BadRequestException(
        `A span's first day must not be after its last day: "${first}" > "${last}".`,
      );
    }

    return { first, last };
  }

  /**
   * Converts one grouping level's entries into an EventGroupLevelInput.
   */
  private toGroupLevel(
    entries: readonly string[],
    index: TagIndex,
  ): EventGroupLevelInput {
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
      this.assertBareTagKey(entry);

      if (!this.isValidGroupEntry(entry, index)) {
        throw new BadRequestException(`Unknown grouping entry "${entry}".`);
      }
    }

    return { field: ALL_TAGS_FIELD, tags: [...entries] };
  }

  /**
   * Converts a single-entry grouping level into an EventGroupLevelInput.
   */
  private toSingleEntryLevel(
    entry: string,
    index: TagIndex,
  ): EventGroupLevelInput {
    this.assertBareTagKey(entry);

    const normalized = this.groupingPeriodsService.normalizeField(entry);

    if (this.timePeriods.has(normalized)) {
      return { field: normalized };
    }

    if (this.eventFilterCalendarFieldsService.parseTimeKey(entry) !== null) {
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

  /**
   * Rejects tag:-prefixed or unknown tags on TAG sort levels and normalizes empty tag to null.
   */
  private validateSortTag(
    level: GraphQLData<SortLevelInputEntity>,
    index: TagIndex,
  ): GraphQLData<SortLevelInputEntity> {
    if (level.sortKey !== SortKey.TAG || typeof level.tag !== "string") {
      return level;
    }

    if (level.tag === "") {
      return { ...level, tag: null };
    }

    this.assertBareTagKey(level.tag);

    if (!index.idByKey.has(level.tag)) {
      throw new BadRequestException(`Unknown tag "${level.tag}".`);
    }

    return level;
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
    const filterGroup = this.calendarEventsFilterService.toFilterGroup(
      input.filtering,
      index,
    );
    const { dates, filter, overlapDates } =
      this.filteringService.read(filterGroup);
    const firstLevel = this.toGrouping(input.grouping, index);
    const grouped = firstLevel.length > 0;
    const selection = this.toSelection(input.selection, index, catalog);
    const sort = this.toSort(input.sorting, { catalog, grouped, index });
    const page = this.paginationService.sanitize(input.pagination);

    return {
      dates,
      filter,
      firstLevel,
      grouped,
      overlapDates,
      page,
      selection,
      sort,
    };
  }

  /**
   * Converts top-level FilterItemInput entries into an AND-ed EventFilterGroupInput.
   */
  public toFilterGroup(
    items: null | readonly GraphQLData<FilterItemInputEntity>[] | undefined,
    index: TagIndex,
  ): EventFilterGroupInput | null {
    return this.calendarEventsFilterService.toFilterGroup(items, index);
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
    const { levels } = this.groupingService.sanitize(index, rawLevels);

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
      spans: [] as DaySpan[],
      tags: [] as string[],
    };

    for (const item of selection ?? []) {
      this.collectSelectionItem(item, buckets, index);
    }

    if (buckets.spans.length > MAXIMUM_SPANS) {
      throw new BadRequestException(
        `A read may ask for at most ${String(MAXIMUM_SPANS)} spans.`,
      );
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

    return {
      columns,
      eventSelection,
      metrics,
      spans: buckets.spans,
      tags,
    };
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
