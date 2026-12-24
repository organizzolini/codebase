import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clickSky,
  findPoint,
  isDrawn,
  measureOffCenter,
  pickTarget,
  readFocus,
  renderSky,
  restoreSky,
  settleCamera,
  SKY_LINK,
} from "../../../../../testing/calendar/calendar-api/calendar-sky-page";
import { pickCalendarLayout } from "../../../../../testing/calendar/calendar-page";
import {
  dateParameter,
  dateRule,
  filterRule,
} from "../../../../../testing/event-filters";
import {
  navigateCalendarRoute,
  readLinkSearch,
} from "../../../../../testing/render-route";
import { CalendarFrame } from "../../../calendar-frame/calendar-frame";
import { getSkyfieldDrawing } from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { getSkyfieldPlayback } from "./hooks/use-skyfield-explorer/skyfield-playback.utilities";

vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    getRouter: vi.fn<typeof original.getRouter>(() => {
      const router = original.getRouter();

      router.update({
        ...router.options,
        InnerWrap: ({ children }) => (
          <CalendarFrame className="contents">{children}</CalendarFrame>
        ),
      });

      return router;
    }),
  };
});

vi.setConfig({ testTimeout: 30_000 });

/** The hour of right ascension Mars is drawn at. */
function readMars(): number {
  const mars = getSkyfieldDrawing()?.scene.bodies.find(
    (body) => body.slug === "mars",
  );

  return mars?.point[0] ?? Number.NaN;
}

/** The sidereal angle the sky is drawn at. */
function readSidereal(): number | undefined {
  return getSkyfieldDrawing()?.scene.sky.localSiderealDegrees;
}

