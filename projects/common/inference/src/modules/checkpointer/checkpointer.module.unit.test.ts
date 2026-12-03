import { describe, expect, it } from "vitest";

import { CHECKPOINTER_OPTIONS } from "./checkpointer.constants";
import { CheckpointerModule } from "./checkpointer.module";
import { ThreadHistoryService } from "./modules/thread-history/thread-history.service";

describe(CheckpointerModule, () => {
  const dynamicModule = CheckpointerModule.forRoot({ project: "affirmancy" });

  it("provides and exports the thread history", () => {
    expect(dynamicModule.providers).toContain(ThreadHistoryService);
    expect(dynamicModule.exports).toStrictEqual([ThreadHistoryService]);
  });

  it("hands the project to the service and is global", () => {
    expect(dynamicModule.providers).toContainEqual({
      provide: CHECKPOINTER_OPTIONS,
      useValue: { project: "affirmancy" },
    });
    expect(dynamicModule.global).toBe(true);
  });
});
