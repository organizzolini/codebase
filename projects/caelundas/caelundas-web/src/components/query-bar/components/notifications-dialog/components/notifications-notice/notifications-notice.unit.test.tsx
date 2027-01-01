import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NotificationsNotice } from "./notifications-notice";

describe(NotificationsNotice, () => {
  it("applies its class name", () => {
    render(
      <NotificationsNotice
        className="notifications-notice"
        isOffered={false}
        support="install"
      />,
    );

    expect(screen.getByTestId("notifications-notice").className).toBe(
      "notifications-notice",
    );
    expect(screen.getByTestId("notifications-notice").textContent).toContain(
      "not available",
    );
  });

  it("tells an iPhone how to install the site", () => {
    render(
      <NotificationsNotice
        support="install"
        isOffered
      />,
    );

    expect(screen.getByText(/Add to Home Screen/u)).toBeDefined();
  });
});
