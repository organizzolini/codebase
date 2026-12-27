import { NestFactory } from "@nestjs/core";

import { ProgressiveService } from "../../src/modules/calendar-events/modules/detect-events/modules/progressive/progressive.service";
import { inputSchema } from "../../src/modules/input/input.constants";
import { detectorFamilies } from "../../src/modules/perfective/perfective.constants";
import { PerfectiveService } from "../../src/modules/perfective/perfective.service";

import { PipelineWindowModule } from "./pipeline-window.module";

import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";
import type {
  PipelineWindow,
  PipelineWindowOptions,
  PipelineWindowRequest,
} from "./pipeline-window.types";
import type {
  INestApplicationContext,
  NestApplicationOptions,
} from "@nestjs/common";

const PIPELINE_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  abortOnError: false,
  logger: false,
};

/** Sweeps started in this process, so shared windows run once. */
const sweeps = new Map<string, Promise<PipelineWindow>>();

/**
 * The one detection application of this process, so windows near each other
 * share the ephemeris it remembers. It holds nothing open, so nothing closes it.
 */
const application: {
  context?: Promise<INestApplicationContext>;
} = {};

/**
 * Runs the real perfective and progressive passes over a short Swiss Ephemeris window, without storage; sweeps are cached per request.
 */
export async function runPipelineWindow(
  request: PipelineWindowRequest,
  options: PipelineWindowOptions = {},
): Promise<PipelineWindow> {
  const { families = new Set(detectorFamilies), spanFamilies = families } =
    options;
  const key = JSON.stringify([
    request.latitude,
    request.longitude,
    request.startDate,
    request.endDate,
    [...families].toSorted(),
    [...spanFamilies].toSorted(),
  ]);
  const cached = sweeps.get(key);
  if (cached) {
    return cached;
  }

  const pending = sweep(request, { families, spanFamilies });
  sweeps.set(key, pending);
  // A failed sweep must not poison later tests that share its window.
  pending.catch(() => sweeps.delete(key));
  return pending;
}

/** Boots the detection application the first time a sweep asks for it. */
async function getContext(): Promise<INestApplicationContext> {
  application.context ??= NestFactory.createApplicationContext(
    PipelineWindowModule,
    PIPELINE_CONTEXT_OPTIONS,
  );

  return application.context;
}

/** Runs the passes over the request. */
async function sweep(
  request: PipelineWindowRequest,
  { families, spanFamilies }: Required<PipelineWindowOptions>,
): Promise<PipelineWindow> {
  const input = inputSchema.parse(request);
  const context = await getContext();
  const perfective = context.get(PerfectiveService).detect(input, { families });
  const progressive = context
    .get(ProgressiveService)
    .detect(perfective, input, { families: spanFamilies });

  const byStart = (
    first: DetectedCalendarEvent,
    second: DetectedCalendarEvent,
  ): number => first.start.valueOf() - second.start.valueOf();

  return {
    events: [...perfective, ...progressive].toSorted(byStart),
    input,
    perfective,
    progressive,
    stored: [...perfective, ...progressive].toSorted(byStart),
  };
}
