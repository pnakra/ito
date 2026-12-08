import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import CampusResources from "@/components/bystander/CampusResources";
import type { StructuredSignals } from "@/types/signals";
import { sexualViolenceSupportText } from "@/lib/crisisResources";
const SV = sexualViolenceSupportText();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface OutcomeFeedbackProps {
  outcomeId: string;
  /** Optional display override — the logged value stays `outcomeId`. */
  feedbackKey?: string;
  onReset: () => void;
  /** Witness-only: open the anonymous tip writer. */
  onTip?: () => void;
  /** Bystander beta only: show the beta feedback link. */
  beta?: boolean;
  /** Witness-only: show any campus links supplied with the pilot URL. */
  witness?: boolean;
  targetPreference?: StructuredSignals["targetPreference"];
}

export const feedbackMap: Record<string, string> = {
  stopped: "Stopping or asking is how you make sure everyone's okay.",
  "checked-in": "Stopping or asking is how you make sure everyone's okay.",
  "didnt-proceed": "Not going through with it is always an okay choice.",
  "not-sure": "When things feel confusing, it usually helps to slow down sooner.",
  "stepped-in": "Stepping in is hard. If you are still worried about them, checking in later helps too.",
  "checked-on-them": `Letting them lead is the right way to do it. ${cap(SV)} is there if they want options.`,
  "told-someone": "Telling someone who can act matters. Write down what you saw while it is fresh.",
  "saved-messages": "Keep it private and backed up. It keeps their options open.",
  "not-yet": `It is not too late to check on them, or to talk it through with ${SV}.`,
"prefer-not-to-say": "That's fine. When things feel unclear, slowing down is usually the move.",
  "witness-prefer-not-to-say": `That's fine. It is not too late to check on them, or to talk it through with ${SV}.`,
};


const OutcomeFeedback = ({ outcomeId, feedbackKey, onReset, onTip, beta, witness = false, targetPreference }: OutcomeFeedbackProps) => {
  const feedback = feedbackMap[feedbackKey ?? outcomeId] || feedbackMap["not-sure"];

  return (
    <div className="text-center space-y-6 py-6 animate-fade-in">
      <div className="bg-callout rounded-lg p-5">
        <p className="text-[17px] font-semibold text-callout-foreground">{feedback}</p>
      </div>
      
      {witness && <CampusResources targetPreference={targetPreference} />}

      {onTip && (
        <Button variant="outline" size="lg" onClick={onTip} className="w-full">
          Turn this into an anonymous tip
        </Button>
      )}

      <Button
        variant="ghost"
        onClick={onReset}
        className="text-muted-foreground text-caption"
      >
        <RotateCcw className="w-4 h-4 mr-2" />
        Start over
      </Button>

      {beta && (
        <Link
          to="/bystanderbeta/feedback"
          className="block text-muted-foreground text-caption underline"
        >
          Tell us what you think of this beta
        </Link>
      )}
    </div>
  );
};

export default OutcomeFeedback;
