import { attempt } from "@/utils/failure";

type TrackEventProperties = Record<
  string,
  string | number | boolean | undefined
>;

/**
 * Sends a Pendo Track Event through the Pendo agent when it is loaded on the page, and does
 * nothing when it is not. The agent attaches the visitor and the account itself, and a failure
 * inside it never reaches the caller, since analytics must not break the action it records.
 */
export function trackEvent(
  name: string,
  properties: TrackEventProperties = {},
): void {
  attempt(() => window.pendo?.track(name, properties));
}
