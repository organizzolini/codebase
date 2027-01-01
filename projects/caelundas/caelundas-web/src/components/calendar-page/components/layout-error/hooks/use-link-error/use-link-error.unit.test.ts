import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { useLinkError } from "./use-link-error";

const fault = (error: unknown): string | undefined =>
  renderHook(() => useLinkError(error)).result.current.fault;

describe(useLinkError, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLinkError(undefined));

    expect(result.current).toStrictEqual({ fault: undefined });
  });

  it("names each parameter the link got wrong", () => {
    const { error } = z
      .object({ layout: z.literal("table", "No such layout.") })
      .safeParse({ layout: "shelves" });

    expect(fault(new Error("Refused.", { cause: error }))).toBe(
      "layout: No such layout.",
    );
  });

  it("says nothing of another failure", () => {
    expect(fault(new Error("The API is down."))).toBeUndefined();
  });
});
