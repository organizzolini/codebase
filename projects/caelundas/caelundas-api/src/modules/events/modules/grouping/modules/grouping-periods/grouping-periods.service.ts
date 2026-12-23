import { Injectable } from "@nestjs/common";

import {
  COVERED_PERIODS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  LEGACY_DURING_FIELD_PREFIX,
  LEGACY_END_FIELD_PREFIX,
} from "../../grouping.constants";

import type { CoveredPeriod } from "../../grouping.types";

/**
 * Reads which covered period a During field groups by.
 */
@Injectable()
export class GroupingPeriodsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Normalizes legacy hyphenated end/during prefixes to underscore form.
   */
  public normalizeField(field: string): string {
    if (field.startsWith(LEGACY_END_FIELD_PREFIX)) {
      return `${END_FIELD_PREFIX}${field.slice(LEGACY_END_FIELD_PREFIX.length)}`;
    }

    if (field.startsWith(LEGACY_DURING_FIELD_PREFIX)) {
      return `${DURING_FIELD_PREFIX}${field.slice(LEGACY_DURING_FIELD_PREFIX.length)}`;
    }

    return field;
  }

  /**
   * The period a During field groups by, or null for any other field.
   */
  public periodOf(field: string): CoveredPeriod | null {
    const normalized = this.normalizeField(field);

    if (!normalized.startsWith(DURING_FIELD_PREFIX)) {
      return null;
    }

    const name = normalized.slice(DURING_FIELD_PREFIX.length);

    return COVERED_PERIODS.find((period) => period === name) ?? null;
  }
}
