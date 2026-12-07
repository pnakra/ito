import PartnerKit, { PARTNER_KIT_CONFIG, type PartnerPageConfig } from "@/pages/PartnerKit";
import { PARTNERS_FAQ, PARTNERS_FLYER_ITO, PARTNERS_MESSAGES } from "@/data/partnersPage";

const CONFIG: PartnerPageConfig = {
  ...PARTNER_KIT_CONFIG,
  kitPage: "partners",
  defaultFocus: "ito",
  seo: {
    title: "Partner kit for schools, teams and youth programs | is this ok?",
    description: "Free for schools, teams and youth programs. Copy-ready messages, a printable flyer and answers to common staff questions about is this ok?, an anonymous tool for teens 13 and up from Override Labs.",
    path: "/partners",
  },
  eyebrow: "For schools, teams and youth programs",
  h1: "Everything you need to share is this ok? with the teens you teach, coach or mentor.",
  italicizeH1Phrase: true,
  sub: "Free for schools, teams and youth programs. For ages 13 and up. Built by Override Labs, an Illinois nonprofit working to prevent sexual violence.",
  calloutBody: "Teens use ito anonymously and we don't track them, so we can't see which schools, teams or programs are using it. A quick note about when and where you're sharing it is the only way we know it's reaching people, and it helps us keep it free.",
  rolloutIntro: "It's anonymous for teens, so this is the only way we know it's working. Planning ahead counts too.",
  wherePlaceholder: "Health class, team group chat, parent newsletter, program orientation...",
  orgLabel: "Your school, team or program name (optional)",
  messages: PARTNERS_MESSAGES,
  faq: PARTNERS_FAQ,
  flyerCopy: { ito: PARTNERS_FLYER_ITO },
  witnessLinkFor: ["bystander", "both"],
};

export default function Partners() {
  return <PartnerKit config={CONFIG} />;
}
