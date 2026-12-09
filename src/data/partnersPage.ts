import { MESSAGES, STAFF_FAQ, type PartnerFocus } from "@/data/partnerKit";

/** Copy for /partners, the teen-serving-org sibling of /partner-kit. No em dashes in this file. */
const faq = (q: string) => STAFF_FAQ.find((f) => f.q.startsWith(q))!;

export const PARTNERS_MESSAGES: Record<PartnerFocus, { label: string; text: string }[]> = {
  ...MESSAGES,
  ito: [
    { label: "Short", text: "Something with a crush, partner or date feel off? isthisok.app is a free, anonymous place to describe it and get a clear, judgment-free read on what happened and what to do next." },
    { label: "Longer", text: "Not sure if something was ok? Maybe they keep asking for pics. Maybe they said yes but then seemed upset. Maybe you're not sure where the line is. is this ok? (isthisok.app) is a free, anonymous tool for teens 13 and up. Describe what happened and get a clear, judgment-free read on it, plus what to do next. You don't sign in, and nothing you type is linked to you. In an emergency, call 911." },
    { label: "Staff explainer", text: "is this ok? is a free, anonymous website for ages 13 and up, built by Override Labs, an Illinois nonprofit working on sexual violence prevention. Teens describe a dating, sexual or physical situation that feels off and get a clear, judgment-free read on what happened and what to do next. It works as a private follow-up to health class, team trainings and prevention workshops, for the questions teens don't want to ask out loud. It is an AI tool, not a crisis line or a reporting system. It doesn't contact anyone or file reports, and it links to 911, 988 and sexual assault support lines (RAINN in the US, Kids Help Phone and provincial lines in Canada). Users don't create accounts or give names." },
  ],
};

export const PARTNERS_FLYER_ITO = {
  pov: "Not sure if it was ok?",
  sub: "Describe something with a crush, partner or date that felt off.<br>Get a clear, judgment-free read on what happened and what to do next.<br>Free and anonymous. Ages 13+.",
  heading: "it's natural to have questions",
  quotes: ["They keep asking for pics", "They said yes but then seemed upset", "I'm not sure where the line is"],
};

const seeHow = faq("Can we see");
export const PARTNERS_FAQ: { q: string; a: string; privacyLink?: boolean }[] = [
  faq("Is it really anonymous"),
  { q: "Does it report anything to the school, a coach or police?", a: "No. ito never contacts anyone or files a report. Sharing the link doesn't change your own obligations: if a student or athlete tells you something directly, your usual mandated reporting process applies." },
  { q: "What if a teen describes their own abuse or assault, or is in crisis?", a: faq("What if a student").a },
  { q: "What ages is it for?", a: "Ages 13 and up. Please don't share it with students under 13. For middle schools, that usually means 8th grade only." },
  { q: "Do students need accounts? What about our district's data privacy rules?", a: "No accounts, no names, and districts don't share any student records with ito. In Illinois, an IL-NDPA under SOPPA is generally needed only when a district shares students' personally identifiable information with a vendor, so most districts won't need one to share the link. If your district wants an agreement anyway, email Priya and we'll work through it with you." },
  { q: "How does this fit with our Safe Sport or athlete safety policies?", a: "It doesn't replace your policies or your reporting process. It gives athletes a private place to check whether something felt right, and points them toward trusted adults and support when that's the right next step." },
  faq("Who built it"),
  { q: "Does it cost anything?", a: "No. It's free for teens and for the schools, teams and programs that share it." },
  { q: "Can we see how many of our students or athletes use it?", a: seeHow.a.replace(/\b([Ss])tudents\b/g, "$1tudents or athletes") },
];
