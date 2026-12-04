import { describe, expect, it, vi } from "vitest";

import { ThreadFailedError } from "./research-graph.constants";
import { invokeThread } from "./research-graph.utilities";

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

describe(invokeThread, () => {
  it("returns what the invocation resolves with", async () => {
    await expect(
      invokeThread(THREAD_ID, vi.fn().mockResolvedValue(7)),
    ).resolves.toBe(7);
  });

  it("fails with the thread id, the original message and the original error as the cause", async () => {
    const original = new Error("model unavailable");
    const failure: unknown = await invokeThread(
      THREAD_ID,
      vi.fn().mockRejectedValue(original),
    ).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ThreadFailedError);
    expect(failure).toMatchObject({
      cause: original,
      message: "model unavailable",
      name: "ThreadFailedError",
      threadId: THREAD_ID,
    });
  });

  it("keeps the text of a failure that is not an error", async () => {
    await expect(
      invokeThread(THREAD_ID, vi.fn().mockRejectedValue("plain failure")),
    ).rejects.toMatchObject({
      cause: "plain failure",
      message: "plain failure",
    });
  });
});
