import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveNotificationsApi } from "../../../../../testing/api/notifications-api";
import { createQueryWrapper } from "../../../../../testing/api/query-client";

import { NotificationEstimate } from "./notification-estimate";

describe(NotificationEstimate, () => {
  it("applies its class name", () => {
    serveNotificationsApi();
    render(
      <NotificationEstimate
        className="notification-estimate"
        link="?one"
        moments={["START"]}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("notification-estimate").className).toBe(
      "notification-estimate",
    );
  });

  it("says how many to expect", async () => {
    serveNotificationsApi({ estimate: 12 });
    render(
      <NotificationEstimate
        link="?one"
        moments={["START"]}
      />,
      {
        wrapper: createQueryWrapper(),
      },
    );

    await expect(
      screen.findByText("About 12 notifications in the first 30 days."),
    ).resolves.toBeDefined();
  });
});
