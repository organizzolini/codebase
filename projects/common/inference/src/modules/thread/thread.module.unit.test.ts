import { describe, expect, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CHECKPOINTER_OPTIONS } from "../checkpointer/checkpointer.constants";

import { ThreadModule } from "./thread.module";
import { ThreadService } from "./thread.service";

describe(ThreadModule, () => {
  it("provides and exports the thread service", () => {
    expectModuleProvides(ThreadModule, ThreadService);
    expectModuleExports(ThreadModule, ThreadService);
  });

  it("hands the project to its checkpointer", () => {
    expect(ThreadModule.forRoot({ project: "affirmancy" })).toStrictEqual({
      module: ThreadModule,
      providers: [
        { provide: CHECKPOINTER_OPTIONS, useValue: { project: "affirmancy" } },
      ],
    });
  });
});
