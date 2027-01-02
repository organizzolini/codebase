import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveNotificationsApi } from "../../../../../testing/api/notifications-api";
import { stubPushBrowser } from "../../../../../testing/browser/push-browser";
import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useNotificationsRow } from "./use-notifications-row";

import type { RenderedSearch } from "../../../../../testing/render-with-search";
import type { UseNotificationsRowResult } from "./use-notifications-row.types";
import type { QueryMenuNode } from "@codebase/presentation";

const SKY = {
  items: [{ label: "Stars", value: "sky:stars" }],
  onPick: vi.fn(),
  picked: ["sky:stars"],
};
const MOON = {
  filtering: {
    rules: [
      { field: "body", operator: "ANY", values: ["body-moon"] },
      {
        field: "date",
        operator: "BETWEEN",
        values: ["2027-01-01", "2027-01-31"],
      },
    ],
  },
  layout: "timeline",
};
const SUBSCRIPTION = {
  firstDay: "2027-01-01",
  lastDay: "2099-01-31",
  link: `?filtering=${JSON.stringify(MOON.filtering)}`,
  moments: ["START" as const],
  summaryTime: null,
  summaryZone: null,
};

/** The hook on a page, and what finds and presses its rows. */
interface Rows {
  find: (label: string) => QueryMenuNode | undefined;
  getHistoryLength: () => number;
  getSearch: RenderedSearch["getSearch"];
  /** What the row of a label holds, in words. */
  read: (label: string) => null | string;
  result: { current: UseNotificationsRowResult };
  /** Ticks or presses the row of a label. */
  use: (label: string) => void;
}

/** A row of the tree by its label, at any depth. */
function findRow(
  nodes: readonly QueryMenuNode[],
  label: string,
): QueryMenuNode | undefined {
  const pending = [...nodes];

  for (const node of pending) {
    if (node.label === label) return node;

    pending.push(...(node.children ?? []));
  }

  return undefined;
}

async function renderRows(
  search: Readonly<Record<string, unknown>> = {},
): Promise<Rows> {
  const { getHistoryLength, getSearch, wrapper } =
    await createSearchWrapper(search);
  const { result } = renderHook(() => useNotificationsRow(SKY), {
    wrapper,
  });
  const find: Rows["find"] = (label) => findRow(result.current.items, label);

  return {
    find,
    getHistoryLength,
    getSearch,
    read: (label) => {
      const input = find(label)?.input;
      const { container } = render(
        input?.kind === "content" ? input.content : null,
        { wrapper },
      );

      return container.textContent;
    },
    result,
    use: (label) => {
      act(() => {
        const row = find(label);

        if (row?.onPress) row.onPress();
        else result.current.onPick([row?.value ?? ""]);
      });
    },
  };
}

