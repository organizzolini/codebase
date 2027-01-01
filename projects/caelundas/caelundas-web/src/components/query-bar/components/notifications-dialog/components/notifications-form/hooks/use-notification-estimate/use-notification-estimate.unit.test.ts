import { renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import {
  caelundasApi,
  serveCaelundasApi,
} from "../../../../../../../../../testing/api/caelundas-api";
import { serveNotificationsApi } from "../../../../../../../../../testing/api/notifications-api";
import { createQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import { NotificationEstimateDocument } from "../../../../../../../../graphql/generated/operations";

import { useNotificationEstimate } from "./use-notification-estimate";

import type { UseNotificationEstimateParameters } from "./use-notification-estimate.types";

const PARAMETERS: UseNotificationEstimateParameters = {
  filtering: { root: { and: [] } },
  moments: ["START"],
};

function readEstimate(
  parameters: UseNotificationEstimateParameters = PARAMETERS,
): () => string | undefined {
  const { result } = renderHook(() => useNotificationEstimate(parameters), {
    wrapper: createQueryWrapper(),
  });

  return () => result.current.estimate;
}

describe(useNotificationEstimate, () => {
  it("returns its result", () => {
    serveNotificationsApi();
    const { result } = renderHook(() => useNotificationEstimate(PARAMETERS), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      estimate: "Counting the notifications to expect…",
    });
  });

  it.each([
    [1, "About 1 notification in the first 30 days."],
    [1200, "About 1,200 notifications in the first 30 days."],
  ])("counts %s", async (estimate, text) => {
    serveNotificationsApi({ estimate });
    const read = readEstimate();

    expect(read()).toBe("Counting the notifications to expect…");
    await waitFor(() => {
      expect(read()).toBe(text);
    });
  });

  it("counts nothing with no query or no moment", () => {
    expect(readEstimate({ ...PARAMETERS, moments: [] })()).toBeUndefined();
    expect(
      readEstimate({ ...PARAMETERS, filtering: undefined })(),
    ).toBeUndefined();
  });

  it("says when it could not count", async () => {
    serveCaelundasApi(
      caelundasApi.query(NotificationEstimateDocument, () =>
        HttpResponse.json({ errors: [{ message: "Refused." }] }),
      ),
    );
    const read = readEstimate();

    await waitFor(() => {
      expect(read()).toBe("The notifications to expect could not be counted.");
    });
  });
});
