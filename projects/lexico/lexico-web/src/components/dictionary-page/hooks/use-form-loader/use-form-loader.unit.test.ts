import { renderHook } from "@testing-library/react";
/* cspell:words rosarum */
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveDictionaryApi } from "../../../../../testing/dictionary-api";

import { useFormLoader } from "./use-form-loader";

const { loadForms } = renderHook(() => useFormLoader()).result.current;

describe(useFormLoader, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("cancels a read of forms its caller leaves", async () => {
    serveDictionaryApi();
    const log = vi.spyOn(console, "error");
    const request = vi.spyOn(globalThis, "fetch");

    await expect(loadForms("rosa", AbortSignal.abort())).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(request.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(log).not.toHaveBeenCalled();
  });

  it("reads a lexeme's forms when asked", async () => {
    serveDictionaryApi();

    await expect(loadForms("rosa")).resolves.toMatchObject([
      { case: "genitive", word: "rosarum" },
    ]);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useFormLoader());

    expect(result.current).toStrictEqual({
      loadForms: expect.any(Function) as unknown,
    });
  });
});
