import { BadRequestException, Injectable } from "@nestjs/common";

import { AttributesService } from "../../../../../attributes/attributes.service";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import {
  ATTRIBUTE_PREFIX,
  CALENDAR_GROUP_IDS,
  EDGE_STEPS,
} from "../../../grouping/grouping.constants";
import { GroupingService } from "../../../grouping/grouping.service";
import {
  MAXIMUM_GROUP_PAGE_SIZE,
  MAXIMUM_PAGE_SIZE,
} from "../../../pagination/pagination.constants";
import { PaginationService } from "../../../pagination/pagination.service";
import { EVENT_COLUMNS } from "../../../selection/selection.constants";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";
import {
  CALENDAR_METRICS_SCHEMA,
  CALENDAR_QUERY_SCHEMA,
} from "../../calendar-events.constants";

import { OTHER_PATH_KEY } from "./calendar-events-input.constants";
import { CalendarEventsRootsService } from "./modules/calendar-events-roots/calendar-events-roots.service";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type {
  EventGroupLevel,
  EventGroupLevelInput,
} from "../../../grouping/grouping.types";
import type {
  CalendarEventsInput,
  ParsedCalendarEventsInput,
  ParsedSelection,
} from "../../calendar-events.types";
import type {
  FilteringInput,
  GraphQLData,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlNode } from "@codebase/persistence";

/**
 * Validates the shared query and translates it into the filter tree,
 * grouping, sort, selection and page structures.
 */
@Injectable()
export class CalendarEventsInputService {
  // 🏗 Dependency Injection

  constructor(
    private readonly attributesService: AttributesService,
    private readonly calendarEventsRootsService: CalendarEventsRootsService,
    private readonly filteringService: FilteringService,
    private readonly groupingService: GroupingService,
    private readonly measuresService: MeasuresService,
    private readonly paginationService: PaginationService,
    private readonly selectionService: SelectionService,
    private readonly sortingService: SortingService,
  ) {}

  // 🔐 Private Fields

