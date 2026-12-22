import { Injectable } from "@nestjs/common";

import { EphemerisDownloadService } from "../ephemeris-download/ephemeris-download.service";

import {
  allEphemerisNeeds,
  initializeSwissEphemeris,
  TIMESTAMP_CACHE_LIMIT,
} from "./ephemeris.constants";
import { EphemerisAggregationService } from "./modules/ephemeris-aggregation/ephemeris-aggregation.service";
import { EphemerisConstantsService } from "./modules/ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "./modules/ephemeris-coordinate/ephemeris-coordinate.service";
import { EphemerisHorizonService } from "./modules/ephemeris-horizon/ephemeris-horizon.service";
import { EphemerisPhenomenaService } from "./modules/ephemeris-phenomena/ephemeris-phenomena.service";
import { EphemerisTimeService } from "./modules/ephemeris-time/ephemeris-time.service";

import type {
  AzimuthElevationEphemeris,
  AzimuthElevationEphemerisBody,
  Body,
  CoordinateEphemeris,
  Coordinates,
  DistanceEphemeris,
  DistanceEphemerisBody,
  EphemerisNeeds,
  HorizonPosition,
  IlluminationEphemeris,
  IlluminationEphemerisBody,
} from "./ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Swiss Ephemeris computation orchestration service for caelundas.
 * Delegates coordinate, phenomena, and horizon computations to specialized sub-services.
 * @see {@link ./ephemeris.constants#} for initialization and SE body constants
 * @see {@link ./ephemeris.types#} for data structures
 */
@Injectable()
export class EphemerisService {
  // 🏗 Dependency Injection
  constructor(
    private readonly ephemerisAggregationService: EphemerisAggregationService,
    private readonly ephemerisCoordinateService: EphemerisCoordinateService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly ephemerisDownloadService: EphemerisDownloadService,
    private readonly ephemerisHorizonService: EphemerisHorizonService,
    private readonly ephemerisPhenomenaService: EphemerisPhenomenaService,
    private readonly ephemerisTimeService: EphemerisTimeService,
  ) {
    initializeSwissEphemeris(
      this.ephemerisDownloadService.resolveEphemerisDirectory(),
    );
  }

  // 🔐 Private Fields

  /** Timestamps made so far, by the minute's epoch milliseconds. */
  private readonly timestampByMinute = new Map<number, string>();

  // 🔑 Public Fields
  // 🔏 Private Methods

  /**
   * One body's ephemeris; throws when that body was not computed.
   */
  public static getBodyEphemeris<Ephemeris>(
    ephemerisByBody: Partial<Record<Body, Ephemeris>>,
    body: Body,
  ): Ephemeris {
    const ephemeris = ephemerisByBody[body];
    if (ephemeris === undefined) {
      throw new Error(`No ephemeris was computed for ${body}`);
    }
    return ephemeris;
  }

  /** Returns the aggregation service. */
  private getAggregationService(): EphemerisAggregationService {
    return this.ephemerisAggregationService;
  }

  /** Minute-by-minute ecliptic coordinates for one body. */
  private getBodyCoordinateEphemeris(args: {
    body: Body;
    end: Moment;
    start: Moment;
  }): CoordinateEphemeris {
    const { body, end, start } = args;

    if (this.getConstantsService().isCalculatedPoint(body)) {
      return this.getCoordinateService().computeCalculatedPointBodyMinutes({
        body,
        end,
        start,
      });
    }

    const ephemeris: CoordinateEphemeris = {};
    for (const date of this.getTimeService().generateMinutes(start, end)) {
      const { julianDayEphemerisTime } =
        this.getTimeService().dateToJulianDays(date);
      ephemeris[date.toISOString()] =
        this.getCoordinateService().computeBodyCoordinate(
          body,
          julianDayEphemerisTime,
        );
    }

    return ephemeris;
  }

  /** Returns the constants service. */
  private getConstantsService(): EphemerisConstantsService {
    return this.ephemerisConstantsService;
  }

  /** Returns the coordinate service. */
  private getCoordinateService(): EphemerisCoordinateService {
    return this.ephemerisCoordinateService;
  }

  /** Returns the horizon service. */
  private getHorizonService(): EphemerisHorizonService {
    return this.ephemerisHorizonService;
  }

  /**
   * Returns the phenomena service.
   */
  private getPhenomenaService(): EphemerisPhenomenaService {
    return this.ephemerisPhenomenaService;
  }

  /**
   * Returns the time service.
   */
  private getTimeService(): EphemerisTimeService {
    return this.ephemerisTimeService;
  }

  // 🌎 Public Methods

  /** The ephemeris key of a minute, remembered while a few hundred are in use. */
  private getTimestamp(minute: Moment): string {
    const epoch = minute.valueOf();
    const remembered = this.timestampByMinute.get(epoch);
    if (remembered !== undefined) {
      return remembered;
    }
    if (this.timestampByMinute.size >= TIMESTAMP_CACHE_LIMIT) {
      this.timestampByMinute.clear();
    }
    const timestamp = this.ephemerisTimeService.toEphemerisTimestamp(minute);
    this.timestampByMinute.set(epoch, timestamp);
    return timestamp;
  }

  /**
   * Computes all four ephemeris types for all bodies in one pass, avoiding the
   * redundant `calc()` calls separate passes would make.
   */
  public computeAllEphemerides(args: {
    azimuthElevationBodies: AzimuthElevationEphemerisBody[];
    coordinateBodies: Body[];
    coordinates: Coordinates;
    distanceBodies: DistanceEphemerisBody[];
    end: Moment;
    illuminationBodies: IlluminationEphemerisBody[];
    start: Moment;
  }): {
    azimuthElevationEphemerisByBody: Partial<
      Record<Body, AzimuthElevationEphemeris>
    >;
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    distanceEphemerisByBody: Partial<Record<Body, DistanceEphemeris>>;
    illuminationEphemerisByBody: Partial<Record<Body, IlluminationEphemeris>>;
  } {
    const {
      azimuthElevationBodies,
      coordinateBodies,
      coordinates,
      distanceBodies,
      end,
      illuminationBodies,
      start,
    } = args;
    const [observerLongitude, observerLatitude] = coordinates;
    const aggregationService = this.getAggregationService();
    const featureSets = aggregationService.buildEphemerisFeatureSets({
      azimuthElevationBodies,
      distanceBodies,
      illuminationBodies,
    });
    const allEntries = aggregationService.buildEphemerisEntries();
    for (const body of coordinateBodies) {
      aggregationService.accumulateBodyEphemeris({
        allEntries,
        body,
        end,
        featureSets,
        observerLatitude,
        observerLongitude,
        start,
      });
    }
    return aggregationService.entriesToEphemerides(allEntries);
  }

  /**
   * Computes minute-by-minute horizontal coordinates (azimuth, apparent elevation)
   * for the requested bodies at the observer's location.
   */
  public getAzimuthElevationEphemerisByBody(args: {
    bodies: AzimuthElevationEphemerisBody[];
    coordinates: Coordinates;
    end: Moment;
    start: Moment;
    timezone: string;
  }): Partial<Record<Body, AzimuthElevationEphemeris>> {
    const { bodies, coordinates, end, start } = args;
    const [observerLongitude, observerLatitude] = coordinates;
    const entries: [Body, AzimuthElevationEphemeris][] = [];
    for (const body of bodies) {
      entries.push([
        body,
        this.getHorizonService().computeAzimuthElevationForBody({
          body,
          end,
          observerLatitude,
          observerLongitude,
          start,
        }),
      ]);
    }
    return this.ephemerisAggregationService.entriesToRecord(entries);
  }

  /**
   * Extracts one field of a horizon position: azimuth, elevation, ecliptic
   * latitude or longitude, or semidiameter; throws when missing.
   */
  public getAzimuthElevationFromEphemeris(
    ephemeris: AzimuthElevationEphemeris,
    timestamp: string,
    fieldName: keyof HorizonPosition,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.[fieldName] === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data[fieldName];
  }

  /**
   * Computes minute-by-minute ecliptic coordinates for all requested bodies.
   */
  public getCoordinateEphemerisByBody(args: {
    bodies: Body[];
    end: Moment;
    start: Moment;
    timezone: string;
  }): Partial<Record<Body, CoordinateEphemeris>> {
    const { bodies, end, start } = args;
    const entries: [Body, CoordinateEphemeris][] = [];

    for (const body of bodies) {
      entries.push([
        body,
        this.getBodyCoordinateEphemeris({ body, end, start }),
      ]);
    }

    return this.ephemerisAggregationService.entriesToRecord(entries);
  }

  /**
   * Safely extracts coordinate data (longitude or latitude) from ephemeris at a timestamp.
   *
   * @throws When timestamp or field is missing from ephemeris.
   */
  public getCoordinateFromEphemeris(
    ephemeris: CoordinateEphemeris,
    timestamp: string,
    fieldName: "latitude" | "longitude",
  ): number {
    const data = ephemeris[timestamp];
    if (data?.[fieldName] === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data[fieldName];
  }

  /**
   * Computes minute-by-minute geocentric distance for the requested bodies.
   */
  public getDistanceEphemerisByBody(args: {
    bodies: DistanceEphemerisBody[];
    end: Moment;
    start: Moment;
    timezone: string;
  }): Partial<Record<Body, DistanceEphemeris>> {
    const { bodies, end, start } = args;
    const entries: [Body, DistanceEphemeris][] = [];

    for (const body of bodies) {
      entries.push([
        body,
        this.getCoordinateService().computeDistanceForBody({
          body,
          end,
          start,
        }),
      ]);
    }

    return this.ephemerisAggregationService.entriesToRecord(entries);
  }

  /**
   * Safely extracts distance from Earth from ephemeris.
   *
   * @throws When timestamp or field is missing from ephemeris.
   */
  public getDistanceFromEphemeris(
    ephemeris: DistanceEphemeris,
    timestamp: string,
    fieldName: string,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.distance === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data.distance;
  }

  /** Safely extracts radial distance speed from ephemeris. */
  public getDistanceSpeedFromEphemeris(
    ephemeris: DistanceEphemeris,
    timestamp: string,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.distanceSpeed === undefined) {
      throw new Error(`Missing distance speed at ${timestamp}`);
    }
    return data.distanceSpeed;
  }

  /**
   * Aggregates all ephemeris data types for all relevant bodies across a date range.
   */
  public getEphemerides(args: {
    coordinates: Coordinates;
    end: Moment;
    /** What to compute; every body and feature when left out. */
    needs?: EphemerisNeeds;
    start: Moment;
    timezone: string;
  }): {
    azimuthElevationEphemerisByBody: Partial<
      Record<Body, AzimuthElevationEphemeris>
    >;
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    distanceEphemerisByBody: Partial<Record<Body, DistanceEphemeris>>;
    illuminationEphemerisByBody: Partial<Record<Body, IlluminationEphemeris>>;
  } {
    const { coordinates, end, needs = allEphemerisNeeds, start } = args;

    return this.computeAllEphemerides({ ...needs, coordinates, end, start });
  }

  /**
   * Computes per-body illumination series for the requested range.
   */
  public getIlluminationEphemerisByBody(args: {
    bodies: IlluminationEphemerisBody[];
    coordinates: Coordinates;
    end: Moment;
    start: Moment;
    timezone: string;
  }): Partial<Record<Body, IlluminationEphemeris>> {
    const { bodies, end, start } = args;
    const entries: [Body, IlluminationEphemeris][] = [];
    for (const body of bodies) {
      entries.push([
        body,
        this.getPhenomenaService().computeIlluminationForBody({
          body,
          end,
          start,
        }),
      ]);
    }
    return this.ephemerisAggregationService.entriesToRecord(entries);
  }

  /**
   * Safely extracts illumination fraction from ephemeris.
   *
   * @throws When timestamp or field is missing from ephemeris.
   */
  public getIlluminationFromEphemeris(
    ephemeris: IlluminationEphemeris,
    timestamp: string,
    fieldName: string,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.illumination === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data.illumination;
  }

  /**
   * Ecliptic longitudes at the previous, current and next minute, in one call;
   * throws when any timestamp is missing.
   */
  public getLongitudesWindow(args: {
    ephemeris: CoordinateEphemeris;
    minute: Moment;
    next: Moment;
    previous: Moment;
  }): { current: number; next: number; previous: number } {
    const { ephemeris, minute, next, previous } = args;
    return {
      current: this.getCoordinateFromEphemeris(
        ephemeris,
        this.getTimestamp(minute),
        "longitude",
      ),
      next: this.getCoordinateFromEphemeris(
        ephemeris,
        this.getTimestamp(next),
        "longitude",
      ),
      previous: this.getCoordinateFromEphemeris(
        ephemeris,
        this.getTimestamp(previous),
        "longitude",
      ),
    };
  }

  /**
   * Safely extracts apparent visual magnitude from ephemeris.
   *
   * @throws When timestamp or field is missing from ephemeris.
   */
  public getMagnitudeFromEphemeris(
    ephemeris: IlluminationEphemeris,
    timestamp: string,
    fieldName: string,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.magnitude === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data.magnitude;
  }

  /**
   * Safely extracts the phase angle (Sun–body–observer, degrees) from ephemeris.
   *
   * @throws When timestamp or field is missing from ephemeris.
   */
  public getPhaseAngleFromEphemeris(
    ephemeris: IlluminationEphemeris,
    timestamp: string,
    fieldName: string,
  ): number {
    const data = ephemeris[timestamp];
    if (data?.phaseAngle === undefined) {
      throw new Error(`Missing ${fieldName} at ${timestamp}`);
    }
    return data.phaseAngle;
  }

  /**
   * Throws unless the Swiss Ephemeris data files are present; run before any
   * calculation, since the built-in fallback is silently less precise.
   */
  public verifyFiles(): void {
    this.ephemerisDownloadService.assertEphemerisFilesPresent();
  }
}
