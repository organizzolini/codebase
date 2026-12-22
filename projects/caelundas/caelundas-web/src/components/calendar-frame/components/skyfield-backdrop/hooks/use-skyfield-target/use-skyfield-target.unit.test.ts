import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { validateCalendarSearch } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import {
  publishSkyfieldCameraPose,
  subscribeLiveSkyfieldCamera,
} from "../use-skyfield-overrides/skyfield-store.utilities";
import { SKYFIELD_DETAILS_STORE } from "../use-skyfield/skyfield.constants";

import { useSkyfieldTarget } from "./use-skyfield-target";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
import type { UseSkyfieldTargetResult } from "./use-skyfield-target.types";

/** Renders the hook on a link. */
async function renderTarget(
  search: Readonly<Record<string, unknown>>,
): Promise<{
  getSearch: SearchWrapper["getSearch"];
  result: { current: UseSkyfieldTargetResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper(search);
  const { result } = await act(async () => {
    const rendered = renderHook(() => useSkyfieldTarget(), { wrapper });

    await Promise.resolve();

    return rendered;
  });

  return { getSearch, result };
}

describe(useSkyfieldTarget, () => {
  afterEach(() => {
    SKYFIELD_DETAILS_STORE.cameraPose = undefined;
  });

  it("returns its result", async () => {
    expect.hasAssertions();

    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useSkyfieldTarget(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      clear: expect.any(Function),
      focus: expect.any(Function),
      target: undefined,
    });
  });

  it("reads the target a validated link names", async () => {
    expect.hasAssertions();

    expect(
      validateCalendarSearch({ "skyfield.focus": "body:mars" }),
    ).toMatchObject({ "skyfield.focus": "body:mars" });

    const { result } = await renderTarget({ "skyfield.focus": "body:mars" });

    expect(result.current.target).toStrictEqual({
      kind: "body",
      slug: "mars",
    });
  });

  it("has no target for an unknown value", async () => {
    expect.hasAssertions();

    const { result } = await renderTarget({ "skyfield.focus": "planet:mars" });

    expect(result.current.target).toBeUndefined();
  });

  it("writes a focus and drops the view it replaces", async () => {
    expect.hasAssertions();

    const { getSearch, result } = await renderTarget({
      layout: "skyfield",
      "skyfield.altBottom": 5,
      "skyfield.lon": 15,
      "skyfield.vFov": 30,
    });

    await act(async () => {
      result.current.focus({ kind: "sign", slug: "leo" });
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.focus": "sign:leo",
    });
    expect(result.current.target).toStrictEqual({ kind: "sign", slug: "leo" });
  });

  it("clears the focus, writing the current view", async () => {
    expect.hasAssertions();

    publishSkyfieldCameraPose({
      altitudeDegrees: 20,
      longitudeDegrees: 10,
      zoom: 2,
    });

    const { getSearch, result } = await renderTarget({
      layout: "skyfield",
      "skyfield.focus": "body:mars",
    });

    await act(async () => {
      result.current.clear();
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -25,
      "skyfield.lon": 10,
      "skyfield.vFov": 45,
    });
  });

  it("clears the focus with no view to write", async () => {
    expect.hasAssertions();

    const { getSearch, result } = await renderTarget({
      layout: "skyfield",
      "skyfield.focus": "body:mars",
      "skyfield.vFov": 30,
    });

    await act(async () => {
      result.current.clear();
      await Promise.resolve();
    });

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.vFov": 30,
    });
  });

  it("tells the camera to follow again when the link's own target is focused", async () => {
    expect.hasAssertions();

    const pose = { altitudeDegrees: 20, longitudeDegrees: 10, zoom: 2 };

    publishSkyfieldCameraPose(pose);

    const listener = vi.fn<(next: unknown, gesture?: string) => void>();
    const unsubscribe = subscribeLiveSkyfieldCamera(listener);
    const { result } = await renderTarget({
      layout: "skyfield",
      "skyfield.focus": "body:mars",
    });

    await act(async () => {
      result.current.focus({ kind: "sign", slug: "leo" });
      await Promise.resolve();
    });

    expect(listener).not.toHaveBeenCalled();

    await act(async () => {
      result.current.focus({ kind: "sign", slug: "leo" });
      await Promise.resolve();
    });

    expect(listener).toHaveBeenCalledExactlyOnceWith(pose, "follow");

    unsubscribe();
  });
});