describe("skyfield focus", () => {
  afterEach(() => {
    restoreSky();
  });

  it.each([
    {
      focus: "body:mars",
      name: "Mars",
      row: /^Mars\d/u,
    },
    {
      focus: "sign:leo",
      name: "Leo",
      row: /^Leo.*ecliptic/u,
    },
    {
      focus: "constellation:leo",
      name: "Leo",
      row: /^Leo.*2 stars/u,
    },
    {
      focus: "star:32349",
      // Sirius is off the window at the default pose.
      from: "&skyfield.altBottom=-45&skyfield.lon=106",
      name: "Sirius",
      row: /^Sirius$/u,
    },
    {
      focus: "aspect:trine:mars:venus",
      name: "Mars trine Venus",
      row: /^Mars trine Venus$/u,
    },
    {
      focus: "eclipse:lunar",
      name: "Lunar Eclipse",
      row: /^Lunar Eclipse$/u,
    },
    {
      focus: "division:beltane",
      name: "Beltane",
      row: /^Beltane/u,
    },
    {
      focus: "season:spring",
      name: "Spring",
      row: /^Spring/u,
    },
    {
      focus: "apsis:perihelion",
      name: "Perihelion",
      row: /^Perihelion/u,
    },
  ])(
    "gives $focus the same link, button and view by click and by menu",
    async ({ focus, from = "", name, row }) => {
      await renderSky(`${SKY_LINK}${from}`);
      await settleCamera();

      await clickSky(findPoint(focus));
      await waitFor(() => {
        expect(readFocus().focus).toBe(focus);
      });

      const clicked = { pose: await settleCamera(), strip: readFocus() };

      expect(clicked.strip).toStrictEqual({
        button: name,
        focus,
        title: name,
      });

      await pickTarget("Whole sky", /^Whole sky$/u);
      await waitFor(() => {
        expect(readFocus().focus).toBe("sky:whole");
      });
      await settleCamera();
      await pickTarget(name, row);
      await waitFor(() => {
        expect(readFocus().focus).toBe(focus);
      });

      expect(readFocus()).toStrictEqual(clicked.strip);

      const picked = await settleCamera();

      expect(picked.zoom).toBeCloseTo(clicked.pose.zoom, 2);
      expect(picked.altitudeDegrees).toBeCloseTo(
        clicked.pose.altitudeDegrees,
        1,
      );
      expect(picked.longitudeDegrees).toBeCloseTo(
        clicked.pose.longitudeDegrees,
        1,
      );
    },
  );

  it("opens a link to Mars named and centered", async () => {
    await renderSky(`${SKY_LINK}&skyfield.focus=body:mars`);
    await settleCamera();

    expect(readFocus()).toStrictEqual({
      button: "Mars",
      focus: "body:mars",
      title: "Mars",
    });
    expect(measureOffCenter(findPoint("body:mars"))).toBeLessThan(1);
  });

  it("centers the same star on two dates", async () => {
    await renderSky(`${SKY_LINK}&skyfield.focus=star:32349`);

    const first = await settleCamera();

    expect(measureOffCenter(findPoint("star:32349"))).toBeLessThan(1);

    const sidereal = readSidereal();

    await act(async () => {
      await navigateCalendarRoute(
        `${SKY_LINK.replaceAll("-03-", "-06-")}&skyfield.focus=star:32349`,
      );
    });
    await waitFor(() => {
      expect(readSidereal()).not.toBe(sidereal);
    });

    const second = await settleCamera();

    // The sky turned between the dates, so the view had to move with it.
    expect(second.longitudeDegrees).not.toBeCloseTo(first.longitudeDegrees, 0);
    expect(measureOffCenter(findPoint("star:32349"))).toBeLessThan(1);
  });

  it("leaves the link alone and Mars centered through a played range", async () => {
    await renderSky(`${SKY_LINK}&skyfield.focus=body:mars`);
    await settleCamera();

    const link = readLinkSearch();
    const before = readMars();

    fireEvent.click(screen.getByRole("button", { name: "Play range" }));

    // A day a second, over the seven days of the range.
    for (const day of ["2026-03-06", "2026-03-08", "2026-03-10"]) {
      await vi.waitFor(
        () => {
          expect(getSkyfieldPlayback().currentTimeMs).toBeGreaterThan(
            Date.parse(day),
          );
        },
        { interval: 50, timeout: 10_000 },
      );

      expect(measureOffCenter(findPoint("body:mars"))).toBeLessThan(2);
    }

    // Far enough that a view left behind would have lost it.
    expect(Math.abs(readMars() - before)).toBeGreaterThan(1);
    expect(readLinkSearch()).toStrictEqual(link);
  });

  it("keeps the focus and holds the view while the filter hides it, then centers it again", async () => {
    const link = `${SKY_LINK}&skyfield.focus=body:mars`;
    const filter = encodeURIComponent(
      JSON.stringify([
        filterRule("body", "IS_NONE_OF", ["body_planet_mars"]),
        dateRule("2026-03-14", "2026-03-20"),
      ]),
    );
    const later = SKY_LINK.replace(
      dateParameter("2026-03-04", "2026-03-10"),
      dateParameter("2026-03-14", "2026-03-20"),
    );
    const hidden = SKY_LINK.replace(
      dateParameter("2026-03-04", "2026-03-10"),
      `filter=${filter}`,
    );

    await renderSky(link);

    const followed = await settleCamera();

    await act(async () => {
      await navigateCalendarRoute(`${hidden}&skyfield.focus=body:mars`);
    });
    await waitFor(() => {
      expect(isDrawn("body:mars")).toBe(false);
    });

    expect(readFocus()).toStrictEqual({
      button: "Mars",
      focus: "body:mars",
      title: "Mars, hidden by the filter",
    });
    await expect(settleCamera()).resolves.toStrictEqual(followed);

    // The zoom control still works on a view that has nothing to follow.
    let zoom = followed.zoom;

    for (let press = 0; press < 2; press += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));

      const next = await settleCamera();

      expect(next.zoom).toBeGreaterThan(zoom);
      zoom = next.zoom;
    }

    await act(async () => {
      await navigateCalendarRoute(`${later}&skyfield.focus=body:mars`);
    });
    await waitFor(() => {
      expect(isDrawn("body:mars")).toBe(true);
    });
    await settleCamera();

    expect(readFocus().title).toBe("Mars");
    expect(measureOffCenter(findPoint("body:mars"))).toBeLessThan(1);
  });

  it("drops the focus on the way out, and frames the whole ecliptic on the way in", async () => {
    await renderSky(`${SKY_LINK}&skyfield.focus=body:mars`);
    await settleCamera();

    await pickCalendarLayout("Month");
    await screen.findByRole("grid", { name: "March 2026" });

    expect(readLinkSearch()).not.toHaveProperty(["skyfield.focus"]);

    await pickCalendarLayout("Skyfield");
    await screen.findByTestId("skyfield-explorer-surface");
    await settleCamera();

    expect(readFocus().button).toBe("Whole sky");
    expect(readFocus().focus).toBe("sky:whole");
  });

  it.each([true, false])(
    "keeps the keyboard in the strip after its clear button, which held it %s",
    async (held) => {
      await renderSky(`${SKY_LINK}&skyfield.focus=body:mars`);
      await settleCamera();

      const strip = within(screen.getByRole("group", { name: "Focus" }));
      const clear = strip.getByRole("button", { name: "Clear focus" });
      const [, target] = strip.getAllByRole("button");

      if (held) {
        clear.focus();
      }
      fireEvent.click(clear);

      await waitFor(() => {
        expect(readFocus().focus).toBeUndefined();
      });

      expect(document.activeElement).toBe(held ? target : document.body);
    },
  );

  it("ignores a focus it cannot read", async () => {
    await renderSky(SKY_LINK);

    const unfocused = await settleCamera();

    await act(async () => {
      await navigateCalendarRoute(`${SKY_LINK}&skyfield.focus=nonsense`);
    });

    await expect(settleCamera()).resolves.toStrictEqual(unfocused);
    expect(readFocus().button).toBe("Skyfield");
    expect(readFocus().title).toBe("Skyfield");
    expect(readFocus().focus).toBe("nonsense");
  });
});