  private readonly timePeriods = new Set<string>(CALENDAR_GROUP_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The query within its limits, its roots then written out. */
  private readQuery(query: unknown, index: AttributeIndex): QueryInputValue {
    const rows = this.attributesService.toRows({ index });

    return this.calendarEventsRootsService.expandQuery(
      this.validate(query),
      rows,
    );
  }

  /** Refuses an ungrouped read that both measures the set and pages events. */
  private refuseMixed({ attributes, columns, metrics }: ParsedSelection): void {
    if (metrics.length > 0 && columns.length + attributes.length > 0) {
      throw new BadRequestException(
        "Ungrouped, select metrics to measure the whole set, or columns and attributes to page events, not both.",
      );
    }
  }

  /** Each selected name once, as an event column or an attribute. */
  private splitNames(
    selecting: null | readonly string[] | undefined,
    index: AttributeIndex,
  ): { attributes: string[]; columns: string[] } {
    const columns: string[] = [];
    const attributes: string[] = [];

    for (const name of new Set(selecting)) {
      if ((EVENT_COLUMNS as readonly string[]).includes(name)) {
        columns.push(name);
      } else if (index.idByKey.has(name)) {
        attributes.push(name);
      } else {
        throw new BadRequestException(
          `Unknown selection "${name}": a name is a column (${EVENT_COLUMNS.join(", ")}) or an attribute key.`,
        );
      }
    }

    return { attributes, columns };
  }

  /** An attribute's level: a group a value. */
  private toFieldLevel(
    slug: string,
    index: AttributeIndex,
  ): EventGroupLevelInput {
    const id = index.idByKey.get(slug);

    if (id === undefined || index.paths.get(id)?.parentId !== null) {
      throw new BadRequestException(
        `Unknown grouping "${slug}": a level is an attribute or a time step.`,
      );
    }

    // A field stands for its values, a group each.
    const values = (index.children.get(id) ?? []).flatMap(
      (value) => index.keyById.get(value) ?? [],
    );

    return {
      attributes: values.length > 0 ? values : [slug],
      field: `${ATTRIBUTE_PREFIX}${slug}`,
    };
  }

  /**
   * The filter tree and the opened path as one tree, the path's conditions at
   * its top, where dates and time keys bound a read.
   */
  private toFilter(query: QueryInputValue): null | QuerySqlNode {
    const root = query.filtering?.root ?? null;
    const opened = this.toPathConditions(query);

    if (opened.length === 0) return root;

    return { and: [...(root?.and ?? (root ? [root] : [])), ...opened] };
  }

  /** One level: a time step or an attribute. */
  private toGroupLevel(
    slug: string,
    index: AttributeIndex,
  ): EventGroupLevelInput {
    const steps = EDGE_STEPS.get(slug);

    if (steps !== undefined) {
      throw new BadRequestException(
        `"${slug}" groups by one of its steps: ${steps}.`,
      );
    }

    return this.timePeriods.has(slug)
      ? { field: slug }
      : this.toFieldLevel(slug, index);
  }

  /** The levels left to group: the path's are answered by the filter. */
  private toOpenGrouping(
    { grouping, path }: QueryInputValue,
    index: AttributeIndex,
  ): EventGroupLevel[] {
    return this.toGrouping(grouping?.levels ?? [], index).slice(
      path?.length ?? 0,
    );
  }

  /** The condition of each opened heading: its key, or no value at its level. */
  private toPathConditions({
    grouping,
    path,
  }: QueryInputValue): QuerySqlNode[] {
    return (path ?? []).map((step, at) => {
      const [level = "", key = ""] = step.split("/");

      if (grouping?.levels[at] !== level) {
        throw new BadRequestException(
          `The path's "${step}" is not a heading of level ${String(at + 1)}.`,
        );
      }

      const isOther = key === OTHER_PATH_KEY;
      const condition: QuerySqlNode = {
        condition: {
          field: level,
          operator: "is",
          values: [isOther ? level : key],
        },
      };

      return isOther ? { not: condition } : condition;
    });
  }

  /** The query within its schema, its problems as one refusal. */
  private validate(query: unknown): QueryInputValue {
    const result = CALENDAR_QUERY_SCHEMA.safeParse(query);

    if (!result.success) {
      throw new BadRequestException(
        result.error.issues.map((issue) => issue.message).join(" "),
      );
    }

    return result.data;
  }

  // 🌎 Public Methods

  /** Validates and parses a calendarEvents query and its metrics. */
  public parse(
    input: CalendarEventsInput,
    index: AttributeIndex,
    catalog: MetricCatalog,
  ): ParsedCalendarEventsInput {
    const query = this.readQuery(input.query, index);
    const filter = this.toFilter(query);
    const { dates, spanDates } = this.filteringService.readDates(filter);
    const grouping = this.toOpenGrouping(query, index);
    const selection = this.toSelection(
      { metrics: input.metrics, selecting: query.selecting?.attributes },
      index,
      catalog,
    );
    const grouped = grouping.length > 0;

    if (!grouped) this.refuseMixed(selection);

    const sort = this.sortingService.sanitize(query.sorting?.levels, {
      catalog,
      grouped: grouped || selection.metrics.length > 0,
      index,
    });
    const page = this.paginationService.sanitize(
      query.pagination,
      grouped ? MAXIMUM_GROUP_PAGE_SIZE : MAXIMUM_PAGE_SIZE,
    );

    return {
      dates,
      filter,
      grouping,
      page,
      selection,
      sort,
      spanDates,
    };
  }

  /** Validates a filtering input alone, as the attributes query takes it. */
  public readFiltering(
    filtering: GraphQLData<FilteringInput> | null | undefined,
    index: AttributeIndex,
  ): Pick<ParsedCalendarEventsInput, "dates" | "filter"> {
    const query = this.readQuery(
      { filtering, pagination: { page: 1, size: 1 } },
      index,
    );
    const filter = this.toFilter(query);

    return { dates: this.filteringService.readDates(filter).dates, filter };
  }

  /** Parses every level, refusing those a flag keeps out. */
  public toGrouping(
    levels: readonly string[],
    index: AttributeIndex,
  ): EventGroupLevel[] {
    if (levels.length === 0) return [];

    const rawLevels = levels.map((slug) => this.toGroupLevel(slug, index));

    return this.groupingService.parse(
      this.groupingService.sanitize(index, rawLevels),
    );
  }

  /** Each selected name as an event column or attribute, beside the metrics. */
  public toSelection(
    asked: Readonly<{
      metrics: null | readonly string[] | undefined;
      selecting: null | readonly string[] | undefined;
    }>,
    index: AttributeIndex,
    catalog: MetricCatalog,
  ): ParsedSelection {
    const requested = CALENDAR_METRICS_SCHEMA.safeParse(asked.metrics ?? []);

    if (!requested.success) {
      throw new BadRequestException(
        "Metrics are slugs, lowercase words joined by hyphens, at most 128.",
      );
    }

    const { attributes, columns } = this.splitNames(asked.selecting, index);
    const eventSelection = this.selectionService.sanitize(
      {
        attributes: attributes.length > 0 ? attributes : null,
        columns: columns.length > 0 ? columns : null,
      },
      index,
    );
    const asMetrics = [...new Set(requested.data)];

    // A group answers one value a name.
    const shared = asMetrics.find((name) => columns.includes(name));

    if (shared !== undefined) {
      throw new BadRequestException(
        `Ask the ${shared} metric as total-${shared} beside its column.`,
      );
    }

    return {
      attributes,
      columns,
      eventSelection,
      metrics: this.measuresService.resolveMetrics(catalog, asMetrics),
      // Metrics, then columns and attributes, each name once.
      names: [...new Set([...asMetrics, ...columns, ...attributes])],
    };
  }
}
