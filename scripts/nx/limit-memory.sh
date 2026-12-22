#!/bin/bash
#
# Caps the memory one local check may use, so several agents fit on one machine.
#
#   - As a sessionStart hook, appends the limits to CLAUDE_ENV_FILE
#   - With `env`, prints them for run-queued.sh to evaluate
#   - Prints nothing in CI, which sets its own parallelism

[[ -n "${CI:-}" ]] && exit 0

# 🧮 Limits

HEAP_MEGABYTES=4096
WORKERS=2

# A smaller limit already set with `=` stays; other Node options are kept.
node_options=""
for option in ${NODE_OPTIONS:-}; do
	if [[ "${option}" =~ ^--max[-_]old[-_]space[-_]size=([0-9]+)$ ]]; then
		if [[ "${BASH_REMATCH[1]}" -lt "${HEAP_MEGABYTES}" ]]; then
			HEAP_MEGABYTES="${BASH_REMATCH[1]}"
		fi
	else
		node_options="${node_options}${option} "
	fi
done

# 📋 Output

# TypeScript 7 is a Go program; GOMEMLIMIT is its soft limit, not a hard cap.
print_limits() {
	printf 'export NODE_OPTIONS=%q\n' "${node_options}--max-old-space-size=${HEAP_MEGABYTES}"
	printf 'export GOMEMLIMIT=%q\n' "${GOMEMLIMIT:-${HEAP_MEGABYTES}MiB}"
	printf 'export ESLINT_MAX_WORKERS=%q\n' "${ESLINT_MAX_WORKERS:-${WORKERS}}"
	printf 'export VITEST_MAX_WORKERS=%q\n' "${VITEST_MAX_WORKERS:-${WORKERS}}"
}

if [[ "${1:-}" == "env" ]]; then
	print_limits
elif [[ -n "${CLAUDE_ENV_FILE:-}" ]]; then
	print_limits >>"${CLAUDE_ENV_FILE}"
fi

exit 0
