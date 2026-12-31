import { onTestFinished, vi } from "vitest";

import type {
  ApplicationContexts,
  ContextFactory,
} from "./application-contexts.types";

// 🌎 Public Functions

/**
 * Counts the contexts the running test boots through its own `NestFactory`
 * and closes, for code that must close each one it opens.
 */
export function countApplicationContexts<Boot extends unknown[]>(
  factory: ContextFactory<Boot>,
): ApplicationContexts {
  const create = factory.createApplicationContext.bind(factory);
  const closes = vi.fn<() => void>();
  const opens = vi.fn<() => void>();
  const boots = vi
    .spyOn(factory, "createApplicationContext")
    .mockImplementation(async (...boot) => {
      const context = await create(...boot);
      const close = context.close.bind(context);

      opens();
      vi.spyOn(context, "close").mockImplementation(async () => {
        closes();
        await close();
      });

      return context;
    });

  onTestFinished(() => {
    boots.mockRestore();
  });

  return {
    closed: () => closes.mock.calls.length,
    opened: () => opens.mock.calls.length,
  };
}

// 🔏 Private Functions
