// React Router's index counts entries made within the app, unlike history.length.
export function backDestination(historyState: unknown, fallback = "/check-in"): -1 | string {
  if (
    typeof historyState === "object" &&
    historyState !== null &&
    "idx" in historyState &&
    typeof historyState.idx === "number" &&
    historyState.idx > 0
  ) {
    return -1;
  }
  return fallback;
}