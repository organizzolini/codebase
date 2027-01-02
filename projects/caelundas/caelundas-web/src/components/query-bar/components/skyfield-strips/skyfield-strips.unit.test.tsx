import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";
import { useSkyfieldStore } from "../../../skyfield/hooks/use-skyfield-store/use-skyfield-store";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { SkyfieldStrips } from "./skyfield-strips";

import type { RenderedSearch } from "../../../../../testing/render-with-search";
import type { BoundFunctions, queries } from "@testing-library/react";

const {
  publishSkyfieldAlmanac,
  publishSkyfieldCameraPose,
  publishSkyfieldDetails,
} = renderHook(() => useSkyfieldStore()).result.current;

/** The Focus strip. */
function focusStrip(): BoundFunctions<typeof queries> {
  return within(screen.getByRole("group", { name: "Focus" }));
}

/** Opens the menu from the Focus strip's opener. */
async function openMenu(): Promise<void> {
  fireEvent.click(focusStrip().getByRole("button", { name: "Focus" }));
  await screen.findByRole("dialog");
}

/** Presses a row of the open menu, by the start of its name. */
function press(name: RegExp): void {
  fireEvent.click(
    within(screen.getByRole("dialog")).getByRole("treeitem", { name }),
  );
}

/** Presses Escape where the keyboard is. */
function pressEscape(target: Element = document.body): void {
  fireEvent.keyDown(target, { key: "Escape" });
}

/** The strips on a skyfield link. */
async function renderStrips(
  search: Readonly<Record<string, unknown>> = {},
): Promise<RenderedSearch> {
  return renderWithSearch(<SkyfieldStrips />, {
    layout: "skyfield",
    ...search,
  });
}

