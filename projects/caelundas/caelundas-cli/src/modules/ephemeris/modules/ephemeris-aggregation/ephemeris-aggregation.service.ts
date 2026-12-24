import { Injectable } from "@nestjs/common";

import { EphemerisConstantsService } from "../ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "../ephemeris-coordinate/ephemeris-coordinate.service";
import { EphemerisHorizonService } from "../ephemeris-horizon/ephemeris-horizon.service";
import { EphemerisPhenomenaService } from "../ephemeris-phenomena/ephemeris-phenomena.service";
import { EphemerisTimeService } from "../ephemeris-time/ephemeris-time.service";

import type {
  AzimuthElevationEphemeris,
  AzimuthElevationEphemerisBody,
  Body,
  CalculatedPoint,
  CoordinateEphemeris,
  DistanceEphemeris,
  DistanceEphemerisBody,
  EphemerisAccumulators,
  EphemerisEntries,
  EphemerisFeatureSets,
  IlluminationEphemeris,
  IlluminationEphemerisBody,
  NonCalculatedPointBodyMinuteProcessingArguments,
} from "../../ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Single-pass multi-feature ephemeris aggregation orchestrator.
 * Coordinates coordinate, phenomena, and horizon computations for optimal efficiency.
 */
@Injectable()
export class EphemerisAggregationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly ephemerisCoordinateService: EphemerisCoordinateService,
    private readonly ephemerisHorizonService: EphemerisHorizonService,
    private readonly ephemerisPhenomenaService: EphemerisPhenomenaService,
    private readonly ephemerisTimeService: EphemerisTimeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Computes minute-by-minute ephemeris for a single non-CalculatedPoint body.
   * Performs single-pass aggregation of coordinate, azimuth, and illumination data.
   */
  private computeNonCalculatedPointBodyMinutes(args: {
    body: Exclude<Body, CalculatedPoint>;
    end: Moment;
    needsAzimuth: boolean;
    needsDistance: boolean;
    needsIllumination: boolean;
    observerLatitude: number;
    observerLongitude: number;
    start: Moment;
    swissEphemerisConstant: number;
  }): EphemerisAccumulators {
    const {
      body,
      end,
      needsAzimuth,
      needsDistance,
      needsIllumination,
      observerLatitude,
      observerLongitude,
      start,
      swissEphemerisConstant,
    } = args;
    const accumulators: EphemerisAccumulators = {
      azimuthElevationEphemeris: {},
      coordinateEphemeris: {},
      distanceEphemeris: {},
      illuminationEphemeris: {},
    };
    for (const date of this.ephemerisTimeService.generateMinutes(start, end)) {
      this.processNonCalculatedPointBodyMinute({
        accumulators,
        body,
        date,
        needsAzimuth,
        needsDistance,
        needsIllumination,
        observerLatitude,
        observerLongitude,
        swissEphemerisConstant,
      });
    }
    return accumulators;
  }

  /**
   * Processes a single minute of non-CalculatedPoint body data.
   * Computes coordinates, distance, azimuth/elevation, and illumination as requested.
   */
  private processNonCalculatedPointBodyMinute(
    args: NonCalculatedPointBodyMinuteProcessingArguments,
  ): void {
    const {
      accumulators,
      body,
      date,
      needsAzimuth,
      needsDistance,
      needsIllumination,
      observerLatitude,
      observerLongitude,
      swissEphemerisConstant,
    } = args;
    const { julianDayEphemerisTime, julianDayUniversalTime } =
      this.ephemerisTimeService.dateToJulianDays(date);
    const timestamp = date.toISOString();
    const { distance, distanceSpeed, latitude, longitude } =
      this.ephemerisCoordinateService.getBodyCoordinatesWithDistance(
        body,
        julianDayEphemerisTime,
      );
    accumulators.coordinateEphemeris[timestamp] = { latitude, longitude };
    if (needsDistance) {
      accumulators.distanceEphemeris[timestamp] = { distance, distanceSpeed };
    }
    if (needsAzimuth && this.ephemerisConstantsService.isHorizonBody(body)) {
      accumulators.azimuthElevationEphemeris[timestamp] =
        this.ephemerisHorizonService.computeAzimuthElevationForMinute({
          body,
          julianDayEphemerisTime,
          julianDayUniversalTime,
          observerLatitude,
          observerLongitude,
        });
    }
    if (needsIllumination) {
      this.ephemerisPhenomenaService.computePhenoForMinute({
        body,
        illuminationEphemeris: accumulators.illuminationEphemeris,
        julianDayUniversalTime,
        needsIllumination,
        swissEphemerisConstant,
        timestamp,
      });
    }
  }

  // 🌎 Public Methods

  /**
   * Accumulates one body's ephemeris across the date range into the shared
   * entries, dispatching on CalculatedPoint or not.
   */
  public accumulateBodyEphemeris(args: {
    allEntries: EphemerisEntries;
    body: Body;
    end: Moment;
    featureSets: EphemerisFeatureSets;
    observerLatitude: number;
    observerLongitude: number;
    start: Moment;
  }): void {
    const {
      allEntries,
      body,
      end,
      featureSets,
      observerLatitude,
      observerLongitude,
      start,
    } = args;
    const needsAzimuth = featureSets.azimuthElevationSet.has(body);
    const needsIllumination = featureSets.illuminationSet.has(body);
    const needsDistance = featureSets.distanceSet.has(body);
    if (
      this.ephemerisConstantsService.isCalculatedPoint(body) ||
      (!needsAzimuth && !needsIllumination && !needsDistance)
    ) {
      allEntries.coordinateEntries.push([
        body,
        this.ephemerisCoordinateService.computeBodyMinutes({
          body,
          end,
          start,
        }),
      ]);
      return;
    }
    const swissEphemerisConstant =
      this.ephemerisConstantsService.getSwissEphemerisConstantForBody(body);
    const result = this.computeNonCalculatedPointBodyMinutes({
      body,
      end,
      needsAzimuth,
      needsDistance,
      needsIllumination,
      observerLatitude,
      observerLongitude,
      start,
      swissEphemerisConstant,
    });
    allEntries.coordinateEntries.push([body, result.coordinateEphemeris]);
    if (needsAzimuth)
      allEntries.azimuthEntries.push([body, result.azimuthElevationEphemeris]);
    if (needsIllumination)
      allEntries.illuminationEntries.push([body, result.illuminationEphemeris]);
    if (needsDistance)
      allEntries.distanceEntries.push([body, result.distanceEphemeris]);
  }

  /**
   * Creates empty entry lists for each ephemeris type.
   * Used during single-pass accumulation before final conversion to by-body maps.
   */
  public buildEphemerisEntries(): EphemerisEntries {
    return {
      azimuthEntries: [],
      coordinateEntries: [],
      distanceEntries: [],
      illuminationEntries: [],
    };
  }

  /**
   * Builds feature request sets from requested body lists.
   * Used to skip unnecessary computations during single-pass aggregation.
   */
  public buildEphemerisFeatureSets(args: {
    azimuthElevationBodies: AzimuthElevationEphemerisBody[];
    distanceBodies: DistanceEphemerisBody[];
    illuminationBodies: IlluminationEphemerisBody[];
  }): EphemerisFeatureSets {
    const { azimuthElevationBodies, distanceBodies, illuminationBodies } = args;
    return {
      azimuthElevationSet: new Set<Body>(azimuthElevationBodies),
      distanceSet: new Set<Body>(distanceBodies),
      illuminationSet: new Set<Body>(illuminationBodies),
    };
  }

  /**
   * Converts collected entries (per-type tuple arrays) to per-body maps.
   */
  public entriesToEphemerides(allEntries: EphemerisEntries): {
    azimuthElevationEphemerisByBody: Partial<
      Record<Body, AzimuthElevationEphemeris>
    >;
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    distanceEphemerisByBody: Partial<Record<Body, DistanceEphemeris>>;
    illuminationEphemerisByBody: Partial<Record<Body, IlluminationEphemeris>>;
  } {
    return {
      azimuthElevationEphemerisByBody: this.entriesToRecord(
        allEntries.azimuthEntries,
      ),
      coordinateEphemerisByBody: this.entriesToRecord(
        allEntries.coordinateEntries,
      ),
      distanceEphemerisByBody: this.entriesToRecord(allEntries.distanceEntries),
      illuminationEphemerisByBody: this.entriesToRecord(
        allEntries.illuminationEntries,
      ),
    };
  }

  /** Keys the entries by name; a name with no entry stays absent. */
  public entriesToRecord<K extends string, V>(
    entries: [K, V][],
  ): Partial<Record<K, V>> {
    const record: Partial<Record<K, V>> = {};
    for (const [key, value] of entries) {
      record[key] = value;
    }
    return record;
  }
}
