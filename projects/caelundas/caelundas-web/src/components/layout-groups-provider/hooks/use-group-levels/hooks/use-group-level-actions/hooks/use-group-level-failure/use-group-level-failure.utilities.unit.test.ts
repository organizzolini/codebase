import { describe, expect, it, vi } from "vitest";

import { askAgain } from "./use-group-level-failure.utilities";

import type { GroupLevelRetries } from "./use-group-level-failure.types";
import type { Mock } from "vitest";

describe(askAgain, () => {
  const reads = (): {
    [Key in keyof GroupLevelRetries]: Mock<GroupLevelRetries[Key]>;
  } => ({
    loadMore: vi.fn<GroupLevelRetries["loadMore"]>().mockResolvedValue(),
    loadMoreEvents: vi
      .fn<GroupLevelRetries["loadMoreEvents"]>()
      .mockResolvedValue(),
    readOpen: vi.fn<GroupLevelRetries["readOpen"]>().mockResolvedValue(),
    readParents: vi
      .fn<GroupLevelRetries["readParents"]>()
      .mockResolvedValue([]),
  });

  it("reads the levels again at the depth and page they were asked, in one request", () => {
    const again = reads();

    askAgain({ depth: 2, kind: "levels", page: 3 }, ["a", "b"], again);

    expect(again.readParents).toHaveBeenCalledExactlyOnceWith(["a", "b"], 2, 3);
  });

  it("reads a failed open batch again via readOpen, keeping only still-open parents and leaf events", () => {
    const again = reads();

    askAgain(
      {
        events: ["/0:b/1:x", "/0:b/1:y"],
        kind: "open",
        parents: ["/0:a", "/0:c"],
      },
      ["/0:a", "/0:b/1:x"],
      again,
    );

    expect(again.readOpen).toHaveBeenCalledExactlyOnceWith({
      events: ["/0:b/1:x"],
      parents: ["/0:a"],
    });
    expect(again.readParents).not.toHaveBeenCalled();
    expect(again.loadMoreEvents).not.toHaveBeenCalled();
  });

  it("reads the next page of each parent's level, or of its events, by the kind that failed", () => {
    const again = reads();

    askAgain({ kind: "page" }, ["a", "b"], again);
    askAgain({ kind: "events" }, ["c"], again);

    expect(again.loadMore.mock.calls).toStrictEqual([["a"], ["b"]]);
    expect(again.loadMoreEvents.mock.calls).toStrictEqual([["c"]]);
    expect(again.readParents).not.toHaveBeenCalled();
  });
});
