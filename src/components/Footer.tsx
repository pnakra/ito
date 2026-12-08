import { Link, useLocation } from "react-router-dom";
import { detectRegion, KIDS_HELP_PHONE, RAINN } from "@/lib/crisisResources";

const Footer = () => {
  const { pathname } = useLocation();
  if (pathname === "/webinar") return null;
  const region = detectRegion();

  return (
    <footer className="border-t border-border/30 mt-auto">
      <div className="container mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-y-2">
        <p className="text-xs text-muted-foreground">
          © 2026
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          <a
            href="https://988lifeline.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            988
          </a>
          <a
            href={region.country === "ca" ? KIDS_HELP_PHONE.url : RAINN.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {region.country === "ca" ? "Kids Help Phone" : "RAINN"}
          </a>
          <Link to="/blog" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            Resources
          </Link>
          <Link to="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
