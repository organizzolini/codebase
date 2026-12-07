import { describe, expect, it } from "vitest";

import {
  errorMessageOf,
  fenced,
  hasNextTask,
  messagesAddedAt,
  messagesFrom,
  nodesWaitingAt,
  stateValuesOf,
  statusOf,
} from "./thread.utilities";

import type { CheckpointTuple } from "@langchain/langgraph";

function tupleOf(
  channelValues: Record<string, unknown>,
  pendingWrites: [string, string, unknown][] = [],
): CheckpointTuple {
  return {
    checkpoint: { channel_values: channelValues },
    config: {},
    pendingWrites,
  } as unknown as CheckpointTuple;
}

describe("thread utilities", () => {
  describe(statusOf, () => {
    it("is completed when no node is waiting", () => {
      expect(statusOf(tupleOf({ total: 3 }))).toBe("completed");
    });

    it("is incomplete when a node is waiting", () => {
      expect(statusOf(tupleOf({ "branch:to:two": null }))).toBe("incomplete");
    });

    it("is incomplete when only the input was saved", () => {
      expect(statusOf(tupleOf({ __start__: {} }))).toBe("incomplete");
    });

    it("is failed when an error was recorded, even with a node waiting", () => {
      expect(
        statusOf(
          tupleOf({ "branch:to:two": null }, [
            ["task", "__error__", { message: "boom", name: "Error" }],
          ]),
        ),
      ).toBe("failed");
    });
  });

  describe(errorMessageOf, () => {
    it("reads the recorded message", () => {
      expect(
        errorMessageOf(
          tupleOf({}, [["task", "__error__", { message: "boom" }]]),
        ),
      ).toBe("boom");
    });

    it("is undefined without an error, or when the error has no message", () => {
      expect(errorMessageOf(tupleOf({}))).toBeUndefined();
      expect(
        errorMessageOf(tupleOf({}, [["task", "__error__", "boom"]])),
      ).toBeUndefined();
    });

    it("is undefined when the checkpoint has no pending writes", () => {
      expect(
        errorMessageOf({ checkpoint: { channel_values: {} } } as never),
      ).toBeUndefined();
    });
  });

  describe(hasNextTask, () => {
    it("looks for the trigger channels", () => {
      expect(hasNextTask(tupleOf({ "branch:to:x": null }))).toBe(true);
      expect(hasNextTask(tupleOf({ branch: 1 }))).toBe(false);
    });
  });

  describe(stateValuesOf, () => {
    it("drops LangGraph's own channels", () => {
      expect(
        stateValuesOf(tupleOf({ "branch:to:x": null, name: "state" })),
      ).toStrictEqual({ name: "state" });
    });
  });

  describe(messagesFrom, () => {
    it("reads a list and treats anything else as empty", () => {
      expect(messagesFrom(["a", 1])).toStrictEqual(["a", 1]);
      expect(messagesFrom("a")).toStrictEqual([]);
      expect(messagesFrom(undefined)).toStrictEqual([]);
    });
  });

  describe(messagesAddedAt, () => {
    it("reads what the channel gained beyond the messages already seen", () => {
      expect(
        messagesAddedAt(tupleOf({ messages: ["a", "b", "c"] }), "messages", 1),
      ).toStrictEqual(["b", "c"]);
    });

    it("is empty without a channel", () => {
      expect(
        messagesAddedAt(tupleOf({ messages: ["a"] }), undefined, 0),
      ).toStrictEqual([]);
    });
  });

  describe(nodesWaitingAt, () => {
    it("names the nodes the trigger channels will run, and the entry point", () => {
      expect(
        nodesWaitingAt(
          tupleOf({ __start__: {}, "branch:to:one": null, "branch:to:two": 1 }),
        ),
      ).toStrictEqual(["__start__", "one", "two"]);
    });

    it("is empty without a checkpoint", () => {
      expect(nodesWaitingAt(undefined)).toStrictEqual([]);
    });
  });

  describe(fenced, () => {
    it("fences text as it is and anything else as JSON", () => {
      expect(fenced("hello")).toBe("```text\nhello\n```");
      expect(fenced({ a: 1 })).toBe('```json\n{\n  "a": 1\n}\n```');
    });

    it("uses a fence longer than any run of backticks inside", () => {
      expect(fenced("a ```` b")).toBe("`````text\na ```` b\n`````");
    });
  });
});
