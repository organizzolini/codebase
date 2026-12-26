import { BadRequestException, Injectable } from "@nestjs/common";

import {
  ATTRIBUTE_ROOT_PREFIX,
  PATH_SEPARATOR,
} from "../../../attributes/attributes.constants";
import { AttributesService } from "../../../attributes/attributes.service";

import { columnsSchema, EVENT_COLUMNS } from "./selection.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { CalendarEventEntity } from "../../events.entities";
import type { EventSelection, EventSelectionInput } from "./selection.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isSelectable flag and the selection a query was given: it checks
 * the columns and attributes wanted, and leaves out of an event what is not.
 */
@Injectable()
export class SelectionService {
  // 🏗 Dependency Injection

  constructor(private readonly attributesService: AttributesService) {}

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
   * The paths of the selected attributes, rejecting any kept out by isSelectable.
   */
  private resolveAttributePaths(
    attributes: readonly string[],
    index: AttributeIndex,
  ): string[] {
    const ids = new Map<string, string>();

    for (const attribute of attributes) {
      const key = attribute.replace(ATTRIBUTE_ROOT_PREFIX, "");
      const id = index.idByKey.get(key);

      if (id !== undefined) {
        ids.set(id, key);
      }
    }

    if (ids.size === 0) {
      return [];
    }

    const blocked = this.attributesService.findBlocked(index, "select");
    for (const [id, key] of ids) {
      if (blocked.has(id)) {
        throw new BadRequestException(
          `The attribute ${key} cannot be selected: its isSelectable flag is off.`,
        );
      }
    }

    return [...ids.keys()].flatMap((id) => index.paths.get(id)?.path ?? []);
  }

  // 🌎 Public Methods

  /**
   * The events with only the columns and attributes selected.
   */
  public apply(
    events: readonly GraphQLData<CalendarEventEntity>[],
    selection: EventSelection,
  ): GraphQLData<CalendarEventEntity>[] {
    const { attributePaths, columns } = selection;

    if (columns === null && attributePaths === null) {
      return [...events];
    }

    return events.map((event) => ({
      attributes:
        attributePaths === null
          ? event.attributes
          : event.attributes.filter((attribute) =>
              attributePaths.some((path) =>
                attribute.path.startsWith(`${path}${PATH_SEPARATOR}`),
              ),
            ),
      durationMinutes:
        columns === null || columns.includes("duration")
          ? event.durationMinutes
          : null,
      end: event.end,
      id: event.id,
      name: columns === null || columns.includes("name") ? event.name : null,
      note: event.note,
      start: event.start,
      startLocalDay: event.startLocalDay,
      startLocalHour: event.startLocalHour,
      timezone: event.timezone,
    }));
  }

  /**
   * The selection checked: an unknown column or an attribute kept out by
   * isSelectable is a bad request. Reads the flags only when attributes are named.
   */
  public sanitize(
    selection: EventSelectionInput | null | undefined,
    index: AttributeIndex,
  ): EventSelection {
    const columns = this.parseColumns(selection?.columns);

    if (selection?.attributes === null || selection?.attributes === undefined) {
      return { attributePaths: null, columns };
    }

    return {
      attributePaths: this.resolveAttributePaths(selection.attributes, index),
      columns,
    };
  }
}
