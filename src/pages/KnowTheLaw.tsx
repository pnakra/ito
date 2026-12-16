import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Header from "@/components/Header";
import SEO from "@/components/SEO";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LAST_CHECKED, STATES } from "@/data/knowTheLaw";

// Draft page. Unlinked on purpose. The chosen state lives only in component
// state: it is never put in the URL, logged, stored or sent anywhere.

const QUESTIONS: { q: string; a: string }[] = [
  {
    q: "I'm under 18 and I sent a nude. Can I get in trouble?",
    a: "Maybe. Under federal law, any sexual photo or video of someone under 18 counts as child sexual abuse material, even if you took it of yourself. Some states have lighter rules just for teens who share nudes, and some don't. Pick your state below to see which. If someone is pressuring you for more, or threatening to share what you sent, that's on them, and you can get help.",
  },
  {
    q: "Someone sent me a nude of someone under 18. What do I do?",
    a: "Don't forward it, don't screenshot it, and don't keep it, not even as proof. Keeping or sharing it can itself be a crime. Delete it, tell an adult you trust, and report it to the app. You can also report it to the CyberTipline at report.cybertip.org.",
  },
  {
    q: "Someone made an AI fake nude of me. Is that illegal?",
    a: "Yes, posting it is now a federal crime, even if it's fake. The Take It Down Act, signed in May 2025, makes it illegal to post or threaten to post intimate images of someone without their consent, real or AI-made. Apps and websites have to take them down within 48 hours after you ask. If you're under 18, any sexual AI image of you also counts as child sexual abuse material, which the FBI says is illegal. Many states have their own laws too, listed below.",
  },
  {
    q: "Someone is threatening to post my pics unless I send more or pay.",
    a: "That's sextortion, and threatening to post intimate images is a federal crime. Don't send more and don't pay. Stop replying, but don't delete the account or messages yet, and tell an adult you trust. If you were under 18 in the pics, report it at report.cybertip.org and use Take It Down to stop them spreading.",
  },
  {
    q: "Is it legal if we're both teens and close in age?",
    a: "It depends on your state, both your ages, and how far apart they are. Some states allow it when two people are close in age, and some don't. Check your state below. And legal doesn't mean okay. Both of you still need to really want it, every time.",
  },
  {
    q: "When does texting, following or posting about someone become stalking or harassment?",
    a: "Usually when it's a pattern, more than once, that would make a reasonable person scared or seriously upset. That includes texts, DMs, tracking someone's location, making fake accounts to reach them after they blocked you, or posting about them to get others to pile on. Stalking is a crime in every state and under federal law.",
  },
  {
    q: "The law says it's legal. Does that mean it's okay?",
    a: "No. The law sets the minimum. Pressure, someone being drunk or high, a big age or power gap, or someone not really wanting it can make something wrong even when it isn't a crime. If it feels off, that's worth paying attention to.",
  },
];

const SOURCES: { label: string; url: string }[] = [
  { label: "RAINN state consent laws", url: "https://apps.rainn.org/policy/compare/consent-laws.cfm" },
  { label: "Cyberbullying Research Center, sexting laws", url: "https://cyberbullying.org/sexting-laws" },
  { label: "Cyberbullying Research Center, cyberstalking laws", url: "https://cyberbullying.org/cyberstalking-laws" },
  { label: "C.A. Goldberg, state laws on sharing intimate images", url: "https://www.cagoldberglaw.com/resources/states-with-revenge-porn-laws/" },
  { label: "FBI on AI-made child sexual abuse material", url: "https://www.ic3.gov/PSA/2024/PSA240329" },
  { label: "Take It Down Act (Congress.gov)", url: "https://www.congress.gov/bill/119th-congress/senate-bill/146/text" },
];

const SORTED_STATES = [...STATES].sort((a, b) => a.name.localeCompare(b.name));

const link = "text-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const amberNote = "rounded-lg border border-signal-pause/40 bg-signal-pause/10 px-4 py-3 text-sm text-foreground";

const Part = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-2 border-t border-border pt-5 first:border-t-0 first:pt-0">
    <h4 className="text-body font-medium text-foreground">{title}</h4>
    <div className="space-y-2 text-body text-muted-foreground">{children}</div>
  </section>
);

