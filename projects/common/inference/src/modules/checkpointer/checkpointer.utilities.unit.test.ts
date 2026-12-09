import { describe, expect, it, vi } from "vitest";

import {
  connectionString,
  guardPoolErrors,
  withConfigMetadata,
} from "./checkpointer.utilities";

import type { PoolEmitter } from "./checkpointer.types";
import type { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";

describe("checkpointer utilities", () => {
  describe(connectionString, () => {
    it("writes the connection as an address and escapes the login", () => {
      expect(
        connectionString({
          database: "app_database",
          host: "database.test",
          password: "p@ss/word",
          port: 5433,
          schema: "app",
          username: "app user",
        }),
      ).toBe(
        "postgresql://app%20user:p%40ss%2Fword@database.test:5433/app_database",
      );
    });
  });

  describe(guardPoolErrors, () => {
    it("absorbs idle pool errors without replacing an existing listener", () => {
      const listeners: (() => void)[] = [];
      const pool: PoolEmitter = {
        listenerCount: () => listeners.length,
        on: (_eventName, listener) => {
          listeners.push(listener);
        },
      };
      const saver = guardPoolErrors({ pool } as unknown as PostgresSaver);

      expect(listeners).toHaveLength(1);
      expect(() => {
        listeners[0]?.();
      }).not.toThrow();
      expect(guardPoolErrors(saver)).toBe(saver);
      expect(listeners).toHaveLength(1);
    });

    it("leaves a saver without a pool emitter unchanged", () => {
      const saver = {
        put: vi.fn<PostgresSaver["put"]>(),
      } as unknown as PostgresSaver;

      expect(guardPoolErrors(saver)).toBe(saver);
    });
  });

  describe(withConfigMetadata, () => {
    it("keeps the config's metadata on a checkpoint, without LangGraph's own keys", async () => {
      expect.hasAssertions();

      const put = vi
        .fn<PostgresSaver["put"]>()
        .mockResolvedValue({ configurable: { thread_id: "saved" } });
      const saver = { put } as unknown as PostgresSaver;

      await expect(
        withConfigMetadata(saver).put(
          {
            metadata: {
              kind: "report",
              langgraph_node: "one",
              ls_integration: "langgraph",
              thread_id: "thread",
            },
          },
          {} as never,
          { parents: {}, source: "loop", step: 1 },
          {},
        ),
      ).resolves.toStrictEqual({ configurable: { thread_id: "saved" } });
      expect(put).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        { kind: "report", parents: {}, source: "loop", step: 1 },
        {},
      );
    });

    it("saves a checkpoint's own metadata when the config has none", async () => {
      expect.hasAssertions();

      const put = vi
        .fn<PostgresSaver["put"]>()
        .mockResolvedValue({ configurable: { thread_id: "saved" } });
      const saver = { put } as unknown as PostgresSaver;

      await withConfigMetadata(saver).put(
        {},
        {} as never,
        { parents: {}, source: "input", step: -1 },
        {},
      );

      expect(put).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        { parents: {}, source: "input", step: -1 },
        {},
      );
    });
  });
});
