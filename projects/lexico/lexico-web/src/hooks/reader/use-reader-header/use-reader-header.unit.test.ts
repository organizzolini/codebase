import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useReaderHeader } from "./use-reader-header";

import type { ReaderText } from "../../../components/reader/reader-lines/reader-lines.types";

const { describeFacts } = renderHook(() => useReaderHeader()).result.current;

describe(useReaderHeader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useReaderHeader());

    expect(result.current).toStrictEqual({
      describeFacts: expect.any(Function) as unknown,
    });
  });

  it("lists the facts the text has, leaving out the empty ones", () => {
    const text = {
      author: { endYear: 19, era: "CLASSICAL", startYear: -70 },
      endYear: null,
      findSpot: null,
      inscriptionType: null,
      lineCount: 9896,
      material: null,
      printYear: null,
      province: null,
      startYear: null,
      wordCount: null,
    } as unknown as ReaderText;

    expect(describeFacts(text)).toStrictEqual([
      { label: "Era", value: "Classical" },
      { label: "Lived", value: "70 BCE–19 CE" },
      { label: "Lines", value: "9896" },
    ]);
  });
});
