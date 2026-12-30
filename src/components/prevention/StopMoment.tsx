import { Button } from "@/components/ui/button";
import { Hand, Pause, X, Eye, Heart } from "lucide-react";
import type { RiskLevel } from "@/types/risk";
import type { StructuredSignals } from "@/types/signals";
import WitnessSafetyGuidance from "@/components/bystander/WitnessSafetyGuidance";
import { detectRegion, KIDS_HELP_PHONE, ALBERTA_ONE_LINE, PROVINCE_LINES, sexualViolenceSupportText } from "@/lib/crisisResources";
const region = detectRegion();

export type ReporterRole = "self" | "other" | "unsure";
export type WitnessTiming = "now" | "soon" | "already";

interface StopMomentProps {
  riskLevel: RiskLevel;
  stopMessage: string;
  onAcknowledge: () => void;
  onDismiss?: () => void;
  isCrisis?: boolean;
  /** Effective role, asked before classification. */
  role?: ReporterRole | null;
  witnessTiming?: WitnessTiming | null;
  witnessSignals?: Partial<StructuredSignals> | null;
  onlineContext?: boolean;
  harmed?: boolean;
  writerActed?: boolean;
}

const linkClass =
  "flex items-center justify-center w-full py-3 rounded-lg border border-signal-stop/20 text-signal-stop text-[14px] font-medium hover:bg-signal-stop/5 transition-colors";

