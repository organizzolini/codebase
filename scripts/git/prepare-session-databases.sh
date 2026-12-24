#!/bin/bash
#
# sessionStart hook: prepares a cloud session's databases.
#
#   - Does nothing unless CLAUDE_CODE_REMOTE is `true`
#   - Writes the read-only kubeconfig and exports KUBECONFIG
#   - Starts Postgres detached, installs nothing, and always exits 0

[[ "${CLAUDE_CODE_REMOTE:-}" == "true" ]] || exit 0

cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 0

MAIN=(node --import @swc-node/register/esm-register installation/src/installation.main.ts)
LOG_FILE="${HOME}/.local/state/local-services.log"
SEED="run \`nx run <project>-db:seed\`"
BEFORE="Before testing an API route or taking a screenshot"

MISSING=()
# pnpm writes this file last, so without it no install ever finished.
[[ -f node_modules/.modules.yaml ]] || MISSING+=("node_modules")
command -v docker >/dev/null || MISSING+=("Docker")

# ☸️ Kubeconfig

WARNING=""
if [[ -z "${CLUSTER_READER_KUBECONFIG:-}" ]]; then
	# Without the variable the command would ask linode-cli, so it never runs.
	WARNING="CLUSTER_READER_KUBECONFIG is not set, so production data cannot be loaded. Ask the user to add it to the cloud environment."
elif [[ -f node_modules/.modules.yaml ]]; then
	# Bounded well inside the hook's 15 seconds.
	OUTPUT="$(NODE_OPTIONS='' timeout -k 1 8 "${MAIN[@]}" kubeconfig 2>/dev/null)"
	if [[ "${OUTPUT}" != *"✅"* ]]; then
		# Only the command's warning lines, which never quote the value.
		WARNING="$(grep '^⚠️' <<<"${OUTPUT}")" ||
			WARNING="⚠️  The kubeconfig was not written; run \`nx run installation:start:kubeconfig\` to see why."
	elif [[ -n "${CLAUDE_ENV_FILE:-}" ]]; then
		# A resumed or cleared session runs this again.
		EXPORT="$(printf 'export KUBECONFIG=%q' "${PWD}/.kube/config")"
		grep -qxF "${EXPORT}" "${CLAUDE_ENV_FILE}" 2>/dev/null ||
			printf '%s\n' "${EXPORT}" >>"${CLAUDE_ENV_FILE}"
	fi
fi

# 🐘 Postgres

if [[ ${#MISSING[@]} -eq 0 ]] &&
	! { mkdir -p "$(dirname "${LOG_FILE}")" && true >>"${LOG_FILE}"; } 2>/dev/null; then
	CONTEXT="🐘 Postgres was not started, because its log ${LOG_FILE} cannot be written. ${BEFORE}, fix that, then ${SEED}."
elif [[ ${#MISSING[@]} -eq 0 ]]; then
	# Detached, because building the image can take an hour.
	NODE_OPTIONS='' setsid nohup "${MAIN[@]}" local-services >>"${LOG_FILE}" 2>&1 </dev/null &
	CONTEXT="🐘 Postgres is starting in the background, and its databases may be empty. ${BEFORE}, ${SEED}. It waits for Postgres, which can take up to an hour while its image builds, longer than a command may run, so run it in the background. It then migrates, and loads production data for caelundas (this month's events; pass \`-- --limit start=<date> --limit end=<date>\` for others) and enumerrans (numbers up to 10000; pass \`-- --limit maximum=<number>\` for another bound). If it fails, ${LOG_FILE} says why."
else
	NAMES="${MISSING[*]}"
	CONTEXT="🐘 Postgres was not started, because ${NAMES// / and } is missing. ${BEFORE}, fix that (\`pnpm install\` provides node_modules), then ${SEED}."
fi

# 📋 Context

printf '%s' "${CONTEXT}${WARNING:+
${WARNING}}" | bash scripts/git/emit-session-hook-context.sh "bash scripts/git/prepare-session-databases.sh"

exit 0
