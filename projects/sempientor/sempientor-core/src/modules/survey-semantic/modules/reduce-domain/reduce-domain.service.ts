import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { SimilarSensesService } from "../../../similar-senses/similar-senses.service";

import { PlaceAxesService } from "./modules/place-axes/place-axes.service";
import { ProbePointsService } from "./modules/probe-points/probe-points.service";
import {
  DOMAIN_SENSES_SQL,
  EmptyDomainError,
  MAXIMUM_DOMAIN_SIZE,
  reduceDomainInputSchema,
  ZeroAxisError,
} from "./reduce-domain.constants";

import type {
  CheckedAxis,
  PlacedAxis,
  ReduceDomainInput,
  ReducedPoint,
  ReducedSubspace,
} from "./reduce-domain.types";

/**
 * Reduces a domain to named axes: the senses nearest the seeds, each placed by
 * its coordinate along every axis. Reads only; nothing is recorded, and no
 * sparsity search runs in the high-dimensional space.
 */
@Injectable()
export class ReduceDomainService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly placeAxes: PlaceAxesService,
    private readonly probePoints: ProbePointsService,
    private readonly similarSenses: SimilarSensesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An axis placed in the space: its direction and its poles' own coordinates. */
  private async placeAxis(axis: CheckedAxis): Promise<PlacedAxis> {
    const [positive, negative] = await Promise.all([
      this.probePoints.pointOfOperands(axis.positive),
      this.probePoints.pointOfOperands(axis.negative),
    ]);
    const frame = this.placeAxes.axisFrame(positive, negative);

    if (frame === null) {
      throw new ZeroAxisError(axis.name);
    }

    return {
      axis,
      frame,
      poles: {
        negativeCoordinate: this.placeAxes.coordinateOf(negative, frame),
        poleDistance: frame.separation ** 2 / 2,
        positiveCoordinate: this.placeAxes.coordinateOf(positive, frame),
      },
    };
  }

  // 🌎 Public Methods

  /** The senses nearest the seeds, placed on the named axes, with a summary per axis. */
  async reduceDomain(input: ReduceDomainInput): Promise<ReducedSubspace> {
    const { axes, partOfSpeech, seeds, size } =
      reduceDomainInputSchema.parse(input);
    const placed = await Promise.all(
      axes.map(async (axis) => this.placeAxis(axis)),
    );
    const seedPoint = await this.probePoints.pointOfOperands(seeds);
    const found = await this.similarSenses.findSimilar({
      count: size,
      partOfSpeech,
      point: seedPoint,
      pool: MAXIMUM_DOMAIN_SIZE,
    });
    const rows = await this.dataSource.query<
      (Omit<ReducedPoint, "coordinates"> & { vector: string })[]
    >(DOMAIN_SENSES_SQL, [found.map(({ senseId }) => senseId)]);
    const points = rows.map(({ vector, ...sense }) => {
      const parsed = JSON.parse(vector) as number[];

      return {
        ...sense,
        coordinates: placed.map(({ frame }) =>
          this.placeAxes.coordinateOf(parsed, frame),
        ),
      };
    });

    // Without a part of speech the seeds' own senses are always found.
    if (partOfSpeech !== undefined && points.length === 0) {
      throw new EmptyDomainError(partOfSpeech, size);
    }

    return {
      axes: placed.map(({ axis, poles }, index) => ({
        name: axis.name,
        negative: axis.negative,
        positive: axis.positive,
        ...poles,
        ...this.placeAxes.summarize(
          points.flatMap(({ coordinates }) =>
            coordinates.slice(index, index + 1),
          ),
        ),
      })),
      points,
    };
  }
}
