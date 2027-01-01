import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveNotificationsApi } from "../../../../../../../testing/api/notifications-api";
import { createQueryWrapper } from "../../../../../../../testing/api/query-client";

import { NotificationsForm } from "./notifications-form";

import type { NotificationsFormProperties } from "./notifications-form";

const SUBSCRIPTION = {
  firstDay: null,
  lastDay: null,
  link: "",
  moments: ["START" as const, "END" as const],
  summaryTime: null,
  summaryZone: null,
};

const FILTERING = { root: { and: [] } };

function renderForm(
  properties: Partial<NotificationsFormProperties> = {},
): ReturnType<typeof vi.fn> {
  const turnOn = vi.fn();

  serveNotificationsApi();
  render(
    <NotificationsForm
      filtering={FILTERING}
      isCurrent={false}
      isPending={false}
      link="?layout=table"
      subscription={null}
      turnOn={turnOn}
      {...properties}
    />,
    { wrapper: createQueryWrapper() },
  );

  return turnOn;
}

describe(NotificationsForm, () => {
  it("applies its class name", () => {
    serveNotificationsApi();
    render(
      <NotificationsForm
        className="notifications-form"
        filtering={FILTERING}
        isCurrent={false}
        isPending={false}
        link="?layout=table"
        subscription={null}
        turnOn={vi.fn()}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("notifications-form").className).toBe(
      "notifications-form",
    );
  });

  it("turns on the moments left ticked, and none when none are", async () => {
    const turnOn = renderForm();

    await expect(
      screen.findByText("About 42 notifications in the first 30 days."),
    ).resolves.toBeDefined();
    fireEvent.click(screen.getByRole("checkbox", { name: /Happens/u }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Ends" }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));

    expect(turnOn).toHaveBeenCalledWith({
      filtering: FILTERING,
      link: "?layout=table",
      moments: ["START"],
      summaryTime: null,
      summaryZone: null,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: "Starts" }));

    expect(
      screen.getByRole("button", { name: "Turn on" }).hasAttribute("disabled"),
    ).toBe(true);
  });

  it("turns on a daily summary at the time entered, in the browser's zone", () => {
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    const turnOn = renderForm();

    for (const name of [/Happens/u, "Starts", "Ends", /daily summary/u]) {
      fireEvent.click(screen.getByRole("checkbox", { name }));
    }

    fireEvent.change(screen.getByLabelText(/^at/u), {
      target: { value: "21:15" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));

    expect(turnOn).toHaveBeenCalledWith({
      filtering: FILTERING,
      link: "?layout=table",
      moments: [],
      summaryTime: "21:15",
      summaryZone: timeZone,
    });
  });

  it("says that another query will be replaced", () => {
    renderForm({ subscription: SUBSCRIPTION });

    expect(screen.getByText(/will replace the one above/u)).toBeDefined();
    expect(screen.getByRole("button", { name: "Replace" })).toBeDefined();
  });

  it("saves the page's own query only once its moments differ", () => {
    renderForm({ isCurrent: true, subscription: SUBSCRIPTION });
    const save = screen.getByRole("button", { name: "Save" });

    expect(save.hasAttribute("disabled")).toBe(true);

    fireEvent.click(screen.getByRole("checkbox", { name: /Happens/u }));

    expect(save.hasAttribute("disabled")).toBe(false);
  });

  it("asks for a filter when there is none", () => {
    renderForm({ filtering: undefined });

    expect(screen.getByText(/Add a filter/u)).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
