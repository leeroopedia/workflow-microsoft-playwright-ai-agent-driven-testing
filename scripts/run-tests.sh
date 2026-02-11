#!/usr/bin/env bash
#
# Run AI agent-driven Playwright tests.
#
# Usage:
#   ./scripts/run-tests.sh                     # Run all tests
#   ./scripts/run-tests.sh --headed            # Run with visible browser
#   ./scripts/run-tests.sh --suite perform     # Run only perform tests
#   ./scripts/run-tests.sh --suite expect      # Run only expect tests
#   ./scripts/run-tests.sh --suite extract     # Run only extract tests
#   ./scripts/run-tests.sh --run-agents all    # Force LLM calls (no cache)
#   ./scripts/run-tests.sh --run-agents none   # Cache only, no LLM calls
#

set -euo pipefail

SUITE=""
HEADED=""
RUN_AGENTS=""
EXTRA_ARGS=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --suite)
      SUITE="$2"
      shift 2
      ;;
    --headed)
      HEADED="--headed"
      shift
      ;;
    --run-agents)
      RUN_AGENTS="--run-agents $2"
      shift 2
      ;;
    *)
      EXTRA_ARGS+=("$1")
      shift
      ;;
  esac
done

# Verify API key is set
if [[ -z "${ANTHROPIC_API_KEY:-}" && -z "${OPENAI_API_KEY:-}" && -z "${GOOGLE_API_KEY:-}" ]]; then
  echo "Error: No LLM API key found."
  echo "Set one of: ANTHROPIC_API_KEY, OPENAI_API_KEY, or GOOGLE_API_KEY"
  exit 1
fi

# Build test path
TEST_PATH=""
if [[ -n "$SUITE" ]]; then
  TEST_PATH="tests/${SUITE}/"
fi

echo "Running AI agent-driven tests..."
echo "  Suite: ${SUITE:-all}"
echo "  Provider: ${AGENT_PROVIDER:-auto-detect}"
echo ""

# shellcheck disable=SC2086
npx playwright test ${TEST_PATH} ${HEADED} ${RUN_AGENTS} "${EXTRA_ARGS[@]+"${EXTRA_ARGS[@]}"}"
