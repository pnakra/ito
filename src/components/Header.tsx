import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const Header = () => {
  const { theme, setTheme } = useTheme();

  return (
    <header className="bg-background sticky top-0 z-50">
      <nav className="container mx-auto px-5 py-3 flex items-center justify-between">
        <Link 
          to="/check-in" 
          className="hover:opacity-80 transition-opacity flex flex-col items-start leading-none"
        >
          <span className="text-[20px] font-medium tracking-[-0.5px] text-foreground">ito</span>
          <span
            className="text-muted-foreground"
            style={{
              fontFamily: '"Newsreader", "Georgia", serif',
              fontSize: '11px',
              fontStyle: 'italic',
              letterSpacing: '-0.3px',
            }}
          >
            is this ok?
          </span>
        </Link>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => { window.location.replace("https://weather.com"); }}
            className="text-[12px] text-muted-foreground hover:text-foreground border border-border rounded-md px-2.5 py-1 transition-colors"
            aria-label="Quick exit — leaves this page immediately"
          >
            Exit
          </button>
          <Link
            to="/blog"
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            Resources
          </Link>
          <Link
            to="/about"
            className="text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </Link>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;
