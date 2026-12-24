import { Injectable } from "@nestjs/common";

import { MILLISECONDS_PER_MINUTE } from "../../../../caelundas-cli.constants";

import type { QuietCheck } from "./sweep-schedule.types";
import type { Moment } from "moment-timezone";

/**
 * Tells a sweep which of its subjects to check at a minute, leaving out each
 * one while it surely stays quiet around its last check.
 */
@Injectable()
export class SweepScheduleService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  /** Each ephemeris's last check of every subject, by the list they are in. */
  private readonly checksByEphemeris = new WeakMap<
    object,
    WeakMap<readonly unknown[], QuietCheck[]>
  >();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The last checks of a list's subjects in one ephemeris, in its order. */
  private getChecks(
    ephemeris: object,
    subjects: readonly unknown[],
  ): QuietCheck[] {
    const checksBySubjects =
      this.checksByEphemeris.get(ephemeris) ??
      new WeakMap<readonly unknown[], QuietCheck[]>();
    this.checksByEphemeris.set(ephemeris, checksBySubjects);
    const checks = checksBySubjects.get(subjects) ?? [];
    checksBySubjects.set(subjects, checks);

    return checks;
  }

  // 🌎 Public Methods

  // A detector also reads the minutes either side. A subject is due again when
  // its quiet time ends, so both sides of a skipped minute are inside it.
  /**
   * The subjects to check at the minute, in their order; each one's quiet
   * minutes are asked for then. Pass the same list at every minute.
   */
  takeDue<Subject>(args: {
    ephemeris: object;
    getQuietMinutes: (subject: Subject) => number;
    minute: Moment;
    subjects: readonly Subject[];
  }): Subject[] {
    const { ephemeris, getQuietMinutes, minute, subjects } = args;
    const at = minute.valueOf();
    const checks = this.getChecks(ephemeris, subjects);

    return subjects.filter((subject, index) => {
      const last = checks[index];
      if (last !== undefined && Math.abs(at - last.at) < last.quiet) {
        return false;
      }
      checks[index] = {
        at,
        quiet: getQuietMinutes(subject) * MILLISECONDS_PER_MINUTE,
      };

      return true;
    });
  }
}
