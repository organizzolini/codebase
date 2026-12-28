import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryClient } from "../../../../../query-client/query-client.utilities";

import { useHeldReads } from "./use-held-reads";

const { scrollBackWhenRead } = renderHook(() => useHeldReads()).result.current;

describe("use-results utilities", () => {
  describe(scrollBackWhenRead, () => {
    const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
    let client: ReturnType<typeof createQueryClient>;

    /** Asks a read of rows, answered only when the returned function is called. */
    function ask(key: string): () => Promise<void> {
      let answer = (): void => {};
      void client.query({
        queryFn: async () =>
          new Promise<number>((resolve) => {
            answer = () => resolve(0);
          }),
        queryKey: ["items", "rows", key],
      });

      return async () => {
        answer();
        await vi.advanceTimersByTimeAsync(0);
      };
    }

    beforeEach(() => {
      vi.useFakeTimers();
      Element.prototype.scrollIntoView = scrollIntoView;
      client = createQueryClient();
      // No timer of the client's own, so that those counted are the scroll's.
      client.setDefaultOptions({
        queries: { gcTime: Number.POSITIVE_INFINITY },
      });
      const heading = document.createElement("button");
      heading.dataset["headingPath"] = "color/red";
      document.body.replaceChildren(heading);
    });

    afterEach(() => {
      vi.useRealTimers();
      scrollIntoView.mockReset();
    });

    it("scrolls once the reads are in", async () => {
      const answer = ask("first");
      scrollBackWhenRead("color/red", client);
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();

      await answer();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
    });

    it.each(["wheel", "touchmove", "pointerdown", "keydown"])(
      "leaves the page to a reader whose %s comes first",
      async (type) => {
        const answer = ask("first");
        scrollBackWhenRead("color/red", client);

        document.body.dispatchEvent(new Event(type, { bubbles: true }));
        await answer();
        vi.advanceTimersByTime(200);

        expect(scrollIntoView).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(0);
      },
    );

    it("waits for a read asked after the first is in", async () => {
      const answer = ask("first");
      scrollBackWhenRead("color/red", client);

      await answer();
      const answerLate = ask("late");
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).not.toHaveBeenCalled();

      await answerLate();
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
    });

    it("waits for a heading not drawn yet, though nothing is being read", () => {
      const heading = document.body.firstElementChild ?? document.body;
      heading.remove();
      scrollBackWhenRead("color/red", client);
      vi.advanceTimersByTime(200);

      document.body.append(heading);
      vi.advanceTimersByTime(200);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
      expect(vi.getTimerCount()).toBe(0);
    });

    it("stops looking for a heading that is never drawn", () => {
      scrollBackWhenRead("color/gone", client);

      vi.advanceTimersByTime(11_000);

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    });

    it("does not wait forever", () => {
      ask("never");
      scrollBackWhenRead("color/red", client);

      vi.advanceTimersByTime(11_000);

      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: "nearest",
      });
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
