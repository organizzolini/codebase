import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import { TAG_ROOT_PREFIX } from "../tags/tags.constants";
import { TagsService } from "../tags/tags.service";

import {
  columnsSchema,
  EVENT_COLUMNS,
  pathRowSchema,
  SELECTABLE_TAG_PATHS_SQL,
  tagIdSchema,
} from "./selecting.constants";

import type { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import type { Facet, FacetRow } from "../tags/tags.types";
import type { EventSelectionEntity } from "./event-selection.entities";
import type { EventSelection } from "./selecting.types";

/**
 * Reads the isSelectable flag and the selection a query was given: it offers
 * the select facets, checks the columns and tags wanted, and leaves out of an
 * event what is not.
 */
@Injectable()
export class SelectingService {
  // 🏗 Dependency Injection

  constructor(
    @InjectEntityManager() private readonly manager: EntityManager,
    @Inject(TagsService) private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The columns named, once each, or null when none is given.
   */
  private parseColumns(
    columns: null | readonly string[] | undefined,
  ): EventSelection["columns"] {
    if (columns === null || columns === undefined) {
      return null;
    }

    const result = columnsSchema.safeParse(columns);

    if (!result.success) {
      throw new BadRequestException(
        `A column is one of ${EVENT_COLUMNS.join(", ")}.`,
      );
    }

    return [...new Set(result.data)];
  }

  // 🌎 Public Methods

  /**
   * The events with only the columns and tags selected.
   */
  public apply(
    events: readonly CalendarEventEntity[],
    selection: EventSelection,
  ): CalendarEventEntity[] {
    const { columns, tagPaths } = selection;

    if (columns === null && tagPaths === null) {
      return [...events];
    }

    return events.map((event) => ({
      durationMinutes:
        columns === null || columns.includes("duration")
          ? event.durationMinutes
          : null,
      end: event.end,
      groups: event.groups,
      id: event.id,
      name: columns === null || columns.includes("name") ? event.name : null,
      note: event.note,
      start: event.start,
      startLocalDay: event.startLocalDay,
      startLocalHour: event.startLocalHour,
      tags:
        tagPaths === null
          ? event.tags
          : event.tags.filter((tag) =>
              tagPaths.some((path) => tag.path.startsWith(`${path} / `)),
            ),
      timezone: event.timezone,
    }));
  }

  /**
   * The select facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "select", (row) => row.is_selectable);
  }

  /**
   * The selection checked: a column an event lacks is a bad request, a tag the
   * isSelectable flag keeps out, or that is no id, is dropped. Reads the flags
   * only when tags are named.
   */
  public async sanitize(
    selection: EventSelectionEntity | null | undefined,
  ): Promise<EventSelection> {
    const columns = this.parseColumns(selection?.columns);

    if (selection?.tags === null || selection?.tags === undefined) {
      return { columns, tagPaths: null };
    }

    const ids = [
      ...new Set(
        selection.tags
          .map((tag) => tag.replace(TAG_ROOT_PREFIX, ""))
          .filter((tag) => tagIdSchema.safeParse(tag).success),
      ),
    ];

    if (ids.length === 0) {
      return { columns, tagPaths: [] };
    }

    const rows = await this.manager.query<unknown[]>(SELECTABLE_TAG_PATHS_SQL, [
      ids,
    ]);

    return {
      columns,
      tagPaths: rows.map((row) => pathRowSchema.parse(row).path),
    };
  }
}
