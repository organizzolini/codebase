import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldScene,
  createSkyfieldStyle,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldLabels } from "./use-skyfield-labels";

describe(useSkyfieldLabels, () => {
  it("returns its result", () => {
    installRecordingContext();

    const view = createSkyfieldView(
      createSkyfieldScene({
        signLabels: [{ edge: "start", point: [0, 0], sign: "aries" }],
      }),
    );
    const style = createSkyfieldStyle();
    const { rerender, result } = renderHook(() =>
      useSkyfieldLabels({ style, symbols: "emojis", view }),
    );
    const first = result.current;

    rerender();

    const { labels, labelShapes } = first;

    expect(result.current).toStrictEqual({ labels, labelShapes });
    expect(result.current.labels).toBe(labels);
    expect(result.current.labelShapes).toBe(first.labelShapes);
    expect(first.labels).toMatchObject([{ key: "sign:aries" }]);
    expect(first.labelShapes).toMatchObject([{ kind: "mark" }]);
  });
});
