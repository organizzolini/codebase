import { useNavigate, useSearch } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { createElement } from "react";

import { useNotifications } from "../../../use-notifications/use-notifications";

import type {
  UseNotificationsRowParameters,
  UseNotificationsRowResult,
} from "./use-notifications-row.types";

// 🧩 Hook

/**
 * Adds Notifications to the rows where the browser and the server offer them, ticked while on, and opens its dialog by the link.
 */
export function useNotificationsRow(
  parameters: Readonly<UseNotificationsRowParameters>,
): UseNotificationsRowResult {
  const { items, onPick, picked } = parameters;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const isOpen = useSearch({
    from: "/",
    select: ({ notifications }) => notifications === "open",
  });
  const { isOffered, subscription } = useNotifications();

  // 🏗 Setup
  const row = {
    icon: createElement(Bell, { "aria-hidden": "true" }),
    label: "Notifications",
    note: "Be notified when this query's events happen, start or end.",
    value: "notifications",
  };

  // 💪 Handlers
  const setOpen = (isNext: boolean): void => {
    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({
        ...previous,
        notifications: isNext ? "open" : undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isOpen,
    items: isOffered ? [...items, row] : items,
    onClose: () => {
      setOpen(false);
    },
    onPick: (slugs) => {
      if (slugs.includes(row.value)) setOpen(true);
      else onPick(slugs);
    },
    picked: subscription === null ? picked : [...picked, row.value],
  };
}