const StopMoment = ({ riskLevel, stopMessage, onAcknowledge, onDismiss, isCrisis, role = null, witnessTiming = null, witnessSignals, onlineContext = false, harmed = false, writerActed = false }: StopMomentProps) => {
  const isRed = riskLevel === "red";
  // Crisis (self-harm) keeps its own frame.
  const isWitness = !isCrisis && role === "other";
  const isHarmed = harmed && !isCrisis && !isWitness;
  const harmedSuffix = " If someone did this to you, it's not your fault.";
  const visibleStopMessage = writerActed && !isHarmed && !isWitness && !isCrisis && stopMessage.endsWith(harmedSuffix)
    ? stopMessage.slice(0, -harmedSuffix.length)
    : stopMessage;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-background/95 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="max-w-lg w-full p-8 rounded-lg relative bg-card shadow-card animate-scale-in">
        {!isRed && onDismiss && (
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="flex flex-col items-center text-center space-y-6">
            <div className={`p-5 rounded-xl ${isHarmed ? "bg-muted" : isRed ? "bg-signal-stop/10" : "bg-signal-pause/10"}`}>
              {isHarmed ? (
                <Heart className="w-12 h-12 text-foreground" strokeWidth={1.5} />
              ) : isWitness ? (
                <Eye className={`w-12 h-12 ${isRed ? "text-signal-stop" : "text-signal-pause"}`} strokeWidth={1.5} />
              ) : isRed ? (
                <Hand className="w-12 h-12 text-signal-stop" strokeWidth={1.5} />
              ) : (
                <Pause className="w-12 h-12 text-signal-pause" strokeWidth={1.5} />
              )}
            </div>

            <h2 className={`text-h2 ${isHarmed ? "text-foreground" : isRed ? "text-signal-stop" : "text-signal-pause"}`}>
              {isCrisis
                ? "Hey — we see you."
                : isWitness
                  ? isRed ? "This sounds serious" : "Something about this is off"
                  : isHarmed
                    ? "This matters"
                    : isRed ? "Hold on" : "Something feels off"}
            </h2>

            {isWitness ? (
              <div className="text-body text-foreground/90 space-y-3 text-left w-full">
                {isRed && (
                  <div className="space-y-2">
                    <a href="tel:911" className={linkClass}>Call 911</a>
                    <p className="text-[14px]">If someone is passed out, can't respond, or is in danger, call 911.</p>
                  </div>
                )}
                <p>What can help:</p>
                <ul className="list-disc pl-5 space-y-1">
                  {witnessTiming === "now" && (
                    <>
                      <li>Text or call their friends. You don't have to be the one who steps in.</li>
                      <li>Tell whoever is in charge: a host, a sober monitor, an RA, security.</li>
                      <li>Or make an excuse that needs no explaining and get them out of there.</li>
                    </>
                  )}
                  {witnessTiming === "soon" && (
                    <>
                      {witnessSignals?.witnessSafety === "self" || witnessSignals?.witnessSafety === "both" || witnessSignals?.witnessSafety === "target" ? (
                        <li>Use a lower-profile option. Ask someone trusted to step in rather than confronting anyone.</li>
                      ) : (
                        <li>Say something plainly to the person planning it.</li>
                      )}
                      {witnessSignals?.targetPreference === "no-contact" ? (
                        <li>Ask someone they trust to check in instead of contacting them yourself.</li>
                      ) : witnessSignals?.targetPreference === "no-report" || witnessSignals?.targetPreference === "no-share" ? (
                        <li>Ask what they want before telling anyone else or sharing details.</li>
                      ) : (
                        <li>Tell the person at risk, or someone close to them, if you can.</li>
                      )}
                    </>
                  )}
                  {witnessTiming === "already" && (
                    <>
                      {witnessSignals?.targetPreference === "no-contact" ? (
                        <li>Ask someone they trust to check in instead of contacting them yourself.</li>
                      ) : (
                        <li>Check on them if you know them. Keep it short and let them lead.</li>
                      )}
                      {witnessSignals?.targetPreference === "no-report" || witnessSignals?.targetPreference === "no-share" ? (
                        <li>Keep what you saved private. Ask what they want before reporting or sharing it.</li>
                      ) : (
                        <li>Tell someone who can act: an adult you trust, or {sexualViolenceSupportText(region)}.</li>
                      )}
                    </>
                  )}
                </ul>
              </div>
            ) : (
              <p className="text-body text-foreground/90">
                {isHarmed
                  ? isRed
                    ? "If someone did this to you, it's not your fault, and you don't have to handle it alone. A parent or another adult you trust is a good first person to tell."
                    : "How this felt to you counts. You're allowed to not be okay with it, and to tell someone you trust."
                  : visibleStopMessage}
              </p>
            )}

            {isWitness && <WitnessSafetyGuidance signals={witnessSignals} online={onlineContext} />}

            <Button
              onClick={onAcknowledge}
              size="lg"
              variant="outline"
              className={`w-full py-5 font-medium transition-all ${
                isHarmed
                  ? "border-border text-foreground hover:bg-muted"
                  : isRed
                    ? "border-signal-stop/30 text-signal-stop hover:bg-signal-stop/5"
                    : "border-signal-pause/30 text-signal-pause hover:bg-signal-pause/5"
              }`}
            >
              Show me what you see
            </Button>
            {isRed && (
              <div className="w-full space-y-2 pt-2">
                <p className="text-[12px] text-muted-foreground text-center">
                  {isCrisis ? "You can talk to someone right now:" : isHarmed ? "If you want to talk to someone right now:" : "If someone is in danger right now:"}
                </p>
                <a href="tel:988" className={linkClass}>Call or text 988 — Crisis Lifeline</a>
                {region.country === "ca" ? (
                  <>
                    <a href={KIDS_HELP_PHONE.tel} className={linkClass}>Call Kids Help Phone at 1-800-668-6868</a>
                    <a href={KIDS_HELP_PHONE.sms} className={linkClass}>Text CONNECT to 686868, Kids Help Phone</a>
                    {region.alberta && <a href={ALBERTA_ONE_LINE.tel} className={linkClass}>Alberta One Line, call or text 1-866-403-8000 (9am to 9pm)</a>}
                    <a href={PROVINCE_LINES.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{PROVINCE_LINES.label}</a>
                  </>
                ) : (
                  <>
                    <a href="tel:18006564673" className={linkClass}>Call RAINN — 1-800-656-4673</a>
                    <a href="sms:741741?body=HOME" className={linkClass}>Text HOME to 741741 — Crisis Text Line</a>
                  </>
                )}
              </div>
            )}
          </div>
      </div>
    </div>
  );
};

export default StopMoment;
