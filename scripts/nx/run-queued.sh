#!/bin/bash
#
# Runs a heavy command in a machine-wide queue, with its memory capped.
#
# Usage: run-queued.sh <command> [arguments...]
#
#   UNLIMITED_MEMORY=true  Lifts the worker caps and allows 8 GB heaps; it still queues.
#
# Without `sem` (GNU parallel), or in CI, the command runs at once.

set -euo pipefail

if [[ $# -eq 0 ]]; then
	echo "run-queued: name a command to run" >&2
	exit 2
fi

[[ -n "${CI:-}" ]] && exec "$@"

# 🧮 Memory

if [[ "${UNLIMITED_MEMORY:-}" == "true" ]]; then
	unset ESLINT_MAX_WORKERS GOMEMLIMIT VITEST_MAX_WORKERS
	export NODE_OPTIONS="${NODE_OPTIONS:-} --max-old-space-size=8192"
else
	eval "$("$(dirname "${BASH_SOURCE[0]}")/limit-memory.sh" env)"
fi

# 🚦 Queue

# One run holds at most two tasks of two workers with a 4 GB heap each. Linux
# reports about 1 GB less than a machine has, so one is added back.
GIGABYTES_PER_RUN=16

if [[ -r /proc/meminfo ]]; then
	memory_gigabytes="$(awk '/^MemTotal:/ { printf "%.0f", $2 / 1048576 }' /proc/meminfo)"
else
	memory_gigabytes="$(($(sysctl -n hw.memsize) / 1073741824))"
fi

slots=$(((memory_gigabytes + 1) / GIGABYTES_PER_RUN))
[[ "${slots}" -lt 1 ]] && slots=1

command -v sem &>/dev/null || exec "$@"
exec sem --will-cite --quote --id codebase-nx --jobs "${slots}" --fg "$@"