describe(SkyfieldStrips, () => {
  afterEach(() => {
    act(() => {
      publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
      publishSkyfieldCameraPose();
      publishSkyfieldDetails(EMPTY_SKYFIELD_DETAILS);
    });
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });

    render(<SkyfieldStrips className="skyfield-strips" />, { wrapper });
    await screen.findByTestId("skyfield-strips");

    expect(screen.getByTestId("skyfield-strips").className).toBe(
      "skyfield-strips",
    );
  });

  it("renders Points, Lines, and camera steppers and allows zooming below 1×", async () => {
    const { getSearch } = await renderWithSearch(<SkyfieldStrips />, {
      layout: "skyfield",
    });

    for (const title of ["Altitude", "Longitude", "Zoom", "Focus", "Play"]) {
      expect(screen.getByRole("group", { name: title })).toBeDefined();
    }

    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.vFov"])).toBeGreaterThan(90);
    });

    fireEvent.click(screen.getByRole("button", { name: "Pan up" }));

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.altBottom"])).toBeGreaterThan(0);
    });
  });

  it("names the focus on its button and clears it with ×", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });
    const button = focusStrip().getByRole("button", { name: "Mars" });

    expect(button.getAttribute("title")).toBe("Mars");

    fireEvent.click(focusStrip().getByRole("button", { name: "Clear focus" }));

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    expect(
      focusStrip().getByRole("button", { name: "Skyfield" }),
    ).toBeDefined();
    expect(
      focusStrip().queryByRole("button", { name: "Clear focus" }),
    ).toBeNull();
  });

  it("clears the focus on Escape, but not from a text field or an event already handled", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });
    const field = document.createElement("input");
    const editor = document.createElement("div");
    const handled = document.createElement("div");

    editor.setAttribute("contenteditable", "true");
    handled.addEventListener("keydown", (event) => {
      event.preventDefault();
    });
    document.body.append(field, editor, handled);

    pressEscape(field);
    pressEscape(editor);
    pressEscape(handled);
    fireEvent.keyDown(document.body, { key: "Enter" });
    await act(async () => {});

    expect(getSearch()["skyfield.focus"]).toBe("body:mars");

    pressEscape();

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    for (const element of [field, editor, handled]) {
      element.remove();
    }
  });

  it("leaves a sheet beside the sky its own Escapes, and clears on the page's", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });
    const sheet = document.createElement("div");
    const popup = document.createElement("div");

    sheet.dataset["modal"] = "false";
    popup.setAttribute("role", "dialog");
    sheet.append(popup);
    document.body.append(sheet);
    pressEscape(popup);
    await act(async () => {});

    expect(getSearch()["skyfield.focus"]).toBe("body:mars");

    pressEscape();

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    sheet.remove();
  });

  it("keeps the keyboard in the strip when Escape clears the focus from ×", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });
    const clearButton = focusStrip().getByRole("button", {
      name: "Clear focus",
    });

    clearButton.focus();
    pressEscape(clearButton);

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    expect(document.activeElement).toBe(
      focusStrip().getByRole("button", { name: "Skyfield" }),
    );
  });

  it("leaves the keyboard where it is when Escape clears the focus elsewhere", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });
    const elsewhere = screen.getByRole("button", { name: "Zoom in" });

    elsewhere.focus();
    pressEscape(elsewhere);

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    expect(document.activeElement).toBe(elsewhere);
  });

  it("closes an open menu on Escape and keeps the focus", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });

    await openMenu();
    pressEscape(screen.getByRole("combobox", { name: "Search Focus" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    expect(getSearch()["skyfield.focus"]).toBe("body:mars");

    // Outside the popup too, where the event still reaches the page
    await openMenu();
    pressEscape();

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    expect(getSearch()["skyfield.focus"]).toBe("body:mars");
  });

  it.each(["dialog", "alertdialog", "menu", "listbox"])(
    "keeps the focus while a %s is open, even one Escape has just closed",
    async (role) => {
      const { getSearch } = await renderStrips({
        "skyfield.focus": "body:mars",
      });
      const overlay = document.createElement("div");

      overlay.setAttribute("role", role);
      document.body.append(overlay);
      pressEscape();
      // Closed by its own listener before the event reaches the window
      document.addEventListener(
        "keydown",
        () => {
          overlay.remove();
        },
        { once: true },
      );
      pressEscape();
      await act(async () => {});

      expect(getSearch()["skyfield.focus"]).toBe("body:mars");

      // Still animating out, it is no longer open
      overlay.toggleAttribute("data-closed", true);
      document.body.append(overlay);
      pressEscape();

      await waitFor(() => {
        expect(getSearch()["skyfield.focus"]).toBeUndefined();
      });

      overlay.remove();
    },
  );

  it("focuses the row picked, and picks only the current one among nested folders", async () => {
    publishSkyfieldDetails({
      bodies: [],
      constellations: ["Orion", "Lyra"].map((name) => ({
        designation: name,
        edgeCount: 1,
        isZodiac: false,
        name,
        starCount: 1,
        stars: [
          {
            colorIndex: 0,
            declinationDegrees: 0,
            hipparcosNumber: 1,
            magnitude: 1,
            rightAscensionHours: 0,
          },
        ],
      })),
      drawnConstellations: new Set(["lyra", "orion"]),
      drawnStars: new Set(),
      namedStars: [],
    });
    const { getSearch } = await renderStrips({
      "skyfield.focus": "constellation:orion",
    });

    await openMenu();
    press(/^Constellations/u);
    press(/^Other/u);
    press(/^Northern sky/u);
    press(/^Equatorial sky/u);

    const picked = [
      ...screen
        .getByRole("dialog")
        .querySelectorAll<HTMLElement>(
          '[role="treeitem"][aria-selected="true"]',
        ),
    ].map(({ dataset: { value } }) => value);

    expect(picked).toStrictEqual(["constellation:orion"]);

    press(/^Lyra/u);

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBe("constellation:lyra");
    });
  });

  it.each([
    [true, false],
    [false, true],
  ])(
    "with lines %s, marks a figure as not drawn: %s",
    async (lines, marked) => {
      publishSkyfieldDetails({
        bodies: [],
        constellations: [
          {
            designation: "Lyr",
            edgeCount: 1,
            isZodiac: false,
            name: "Lyra",
            starCount: 1,
            stars: [
              {
                colorIndex: 0,
                declinationDegrees: 0,
                hipparcosNumber: 1,
                magnitude: 1,
                rightAscensionHours: 0,
              },
            ],
          },
        ],
        drawnConstellations: new Set(["lyra"]),
        drawnStars: new Set([1]),
        namedStars: [],
      });
      await renderStrips({ "skyfield.lines": lines });

      await openMenu();
      press(/^Constellations/u);
      press(/^Other/u);
      press(/^Northern sky/u);

      const row = within(screen.getByRole("dialog")).getByRole("treeitem", {
        name: /^Lyra/u,
      });

      expect(row.textContent.includes("Not drawn")).toBe(marked);
    },
  );

  it("says in the menu why a star the loaded sky lacks cannot be picked", async () => {
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set([677]),
      namedStars: [
        {
          declinationDegrees: -16.72,
          hipparcosNumber: 32_349,
          name: "Sirius",
          rightAscensionHours: 6.752,
        },
      ],
    });
    await renderStrips();

    await openMenu();
    press(/^Stars/u);

    expect(
      within(screen.getByRole("dialog")).getByRole("treeitem", {
        name: /^Sirius/u,
      }).textContent,
    ).toContain("Not drawn — check Stars in Settings.");
  });

  it.each([
    [[/^Whole sky/u], "sky:whole"],
    [[/^Bodies/u, /^Mars/u], "body:mars"],
    [[/^Signs/u, /^Leo/u], "sign:leo"],
    [
      [/^Constellations/u, /^Other/u, /^Northern sky/u, /^Lyra/u],
      "constellation:lyra",
    ],
    [[/^Stars/u, /^Sirius/u], "star:32349"],
    [[/^Aspects/u, /^Mars trine Venus/u], "aspect:trine:mars:venus"],
    [[/^Eclipses/u, /Lunar/u], "eclipse:lunar"],
    [[/^Seasons/u, /^Perihelion/u], "apsis:perihelion"],
  ])("writes the link value of the row at %s", async (path, value) => {
    publishSkyfieldAlmanac({
      ...EMPTY_SKYFIELD_ALMANAC,
      aspects: [
        {
          bodyASlug: "venus",
          bodyBSlug: "mars",
          bodySlugs: ["venus", "mars"],
          color: "#fff",
          eventId: "aspect",
          glyph: "△",
          group: "major",
          name: "Trine",
          slug: "trine",
        },
      ],
      bodies: ["mars", "venus"],
      eclipses: [
        {
          color: "#fff",
          eventId: "eclipse",
          glyph: "☾",
          kind: "lunar",
          name: "Total Lunar Eclipse",
        },
      ],
    });
    publishSkyfieldDetails({
      bodies: [
        {
          color: "#fff",
          declinationDegrees: 0,
          eclipticLongitudeDegrees: 0,
          glyph: "♂",
          name: "Mars",
          radius: 5,
          rightAscensionHours: 0,
          signDegrees: 4,
          signName: "Aries",
          slug: "mars",
        },
      ],
      constellations: [
        {
          designation: "Lyr",
          edgeCount: 1,
          isZodiac: false,
          name: "Lyra",
          starCount: 1,
          stars: [
            {
              colorIndex: 0,
              declinationDegrees: 0,
              hipparcosNumber: 1,
              magnitude: 1,
              rightAscensionHours: 0,
            },
          ],
        },
      ],
      drawnConstellations: new Set(["lyra"]),
      drawnStars: new Set([32_349]),
      namedStars: [
        {
          declinationDegrees: -16.72,
          hipparcosNumber: 32_349,
          name: "Sirius",
          rightAscensionHours: 6.752,
        },
      ],
    });
    const { getSearch } = await renderStrips();

    await openMenu();

    for (const name of path) {
      press(name);
    }

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBe(value);
    });
  });

  it("applies a zoom preset, with its menu left open", async () => {
    const { getSearch } = await renderStrips();

    fireEvent.click(screen.getByRole("button", { name: "Zoom" }));
    await screen.findByRole("dialog");
    press(/^Full sky/u);

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.vFov"])).toBeGreaterThan(90);
    });

    press(/^Default view/u);

    await waitFor(() => {
      expect(getSearch()["skyfield.vFov"]).toBeUndefined();
    });

    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("steps from the pose on screen while focused: a pan releases, a zoom keeps", async () => {
    const { getSearch } = await renderStrips({ "skyfield.focus": "body:mars" });

    act(() => {
      publishSkyfieldCameraPose({
        altitudeDegrees: 20.3,
        longitudeDegrees: 10.45,
        projection: "stereographic",
        zoom: 2,
      });
    });

    for (const value of ["Altitude 20°", "Longitude 10°", "Zoom 2×"]) {
      expect(screen.getByRole("button", { name: value })).toBeDefined();
    }

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));

    await waitFor(() => {
      expect(Number(getSearch()["skyfield.vFov"])).toBeLessThan(45);
    });

    expect(getSearch()["skyfield.focus"]).toBe("body:mars");

    fireEvent.click(screen.getByRole("button", { name: "Pan up" }));

    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBeUndefined();
    });

    // 20° on screen is a bottom of -25°, stepped up by 8% of the 45° shown
    expect(getSearch()["skyfield.altBottom"]).toBe(-21);
  });
});
