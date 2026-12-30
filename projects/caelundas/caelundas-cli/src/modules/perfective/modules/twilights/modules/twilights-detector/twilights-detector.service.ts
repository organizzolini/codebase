import { Inject, Injectable } from "@nestjs/common";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { TWILIGHT_BOUNDARIES } from "../../twilights.constants";
import { TwilightsBuilderService } from "../twilights-builder/twilights-builder.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { AzimuthElevationEphemeris } from "../../../../../ephemeris/ephemeris.types";
import type { TwilightBoundary } from "../../twilights.types";
import type { Moment } from "moment-timezone";

/**
 * Detects dawn/dusk boundary crossings by comparing consecutive Sun elevations to twilight thresholds.
 */
@Injectable()
export class TwilightsDetectorService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(TwilightsBuilderService)
    private readonly twilightsBuilderService: TwilightsBuilderService,
    @Inject(EphemerisService)
    private readonly ephemerisService: EphemerisService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the Sun crossed a boundary: upward at dawn, downward at dusk. */
  private static hasCrossed(
    boundary: TwilightBoundary,
    elevations: { currentElevation: number; previousElevation: number },
  ): boolean {
    const { degrees, kind } = boundary;
    const { currentElevation, previousElevation } = elevations;

    return kind === "dawn"
      ? currentElevation > -degrees && previousElevation < -degrees
      : currentElevation < -degrees && previousElevation > -degrees;
  }

  // 🌎 Public Methods

  /**
   * The twilight boundaries a minute's elevations cross, dawns first.
   */
  buildTwilightTransitionEvents(
    elevations: { currentElevation: number; previousElevation: number },
    date: Moment,
  ): DetectedCalendarEvent[] {
    return TWILIGHT_BOUNDARIES.filter((boundary) =>
      TwilightsDetectorService.hasCrossed(boundary, elevations),
    ).map((boundary) =>
      this.twilightsBuilderService.buildBoundaryEvent(boundary, date),
    );
  }

  /**
   * Extracts current and previous-minute Sun elevations used by threshold crossing tests.
   */
  getSunElevations(
    sunAzimuthElevationEphemeris: AzimuthElevationEphemeris,
    minute: Moment,
  ): { currentElevation: number; previousElevation: number } {
    const previousMinute = minute.clone().subtract(1, "minute");
    const currentElevation =
      this.ephemerisService.getAzimuthElevationFromEphemeris(
        sunAzimuthElevationEphemeris,
        minute.toISOString(),
        "elevation",
      );
    const previousElevation =
      this.ephemerisService.getAzimuthElevationFromEphemeris(
        sunAzimuthElevationEphemeris,
        previousMinute.toISOString(),
        "elevation",
      );
    return { currentElevation, previousElevation };
  }
}
