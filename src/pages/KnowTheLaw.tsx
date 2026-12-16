import { useLayoutEffect, useState } from "react";
import { ChevronDown, Eye, LayoutGrid, Scale, Smartphone, Sparkles, type LucideIcon } from "lucide-react";
import Header from "@/components/Header";
import SEO from "@/components/SEO";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LAST_CHECKED, STATES, type StateLaw } from "@/data/knowTheLaw";

// Draft page. Unlinked on purpose. Everything a visitor picks here (topic,
// state, compare state, quiz answers) lives only in component state: it is
// never put in the URL, logged, stored or sent anywhere.

type TopicId = "consent" | "nudes" | "ai" | "stalking";
type ChipId = TopicId | "all";

// Page-only palette. Each `strong` passes WCAG AA against white and its `tint`.
const TOPICS: { id: TopicId; label: string; icon: LucideIcon; tint: string; line: string; strong: string }[] = [
  { id: "consent", label: "Consent and age", icon: Scale, tint: "#E4EEFB", line: "#BFD6F3", strong: "#1F5391" },
  { id: "nudes", label: "Nudes and sexting", icon: Smartphone, tint: "#FDE6DF", line: "#F6C4B6", strong: "#A3391F" },
  { id: "ai", label: "AI fakes and sharing", icon: Sparkles, tint: "#EDE7FB", line: "#D3C6F3", strong: "#5A3BA8" },
  { id: "stalking", label: "Stalking and harassment", icon: Eye, tint: "#DCF2EE", line: "#B2DFD8", strong: "#0E615A" },
];
const ALL = { tint: "#EFEAE2", line: "#DDD5C8", strong: "#221E19" };
const topicOf = (id: TopicId) => TOPICS.find((t) => t.id === id)!;

