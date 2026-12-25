import { screen, within } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import {
  serveGraphqlApi,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { enumerransApi } from "../../../testing/api/enumerrans-api";
import { renderNumbersRoute } from "../../../testing/render-route";
import {
  NumberAttributesDocument,
  NumberDocument,
} from "../../graphql/generated/operations";
import { getRouter } from "../../router";

import { Route } from "./$value";

describe("$value", () => {
  it("renders its page", async () => {
    // The route's own pattern names no number, so its page is not found; the page of 12 is asserted below.
    await renderRoute(getRouter(), "/numbers/$value");

    await expect(
      screen.findByRole("heading", { level: 1, name: "Not found" }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/numbers/$value");
  });

  it("titles the document with the number", async () => {
    const { router } = await renderNumbersRoute("/numbers/12");

    expect(
      router.state.matches.flatMap(({ meta }) => meta ?? []),
    ).toContainEqual({ title: "Number 12" });
  });

  it("shows the fields with their notes, the tags, the divisors and the aliquot sequence of 12", async () => {
    await renderNumbersRoute("/numbers/12");

    await expect(
      screen.findByRole("heading", { level: 1, name: "Number 12" }),
    ).resolves.toBeDefined();

    const fields = await screen.findByRole("region", { name: "Fields" });

    expect(
      within(fields)
        .getAllByRole("term")
        .map((term) => term.textContent),
    ).toStrictEqual([
      "Digit sum",
      "Divisor count",
      "Divisor sum",
      "Aliquot sum",
      "Repetend length",
    ]);
    expect(
      within(fields)
        .getAllByRole("definition")
        .map((definition) => definition.firstElementChild?.textContent),
    ).toStrictEqual(["3", "6", "28", "16", "—"]);
    expect(within(fields).getByText("The sum of its digits.")).toBeDefined();
    expect(within(fields).getByText("How many divisors it has.")).toBeDefined();

    const tags = screen.getByRole("region", { name: "Tags" });

    expect(within(tags).getByText("Composite")).toBeDefined();
    expect(within(tags).getByText("Abundant")).toBeDefined();
    expect(
      within(screen.getByRole("region", { name: "Divisors" }))
        .getAllByRole("link")
        .map((divisor) => divisor.textContent),
    ).toStrictEqual(["1", "2", "3", "4", "6", "12"]);

    const terms = screen.getByRole("list", { name: "aliquot terms" });

    expect(
      within(terms)
        .getAllByRole("listitem")
        .map((term) => term.textContent),
    ).toStrictEqual(["12", "16", "15", "9", "4", "3", "1"]);
    expect(screen.getByText("No stored next term")).toBeDefined();
  });

  it("marks the last term of a sequence that leaves the stored range", async () => {
    await renderNumbersRoute("/numbers/138");

    const terms = await screen.findByRole("list", { name: "aliquot terms" });
    const items = within(terms).getAllByRole("listitem");

    expect(items.map((item) => item.textContent)).toStrictEqual([
      "138",
      "150",
      "222",
      "234",
      "312",
      "528",
      "960",
      "2088",
      "3762",
      "5598",
      "6570",
      "10746 Beyond the stored range",
    ]);
    expect(screen.getByText("Leaves the stored range")).toBeDefined();
  });

  it("links the partner 284 of 220 to its page, and names a tag the catalog lacks by its slug", async () => {
    await renderNumbersRoute("/numbers/220");

    const partners = await screen.findByRole("region", { name: "Partners" });

    expect(
      within(partners).getByRole("link", { name: "284" }).getAttribute("href"),
    ).toBe("/numbers/284");
    expect(
      within(screen.getByRole("region", { name: "Tags" })).getByText(
        "amicable",
      ),
    ).toBeDefined();
  });

  it.each(["0", "-5", "1000001", "1.5", "abc"])(
    "shows not-found for %s, without asking the API",
    async (value) => {
      const { api } = await renderNumbersRoute(`/numbers/${value}`);

      await expect(
        screen.findByRole("heading", { name: "Not found" }),
      ).resolves.toBeDefined();
      expect(
        screen.getByText("Only the numbers from 1 to 1,000,000 have pages."),
      ).toBeDefined();
      await settleGraphqlMockServer();
      expect(api.numberRequests).toHaveLength(0);
    },
  );

  it("shows not-found when the API does not know an in-range number", async () => {
    await renderNumbersRoute("/numbers/9999", (api) => {
      api.failNumber("No number is 9999.", "NOT_FOUND");
    });

    await expect(
      screen.findByText("The number 9,999 is not in the database."),
    ).resolves.toBeDefined();
    expect(
      screen.queryByText("Only the numbers from 1 to 1,000,000 have pages."),
    ).toBeNull();
  });

  it("opens while the counted attributes cannot be read, since it never asks for them", async () => {
    const { api } = await renderNumbersRoute("/numbers/12", (served) => {
      served.failAttributes("No analytical engine.", "INTERNAL_SERVER_ERROR");
    });

    await expect(
      screen.findByRole("region", { name: "Fields" }),
    ).resolves.toBeDefined();
    await settleGraphqlMockServer();
    expect(api.attributeRequests).toBe(0);
  });

  it("shows attributes the API does not know as the error, not as a missing number", async () => {
    await renderNumbersRoute("/numbers/12", () => {
      serveGraphqlApi(
        enumerransApi.query(NumberAttributesDocument, () =>
          HttpResponse.json({
            errors: [
              {
                extensions: { code: "NOT_FOUND" },
                message: "No attributes are served.",
              },
            ],
          }),
        ),
      );
    });

    await expect(
      screen.findByText("No attributes are served."),
    ).resolves.toBeDefined();
    expect(
      screen.queryByText("Only the numbers from 1 to 1,000,000 have pages."),
    ).toBeNull();
  });

  it("shows the error when the number could not be reached", async () => {
    await renderNumbersRoute("/numbers/12", () => {
      serveGraphqlApi(
        enumerransApi.query(NumberDocument, () => HttpResponse.error()),
      );
    });

    await expect(
      screen.findByText("The numbers could not be read"),
    ).resolves.toBeDefined();
  });
});
