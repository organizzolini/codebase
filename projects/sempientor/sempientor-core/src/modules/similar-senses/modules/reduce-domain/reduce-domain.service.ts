import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { CANDIDATE_COUNT } from "../../similar-senses.constants";
import { SimilarSensesService } from "../../similar-senses.service";
import { ProbePointsService } from "../probe-points/probe-points.service";

import {
  DOMAIN_SENSES_SQL,
  EmptyDomainError,
  reduceDomainInputSchema,
  ZeroAxisError,
} from "./reduce-domain.constants";
import { axisFrame, coordinateOf, summarize } from "./reduce-domain.utilities";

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
    const frame = axisFrame(positive, negative);

    if (frame === null) {
      throw new ZeroAxisError(axis.name);
    }

    return {
      axis,
      frame,
      poles: {
        negativeCoordinate: coordinateOf(negative, frame),
        poleDistance: frame.separation ** 2 / 2,
        positiveCoordinate: coordinateOf(positive, frame),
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
    // A part of speech applies after the search, so look past the size.
    const found = await this.similarSenses.findSimilar({
      count: partOfSpeech === undefined ? size : CANDIDATE_COUNT,
      point: seedPoint,
    });
    const rows = await this.dataSource.query<
      (Omit<ReducedPoint, "coordinates"> & { vector: string })[]
    >(DOMAIN_SENSES_SQL, [
      found.map(({ senseId }) => senseId),
      partOfSpeech ?? null,
    ]);
    const points = rows.slice(0, size).map(({ vector, ...sense }) => {
      const parsed = JSON.parse(vector) as number[];

      return {
        ...sense,
        coordinates: placed.map(({ frame }) => coordinateOf(parsed, frame)),
      };
    });

    if (points.length === 0) {
      throw new EmptyDomainError();
    }

    return {
      axes: placed.map(({ axis, poles }, index) => ({
        name: axis.name,
        negative: axis.negative,
        positive: axis.positive,
        ...poles,
        ...summarize(
          points.flatMap(({ coordinates }) =>
            coordinates.slice(index, index + 1),
          ),
        ),
      })),
      points,
    };
  }
}
