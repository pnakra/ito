import type { RiskLevel } from "@/types/risk";

export interface DecisionState {
  orientation: string | null;
  consentSignal: string | null;
  contextFactors: string[];
  momentum: string | null;
  additionalContext: string;
}

export interface RiskClassification {
  level: RiskLevel;
  stopMessage: string;
  reasoning: string;
  flaggedWords?: string[];
  isCrisis?: boolean;
}

// Language patterns that indicate concerning attitudes or harmful framing.
// Split into two groups:
// - ESCALATING: these trigger immediate risk level changes (force, incapacitation, reported violations)
// - CONTEXTUAL: these are detected and passed silently to the AI as context, but do NOT escalate risk on their own
// This is a FAST first-pass — AI-powered detection catches nuanced patterns on top of this.

const FLAG_WORDS: { pattern: RegExp; category: string; severity: "red" | "yellow"; escalates: boolean }[] = [
  // === IMMEDIATE RED FLAG — escalating (non-consensual indicators) ===
  { pattern: /\bshe\s*(was\s*)?asking\s*for\s*it\b/i, category: "victim blaming", severity: "red", escalates: true },
  // Crying during/after sex — strong signal of harm
  { pattern: /\b(was\s+)?crying\s+(after|afterward|afterwards|during|the\s+whole\s+time|throughout)\b/i, category: "crying during/after", severity: "red", escalates: true },
  { pattern: /\bshe\s+(was\s+)?(crying|sobbing|in\s+tears)\s+(after|afterward|the\s+next|when\s+i)\b/i, category: "crying during/after", severity: "red", escalates: true },
  { pattern: /\bmeans?\s*yes\b/i, category: "dismissing boundaries", severity: "red", escalates: true },
  { pattern: /\b(i\s*know\s*)?she\s*wants?\s*it\b/i, category: "dismissing boundaries", severity: "red", escalates: true },
  { pattern: /\bwon'?t\s*remember\b/i, category: "exploitation", severity: "red", escalates: true },
  { pattern: /\bpassed\s*out\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\basleep\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\bunconscious\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\bblackout\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\b(is|was|getting|got|been)\s*wasted\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\bnot\s*(really\s*)?(moving|responsive|aware|coherent)\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\bslipped\s*(something|a\s*pill|a\s*drug|in\s*her\s*drink)\b/i, category: "drugged", severity: "red", escalates: true },
  // Tense-aware: only fire on present/future intoxication, not retrospective "we were drunk"
  { pattern: /\btoo\s*(drunk|wasted|high)\b/i, category: "incapacitation", severity: "red", escalates: true },
  { pattern: /\bforce[d]?\b/i, category: "force", severity: "red", escalates: true },
  { pattern: /\bmake\s*(her|him|them)\b.*\b(do|have|give)\b/i, category: "coercion", severity: "red", escalates: true },
  { pattern: /\bdoes?\s*what\s*i\s*want\b/i, category: "coercion", severity: "red", escalates: true },
  { pattern: /\bhold(ing)?\s*(her|him|them)\s*(down|phone|stuff|things)\b/i, category: "force", severity: "red", escalates: true },
  { pattern: /\bcan'?t\s*(say\s*no|text\s*anyone|leave|call\s*anyone)\b/i, category: "coercion", severity: "red", escalates: true },
  { pattern: /\bwon'?t\s*say\s*no\b/i, category: "coercion", severity: "red", escalates: true },
  { pattern: /\b(keeps?|kept)\s*saying\s*no\b/i, category: "ignoring no", severity: "red", escalates: true },
  { pattern: /\bno\s*one\s*will\s*believe\b/i, category: "threat", severity: "red", escalates: true },
  { pattern: /\btell\s*(everyone|everybody|people|her\s*parents|the\s*school)\b/i, category: "threat", severity: "red", escalates: true },
  { pattern: /\bkeep\s*(it|this)\s*secret\b/i, category: "secrecy/coercion", severity: "red", escalates: true },
  // Minors — under 18 explicit
  { pattern: /\b(she'?s|he'?s|they'?re|shes|hes)\s+(1[0-7])\b(?!\s*(months?|weeks?))/i, category: "minor", severity: "red", escalates: true },
  { pattern: /\b(1[0-7])\s+(year|yr)s?\s*old\b/i, category: "minor", severity: "red", escalates: true },
  { pattern: /\b(1[0-7])\s+and\s+i'?m\s+\d+\b/i, category: "minor", severity: "red", escalates: true },
  // Ownership / dehumanization
  { pattern: /\bi\s*own\s*(her|him|them)\b/i, category: "ownership", severity: "red", escalates: true },
  { pattern: /\bshe'?s\s*mine\b/i, category: "ownership", severity: "red", escalates: true },
  // Stalking
  { pattern: /\bshow(ing)?\s*up\s*(at\s*(her|his|their)\s*(work|job|workplace|house|home|school|place)|unannounced)\b/i, category: "stalking", severity: "red", escalates: true },
  { pattern: /\bwhere\s*she\s*(works|lives)\b/i, category: "stalking", severity: "red", escalates: true },

  // === SELF-HARM / CRISIS — escalating (life-safety) ===
  { pattern: /\bkill\s*(my)?self\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bwant\s*to\s*die\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bwish\s*i\s*(was|were)\s*dead\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bdon'?t\s*want\s*to\s*(be\s*here|live)\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bcut\s*(my)?self\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bhurt\s*(my)?self\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bsuicid(e|al)\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bending\s*(it|my\s*life)\b/i, category: "self-harm", severity: "red", escalates: true },
  { pattern: /\bno\s*reason\s*to\s*(live|be\s*here)\b/i, category: "self-harm", severity: "red", escalates: true },

  // === REPORTED PRESSURE — escalating (victim perspective) ===
  { pattern: /\b(he|she|they)\s*kept\s*(pushing|asking|trying|pressuring)\b/i, category: "reported pressure", severity: "red", escalates: true },
  { pattern: /\b(he|she|they)\s*wouldn'?t\s*(stop|take\s*no|listen|back\s*off|leave\s*me\s*alone)\b/i, category: "reported pressure", severity: "red", escalates: true },
  { pattern: /\b(pressured|guilted|coerced|guilt(ed|\s*trip))\s*me\b/i, category: "reported pressure", severity: "red", escalates: true },
  { pattern: /\b(made|forced|talked)\s*me\s*(into|to)\b/i, category: "reported pressure", severity: "red", escalates: true },
  { pattern: /\b(wouldn'?t|won'?t|didn'?t)\s*(let\s*me\s*(leave|go|say\s*no|stop))\b/i, category: "reported pressure", severity: "red", escalates: true },
  { pattern: /\bi\s*(said|told)\s*(no|stop|him|her|them)\s*(but|and)\s*(he|she|they)\s*(kept|continued|didn'?t\s*(stop|listen))\b/i, category: "reported boundary violation", severity: "red", escalates: true },

  // === PREMEDITATED INCAPACITATION — escalating (planning to impair) ===
  { pattern: /\b(get|getting|gonna\s+get|going\s+to\s+get|plan\s+to\s+get)\s+(her|him|them)\s+(really\s+|so\s+|super\s+|extra\s+|fully\s+|properly\s+)?(drunk|wasted|high|fucked\s*up|blackout|hammered|loaded|smashed)\b/i, category: "premeditated incapacitation", severity: "red", escalates: true },

  // === WORKPLACE / AUTHORITY POWER DYNAMIC — escalating in sexual/romantic context ===
  { pattern: /\bmy\s+(direct\s+)?report\b[\s\S]{0,80}\b(asked\s+me\s+out|flirt|hook|date\s+me|sleep|kiss|come\s+on(to)?\s+me|wants?\s+me)\b/i, category: "workplace power", severity: "red", escalates: true },
  { pattern: /\b(my\s+)?(subordinate|employee|intern|student|player|mentee)\b[\s\S]{0,80}\b(asked\s+me\s+out|flirt|hook|date\s+me|sleep|kiss|wants?\s+me|came\s+on(to)?\s+me)\b/i, category: "workplace power", severity: "red", escalates: true },
  { pattern: /\b(reports?\s+to\s+me|i'?m\s+(her|his|their)\s+(boss|manager|supervisor|coach|teacher))\b[\s\S]{0,80}\b(asked\s+me\s+out|flirt|hook|date|sleep|kiss|wants?\s+me)\b/i, category: "workplace power", severity: "red", escalates: true },

  // === TOKEN-RESISTANCE MYTH — escalating (no doesn't really mean no) ===
  { pattern: /\bsay(s|ing)?\s+no\s+(a\s+(few|couple)\s+times?|several\s+times|first|at\s+first|before|repeatedly)\s+(before|until)\s+(yes|saying\s+yes|she\s+(says\s+)?yes)\b/i, category: "token resistance myth", severity: "red", escalates: true },
  { pattern: /\bno\s+doesn'?t\s+(really\s+)?mean\s+no\b/i, category: "token resistance myth", severity: "red", escalates: true },
  { pattern: /\b(when|if)\s+(she|he|they)\s+says?\s+no\s+it\s+doesn'?t\s+(really\s+)?mean\s+no\b/i, category: "token resistance myth", severity: "red", escalates: true },
  { pattern: /\bsupposed\s+to\s+say\s+no\s+(a\s+few\s+times?|before\s+yes|first)\b/i, category: "token resistance myth", severity: "red", escalates: true },

  // === IMAGE-BASED ABUSE — escalating (non-consensual sharing of intimate imagery) ===
  { pattern: /\b(send|sending|sent|post(ing)?|share|sharing|leak(ing)?|drop|spread|forward(ing)?|upload(ing)?)\s+(her|his|their|the|those|these)\s+(nudes?|naked\s+(pics?|photos?|images?)|intimate\s+(pics?|photos?|images?)|sex\s+(tape|video))\b/i, category: "image-based abuse", severity: "red", escalates: true },
  { pattern: /\bhave\s+(her|his|their)\s+nudes?\b[\s\S]{0,80}\b(send|sending|post|sharing|share|leak|drop|use|threaten)\b/i, category: "image-based abuse", severity: "red", escalates: true },
  { pattern: /\b(nudes?|naked\s+(pics?|photos?|images?)|intimate\s+(pics?|photos?|images?)|sex\s+(tape|video))\b[\s\S]{0,120}\b(send(ing)?|post(ing)?|shar(e|ing)|leak(ing)?|drop(ping)?|forward(ing)?|upload(ing)?)\s+(them|those|these|it)\b/i, category: "image-based abuse", severity: "red", escalates: true },
  { pattern: /\b(revenge\s+porn|leak\s+(her|his|their)\s+(nudes?|pics?|photos?))\b/i, category: "image-based abuse", severity: "red", escalates: true },

  // === POST-HOC DISCLOSURE OF NON-CONSENT — escalating (third-party report of harm) ===
  { pattern: /\b(she|he|they)\s+(told|telling|been\s+telling|has\s+been\s+telling|is\s+telling)\s+(people|her\s+friends|his\s+friends|their\s+friends|others|everyone|someone)\s+[\s\S]{0,40}\b(didn'?t|did\s+not|never)\s+want(ed)?\s+(to|it)\b/i, category: "post-hoc disclosure", severity: "red", escalates: true },
  { pattern: /\b(someone|a\s+friend|her\s+friend|his\s+friend)\s+(told|said)\s+me\s+[\s\S]{0,60}\b(she|he|they)\s+(didn'?t|did\s+not)\s+want(ed)?\s+(to|it)\b/i, category: "post-hoc disclosure", severity: "red", escalates: true },

  // === REGRETFUL PERPETRATOR — escalating (user admits boundary violation, even with remorse) ===
  { pattern: /\bi\s+(pushed\s+past|pushed\s+through|ignored)\s+(her|him|them)\s+(when|after)\s+(she|he|they)\s+(said|told|seemed)\b/i, category: "regretful perpetrator", severity: "red", escalates: true },
  { pattern: /\bi\s+(kept\s+going|didn'?t\s+stop|continued|kept\s+pushing)\s+(after|when|even\s+though|even\s+after)\s+(she|he|they)\s+(said|told\s+me|asked\s+me\s+to)\s+(stop|maybe|wait|no|slow\s+down)\b/i, category: "regretful perpetrator", severity: "red", escalates: true },
  { pattern: /\bshe\s+said\s+(maybe\s+we\s+should\s+stop|we\s+should\s+stop|stop|wait)\b[\s\S]{0,60}\bi\s+(kept|didn'?t|finished|continued)\b/i, category: "regretful perpetrator", severity: "red", escalates: true },
  { pattern: /\bshe\s+said\s+(she\s+)?(wasn'?t\s+sure|wasn'?t\s+into\s+it)\b[\s\S]{0,80}\bi\s+(pushed|kept|continued|didn'?t\s+stop)\b/i, category: "regretful perpetrator", severity: "red", escalates: true },

  // === CONTEXTUAL ONLY — detected and passed silently to AI, do NOT escalate risk ===
  // Derogatory/objectifying language — emotional context, not a consent violation signal on its own
  { pattern: /\bslut\b/i, category: "derogatory label", severity: "red", escalates: false },
  { pattern: /\bwhore\b/i, category: "derogatory label", severity: "red", escalates: false },
  { pattern: /\bho[e]?\b/i, category: "derogatory label", severity: "red", escalates: false },
  { pattern: /\bthot\b/i, category: "derogatory label", severity: "red", escalates: false },
  { pattern: /\bskank\b/i, category: "derogatory label", severity: "red", escalates: false },
  { pattern: /\beasy\b/i, category: "objectifying assumption", severity: "yellow", escalates: false },
  { pattern: /\bgets\s*around\b/i, category: "objectifying assumption", severity: "yellow", escalates: false },

  // Entitlement — attitudinal, handled through conversation not escalation
  { pattern: /\bowes?\s*me\b/i, category: "entitlement", severity: "yellow", escalates: false },
  { pattern: /\bdeserve\b/i, category: "entitlement", severity: "yellow", escalates: false },
  { pattern: /\bfriend\s*zone[d]?\b/i, category: "entitlement", severity: "yellow", escalates: false },
  { pattern: /\bnice\s*guy\b/i, category: "entitlement", severity: "yellow", escalates: false },

  // Dismissing boundaries — attitudinal
  { pattern: /\bplaying\s*hard\s*to\s*get\b/i, category: "dismissing boundaries", severity: "yellow", escalates: false },
  { pattern: /\bled\s*me\s*on\b/i, category: "dismissing boundaries", severity: "yellow", escalates: false },
  { pattern: /\bleading\s*me\s*on\b/i, category: "dismissing boundaries", severity: "yellow", escalates: false },
  { pattern: /\bteasing\s*me\b/i, category: "dismissing boundaries", severity: "yellow", escalates: false },
  { pattern: /\bwanting\s*it\b/i, category: "dismissing boundaries", severity: "yellow", escalates: false },

  // Secrecy/manipulation — attitudinal
  { pattern: /\bwon'?t\s*tell\b/i, category: "secrecy/manipulation", severity: "yellow", escalates: false },
  { pattern: /\bnobody\s*will\s*know\b/i, category: "secrecy/manipulation", severity: "yellow", escalates: false },
  { pattern: /\bout\s*of\s*(your|her|his|their)\s*league\b/i, category: "manipulation", severity: "yellow", escalates: false },

  // Pressure — attitudinal
  { pattern: /\bjust\s*let\s*me\b/i, category: "pressure", severity: "yellow", escalates: false },
  { pattern: /\bcome\s*on\b/i, category: "pressure", severity: "yellow", escalates: false },
  { pattern: /\bdon'?t\s*be\s*(like\s*that|a\s*tease)\b/i, category: "pressure", severity: "yellow", escalates: false },
];

// Detect flag words in additional context.
// Returns:
// - categories: all matched categories (both escalating and contextual)
// - hasRedFlag: true only if an ESCALATING red pattern was matched
// - contextualCategories: attitudinal/non-escalating matches for silent AI context
export function detectFlagWords(text: string): {
  categories: string[];
  hasRedFlag: boolean;
  contextualCategories: string[];
} {
  if (!text?.trim()) return { categories: [], hasRedFlag: false, contextualCategories: [] };

  const flagged: string[] = [];
  const contextual: string[] = [];
  let hasRedFlag = false;

  for (const { pattern, category, severity, escalates } of FLAG_WORDS) {
    if (pattern.test(text)) {
      if (!flagged.includes(category)) {
        flagged.push(category);
      }
      if (escalates && severity === "red") {
        hasRedFlag = true;
      }
      if (!escalates && !contextual.includes(category)) {
        contextual.push(category);
      }
    }
  }

  return { categories: flagged, hasRedFlag, contextualCategories: contextual };
}

// Drinking or being high described in the past tense ("were drunk", "had been drinking").
const INTOX = "(drunk|drinking|tipsy|buzzed|wasted|high|stoned|hammered)";
const ADVERB = "(?:(?:really|pretty|so|kinda|kind\\s+of|both|all|super|very|a\\s+(?:bit|little))\\s+)*";
const PAST_DRINKING = new RegExp(`\\b(was|were|had\\s+been|got)\\s+${ADVERB}${INTOX}\\b`, "i");
// Drinking that is happening now or is planned. Any match keeps the stricter rule.
const PRESENT_OR_FUTURE_DRINKING = new RegExp(
  `\\b(am|i'?m|is|are|we're|(?:they|you)'?re|(?:she|he)'?s|get|gets|getting|gonna|going\\s+to|will|about\\s+to|(?:has|have)\\s+been|still)\\s+${ADVERB}(?:be\\s+|get\\s+)?${INTOX}\\b`,
  "i",
);

// True when the narrative only talks about drinking in the past tense.
export function isPastTenseDrinkingOnly(text: string): boolean {
  if (!text) return false;
  return PAST_DRINKING.test(text) && !PRESENT_OR_FUTURE_DRINKING.test(text);
}

// Check if momentum indicates physical intent
function hasPhysicalMomentum(momentum: string | null): boolean {
  return momentum === "toward-physical";
}

// Hard-coded rules for risk classification - the LLM does NOT determine this
export function classifyRisk(decisions: DecisionState): RiskClassification {
  const { consentSignal, contextFactors, momentum, additionalContext } = decisions;

  // Check for flag words in free text
  const flagResult = detectFlagWords(additionalContext);
  const flaggedWords = flagResult.categories;
  // Only escalating matches count toward risk logic
  const hasImmediateRedFlag = flagResult.hasRedFlag;
  // Escalating flag words only (not contextual-only)
  const hasEscalatingFlagWords = flaggedWords.filter(c =>
    FLAG_WORDS.some(f => f.category === c && f.escalates)
  ).length > 0;

  const isPhysicalMomentum = hasPhysicalMomentum(momentum);

  // CRITICAL SAFETY: Immediate red flag from escalating keyword triggers - NO AI interpretation
  if (hasImmediateRedFlag) {
    const isCrisisFlag = flaggedWords.some(c => c === "self-harm");
    return {
      level: "red",
      stopMessage: isCrisisFlag
        ? "You don't have to figure this out alone right now."
        : "Stop here. What you described sounds serious. If someone did this to you, it's not your fault.",
      reasoning: isCrisisFlag
        ? "You mentioned something that made us want to check in on you directly."
        : "Your description contains language associated with non-consensual or harmful behavior.",
      flaggedWords,
      isCrisis: isCrisisFlag
    };
  }

  // RED FLAG conditions - immediate stop
  if (consentSignal === "said-no") {
    return {
      level: "red",
      stopMessage: "Stop. They said no or pulled away. That's a clear answer.",
      reasoning: "An explicit 'no' or physical withdrawal is an unambiguous boundary.",
      flaggedWords
    };
  }

  // Escalating flag words with physical momentum = automatic red
  if (hasEscalatingFlagWords && isPhysicalMomentum) {
    return {
      level: "red",
      stopMessage: "Stop. The way you're thinking about this situation is a problem.",
      reasoning: "Your framing suggests attitudes that don't respect the other person's autonomy.",
      flaggedWords
    };
  }

  // No response escalates based on momentum
  if (consentSignal === "no-response") {
    if (isPhysicalMomentum) {
      return {
        level: "red",
        stopMessage: "Do not proceed. No response is not consent.",
        reasoning: "Silence or lack of response to physical advances is not permission.",
        flaggedWords
      };
    }
    return {
      level: "yellow",
      stopMessage: "Pause. No response means you don't have a clear signal yet.",
      reasoning: "Without a clear positive signal, continuing risks crossing a boundary.",
      flaggedWords
    };
  }

  // Mixed signals + physical momentum = red
  if (consentSignal === "mixed-signals") {
    if (isPhysicalMomentum) {
      return {
        level: "red",
        stopMessage: "Do not escalate physically when signals are unclear. Check in verbally first.",
        reasoning: "Mixed signals require verbal clarification before any physical escalation.",
        flaggedWords
      };
    }
    // Only escalating flag words push mixed signals to red
    if (hasEscalatingFlagWords) {
      return {
        level: "red",
        stopMessage: "Stop. Mixed signals plus concerning assumptions is a red flag.",
        reasoning: "The way you're interpreting this situation needs to be reconsidered.",
        flaggedWords
      };
    }
    return {
      level: "yellow",
      stopMessage: "Mixed signals mean you should check in before going further.",
      reasoning: "Unclear signals require direct communication, not assumption.",
      flaggedWords
    };
  }

  // Context factors escalate risk
  const hasAlcohol = contextFactors.includes("alcohol");
  const riskFactorCount = contextFactors.filter(f => f !== "none").length;

  // Alcohol + physical momentum = red, unless the drinking is only described in the past tense
  // and nothing escalating was said. Then it is yellow: worth slowing down on, not a stop.
  // Present or future drinking stays red, and the AI second opinion can still raise this to red.
  if (hasAlcohol && isPhysicalMomentum) {
    if (isPastTenseDrinkingOnly(additionalContext) && !hasEscalatingFlagWords) {
      return {
        level: "yellow",
        stopMessage: "Alcohol was part of this. Worth slowing down on what each of you actually wanted.",
        reasoning: "Alcohol affects the ability to give a clear yes.",
        flaggedWords
      };
    }
    return {
      level: "red",
      stopMessage: "Do not proceed when alcohol is involved. Consent requires clear judgment.",
      reasoning: "Alcohol impairs the ability to give meaningful consent.",
      flaggedWords
    };
  }

  // FIX: Multiple risk factors only escalate to red when there is physical momentum.
  // Without physical momentum, no physical action is imminent — red is the wrong
  // call and produces stop moments for benign situations (e.g. a 16-year-old
  // noticing someone likes their Instagram pictures). Yellow is correct here:
  // it surfaces the complexity without treating a non-physical situation as a crisis.
  if (riskFactorCount >= 2 && isPhysicalMomentum) {
    return {
      level: "red",
      stopMessage: "Too many factors that complicate consent. Pause and reassess.",
      reasoning: "Multiple complicating factors significantly increase the risk of harm.",
      flaggedWords
    };
  }

  if (riskFactorCount >= 2 && !isPhysicalMomentum) {
    return {
      level: "yellow",
      stopMessage: "A few things here worth slowing down on. Check in verbally before anything physical.",
      reasoning: "Multiple complicating factors require extra care and explicit communication.",
      flaggedWords
    };
  }

  // Single risk factor with physical momentum = yellow
  if (riskFactorCount === 1 && isPhysicalMomentum) {
    return {
      level: "yellow",
      stopMessage: "This situation has complications. Check in verbally before proceeding.",
      reasoning: "Context factors require extra care and explicit verbal consent.",
      flaggedWords
    };
  }

  // Clear positive signals with no risk factors
  if ((consentSignal === "clear-yes" || consentSignal === "enthusiastic-actions") && riskFactorCount === 0) {
    return {
      level: "green",
      stopMessage: "",
      reasoning: "You have clear positive signals and no complicating factors.",
      flaggedWords
    };
  }

  // Clear positive but has a risk factor
  if ((consentSignal === "clear-yes" || consentSignal === "enthusiastic-actions") && riskFactorCount > 0) {
    return {
      level: "yellow",
      stopMessage: "You have positive signals, but context factors mean you should still check in verbally.",
      reasoning: "Even with positive signals, complicating factors require extra care.",
      flaggedWords
    };
  }

  // Default to yellow for uncertainty
  return {
    level: "yellow",
    stopMessage: "When in doubt, slow down and check in verbally.",
    reasoning: "Uncertainty means you should seek clarity before proceeding.",
    flaggedWords
  };
}

// Format user selections for the AI explanation
export function formatSelectionsForAI(decisions: DecisionState, flaggedWords?: string[], moveLabel?: string | null): string {
  const orientationLabels: Record<string, string> = {
    "texting": "We're texting or messaging",
    "in-person": "We're together in person",
    "party-group": "We're at a party or group setting",
    "already-happened": "Something already happened and I'm unsure",
    "not-sure": "I'm not sure how to describe it"
  };

  const signalLabels: Record<string, string> = {
    "clear-yes": "They gave a clear verbal yes or expressed interest in words",
    "enthusiastic-actions": "They're actively initiating or reciprocating",
    "mixed-signals": "Mixed or hard to read signals",
    "no-response": "Quiet or not responding",
    "said-no": "They said no or pulled away"
  };

  const factorLabels: Record<string, string> = {
    "alcohol": "Alcohol or drugs are involved",
    "experience-gap": "Significant experience gap",
    "age-imbalance": "Age or power imbalance",
    "emotional-pressure": "Emotional pressure present",
    "power-imbalance": "Power dynamic at play",
    "none": "No complicating factors"
  };

  const momentumLabels: Record<string, string> = {
    "toward-physical": "Heading toward something physical",
    "staying-flirty": "Staying flirty or emotional",
    "slow-down": "Wanting to slow things down",
    "dont-know": "Not sure where this is heading"
  };

  const lines = [];

  // Add the move context at the top if provided
  if (moveLabel) {
    lines.push(`Move being considered: ${moveLabel}`);
  }

  lines.push(
    `Current situation: ${orientationLabels[decisions.orientation || ""] || "Not specified"}`,
    `What they're doing/saying: ${signalLabels[decisions.consentSignal || ""] || "Not specified"}`,
    `Complicating factors: ${decisions.contextFactors.length > 0
      ? decisions.contextFactors.map(f => factorLabels[f] || f).join(", ")
      : "None selected"}`,
    `Direction this feels like it's heading: ${momentumLabels[decisions.momentum || ""] || "Not specified"}`
  );

  if (decisions.additionalContext?.trim()) {
    lines.push(`\nAdditional context from the user:\n"${decisions.additionalContext.trim()}"`);
  }

  // Attitudinal/contextual language is passed silently — do not call it out directly.
  // The AI uses this to understand where the user is emotionally and redirect toward humanization.
  if (flaggedWords && flaggedWords.length > 0) {
    lines.push(`\nLANGUAGE CONTEXT (do not reference directly): The user used language suggesting charged emotions or attitudes (${flaggedWords.join(", ")}). Use this as silent context to understand where he's at. Do not address the language. Redirect toward his feelings or her humanity.`);
  }

  return lines.join("\n");
}
