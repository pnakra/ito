/**
 * Region-aware crisis resources. Canada is detected only from the browser
 * time zone; nothing is fetched, stored or sent. Defaults to US resources.
 */
export const CANADIAN_TIME_ZONES = new Set([
  "America/Toronto", "America/Vancouver", "America/Edmonton", "America/Winnipeg",
  "America/Halifax", "America/St_Johns", "America/Regina", "America/Moncton",
  "America/Whitehorse", "America/Yellowknife", "America/Iqaluit", "America/Glace_Bay",
  "America/Goose_Bay", "America/Swift_Current", "America/Dawson_Creek", "America/Fort_Nelson",
  "America/Inuvik", "America/Rankin_Inlet", "America/Resolute", "America/Cambridge_Bay",
  "America/Atikokan", "America/Blanc-Sablon", "America/Creston", "America/Dawson",
]);

export type CrisisRegion = { country: "us" | "ca"; alberta: boolean };

export function detectRegion(timeZone?: string): CrisisRegion {
  let tz = timeZone;
  if (tz === undefined) {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { tz = ""; }
  }
  if (tz && CANADIAN_TIME_ZONES.has(tz)) return { country: "ca", alberta: tz === "America/Edmonton" };
  return { country: "us", alberta: false };
}

export const KIDS_HELP_PHONE = {
  name: "Kids Help Phone",
  callDisplay: "1-800-668-6868",
  tel: "tel:18006686868",
  textDisplay: "text CONNECT to 686868",
  sms: "sms:686868",
  url: "https://kidshelpphone.ca",
  desc: "For teens and young people, 24/7.",
};
export const ALBERTA_ONE_LINE = {
  name: "One Line for Sexual Violence",
  display: "1-866-403-8000",
  tel: "tel:18664038000",
  sentence: "In Alberta: One Line for Sexual Violence, call or text 1-866-403-8000 (9am to 9pm daily).",
};
export const PROVINCE_LINES = {
  label: "Find a sexual violence line in your province",
  url: "https://www.canada.ca/en/women-gender-equality/gender-based-violence/crisis-lines.html",
};
export const RAINN = { name: "RAINN", display: "1-800-656-4673", tel: "tel:18006564673", url: "https://www.rainn.org" };
export const CRISIS_TEXT_LINE = { name: "Crisis Text Line", display: "Text HOME to 741741", sms: "sms:741741?body=HOME", url: "https://crisistextline.org" };

/** Plain-text "who can talk it through" line for copy, e.g. "RAINN at 1-800-656-4673". */
export function sexualViolenceSupportText(r: CrisisRegion = detectRegion()): string {
  if (r.country === "us") return `RAINN at ${RAINN.display}`;
  if (r.alberta) return `the Alberta One Line at ${ALBERTA_ONE_LINE.display}, or Kids Help Phone at ${KIDS_HELP_PHONE.callDisplay}`;
  return `Kids Help Phone at ${KIDS_HELP_PHONE.callDisplay}`;
}

/** Short name only, e.g. "RAINN" or "Kids Help Phone". */
export function sexualViolenceSupportName(r: CrisisRegion = detectRegion()): string {
  if (r.country === "us") return "RAINN";
  return r.alberta ? "the Alberta One Line or Kids Help Phone" : "Kids Help Phone";
}

/** Text line copy, e.g. "text HOME to 741741". */
export function textLineText(r: CrisisRegion = detectRegion()): string {
  return r.country === "ca" ? `Kids Help Phone: ${KIDS_HELP_PHONE.textDisplay}` : `Crisis Text Line: text HOME to 741741`;
}