const KnowTheLaw = () => {
  const [abbr, setAbbr] = useState("");
  const state = SORTED_STATES.find((s) => s.abbr === abbr) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="Know the law (draft) | is this ok?"
        description="Plain-language answers about consent, nudes, AI fakes and harassment laws. Draft."
        path="/know-the-law"
        noindex
      />
      <Header />

      <main className="flex-1 container mx-auto px-5 py-8 sm:py-12 pb-12">
        <div className="max-w-2xl mx-auto space-y-10">
          <div role="note" className={amberNote}>
            Draft. A lawyer has not checked this yet. Laws change, and your situation might be different. Use this to understand the basics, then talk to an adult you trust or a lawyer before you decide anything.
          </div>

          <div className="space-y-2">
            <h1 className="text-h1 text-foreground">Know the law</h1>
            <p className="text-body text-muted-foreground">
              Straight answers about nudes, AI fakes, consent and harassment. Same rules for everyone first, then pick your state. Nothing you pick here is saved or sent anywhere.
            </p>
          </div>

          <section className="space-y-3" aria-labelledby="ktl-help">
            <h2 id="ktl-help" className="text-h2 text-foreground">If you need help right now</h2>
            <ul className="space-y-3 rounded-lg bg-card shadow-card p-5 text-body text-foreground">
              <li>
                In danger right now: <a href="tel:911" className={link}>call 911</a>.
              </li>
              <li>
                Someone is threatening to post your pics, or already did: you can get help taking them down. If you were under 18 in the image, use{" "}
                <a href="https://takeitdown.ncmec.org" {...ext} className={link}>Take It Down</a>. If you were 18 or older, use{" "}
                <a href="https://stopncii.org" {...ext} className={link}>StopNCII</a>.
              </li>
              <li>
                Want to talk to someone: call or text <a href="tel:988" className={link}>988</a>, or call RAINN at{" "}
                <a href="tel:18006564673" className={link}>1-800-656-4673</a>.
              </li>
            </ul>
          </section>

          <section className="space-y-3" aria-labelledby="ktl-questions">
            <h2 id="ktl-questions" className="text-h2 text-foreground">Questions people ask</h2>
            <Accordion type="single" collapsible className="w-full">
              {QUESTIONS.map((item, i) => (
                <AccordionItem key={item.q} value={`q-${i}`}>
                  <AccordionTrigger className="text-left text-body font-medium">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-body text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section className="space-y-4" aria-labelledby="ktl-state">
            <h2 id="ktl-state" className="text-h2 text-foreground">Pick your state</h2>
            <div className="relative">
              <select
                aria-labelledby="ktl-state"
                autoComplete="off"
                className="w-full min-h-[48px] appearance-none rounded-lg border border-input bg-background px-4 pr-10 text-body text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={abbr}
                onChange={(e) => setAbbr(e.target.value)}
              >
                <option value="">Choose a state</option>
                {SORTED_STATES.map((s) => (
                  <option key={s.abbr} value={s.abbr}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>

            {state && (
              <article className="rounded-lg bg-card shadow-card p-5 space-y-5" aria-live="polite">
                <h3 className="text-h2 text-foreground">{state.name}</h3>

                <Part title="Age of consent">
                  <p className="text-foreground">Age of consent: {state.age}.</p>
                  {state.ageSourcesDisagree && (
                    <p className={amberNote}>
                      Sources we checked don't agree on this one. Check the official law before relying on it.
                    </p>
                  )}
                  <p>
                    {state.ageGap ??
                      "There may be special rules about age gaps or people in charge of you, like coaches or teachers. Check the source below."}
                  </p>
                  <p>Someone in a position of power over you, like a teacher, coach or boss, usually faces stricter rules.</p>
                  <p>
                    <a
                      href={`https://apps.rainn.org/policy/policy-state-laws-export.cfm?state=${encodeURIComponent(state.name)}&group=9`}
                      {...ext}
                      className={link}
                    >
                      See the exact rule (RAINN)
                    </a>
                  </p>
                </Part>

                <Part title="Nudes and sexting if you're under 18">
                  <p>{state.sexting}</p>
                  <p className="text-caption text-muted-foreground/80">Source: Cyberbullying Research Center, last updated 2022.</p>
                </Part>

                <Part title="Sharing someone's intimate pics without consent">
                  <p>This is a crime in {state.name}. The law: {state.ncii.statute}.</p>
                  {state.ncii.penalty !== null && <p>It can be: {state.ncii.penalty}.</p>}
                  <p>
                    {state.ncii.coversAI === "yes"
                      ? "This state's law also covers fake or AI-made images."
                      : "We couldn't confirm whether this state's law covers AI-made images. The federal Take It Down Act does, everywhere in the US."}
                  </p>
                </Part>

                <Part title="Stalking and online harassment">
                  <p>
                    {state.stalking.coversOnline
                      ? `${state.name}'s stalking or harassment law covers texts, DMs and other online contact.`
                      : `${state.name}'s stalking law doesn't mention online contact by name, but other laws may still cover it.`}
                  </p>
                  {state.stalking.namesCyberstalking && <p>It also has a law that uses the word cyberstalking.</p>}
                </Part>

                <p className="border-t border-border pt-4 text-caption text-muted-foreground">
                  Last checked {LAST_CHECKED}. Not reviewed by a lawyer yet.
                </p>
              </article>
            )}
          </section>

          <section className="space-y-3" aria-labelledby="ktl-sources">
            <h2 id="ktl-sources" className="text-h2 text-foreground">Where this comes from</h2>
            <ul className="space-y-2 text-body">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a href={s.url} {...ext} className={link}>{s.label}</a>
                </li>
              ))}
            </ul>
            <p className="text-body text-muted-foreground">
              This page explains the law in plain words. It isn't legal advice. Questions or a mistake? Email{" "}
              <a href="mailto:priya@overridelabsprevention.org" className={link}>priya@overridelabsprevention.org</a>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default KnowTheLaw;
