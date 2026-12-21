import { useMemo } from "react";

import type { UseTitleNumeralsResult } from "./use-title-numerals.types";

// 🧩 Hook

/**
 * Reads the numerals that end a text title.
 */
export function useTitleNumerals(): UseTitleNumeralsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The value of one numeral token, Arabic or Roman. */
    const numeralValue = (token: string): null | number => {
      if (/^\d{1,6}$/u.test(token)) {
        return Number(token);
      }
      const capitals = token.toUpperCase();
      const titleCase = `${capitals.slice(0, 1)}${token.slice(1).toLowerCase()}`;
      return token === capitals || token === titleCase
        ? romanValue(capitals)
        : null;
    };
    /** The value of a Roman numeral in capitals, or null. */
    const romanValue = (token: string): null | number => {
      if (
        !/^M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/u.test(
          token,
        )
      ) {
        return null;
      }
      const values: Record<string, number> = {
        C: 100,
        D: 500,
        I: 1,
        L: 50,
        M: 1000,
        V: 5,
        X: 10,
      };
      let total = 0;
      for (let index = 0; index < token.length; index += 1) {
        const value = values[token.charAt(index)] ?? 0;
        const next = values[token.charAt(index + 1)] ?? 0;
        total += value < next ? -value : value;
      }
      return total === 0 ? null : total;
    };
    /** The values of the numerals that end a title, in order. */
    const trailingNumerals = (tokens: readonly string[]): number[] => {
      const values: number[] = [];
      for (let index = tokens.length - 1; index >= 0; index -= 1) {
        const value = numeralValue(tokens[index] ?? "");
        if (value === null) {
          break;
        }
        values.unshift(value);
      }
      return values;
    };

    return { trailingNumerals };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
