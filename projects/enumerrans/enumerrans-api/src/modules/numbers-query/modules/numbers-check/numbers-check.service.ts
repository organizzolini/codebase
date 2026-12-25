import { Injectable } from "@nestjs/common";

import { TAGS } from "@codebase/enumerrans-core";

import { COUNT_SORT, VALUE_SORT } from "../../../requests/requests.constants";
import { fieldOf, metricsOf } from "../../../requests/requests.utilities";

import {
  checkFilter,
  checkHeading,
  checkLevel,
} from "./numbers-check.utilities";

import type {
  NumbersQueryRequest,
  NumbersSorting,
} from "../../../requests/requests.types";

/**
 * Refuses a query before it is compiled, every slug it names checked, so the
 * error is the reader's first fault at every level.
 */
@Injectable()
export class NumbersCheckService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The count level and the number level of a sorting.
   * @throws RangeError for two of either, or NOT_FOUND for an unknown field.
   */
  private sortsOf(sorting: readonly NumbersSorting[]): {
    count: NumbersSorting | undefined;
    number: NumbersSorting | undefined;
  } {
    const counts = sorting.filter(({ field }) => field === COUNT_SORT);
    const others = sorting.filter(({ field }) => field !== COUNT_SORT);

    if (counts.length > 1 || others.length > 1) {
      throw new RangeError(
        "A sorting takes at most one count level and one field level.",
      );
    }

    // A level ignores the number sort, but still refuses an unknown one.
    const [number] = others;
    const isKnown =
      number === undefined ||
      number.field === VALUE_SORT ||
      TAGS.some((tag) => tag.slug === number.field && tag.isSortable);
    if (!isKnown) fieldOf(number.field);

    return { count: counts[0], number };
  }

  // 🌎 Public Methods

  /**
   * The sorting's levels, once the whole query is one the statements answer.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public check({
    chosenHeadings = [],
    filter,
    levels = [],
    metrics = [],
    path = [],
    sorting = [],
  }: NumbersQueryRequest): ReturnType<NumbersCheckService["sortsOf"]> {
    if (filter !== undefined) checkFilter(filter);
    for (const heading of path) checkHeading(heading);
    for (const level of levels) checkLevel(level);
    // A chosen heading is one a path could open, so the same rules refuse it.
    for (const heading of chosenHeadings) checkHeading(heading);
    metricsOf(metrics);

    return this.sortsOf(sorting);
  }
}
