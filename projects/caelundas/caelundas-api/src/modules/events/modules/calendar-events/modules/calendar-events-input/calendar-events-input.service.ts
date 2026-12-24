import { BadRequestException, Injectable } from "@nestjs/common";

import { FilteringService } from "../../../../../filtering/filtering.service";
import {
  TAG_FIELD_PREFIX,
  TIME_PERIOD_IDS,
} from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { METRIC_ALIASES } from "../../../../../metrics/modules/measures/measures.constants";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import {
  ALL_TAGS_FIELD,
  MAXIMUM_GROUP_LEVELS,
  MAXIMUM_GROUP_TAGS,
} from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { EVENT_COLUMNS } from "../../../selection/selection.constants";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsFilterService } from "./modules/calendar-events-filter/calendar-events-filter.service";

import type { EventFilterGroupInput } from "../../../../../filtering/filtering.types";
import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type {
  EventGroupLevel,
  EventGroupLevelInput,
} from "../../../grouping/grouping.types";
import type { FilterItemInputEntity } from "../../calendar-events.entities";
import type {
  CalendarEventsInput,
  ParsedCalendarEventsInput,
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

  /** Which bucket a selected name belongs to: a column, else a tag, else a metric. */
  private classifyName(
    name: string,
    index: TagIndex,
    catalog: MetricCatalog,
  ): "columns" | "metrics" | "tags" {
    if ((EVENT_COLUMNS as readonly string[]).includes(name)) {
      return "columns";
    }

    this.assertBareTagKey(name);

    if (index.idByKey.has(name)) {
      return "tags";
    }

    if (catalog.metrics.has(METRIC_ALIASES[name] ?? name)) {
      return "metrics";
    }

    const metrics = this.measuresService
      .orderMetrics(catalog)
      .map(({ slug }) => slug);

    throw new BadRequestException(
      `Unknown selection "${name}": a name is a column (${EVENT_COLUMNS.join(", ")}), a tag key, or a metric (${metrics.join(", ")}).`,
    );
  }

  /** Whether an entry names a known time period, time key, or tag key. */
  private isValidGroupEntry(entry: string, index: TagIndex): boolean {
    return (
      this.timePeriods.has(this.groupingPeriodsService.normalizeField(entry)) ||
      this.eventFilterCalendarFieldsService.parseTimeKey(entry) !== null ||
      index.idByKey.has(entry)
    );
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

  /** Converts a single-entry grouping level into an EventGroupLevelInput. */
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

    // A field stands for its values, a group each.
    const values = (index.children.get(id) ?? []).flatMap(
      (value) => index.keyById.get(value) ?? [],
    );

    return {
      field: `${TAG_FIELD_PREFIX}${entry}`,
      tags: values.length > 0 ? values : [entry],
    };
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
    const grouping = this.toGrouping(input.grouping, index);
    const selection = this.toSelection(input.selection, index, catalog);
    const measured = selection.metrics.length > 0;

    if (
      grouping.length === 0 &&
      measured &&
      selection.columns.length + selection.tags.length > 0
    ) {
      throw new BadRequestException(
        "Ungrouped, select metrics to measure the whole set, or columns and tags to page events, not both.",
      );
    }

    const sort = this.sortingService.sanitize(input.sorting, {
      catalog,
      grouped: grouping.length > 0 || measured,
      index,
    });
    const page = this.paginationService.sanitize(input.pagination);

    return {
      dates,
      filter,
      grouping,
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
   * Validates every grouping level against GroupableService and parses them.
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

    return this.groupingService.parse({ levels });
  }

  /**
   * Resolves each selected name to an event column, a tag or a catalog metric.
   */
  public toSelection(
    selection: null | readonly string[] | undefined,
    index: TagIndex,
    catalog: MetricCatalog,
  ): ParsedSelection {
    const names = [...new Set(selection)];
    const buckets = {
      columns: [] as string[],
      metrics: [] as string[],
      tags: [] as string[],
    };

    for (const name of names) {
      buckets[this.classifyName(name, index, catalog)].push(name);
    }

    const { columns, tags } = buckets;
    const eventSelection = this.selectionService.sanitize(
      {
        columns: columns.length > 0 ? columns : null,
        tags: tags.length > 0 ? tags : null,
      },
      index,
    );
    const metrics = this.measuresService.resolveMetrics(
      catalog,
      buckets.metrics,
    );

    return { columns, eventSelection, metrics, names, tags };
  }
}
