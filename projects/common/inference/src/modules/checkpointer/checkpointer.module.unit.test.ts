import { describe, expect, it } from "vitest";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerModule } from "./checkpointer.module";

describe(CheckpointerModule, () => {
  const dynamicModule = CheckpointerModule.forRoot({ project: "affirmancy" });

  it("hands the project to the service and is global", () => {
    expect(dynamicModule.providers).toContainEqual({
      provide: CHECKPOINTER_OPTIONS,
      useValue: { project: "affirmancy" },
    });
    expect(dynamicModule.global).toBe(true);
  });

  it("shares the options, so a module of the application can connect as its project", () => {
    expect(dynamicModule.exports).toContain(CHECKPOINTER_OPTIONS);
  });
});
