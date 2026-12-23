import { BadRequestException, Injectable } from "@nestjs/common";

import { PATH_SEPARATOR, TAG_ROOT_PREFIX } from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import { columnsSchema, EVENT_COLUMNS } from "./selection.constants";

import type { TagIndex } from "../../../tags/tags.types";
import type { CalendarEventEntity } from "../../events.entities";
import type { EventRecord } from "../../events.types";
import type { EventSelection, EventSelectionInput } from "./selection.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isSelectable flag and the selection a query was given: it checks
 * the columns and tags wanted, and leaves out of an event what is not.
 */
@Injectable()
export class SelectionService {
  // 🏗 Dependency Injection

  constructor(private readonly tagsService: TagsService) {}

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

  /**
   * A number, or null for one an open edge leaves without a value.
   */
  private readFinite(value: number): null | number {
    return Number.isFinite(value) ? value : null;
  }

  /**
   * A time as a date, or null for an open edge.
   */
  private readInstant(time: number): Date | null {
    return Number.isFinite(time) ? new Date(time) : null;
  }

  /**
   * The paths of the selected tags, rejecting any kept out by isSelectable.
   */
  private resolveTagPaths(tags: readonly string[], index: TagIndex): string[] {
    const ids = new Map<string, string>();

    for (const tag of tags) {
      const key = tag.replace(TAG_ROOT_PREFIX, "");
      const id = index.idByKey.get(key);

      if (id !== undefined) {
        ids.set(id, key);
      }
    }

    if (ids.size === 0) {
      return [];
    }

    const blocked = this.tagsService.findBlocked(index, "select");
    const tagPaths: string[] = [];

    for (const [id, key] of ids) {
      if (blocked.has(id)) {
        throw new BadRequestException(
          `The tag ${key} cannot be selected: its isSelectable flag is off.`,
        );
      }

      tagPaths.push(...(index.paths.get(id) ?? []).map(({ path }) => path));
    }

    return tagPaths;
  }

  // 🌎 Public Methods

  /**
   * The events with only the columns and tags selected. JSON has no infinity, so an open edge is null.
   */
  public apply(
    events: readonly EventRecord[],
    selection: EventSelection,
  ): GraphQLData<CalendarEventEntity>[] {
    const { columns, tagPaths } = selection;

    return events.map((event) => ({
      durationMinutes:
        columns === null || columns.includes("duration")
          ? this.readFinite(event.durationMinutes)
          : null,
      end: this.readInstant(event.end),
      id: event.id,
      name: columns === null || columns.includes("name") ? event.name : null,
      note: event.note,
      start: this.readInstant(event.start),
      startLocalDay: Number.isFinite(event.start) ? event.startLocalDay : null,
      startLocalHour: this.readFinite(event.startLocalHour),
      tags:
        tagPaths === null
          ? event.tags
          : event.tags.filter((tag) =>
              tagPaths.some((path) =>
                tag.path.startsWith(`${path}${PATH_SEPARATOR}`),
              ),
            ),
      timezone: event.timezone,
    }));
  }

  /**
   * The selection checked: an unknown column or a tag kept out by
   * isSelectable is a bad request. Reads the flags only when tags are named.
   */
  public sanitize(
    selection: EventSelectionInput | null | undefined,
    index: TagIndex,
  ): EventSelection {
    const columns = this.parseColumns(selection?.columns);

    if (selection?.tags === null || selection?.tags === undefined) {
      return { columns, tagPaths: null };
    }

    return { columns, tagPaths: this.resolveTagPaths(selection.tags, index) };
  }
}
