import { Injectable } from "@nestjs/common";

import { axisFrame, coordinateOf, summarize } from "./place-axes.utilities";

import type { AxisFrame, AxisSummary } from "../../reduce-domain.types";

/**
 * Places semantic axes between positive and negative pole vectors, projects
 * sense vectors onto each axis, and summarizes axis coordinate distributions.
 */
@Injectable()
export class PlaceAxesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Computes the unit direction and separation between two pole vectors, or null when coincident. */
  axisFrame(
    positive: readonly number[],
    negative: readonly number[],
  ): AxisFrame | null {
    return axisFrame(positive, negative);
  }

  /** Projects a vector onto an axis frame with poles at -1 and +1. */
  coordinateOf(vector: readonly number[], frame: AxisFrame): number {
    return coordinateOf(vector, frame);
  }

  /** Computes the minimum, maximum, mean and standard deviation of axis coordinates. */
  summarize(values: readonly number[]): AxisSummary {
    return summarize(values);
  }
}
