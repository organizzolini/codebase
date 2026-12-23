import { Injectable } from "@nestjs/common";

import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";

import type {
  DateRange,
  EventFilterRule,
  ParsedTimeKey,
} from "../../filtering.types";

/**
 * Reads time-period tag keys: what each stands for and the days it bounds.
 */
@Injectable()
export class EventFilterCalendarFieldsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null. */
  public parseTimeKey(key: string): null | ParsedTimeKey {
    return this.eventFilterTimeKeysService.parseTimeKey(key);
  }

  /** The bounding local days of a positive time-key rule, or null when it does not bound dates. */
  public readTimeKeyDateRange(
    rule: EventFilterRule,
    duringOnly = false,
  ): DateRange | null {
    return this.eventFilterTimeKeysService.readTimeKeyDateRange(
      rule,
      duringOnly,
    );
  }
}
