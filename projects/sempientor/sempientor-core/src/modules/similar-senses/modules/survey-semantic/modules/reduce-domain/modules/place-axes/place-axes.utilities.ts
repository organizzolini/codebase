import { ProbeExpressionError } from "../probe-points/probe-points.constants";
import { parseProbeExpression } from "../probe-points/probe-points.utilities";

import type { AxisInput } from "../../reduce-domain.types";

// 🌎 Public Functions

/** Reads `name=positive vs negative`, each pole a probe expression. */
export function parseAxis(text: string): AxisInput {
  const equals = text.indexOf("=");
  const tokens = text
    .slice(equals + 1)
    .trim()
    .split(/\s+/);
  const split = tokens.indexOf("vs");

  if (equals < 1 || split === -1) {
    throw new ProbeExpressionError(
      `"${text}" is not name=positive vs negative`,
    );
  }

  return {
    name: text.slice(0, equals),
    negative: parseProbeExpression(tokens.slice(split + 1)),
    positive: parseProbeExpression(tokens.slice(0, split)),
  };
}

// 🔏 Private Functions
