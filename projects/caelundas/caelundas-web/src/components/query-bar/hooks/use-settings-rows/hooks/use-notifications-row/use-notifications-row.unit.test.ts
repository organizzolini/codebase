import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNotificationsApi } from "../../../../../../../testing/api/notifications-api";
import { stubPushBrowser } from "../../../../../../../testing/browser/push-browser";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useNotificationsRow } from "./use-notifications-row";

const SKY = {
  items: [{ label: "Stars", value: "sky:stars" }],
  onPick: vi.fn(),
  picked: ["sky:stars"],
};

describe(useNotificationsRow, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useNotificationsRow(SKY), { wrapper });

    expect(result.current).toStrictEqual({
      isOpen: false,
      items: SKY.items,
      onClose: expect.any(Function),
      onPick: expect.any(Function),
      picked: SKY.picked,
    });

    act(() => {
      result.current.onPick(["sky:stars"]);
    });

    expect(SKY.onPick).toHaveBeenCalledWith(["sky:stars"]);
  });

  it("adds a row, ticked while on, that opens the dialog by the link", async () => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({
      subscription: {
        firstDay: null,
        lastDay: null,
        link: "",
        moments: [],
        summaryTime: null,
        summaryZone: null,
      },
    });
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "table",
    });
    const { result } = renderHook(() => useNotificationsRow(SKY), { wrapper });

    await waitFor(() => {
      expect(result.current.items).toHaveLength(2);
    });
    expect(result.current.picked).toContain("notifications");

    act(() => {
      result.current.onPick(["notifications"]);
    });
    await waitFor(() => {
      expect(result.current.isOpen).toBe(true);
    });
    expect(getSearch()).toStrictEqual({
      layout: "table",
      notifications: "open",
    });

    act(() => {
      result.current.onClose();
    });
    await waitFor(() => {
      expect(result.current.isOpen).toBe(false);
    });
  });
});
