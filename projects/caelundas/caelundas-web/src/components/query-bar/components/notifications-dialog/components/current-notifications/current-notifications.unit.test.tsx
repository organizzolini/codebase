import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CurrentNotifications } from "./current-notifications";

const REQUEST = {
  filtering: { root: { and: [] } },
  link: "?layout=table",
  moments: ["START" as const],
  summaryTime: null,
  summaryZone: null,
};

const SUBSCRIPTION = {
  firstDay: "2027-01-01",
  lastDay: "2027-01-31",
  link: "?layout=grid",
  moments: ["START" as const],
  summaryTime: null,
  summaryZone: null,
};

describe(CurrentNotifications, () => {
  it("applies its class name", () => {
    render(
      <CurrentNotifications
        className="current-notifications"
        extensions={[]}
        isPending={false}
        onExtend={vi.fn()}
        subscription={{ ...SUBSCRIPTION, firstDay: null, lastDay: null }}
        turnOff={vi.fn()}
        isOn
      />,
    );

    expect(screen.getByTestId("current-notifications").className).toBe(
      "current-notifications",
    );
    expect(screen.getByTestId("current-notifications").textContent).toContain(
      "on for the query you chose until you turn them off.",
    );
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("links the query, extends it and turns it off", () => {
    const onExtend = vi.fn();
    const turnOff = vi.fn();

    render(
      <CurrentNotifications
        extensions={[{ label: "1 month", request: REQUEST }]}
        isOn={false}
        isPending={false}
        onExtend={onExtend}
        subscription={SUBSCRIPTION}
        turnOff={turnOff}
      />,
    );

    expect(screen.getByTestId("current-notifications").textContent).toContain(
      "Notifications have ended for the query you chose from January 1, 2027 until January 31, 2027.",
    );
    expect(screen.getByRole("link").getAttribute("href")).toBe("/?layout=grid");

    fireEvent.click(screen.getByRole("button", { name: "1 month" }));
    fireEvent.click(screen.getByRole("button", { name: "Turn off" }));

    expect(onExtend).toHaveBeenCalledWith(REQUEST);
    expect(turnOff).toHaveBeenCalledTimes(1);
  });
});
