import { describe, expect, it } from "vitest";

import { bootModule } from "@codebase/testing/nestjs";

import { PathReportModule } from "./path-report.module";
import { PathReportService } from "./path-report.service";

describe(PathReportModule, () => {
  it("compiles the module and resolves its providers", async () => {
    const module = await bootModule(PathReportModule);

    expect(module.get(PathReportService)).toBeInstanceOf(PathReportService);
  });
});