describe(useNotificationsRow, () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "standalone");
    vi.useRealTimers();
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useNotificationsRow(SKY), {
      wrapper,
    });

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

  it("opens by the link, which closing it clears", async () => {
    const { find, getSearch, result } = await renderRows({
      layout: "table",
      notifications: "open",
    });

    expect(result.current.isOpen).toBe(true);
    expect(find("Notifications")?.defaultOpen).toBe(true);

    act(() => {
      result.current.onClose();
    });
    await waitFor(() => {
      expect(result.current.isOpen).toBe(false);
    });
    expect(getSearch()).toStrictEqual({ layout: "table" });
  });

  it("waits for the server before it says that none are available", async () => {
    stubPushBrowser();
    serveNotificationsApi({ publicKey: null });
    const { find } = await renderRows({ notifications: "open" });

    expect(find("Loading…")).toBeDefined();
    expect(find("Not available")).toBeUndefined();

    await waitFor(() => {
      expect(find("Not available")).toBeDefined();
    });
  });

  it("says where notifications are not available to a link that opens them", async () => {
    const { find, read, result } = await renderRows({ notifications: "open" });

    expect(read("Not available")).toMatch(/not available in this browser/u);
    expect(find("Notify me of this query")).toBeUndefined();
    expect(result.current.picked).toStrictEqual(SKY.picked);
  });

  it("tells an iPhone how to install the site", async () => {
    Object.defineProperty(navigator, "standalone", {
      configurable: true,
      value: false,
    });
    serveNotificationsApi();
    const { find, read } = await renderRows();

    await waitFor(() => {
      expect(find("Notifications")).toBeDefined();
    });
    expect(read("Add this page to the Home Screen")).toMatch(/tap Share/u);
  });

  it("asks for a filter, and then for something to be notified of", async () => {
    stubPushBrowser();
    serveNotificationsApi();
    const unfiltered = await renderRows({ layout: "table" });

    await waitFor(() => {
      expect(unfiltered.find("Notify me of this query")).toMatchObject({
        disabled: true,
        note: "Add a filter besides the dates first.",
      });
    });
    expect(unfiltered.find("How many to expect")).toBeUndefined();

    cleanup();
    const filtered = await renderRows(MOON);
    await waitFor(() => {
      expect(filtered.find("Notify me of this query")).toMatchObject({
        disabled: false,
        note: "Sent to this browser, even with the calendar closed.",
      });
    });
    expect(filtered.read("What is kept")).toMatch(/No account is needed/u);

    filtered.use("Happens, if it has no length");
    filtered.use("Starts");
    filtered.use("Ends");

    expect(filtered.find("Notify me of this query")).toMatchObject({
      disabled: true,
      note: "Choose events or a daily summary first.",
    });
  });

  it("turns the page's query on, then extends both together", async () => {
    vi.useFakeTimers({
      now: new Date("2027-01-20T17:00:00Z"),
      toFake: ["Date"],
    });
    stubPushBrowser();
    const sent = serveNotificationsApi();
    const { find, getSearch, result, use } = await renderRows(MOON);
    await waitFor(() => {
      expect(find("Notify me of this query")).toBeDefined();
    });

    expect(result.current.picked).not.toContain("notifications:on");

    use("Notify me of this query");
    await waitFor(() => {
      expect(find("Extend by 3 months")).toBeDefined();
    });

    expect(result.current.picked).toContain("notifications:on");
    expect(find("Notifications")?.trailing).toBe("On");
    expect(find("Turn off your subscribed query")).toBeUndefined();

    use("Extend by 3 months");

    await waitFor(() => {
      expect(getSearch().filtering?.rules[1]?.values).toStrictEqual([
        "2027-01-20",
        "2027-05-28",
      ]);
    });
    expect(sent.subscribed).toHaveLength(2);
  });

  it("keeps a tick and an extension asked for together, in either order", async () => {
    vi.useFakeTimers({
      now: new Date("2027-01-20T17:00:00Z"),
      toFake: ["Date"],
    });
    stubPushBrowser({ isSubscribed: true });
    const sent = serveNotificationsApi({
      subscription: {
        ...SUBSCRIPTION,
        lastDay: "2027-01-31",
        moments: ["START", "END"],
      },
    });
    const { find, getSearch, use } = await renderRows(MOON);
    await waitFor(() => {
      expect(find("Extend by 1 month")).toBeDefined();
    });

    use("Ends");
    use("Extend by 1 month");
    use("Happens, if it has no length");

    await waitFor(() => {
      expect(sent.subscribed.map(({ moments }) => moments)).toStrictEqual([
        ["START"],
        ["START"],
        ["START", "HAPPEN"],
      ]);
    });
    expect(sent.subscribed[2]?.link).toBe(sent.subscribed[1]?.link);

    await waitFor(() => {
      expect(getSearch().filtering?.rules[1]?.values).toStrictEqual([
        "2027-01-20",
        "2027-02-28",
      ]);
    });
  });

  it("extends another query without moving the page, and turns it off", async () => {
    stubPushBrowser({ isSubscribed: true });
    const sent = serveNotificationsApi({ subscription: SUBSCRIPTION });
    const { find, getSearch, use } = await renderRows({ layout: "table" });
    await waitFor(() => {
      expect(find("Turn off your subscribed query")).toMatchObject({
        note: "Runs from Jan 1, 2027 until Jan 31, 2099.",
      });
    });

    use("Extend by 1 month");

    await waitFor(() => {
      expect(sent.subscribed).toHaveLength(1);
    });
    expect(getSearch()).toStrictEqual({ layout: "table" });

    use("Turn off your subscribed query");

    await waitFor(() => {
      expect(find("Turn off your subscribed query")).toBeUndefined();
    });
    expect(sent.unsubscribed).toHaveLength(1);
  });

  it("goes to the subscribed query, and tells once the page shows it", async () => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({
      subscription: {
        ...SUBSCRIPTION,
        link: `${SUBSCRIPTION.link}&layout=timeline`,
      },
    });
    const { find, getHistoryLength, getSearch, use } = await renderRows({
      layout: "table",
    });
    await waitFor(() => {
      expect(find("Go to your subscribed query")).toBeDefined();
    });
    const before = getHistoryLength();

    expect(find("Notifications")?.note).toBe(
      "You are subscribed to another query.",
    );

    use("Go to your subscribed query");

    await waitFor(() => {
      expect(getSearch()).toStrictEqual(MOON);
    });
    // Back returns to the query left.
    expect(getHistoryLength()).toBe(before + 1);
    expect(find("Go to your subscribed query")).toBeUndefined();
    expect(find("Notify me of this query")?.note).toMatch(
      /^You are subscribed to this query/u,
    );
  });

  it("warns that a browser is notified of one query, and says one has ended", async () => {
    stubPushBrowser({ isSubscribed: true });
    serveNotificationsApi({
      subscription: {
        ...SUBSCRIPTION,
        firstDay: null,
        lastDay: "2020-01-31",
        link: "?layout=grid",
      },
    });
    const { find } = await renderRows(MOON);

    await waitFor(() => {
      expect(find("Notify me of this query")?.note).toMatch(
        /^Replaces your subscribed query/u,
      );
    });
    expect(find("Turn off your subscribed query")?.note).toBe(
      "Ended, ran until Jan 31, 2020.",
    );
    expect(find("Notifications")?.trailing).toBe("Off");
  });

  it("sets a daily summary's time, and offers the browser's own zone", async () => {
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    stubPushBrowser({ isSubscribed: true });
    const sent = serveNotificationsApi({
      subscription: {
        ...SUBSCRIPTION,
        summaryTime: "21:15",
        summaryZone: "America/Los_Angeles",
      },
    });
    const { find, read, result, use } = await renderRows(MOON);
    await waitFor(() => {
      expect(find("Daily summary")?.trailing).toBe("21:15");
    });

    expect(result.current.picked).toContain("notifications:summary");
    expect(read("Time")).toBe("America/Los Angeles time");

    use(`Use ${timeZone} time`);

    await waitFor(() => {
      expect(sent.subscribed[0]).toMatchObject({
        summaryTime: "21:15",
        summaryZone: timeZone,
      });
    });

    use("Send a daily summary");

    await waitFor(() => {
      expect(find("Daily summary")?.trailing).toBe("Off");
    });
    expect(find("Time")).toBeUndefined();

    use("Send a daily summary");

    await waitFor(() => {
      expect(find("Daily summary")?.trailing).toBe("08:00");
    });
  });

  it("shows why the server refused", async () => {
    stubPushBrowser();
    serveNotificationsApi({ refusal: "Too many notifications." });
    const { find, read, use } = await renderRows(MOON);
    await waitFor(() => {
      expect(find("Notify me of this query")).toBeDefined();
    });

    use("Notify me of this query");

    await waitFor(() => {
      expect(find("Not changed")).toBeDefined();
    });
    expect(read("Not changed")).toBe("Too many notifications.");
    expect(screen.getByRole("alert")).toBeDefined();
  });
});
