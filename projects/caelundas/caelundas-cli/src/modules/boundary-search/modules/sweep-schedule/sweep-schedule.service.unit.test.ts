import moment from "moment-timezone";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SweepScheduleService } from "./sweep-schedule.service";

const minuteAt = (offset: number): moment.Moment =>
  moment.utc("2026-03-21T00:00:00.000Z").add(offset, "minutes");

describe(SweepScheduleService, () => {
  const subjects = ["moon", "sun"];
  const quietBySubject: Record<string, number> = { moon: 0, sun: 3 };
  const getQuietMinutes = vi.fn<(subject: string) => number>(
    (subject) => quietBySubject[subject] ?? 0,
  );
  let ephemeris: object;
  let service: SweepScheduleService;

  const takeDue = (
    offset: number,
    names: readonly string[] = subjects,
  ): string[] =>
    service.takeDue({
      ephemeris,
      getQuietMinutes,
      minute: minuteAt(offset),
      subjects: names,
    });

  beforeEach(async () => {
    const { instance } = await buildTestingModule(SweepScheduleService);

    ephemeris = {};
    getQuietMinutes.mockClear();
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SweepScheduleService);

    expect(instance).toBeInstanceOf(SweepScheduleService);
  });

  it("leaves a subject out until its quiet minutes end", () => {
    expect([0, 1, 2, 3, 4].map((offset) => takeDue(offset))).toStrictEqual([
      ["moon", "sun"],
      ["moon"],
      ["moon"],
      ["moon", "sun"],
      ["moon"],
    ]);
  });

  it("asks only the subjects due how long they stay quiet", () => {
    takeDue(0);
    getQuietMinutes.mockClear();
    takeDue(1);

    expect(getQuietMinutes).toHaveBeenCalledExactlyOnceWith("moon");
  });

  it("counts quiet minutes before a check as well as after it", () => {
    takeDue(10);

    expect(takeDue(8)).toStrictEqual(["moon"]);
    expect(takeDue(7)).toStrictEqual(["moon", "sun"]);
  });

  it("keeps another ephemeris and another list apart", () => {
    takeDue(0);

    expect(takeDue(1, ["sun"])).toStrictEqual(["sun"]);

    ephemeris = {};

    expect(takeDue(1)).toStrictEqual(["moon", "sun"]);
  });
});
