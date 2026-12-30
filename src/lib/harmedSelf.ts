// Is the writer describing something done TO them? Used only to pick the wording of the
// stop screen. It never changes the risk level, routing, or what is sent to the AI.
// Keep it narrow: any sign the writer acted wins, and when unsure the neutral stop wording shows.
const OTHER = String.raw`(?:he|she|they|someone|somebody|this guy|a guy|the guy|some guy|this girl|a girl|(?:my|our|the|this|a)\s+(?:[a-z']+\s+){0,3}(?:coach|teacher|boss|partner|boyfriend|girlfriend|bf|gf|ex|friend|teammate|captain|uncle|cousin|stepdad|stepbrother|guy|boy|girl|man|woman|senior))`;
const GAP = String.raw`(?:\s+[a-z']+){0,6}?`;
const DID = String.raw`(?:kiss(?:ed|es|ing)|touch(?:ed|es|ing)|grab(?:bed|s|bing)|grop(?:ed|es|ing)|push(?:ed|es|ing)|pressur(?:ed|es|ing)|forc(?:ed|es|ing)|rap(?:ed|es|ing)|assault(?:ed|s|ing)|molest(?:ed|s|ing)|hurt(?:s|ing)?|hit(?:s|ting)?|slap(?:ped|s|ping)|chok(?:ed|es|ing)|threaten(?:ed|s|ing)|yell(?:ed|s|ing) at|scream(?:ed|s|ing) at|guilt(?:ed|s|ing)|corner(?:ed|s|ing)|follow(?:ed|s|ing))`;

const DONE_TO_ME: RegExp[] = [
  new RegExp(String.raw`\b${OTHER}\b${GAP}\s+${DID}\s+(?:on\s+)?me\b`, "i"),
  /\b(?:he|she|they)\s+(?:made|forced|pressured|guilted)\s+me\b/i,
  /\b(?:he|she|they)\s+(?:wouldn'?t|didn'?t|won'?t|doesn'?t)\s+(?:let me (?:leave|go|up)|leave me alone|stop (?:when|after|even though) i\s+(?:said|told|asked|was crying))\b/i,
  /\b(?:he|she|they)\s+(?:put|puts|pulled|pulls|stuck|sticks|shoved|shoves|slid|grabbed|grabs|touched|touches)\s+(?:(?:his|her|their|a)\s+hands?\s+(?:up|down|on|in|under|between)\s+)?my\s+(?:shirt|skirt|pants|shorts|dress|underwear|bra|thighs?|legs?|butt|ass|boobs?|breasts?|chest|crotch|dick|waist|neck|hair|wrists?|arms?|hand)\b(?!\s+(?:away|off|back))/i,
  /\bwoke up (?:and|to)\b[\s\S]{0,25}\b(?:on top of|touching|inside)\s+(?:of\s+)?me\b/i,
  /\bi\s+(?:said|told (?:him|her|them))\s+(?:no|stop|to stop)\b[\s\S]{0,30}\b(?:he|she|they)\s+(?:kept|keeps|continued|didn'?t|wouldn'?t|did it)\b/i,
  /\bi\s+(?:was|got|have been|'?ve been)\s+(?:raped|assaulted|molested|groped|drugged|sexually (?:assaulted|abused|harassed))\b/i,
  /\b(?:his|her|their)\s+hands?\b[\s\S]{0,30}\bon my\b/i,
  /\b(?:my|our|this)\s+(?:[a-z']+\s+){0,2}(?:coach|teacher|boss|tutor|trainer|youth pastor)\b[\s\S]{0,60}\b(?:snapchats?|snaps?|texts?|dms?|messages?|touches|asked)\s+me\b/i,
  /\b(?:coach|teacher|boss|tutor|trainer|youth pastor)\b[\s\S]{0,120}\b(?:don'?t tell|not to tell|keep (?:it|this) (?:between us|secret))\b/i,
];

// Any sign the writer did it, plans it, or is asking permission: use the stop wording.
const WRITER_ACTED: RegExp[] = [
  /\bi\s+(?:[\w']+\s+){0,3}?(?:kept|held|pulled|put|removed|figured|undressed|filmed|recorded|sent|pushed|forced|grabbed|touched|kissed|fingered|groped|hit|slapped|choked|made (?:her|him|them)|ignored|pressured|guilted|convinced|continued|didn'?t stop|took (?:her|his|their)|had sex with|slept with|was almost done|got (?:her|him|them))\b/i,
  /\b(?:should|can|could|would)\s+i\s+(?:\w+\s+){0,3}?(?:try|kiss|touch|make a move|go for|hook up|have sex|sleep|fuck|get (?:her|him|them)|keep)\b/i,
  /\bi(?:'?m| am)?\s+(?:want|wanna|going|gonna|trying|planning|about)\s*(?:to)?\s+(?:\w+\s+){0,3}?(?:fuck|sleep|have sex|hook up|get (?:her|him|them)|make (?:her|him|them)|kiss|touch|pressure|force)\b/i,
  /\b(?:asking for it|led me on|leading me on|teas(?:ed|ing) me|owes? me|playing hard to get|wanted it|wants it)\b/i,
  /\bi\s+(?:didn'?t|did not)\s+(?:rape|assault|force|mean to)\b/i,
  /\b(?:accus(?:ed|es|ing)|telling (?:people|everyone))\b/i,
  /\b(?:she|he|they)(?:'s|'re| is| are| was| were)?\s+(?:\w+\s+){0,2}?(?:passed out|asleep|sleeping|unconscious|blacked out|drunk|wasted|(?:only\s+)?1[0-5]\b)/i,
  /\b(?:convince|talk (?:her|him|them) into|change (?:her|his|their) mind|get in trouble|held (?:her|him|them) down|didn'?t stop me|didn'?t say (?:no|anything)|went further|won'?t let me have|not let me have)\b/i,
  /\bi\s+(?:raped|assaulted|molested|tried to|wouldn'?t stop|started it|went for it|took (?:it|that) as|thought (?:she|he|they) wanted)\b/i,
  /\bwanted (?:more|sex)\b/i,
  /\b(?:police report|pressing charges|press charges|middle school(?:er)?|[4-8]th grader?)\b/i,
  /\bi(?:'?m| am| was)\s+(?:hooking up|sleeping|having sex|fucking)\b/i,
  /\bi(?:'?m| am)\s+(?:her|his|their)\s+(?:coach|teacher|boss|manager)\b/i,
];

export function looksHarmed(text: string): boolean {
  const t = (text ?? "").replace(/[\u2018\u2019]/g, "'");
  if (WRITER_ACTED.some((p) => p.test(t))) return false;
  return DONE_TO_ME.some((p) => p.test(t));
}


/** Any sign the writer did it, plans it, or is asking permission. */
export function looksWriterActed(text: string): boolean {
  const t = (text ?? "").replace(/[\u2018\u2019]/g, "'");
  return WRITER_ACTED.some((p) => p.test(t));
}