const QUESTIONS: { topic: TopicId; q: string; a: string }[] = [
  {
    topic: "nudes",
    q: "I'm under 18 and I sent a nude. Can I get in trouble?",
    a: "Maybe. Under federal law, any sexual photo or video of someone under 18 counts as child sexual abuse material, even if you took it of yourself. Some states have lighter rules just for teens who share nudes, and some don't. Pick your state below to see which. If someone is pressuring you for more, or threatening to share what you sent, that's on them, and you can get help.",
  },
  {
    topic: "nudes",
    q: "Someone sent me a nude of someone under 18. What do I do?",
    a: "Don't forward it, don't screenshot it, and don't keep it, not even as proof. Keeping or sharing it can itself be a crime. Delete it, tell an adult you trust, and report it to the app. You can also report it to the CyberTipline at report.cybertip.org.",
  },
  {
    topic: "ai",
    q: "Someone made an AI fake nude of me. Is that illegal?",
    a: "Yes, posting it is now a federal crime, even if it's fake. The Take It Down Act, signed in May 2025, makes it illegal to post or threaten to post intimate images of someone without their consent, real or AI-made. Apps and websites have to take them down within 48 hours after you ask. If you're under 18, any sexual AI image of you also counts as child sexual abuse material, which the FBI says is illegal. Many states have their own laws too, listed below.",
  },
  {
    topic: "ai",
    q: "Someone is threatening to post my pics unless I send more or pay.",
    a: "That's sextortion, and threatening to post intimate images is a federal crime. Don't send more and don't pay. Stop replying, but don't delete the account or messages yet, and tell an adult you trust. If you were under 18 in the pics, report it at report.cybertip.org and use Take It Down to stop them spreading.",
  },
  {
    topic: "consent",
    q: "Is it legal if we're both teens and close in age?",
    a: "It depends on your state, both your ages, and how far apart they are. Some states allow it when two people are close in age, and some don't. Check your state below. And legal doesn't mean okay. Both of you still need to really want it, every time.",
  },
  {
    topic: "stalking",
    q: "When does texting, following or posting about someone become stalking or harassment?",
    a: "Usually when it's a pattern, more than once, that would make a reasonable person scared or seriously upset. That includes texts, DMs, tracking someone's location, making fake accounts to reach them after they blocked you, or posting about them to get others to pile on. Stalking is a crime in every state and under federal law.",
  },
  {
    topic: "consent",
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

const MYTHS: { statement: string; answer: "Myth" | "Fact"; why: string }[] = [
  {
    statement: "If we're both under 18, sending nudes to each other is legal.",
    answer: "Myth",
    why: "Any sexual photo of someone under 18 counts as child sexual abuse material under federal law, even between two teens. Some states go easier on teens, but it's not simply legal.",
  },
  {
    statement: "An AI fake nude isn't a real crime because the picture is fake.",
    answer: "Myth",
    why: "The federal Take It Down Act makes posting or threatening to post intimate images without consent a crime, real or AI-made.",
  },
  {
    statement: "If someone posts your intimate pics, apps have to take them down within 48 hours after you ask.",
    answer: "Fact",
    why: "Under the Take It Down Act, covered apps and sites must remove them within 48 hours of a valid request.",
  },
  {
    statement: "Saving a nude someone sent you, as proof, keeps you safe.",
    answer: "Myth",
    why: "If the person is under 18, keeping it can itself be a crime. Delete it, tell an adult you trust, and report it.",
  },
  {
    statement: "If something is legal, it's okay.",
    answer: "Myth",
    why: "The law is the minimum. Pressure, someone being drunk or high, or a big age or power gap can make something wrong even when it isn't a crime.",
  },
];

// Tile map: [abbr, row, column], laid out roughly like the US. Built inline, nothing fetched.
const TILES: [string, number, number][] = [
  ["AK", 1, 1], ["ME", 1, 11],
  ["WI", 2, 6], ["VT", 2, 10], ["NH", 2, 11],
  ["WA", 3, 1], ["ID", 3, 2], ["MT", 3, 3], ["ND", 3, 4], ["MN", 3, 5], ["IL", 3, 6], ["MI", 3, 7], ["NY", 3, 9], ["MA", 3, 10],
  ["OR", 4, 1], ["NV", 4, 2], ["WY", 4, 3], ["SD", 4, 4], ["IA", 4, 5], ["IN", 4, 6], ["OH", 4, 7], ["PA", 4, 8], ["NJ", 4, 9], ["CT", 4, 10], ["RI", 4, 11],
  ["CA", 5, 1], ["UT", 5, 2], ["CO", 5, 3], ["NE", 5, 4], ["MO", 5, 5], ["KY", 5, 6], ["WV", 5, 7], ["VA", 5, 8], ["MD", 5, 9], ["DE", 5, 10],
  ["AZ", 6, 2], ["NM", 6, 3], ["KS", 6, 4], ["AR", 6, 5], ["TN", 6, 6], ["NC", 6, 7], ["SC", 6, 8], ["DC", 6, 9],
  ["OK", 7, 4], ["LA", 7, 5], ["MS", 7, 6], ["AL", 7, 7], ["GA", 7, 8],
  ["HI", 8, 1], ["TX", 8, 4], ["FL", 8, 9],
];

const SORTED_STATES = [...STATES].sort((a, b) => a.name.localeCompare(b.name));
const BY_ABBR = new Map(STATES.map((s) => [s.abbr, s]));

const INK = "#1F1B16";
const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1F1B16]";
const link = `text-[#1F5391] underline underline-offset-2 rounded-sm ${focusRing}`;
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const amberNote = "rounded-xl border border-[#EBC46A] bg-[#FEF3C7] px-4 py-3 text-sm text-[#553A00]";
const card = "rounded-2xl bg-white shadow-[0_6px_24px_-8px_rgba(60,45,20,0.18)] ring-1 ring-black/5";
const muted = "text-[#544E45]";

// The site is dark by default. This page is light, so take the "dark" class off
// <html> while it is mounted and put back whatever the visitor's theme was on leave.
const useLightPage = () => {
  useLayoutEffect(() => {
    const root = document.documentElement;
    let wantsDark = root.classList.contains("dark");
    const force = () => {
      root.classList.remove("dark");
      root.classList.add("light");
      root.style.colorScheme = "light";
    };
    force();
    const observer = new MutationObserver(() => {
      wantsDark = root.classList.contains("dark");
      if (wantsDark) {
        force();
        observer.takeRecords();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      if (wantsDark) {
        root.classList.remove("light");
        root.classList.add("dark");
        root.style.colorScheme = "dark";
      }
    };
  }, []);
};

const TopicBody = ({ state, topic }: { state: StateLaw; topic: TopicId }) => {
  if (topic === "consent") {
    return (
      <>
        <h4 className="text-body font-medium">Age of consent</h4>
        <p>Age of consent: {state.age}.</p>
        {state.ageSourcesDisagree && (
          <p className={amberNote}>Sources we checked don't agree on this one. Check the official law before relying on it.</p>
        )}
        <p className={muted}>
          {state.ageGap ??
            "There may be special rules about age gaps or people in charge of you, like coaches or teachers. Check the source below."}
        </p>
        <p className={muted}>Someone in a position of power over you, like a teacher, coach or boss, usually faces stricter rules.</p>
        <p>
          <a
            href={`https://apps.rainn.org/policy/policy-state-laws-export.cfm?state=${encodeURIComponent(state.name)}&group=9`}
            {...ext}
            className={link}
          >
            See the exact rule (RAINN)
          </a>
        </p>
      </>
    );
  }
  if (topic === "nudes") {
    return (
      <>
        <h4 className="text-body font-medium">Nudes and sexting if you're under 18</h4>
        <p className={muted}>{state.sexting}</p>
        <p className={`text-caption ${muted}`}>Source: Cyberbullying Research Center, last updated 2022.</p>
      </>
    );
  }
  if (topic === "ai") {
    return (
      <>
        <h4 className="text-body font-medium">Sharing someone's intimate pics without consent</h4>
        <p className={muted}>This is a crime in {state.name}. The law: {state.ncii.statute}.</p>
        {state.ncii.penalty !== null && <p className={muted}>It can be: {state.ncii.penalty}.</p>}
        <p className={muted}>
          {state.ncii.coversAI === "yes"
            ? "This state's law also covers fake or AI-made images."
            : "We couldn't confirm whether this state's law covers AI-made images. The federal Take It Down Act does, everywhere in the US."}
        </p>
      </>
    );
  }
  return (
    <>
      <h4 className="text-body font-medium">Stalking and online harassment</h4>
      <p className={muted}>
        {state.stalking.coversOnline
          ? `${state.name}'s stalking or harassment law covers texts, DMs and other online contact.`
          : `${state.name}'s stalking law doesn't mention online contact by name, but other laws may still cover it.`}
      </p>
      {state.stalking.namesCyberstalking && <p className={muted}>It also has a law that uses the word cyberstalking.</p>}
    </>
  );
};

const KnowTheLaw = () => {
  useLightPage();
  const [chip, setChip] = useState<ChipId>("all");
  const [tab, setTab] = useState<TopicId>("consent");
  const [abbr, setAbbr] = useState("");
  const [query, setQuery] = useState("");
  const [comparing, setComparing] = useState(false);
  const [abbrB, setAbbrB] = useState("");
  const [answers, setAnswers] = useState<Record<number, "Myth" | "Fact">>({});

  const state = BY_ABBR.get(abbr) ?? null;
  const stateB = comparing ? BY_ABBR.get(abbrB) ?? null : null;
  const accent = chip === "all" ? ALL : topicOf(chip);
  const activeTab = topicOf(tab);
  const questions = QUESTIONS.filter((item) => chip === "all" || item.topic === chip);
  const right = MYTHS.filter((m, i) => answers[i] === m.answer).length;

  const q = query.trim().toLowerCase();
  const matches =
    q && q !== state?.name.toLowerCase()
      ? SORTED_STATES.filter((s) => s.name.toLowerCase().includes(q) || s.abbr.toLowerCase() === q)
          .sort((a, b) => Number(b.name.toLowerCase().startsWith(q)) - Number(a.name.toLowerCase().startsWith(q)))
          .slice(0, 6)
      : [];

  const pickChip = (id: ChipId) => {
    setChip(id);
    setTab(id === "all" ? "consent" : id);
  };
  const pickState = (next: string, fromSearch = false) => {
    setAbbr(next);
    setQuery(fromSearch ? BY_ABBR.get(next)?.name ?? "" : "");
    if (next === abbrB) setAbbrB("");
  };
  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TOPICS[(index + step + TOPICS.length) % TOPICS.length];
    setTab(next.id);
    document.getElementById(`ktl-tab-${next.id}`)?.focus();
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-background"
      style={{ "--background": "38 50% 97%", color: INK } as React.CSSProperties}
    >
      <SEO
        title="Know the law (draft) | is this ok?"
        description="Plain-language answers about consent, nudes, AI fakes and harassment laws. Draft."
        path="/know-the-law"
        noindex
      />
      <Header />

      <main className="flex-1 container mx-auto px-4 sm:px-5 py-6 sm:py-10 pb-12">
        <div className="max-w-3xl mx-auto space-y-10">
          <div role="note" className={amberNote}>
            Draft. A lawyer has not checked this yet. Laws change, and your situation might be different. Use this to understand the basics, then talk to an adult you trust or a lawyer before you decide anything.
          </div>

          <div className="space-y-4">
            <h1 className="text-h1">Know the law</h1>
            <p className={`text-body ${muted}`}>
              Straight answers about nudes, AI fakes, consent and harassment. Same rules for everyone first, then pick your state. Nothing you pick here is saved or sent anywhere.
            </p>
            <div role="group" aria-label="Pick a topic" className="flex flex-wrap gap-2 pt-1">
              {[{ id: "all" as ChipId, label: "All", icon: LayoutGrid, ...ALL }, ...TOPICS].map((t) => {
                const on = chip === t.id;
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pickChip(t.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition hover:-translate-y-0.5 motion-reduce:transform-none ${focusRing}`}
                    style={
                      on
                        ? { background: t.strong, borderColor: t.strong, color: "#fff" }
                        : { background: t.tint, borderColor: t.line, color: t.strong }
                    }
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <section className="space-y-3" aria-labelledby="ktl-help">
            <h2 id="ktl-help" className="text-h2">If you need help right now</h2>
            <ul className={`${card} space-y-3 p-5 text-body`}>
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

          <section className="space-y-3" aria-labelledby="ktl-myths">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="ktl-myths" className="text-h2">Myth or fact?</h2>
              <p className="flex items-center gap-3 text-sm">
                <span aria-live="polite" className="rounded-full bg-white px-3 py-1 font-medium ring-1 ring-black/10">
                  {right} of {MYTHS.length} right
                </span>
                {Object.keys(answers).length > 0 && (
                  <button type="button" onClick={() => setAnswers({})} className={link}>
                    Start over
                  </button>
                )}
              </p>
            </div>
            <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-5 sm:px-5" aria-label="Myth or fact cards">
              {MYTHS.map((m, i) => {
                const guess = answers[i];
                const flipped = guess !== undefined;
                const correct = guess === m.answer;
                const tone = TOPICS[i % TOPICS.length];
                return (
                  <li key={m.statement} className="w-[82%] shrink-0 snap-center [perspective:1200px] sm:w-[300px]">
                    <div
                      className={`grid h-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${
                        flipped ? "[transform:rotateY(180deg)]" : ""
                      }`}
                    >
                      <div
                        aria-hidden={flipped}
                        className={`${card} flex min-h-[260px] flex-col justify-between gap-5 p-5 [backface-visibility:hidden] [grid-area:1/1]`}
                      >
                        <div className="space-y-3">
                          <span className="inline-block rounded-full px-2.5 py-1 text-xs font-medium" style={{ background: tone.tint, color: tone.strong }}>
                            {i + 1} of {MYTHS.length}
                          </span>
                          <p className="text-body font-medium">{m.statement}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {(["Myth", "Fact"] as const).map((choice) => (
                            <button
                              key={choice}
                              type="button"
                              disabled={flipped}
                              onClick={() => setAnswers((prev) => ({ ...prev, [i]: choice }))}
                              className={`min-h-[44px] rounded-xl border text-sm font-medium transition hover:-translate-y-0.5 motion-reduce:transform-none ${focusRing}`}
                              style={{ background: tone.tint, borderColor: tone.line, color: tone.strong }}
                            >
                              {choice}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div
                        aria-hidden={!flipped}
                        className="flex min-h-[260px] flex-col gap-3 rounded-2xl p-5 text-white shadow-[0_6px_24px_-8px_rgba(60,45,20,0.25)] [backface-visibility:hidden] [grid-area:1/1] [transform:rotateY(180deg)]"
                        style={{ background: tone.strong }}
                      >
                        {flipped && (
                          <div role="status" className="space-y-3">
                            <p className="text-sm font-medium">
                              {correct ? "You got it." : "Not quite."} It's a {m.answer.toLowerCase()}.
                            </p>
                            <p className="text-body">{m.why}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-3" aria-labelledby="ktl-questions">
            <h2 id="ktl-questions" className="text-h2">Questions people ask</h2>
            <Accordion type="single" collapsible className={`${card} w-full px-5`}>
              {questions.map((item) => {
                const t = topicOf(item.topic);
                const Icon = t.icon;
                return (
                  <AccordionItem key={item.q} value={item.q} className="border-black/10 last:border-b-0">
                    <AccordionTrigger className="gap-3 text-left text-body font-medium">
                      <span className="flex items-start gap-3">
                        <span
                          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                          style={{ background: t.tint, color: t.strong }}
                          title={t.label}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>{item.q}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className={`pl-10 text-body ${muted}`}>{item.a}</AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </section>

          <section className="space-y-4" aria-labelledby="ktl-state">
            <h2 id="ktl-state" className="text-h2">Pick your state</h2>

            <div className="relative max-w-sm">
              <input
                type="text"
                aria-label="Type your state"
                placeholder="Type your state"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matches[0]) pickState(matches[0].abbr, true);
                }}
                className={`w-full min-h-[48px] rounded-xl border border-black/20 bg-white px-4 text-body placeholder:text-[#6B645A] ${focusRing}`}
                style={{ color: INK }}
              />
              {matches.length > 0 && (
                <ul className={`${card} absolute left-0 right-0 top-full z-10 mt-1 overflow-hidden p-1`} aria-label="Matching states">
                  {matches.map((s) => (
                    <li key={s.abbr}>
                      <button
                        type="button"
                        onClick={() => pickState(s.abbr, true)}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-body hover:bg-[#F3EEE6] ${focusRing}`}
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              role="group"
              aria-label="Map of US states"
              className="mx-auto grid max-w-xl gap-[3px] sm:gap-1.5"
              style={{ gridTemplateColumns: "repeat(11, minmax(0, 1fr))" }}
            >
              {TILES.map(([code, row, col]) => {
                const on = code === abbr;
                const other = code === stateB?.abbr;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-label={BY_ABBR.get(code)?.name ?? code}
                    aria-pressed={on}
                    onClick={() => pickState(code)}
                    className={`aspect-square rounded-md border text-[10px] font-semibold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:-translate-y-0.5 motion-reduce:transform-none sm:rounded-lg sm:text-xs ${focusRing}`}
                    style={{
                      gridRow: row,
                      gridColumn: col,
                      ...(on
                        ? { background: accent.strong, borderColor: accent.strong, color: "#fff" }
                        : other
                          ? { background: accent.tint, borderColor: accent.strong, color: accent.strong }
                          : { background: "#fff", borderColor: "rgba(0,0,0,0.12)", color: INK }),
                    }}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {state && (
              <article className={`${card} overflow-hidden`} aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4" style={{ background: activeTab.tint }}>
                  <h3 className="text-h2" style={{ color: activeTab.strong }}>
                    {state.name}
                    {stateB ? ` and ${stateB.name}` : ""}
                  </h3>
                  <button
                    type="button"
                    aria-expanded={comparing}
                    onClick={() => {
                      setComparing((v) => !v);
                      setAbbrB("");
                    }}
                    className={`min-h-[36px] rounded-full border bg-white px-3 text-sm font-medium ${focusRing}`}
                    style={{ borderColor: activeTab.line, color: activeTab.strong }}
                  >
                    {comparing ? "Stop comparing" : "Compare with another state"}
                  </button>
                </div>

                <div role="tablist" aria-label="Topics" className="flex gap-1 overflow-x-auto border-b border-black/10 px-3 pt-2">
                  {TOPICS.map((t, i) => {
                    const on = t.id === tab;
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        id={`ktl-tab-${t.id}`}
                        aria-selected={on}
                        aria-controls="ktl-panel"
                        tabIndex={on ? 0 : -1}
                        onClick={() => setTab(t.id)}
                        onKeyDown={(e) => onTabKey(e, i)}
                        className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1F1B16]`}
                        style={on ? { borderColor: t.strong, color: t.strong, background: t.tint } : { borderColor: "transparent", color: "#544E45" }}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <div id="ktl-panel" role="tabpanel" aria-labelledby={`ktl-tab-${tab}`} className="space-y-4 p-5">
                  {comparing && (
                    <div className="relative max-w-sm">
                      <select
                        aria-label="Pick a second state"
                        autoComplete="off"
                        value={abbrB}
                        onChange={(e) => setAbbrB(e.target.value)}
                        className={`w-full min-h-[44px] appearance-none rounded-xl border border-black/20 bg-white px-4 pr-10 text-body ${focusRing}`}
                        style={{ color: INK }}
                      >
                        <option value="">Pick a second state</option>
                        {SORTED_STATES.filter((s) => s.abbr !== abbr).map((s) => (
                          <option key={s.abbr} value={s.abbr}>{s.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden="true" />
                    </div>
                  )}
                  <div className={stateB ? "grid gap-4 sm:grid-cols-2" : ""}>
                    {[state, ...(stateB ? [stateB] : [])].map((s) => (
                      <div
                        key={s.abbr}
                        className={`space-y-2 text-body ${stateB ? "rounded-xl border p-4" : ""}`}
                        style={stateB ? { borderColor: activeTab.line } : undefined}
                      >
                        {stateB && (
                          <p className="text-sm font-semibold" style={{ color: activeTab.strong }}>{s.name}</p>
                        )}
                        <TopicBody state={s} topic={tab} />
                      </div>
                    ))}
                  </div>
                </div>

                <p className={`border-t border-black/10 px-5 py-4 text-caption ${muted}`}>
                  Last checked {LAST_CHECKED}. Not reviewed by a lawyer yet.
                </p>
              </article>
            )}
          </section>

          <section className="space-y-3" aria-labelledby="ktl-sources">
            <h2 id="ktl-sources" className="text-h2">Where this comes from</h2>
            <ul className="space-y-2 text-body">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a href={s.url} {...ext} className={link}>{s.label}</a>
                </li>
              ))}
            </ul>
            <p className={`text-body ${muted}`}>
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
