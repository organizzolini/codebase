import { BadRequestException, Injectable } from "@nestjs/common";

import { WEEKDAY_NAMES } from "../../../attributes/attributes.constants";
import { AttributesService } from "../../../attributes/attributes.service";

import {
  ATTRIBUTE_PREFIX,
  DATE_HEADINGS,
  END_FIELD_PREFIX,
  eventGroupingSchema,
  HOURS_PER_HALF_DAY,
  NO_GROUP_RANK,
  OTHER_GROUP_LABEL,
} from "./grouping.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type {
  EventGroupFacet,
  EventGroupFacetInput,
  GroupHeading,
} from "./grouping.types";

/**
 * Validates the grouping a query was given, enforces isGroupable, and names
 * and ranks the groups its SQL gives.
 */
@Injectable()
export class GroupingService {
  // 🏗 Dependency Injection

  constructor(private readonly attributesService: AttributesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Formats a calendar date period, from a `day` to a `century`, or null. */
  private formatDatePeriod(period: string, raw: string): null | string {
    if (period === "year" && /^\d{4}$/u.test(raw)) {
      return raw;
    }

    if (period === "decade" && /^\d{3}0$/u.test(raw)) {
      return `${raw}s`;
    }

    if (period === "century" && /^\d{2}00$/u.test(raw)) {
      return `${raw}s`;
    }

    if (period === "month" && /^\d{4}-\d{2}$/u.test(raw)) {
      return this.writeDay(`${raw}-15`, "month");
    }

    if (period === "week" && /^\d{4}-\d{2}-\d{2}$/u.test(raw)) {
      return `Week of ${this.writeDay(raw, "week")}`;
    }

    if (period === "day" && /^\d{4}-\d{2}-\d{2}$/u.test(raw)) {
      return this.writeDay(raw, "day");
    }

    return null;
  }

  /** Formats a twelve-hour clock label for a two-digit hour value, or null. */
  private formatHour(raw: string): null | string {
    if (!/^\d{2}$/u.test(raw)) {
      return null;
    }

    const hour = Number(raw);

    if (hour > 23) {
      return null;
    }

    const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

    return `${String(twelveHour)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
  }

  /** Rejects an attribute id kept out by isGroupable, naming its key in the message. */
  private rejectBlocked(
    id: string,
    keyById?: ReadonlyMap<string, string>,
  ): never {
    const key = keyById?.get(id) ?? id;

    throw new BadRequestException(
      `The attribute ${key} cannot be grouped by: its isGroupable flag is off.`,
    );
  }

  /** Maps the attribute keys a facet names to their ids; an unknown key becomes empty. */
  private resolveFacet(
    facet: EventGroupFacetInput,
    index: AttributeIndex,
  ): EventGroupFacetInput {
    const field = facet.field.startsWith(ATTRIBUTE_PREFIX)
      ? `${ATTRIBUTE_PREFIX}${index.idByKey.get(facet.field.slice(ATTRIBUTE_PREFIX.length)) ?? ""}`
      : facet.field;
    return {
      field,
      ...(facet.attributes === undefined
        ? {}
        : {
            attributes:
              facet.attributes?.map(
                (attribute) => index.idByKey.get(attribute) ?? "",
              ) ?? null,
          }),
    };
  }

  /** Splits a time key into its optional edge prefix, period name and raw value. */
  private splitKey(key: string): null | { period: string; raw: string } {
    const rest = key.startsWith(END_FIELD_PREFIX)
      ? key.slice(END_FIELD_PREFIX.length)
      : key;
    const separator = rest.indexOf("-");

    return separator === -1
      ? null
      : {
          period: rest.slice(0, separator),
          raw: rest.slice(separator + 1),
        };
  }

  /** Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day. */
  private writeDay(day: string, period: keyof typeof DATE_HEADINGS): string {
    return DATE_HEADINGS[period].format(new Date(`${day}T12:00:00.000Z`));
  }

  // 🌎 Public Methods

  /**
   * The heading of a facet's group key, as the shared builder gives it; the empty
   * key is the group of the events the facet names none of.
   */
  public describe(
    facet: EventGroupFacet | undefined,
    key: string,
    index: AttributeIndex,
  ): GroupHeading {
    if (facet === undefined || key === "") {
      return { key: null, label: OTHER_GROUP_LABEL, rank: NO_GROUP_RANK };
    }

    const id = facet.field.startsWith(ATTRIBUTE_PREFIX)
      ? index.idByKey.get(key)
      : undefined;
    const path = id === undefined ? undefined : index.paths.get(id);

    return path === undefined
      ? { key, label: this.formatDerivedKey(key), rank: key }
      : {
          key,
          label: index.nodes.get(String(id))?.label ?? path.name,
          rank: path.rankPath,
        };
  }

  /**
   * Writes a derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
   */
  public formatDerivedKey(key: string): string {
    const parts = this.splitKey(key);

    if (parts === null) {
      return key;
    }

    const { period, raw } = parts;
    const dated = this.formatDatePeriod(period, raw);

    if (dated !== null) {
      return dated;
    }

    if (period === "hour") {
      return this.formatHour(raw) ?? key;
    }

    if (period === "weekday" && /^[0-6]$/u.test(raw)) {
      return WEEKDAY_NAMES[Number(raw)] ?? key;
    }

    return key;
  }

  /** Checks a facet's field, when it names one, against isGroupable. */
  public keepFacet(
    facet: EventGroupFacetInput | null | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): EventGroupFacetInput | undefined {
    if (facet === null || facet === undefined) {
      return undefined;
    }

    // A field is picked by its own flag, not by its values'.
    const named = facet.field.startsWith(ATTRIBUTE_PREFIX)
      ? facet.field.slice(ATTRIBUTE_PREFIX.length)
      : undefined;

    if (named !== undefined && blocked.has(named)) {
      this.rejectBlocked(named, keyById);
    }

    return facet;
  }

  /** Validates a grouping. Throws a `ZodError` for more than the maximum facets. */
  public parse(grouping: unknown): EventGroupFacet[] {
    const { facets } = eventGroupingSchema.parse(grouping ?? {});

    return facets;
  }

  /** Resolves attribute keys to ids and rejects facets kept out by isGroupable. */
  public sanitize(
    index: AttributeIndex,
    facets: null | readonly EventGroupFacetInput[] | undefined,
  ): { facets: EventGroupFacetInput[] | null | undefined } {
    if (facets === null || facets === undefined) {
      return { facets };
    }

    const blocked = this.attributesService.findBlocked(index, "group");
    const resolvedFacets = facets.map((facet) =>
      this.resolveFacet(facet, index),
    );

    return {
      facets: this.sanitizeFacets(resolvedFacets, blocked, index.keyById),
    };
  }

  /** Checks each facet against isGroupable, rejecting any that name a blocked attribute. */
  public sanitizeFacets(
    facets: null | readonly EventGroupFacetInput[] | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): EventGroupFacetInput[] | null | undefined {
    if (facets === null || facets === undefined) {
      return facets;
    }

    const kept: EventGroupFacetInput[] = [];

    for (const facet of facets) {
      const next = this.keepFacet(facet, blocked, keyById);

      if (next !== undefined) {
        kept.push(next);
      }
    }

    return kept;
  }
}
