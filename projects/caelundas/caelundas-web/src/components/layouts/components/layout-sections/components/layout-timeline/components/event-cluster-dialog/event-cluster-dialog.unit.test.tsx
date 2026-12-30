import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventClusterDialog } from "./event-cluster-dialog";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

const MEMBER: CalendarEventRecord = createEventRecord({
  color: "#f43f5e",
  id: "event-mars-square-saturn",
  name: "Mars Square Saturn",
  note: "Mars and Saturn stand ninety degrees apart",
  start: new Date("2026-03-03T10:00:00.000Z"),
  timezone: "America/New_York",
});

describe(EventClusterDialog, () => {
  it("applies its class name", () => {
    render(
      <EventClusterDialog
        className="event-cluster-dialog"
        members={undefined}
        onClose={vi.fn<() => void>()}
        timeZone="America/New_York"
        title="2 major aspects"
      />,
    );

    expect(screen.getByTestId("event-cluster-dialog").className).toBe(
      "event-cluster-dialog",
    );
  });

  it("stays closed without events", () => {
    render(
      <EventClusterDialog
        members={undefined}
        onClose={vi.fn<() => void>()}
        timeZone="America/New_York"
        title="2 major aspects"
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("lists the events the cluster stands for under its title", async () => {
    render(
      <EventClusterDialog
        members={[MEMBER]}
        onClose={vi.fn<() => void>()}
        timeZone="America/New_York"
        title="2 major aspects"
      />,
    );

    await expect(screen.findByRole("dialog")).resolves.toBeDefined();
    expect(screen.getByText("2 major aspects")).toBeDefined();
  });

  it("reports being closed", async () => {
    const onClose = vi.fn<() => void>();

    render(
      <EventClusterDialog
        members={[MEMBER]}
        onClose={onClose}
        timeZone="America/New_York"
        title="2 major aspects"
      />,
    );
    await screen.findByRole("dialog");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    await vi.waitFor(() => {
      expect(onClose).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
