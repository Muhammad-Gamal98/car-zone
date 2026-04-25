import { Moon, Sun } from "lucide-react";
import { useTheme } from "../theme/ThemeProvider";
import { cn } from "./ui/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-lg border border-gray-300 text-gray-700 transition-colors hover:border-black hover:text-black dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-400 dark:hover:text-white",
        className,
      )}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
