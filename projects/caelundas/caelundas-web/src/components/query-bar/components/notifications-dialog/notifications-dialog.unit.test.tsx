import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveNotificationsApi } from "../../../../../testing/api/notifications-api";
import { stubPushBrowser } from "../../../../../testing/browser/push-browser";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";

import { NotificationsDialog } from "./notifications-dialog";

const SEARCH = {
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

describe(NotificationsDialog, () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "standalone");
    vi.useRealTimers();
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <NotificationsDialog
        className="notifications-dialog"
        isOpen={false}
        onClose={vi.fn()}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("notifications-dialog").className).toBe(
      "notifications-dialog",
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("says where notifications are not available, and closes", async () => {
    const onClose = vi.fn();
    await renderWithSearch(
      <NotificationsDialog
        onClose={onClose}
        isOpen
      />,
    );

    expect(screen.getByText(/not available in this browser/u)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("tells an iPhone how to install the site", async () => {
    Object.defineProperty(navigator, "standalone", {
      configurable: true,
      value: false,
    });
    serveNotificationsApi();
    await renderWithSearch(
      <NotificationsDialog
        onClose={vi.fn()}
        isOpen
      />,
    );

    await expect(
      screen.findByText(/Add to Home Screen/u),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("turns the page's query on, then extends both together", async () => {
    vi.useFakeTimers({
      now: new Date("2027-01-20T17:00:00Z"),
      toFake: ["Date"],
    });
    stubPushBrowser();
    const sent = serveNotificationsApi();
    const { getSearch } = await renderWithSearch(
      <NotificationsDialog
        onClose={vi.fn()}
        isOpen
      />,
      SEARCH,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Turn on" }));
    fireEvent.click(await screen.findByRole("button", { name: "3 months" }));

    await waitFor(() => {
      expect(getSearch().filtering?.rules[1]?.values).toStrictEqual([
        "2027-01-20",
        "2027-05-28",
      ]);
    });
    expect(sent.subscribed).toHaveLength(2);
  });

  it("leaves the page alone when another query is extended", async () => {
    stubPushBrowser({ isSubscribed: true });
    const sent = serveNotificationsApi({
      subscription: {
        firstDay: "2027-01-01",
        lastDay: "2099-01-31",
        link: `?filtering=${JSON.stringify(SEARCH.filtering)}`,
        moments: ["START"],
        summaryTime: null,
        summaryZone: null,
      },
    });
    const { getSearch } = await renderWithSearch(
      <NotificationsDialog
        onClose={vi.fn()}
        isOpen
      />,
      { layout: "table" },
    );

    fireEvent.click(await screen.findByRole("button", { name: "1 month" }));

    await waitFor(() => {
      expect(sent.subscribed).toHaveLength(1);
    });
    expect(getSearch()).toStrictEqual({ layout: "table" });
  });

  it("shows why the server refused", async () => {
    stubPushBrowser();
    serveNotificationsApi({ refusal: "Too many notifications." });
    await renderWithSearch(
      <NotificationsDialog
        onClose={vi.fn()}
        isOpen
      />,
      SEARCH,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Turn on" }));

    const alert = await screen.findByRole("alert");

    expect(alert.textContent).toBe("Too many notifications.");
  });
});
