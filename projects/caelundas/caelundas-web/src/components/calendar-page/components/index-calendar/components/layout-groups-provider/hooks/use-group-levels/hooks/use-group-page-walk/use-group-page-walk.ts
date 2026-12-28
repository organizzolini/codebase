import { readCalendarEvents } from "../../../../../../../../../calendar-frame/events-api.utilities";
import { toOpenGroupCall } from "../../../../group-pages-api.utilities";
import { toCalendarEventsInput } from "../../calendar-events-api.utilities";
import { toGroupPages } from "../../use-group-levels.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";
import {
  applyExtraAnswers,
  buildExtraCalls,
} from "../use-open-group-reads/calendar-group-extras.utilities";

import type {
  BatchTarget,
  CalendarEventsCall,
  CalendarEventsRead,
  GroupNodeRead,
  GroupPageRead,
  GroupPagesOptions,
  OpenGroupCallQuery,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "../use-group-level-store/calendar-group-tree.types";
import type { UseGroupPageWalkResult } from "./use-group-page-walk.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Reads every level beneath some parents, and says which groups that opened.
 */
export function useGroupPageWalk(): UseGroupPageWalkResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findGroupPages, readOpened };
}

// 🔏 Private Functions

/** Attaches answered leaf events and returns the next expand-all frontier. */
function advanceExpandWave(
  frontier: readonly GroupPageRead[],
  answers: readonly CalendarEventsRead[],
  previous: Readonly<{
    eventSlots: readonly { index: number; parent: string }[];
    wave: {
      leafById: ReadonlyMap<string, GroupNodeRead>;
      pages: GroupPageRead[];
      query: GroupLevelsQuery;
      remaining: number;
    };
  }>,
): {
  events: BatchTarget[];
  leafById: Map<string, GroupNodeRead>;
  levels: BatchTarget[];
  pages: GroupPageRead[];
  query: GroupLevelsQuery;
  remaining: number;
} {
  previous.wave.pages.push(...frontier);

  for (const slot of previous.eventSlots) {
    const leaf = previous.wave.leafById.get(slot.parent);
    const answer = answers[slot.index];

    if (leaf && answer) {
      leaf.events = answer.eventPage;
    }
  }

  const levels: BatchTarget[] = [];
  const events: BatchTarget[] = [];
  const leafById = new Map<string, GroupNodeRead>();

  for (const page of frontier) {
    for (const node of page.nodes) {
      if (node.hasChildren) {
        levels.push({ page: 1, parent: node.id });
      } else {
        events.push({ page: 1, parent: node.id });
        leafById.set(node.id, node);
      }
    }
  }

  return {
    events,
    leafById,
    levels,
    pages: previous.wave.pages,
    query: previous.wave.query,
    remaining:
      levels.length + events.length > 0 ? previous.wave.remaining - 1 : 0,
  };
}

/**
 * Reads groups beneath each parent, opening `depth` levels through
 * `calendarEvents` reads, each level's together.
 */
async function findGroupPages(
  client: QueryClient,
  query: OpenGroupCallQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  let wave = initExpandWave(query, options);
  const bases = {
    current: toCalendarEventsInput(wave.query),
    leaf: toCalendarEventsInput({
      ...wave.query,
      extras: undefined,
      ...wave.query.leaf,
    }),
    previous: options.extras?.compareToPrevious
      ? toCalendarEventsInput({
          ...wave.query,
          previousPeriod: true,
        })
      : undefined,
  };

  while (wave.remaining > 0) {
    const plan = {
      calls: [] as CalendarEventsCall[],
      counts: [] as CalendarEventsCall[],
      eventSlots: [] as { index: number; parent: string }[],
      levelSlots: [] as {
        countFrom: number;
        countTo: number;
        currentIndex: number;
        parent: string;
        previousIndex?: number;
      }[],
    };

    for (const target of wave.levels) {
      const at = {
        countFrom: plan.counts.length,
        currentIndex: plan.calls.length,
      };

      plan.calls.push(
        toOpenGroupCall(
          {
            ...wave.query,
            base: bases.current,
            extras: options.extras,
            pagination: { page: target.page, size: options.page.size },
          },
          target.parent,
          plan.counts,
        ),
        ...(bases.previous
          ? [
              toOpenGroupCall(
                {
                  ...wave.query,
                  base: bases.previous,
                  pagination: { page: target.page, size: options.page.size },
                },
                target.parent,
              ),
            ]
          : []),
      );
      plan.levelSlots.push({
        ...at,
        countTo: plan.counts.length,
        parent: target.parent,
        ...(bases.previous ? { previousIndex: at.currentIndex + 1 } : {}),
      });
    }

    for (const target of wave.events) {
      plan.eventSlots.push({
        index:
          plan.calls.push(
            toOpenGroupCall(
              {
                ...wave.query,
                base: bases.leaf,
                isLeaf: true,
                pagination: { page: target.page, size: options.page.size },
              },
              target.parent,
            ),
          ) - 1,
        parent: target.parent,
      });
    }

    const answers = await readCalendarEvents(
      client,
      [...plan.calls, ...plan.counts],
      options.signal,
    );
    const levels = toGroupPages(answers, plan.levelSlots, wave.query);
    const extraBatch = buildExtraCalls(
      { extras: options.extras, levels },
      {
        answers: answers.slice(plan.calls.length),
        calls: plan.counts,
        slots: plan.levelSlots,
      },
    );

    applyExtraAnswers(
      extraBatch,
      await readCalendarEvents(client, extraBatch.calls, options.signal),
    );
    wave = advanceExpandWave(levels, answers, {
      eventSlots: plan.eventSlots,
      wave,
    });
  }

  return wave.pages;
}

/** Initializes the first expand-all frontier and normalized query. */
function initExpandWave(
  query: OpenGroupCallQuery,
  options: GroupPagesOptions,
): {
  events: BatchTarget[];
  leafById: Map<string, GroupNodeRead>;
  levels: BatchTarget[];
  pages: GroupPageRead[];
  query: GroupLevelsQuery;
  remaining: number;
} {
  const levels: BatchTarget[] = [];

  for (const parent of options.parents.length === 0
    ? [TOP_LEVEL]
    : options.parents) {
    levels.push({ page: options.page.page, parent });
  }

  return {
    events: [],
    leafById: new Map(),
    levels,
    pages: [],
    query: {
      ...query,
      extras: options.extras,
      page: options.page.page,
      pageSize: options.page.size,
    },
    remaining: options.depth,
  };
}

/** The ids of groups a read opened: those that arrived with their next level or events. */
function readOpened(pages: readonly GroupPageRead[]): string[] {
  const opened = new Set<string>();

  for (const read of pages) {
    opened.add(read.parent);

    for (const node of read.nodes) {
      if (node.events !== null) {
        opened.add(node.id);
      }
    }
  }

  opened.delete(TOP_LEVEL);

  return [...opened];
}
