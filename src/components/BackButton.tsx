import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { backDestination } from "@/lib/backNavigation";

interface BackButtonProps {
  /** Fallback destination when there is no previous in-app page. */
  to?: string;
  label?: string;
  onClick?: () => void;
}

const BackButton = ({ to, label = "Back", onClick }: BackButtonProps) => {
  const navigate = useNavigate();

  // If custom onClick is provided, use that
  if (onClick) {
    return (
      <Button 
        variant="ghost" 
        size="sm" 
        className="gap-1.5 -ml-2 text-muted-foreground hover:text-foreground"
        onClick={onClick}
      >
        <ArrowLeft className="w-4 h-4" />
        {label}
      </Button>
    );
  }

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      className="gap-1.5 -ml-2 text-muted-foreground hover:text-foreground"
      onClick={() => {
        const destination = backDestination(window.history.state, to);
        if (destination === -1) navigate(-1);
        else navigate(destination, { replace: true });
      }}
    >
      <ArrowLeft className="w-4 h-4" />
      {label}
    </Button>
  );
};

export default BackButton;
