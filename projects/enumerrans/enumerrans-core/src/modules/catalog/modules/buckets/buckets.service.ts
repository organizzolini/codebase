import { Injectable } from "@nestjs/common";

import { FIELD_DEFINITIONS } from "../fields/fields.constants";

import { BELOW_ONE } from "./buckets.constants";

import type { BucketBounds, BucketDefinition } from "../../catalog.types";

/**
 * Names the buckets a field is grouped into, and reads their bounds.
 */
@Injectable()
export class BucketsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Magnitude's edges, 1–10 then 11–100 and on, over one bucket below 1. */
  private powerOfTenBoundsOf(start: string): BucketBounds | undefined {
    if (start === BELOW_ONE) return { end: 1 };
    if (!/^(?:1|10*1)$/.test(start)) return undefined;
    const end = 10 ** start.length + 1;

    return Number.isSafeInteger(end)
      ? { end, start: Number(start) }
      : undefined;
  }

  /** A step's bounds, counted in whole tenths, since 0.1 has no exact double. */
  private stepBoundsOf(width: number, start: string): BucketBounds | undefined {
    // One spelling per bucket: below width 1 a dash (kebab-case) and a tenth, always.
    const match = /^(?<whole>0|[1-9]\d*)(?:-(?<tenth>\d))?$/.exec(start);
    if (match === null) return undefined;
    if ((match.groups?.["tenth"] !== undefined) !== width < 1) return undefined;
    const step = width * 10;
    const tenths = Number(
      `${match.groups?.["whole"]}${match.groups?.["tenth"] ?? "0"}`,
    );
    const end = tenths + step;
    if (!Number.isSafeInteger(end) || tenths % step !== 0) return undefined;

    return { end: end / 10, start: tenths / 10 };
  }

  // 🌎 Public Methods

  /**
   * The bounds of the bucket at `start`, or undefined when no bucket starts there.
   */
  public bucketBoundsOf(
    bucket: BucketDefinition,
    start: string,
  ): BucketBounds | undefined {
    return bucket.kind === "step"
      ? this.stepBoundsOf(bucket.width, start)
      : this.powerOfTenBoundsOf(start);
  }

  /**
   * The bucket's heading, or undefined when no bucket starts at `start`.
   */
  public bucketNameOf(
    bucket: BucketDefinition,
    start: string,
  ): string | undefined {
    const bounds = this.bucketBoundsOf(bucket, start);
    if (bounds === undefined) return undefined;
    if (bounds.start === undefined) return `Below ${String(bounds.end)}`;
    // Integers read as inclusive bounds, fractions as `[start, end)`.
    const isFractional = FIELD_DEFINITIONS[bucket.field].isFractional === true;
    const last = isFractional ? bounds.end : bounds.end - 1;

    return `${bounds.start.toLocaleString("en-US")}–${last.toLocaleString("en-US")}`;
  }
}
