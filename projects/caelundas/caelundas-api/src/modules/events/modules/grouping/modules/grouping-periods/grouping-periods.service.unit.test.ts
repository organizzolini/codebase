import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GroupingPeriodsService } from "./grouping-periods.service";

const service = new GroupingPeriodsService();

describe(GroupingPeriodsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingPeriodsService);

    expect(instance).toBeInstanceOf(GroupingPeriodsService);
  });

  describe("periodOf", () => {
    it("reads the period a During field names, and none for any other", () => {
      expect.hasAssertions();

      expect(service.periodOf("during_week")).toBe("week");
      expect(service.periodOf("during-week")).toBe("week");
      expect(service.periodOf("during_hour")).toBeNull();
      expect(service.periodOf("during-hour")).toBeNull();
      expect(service.periodOf("week")).toBeNull();
    });
  });
});
