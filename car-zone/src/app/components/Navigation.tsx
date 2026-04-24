import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogIn, Menu, UserPlus, X } from "lucide-react";
import { CarZoneLogo } from "./CarZoneLogo";
import { ThemeToggle } from "./ThemeToggle";
import { authNavItems, primaryNavItems } from "../routes";
import { cn } from "./ui/utils";

const desktopNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "transition-colors",
    isActive
      ? "text-black dark:text-white"
      : "text-gray-600 hover:text-black dark:text-slate-300 dark:hover:text-white",
  );

const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-lg px-3 py-2 transition-colors",
    isActive
      ? "bg-gray-100 text-black dark:bg-slate-800 dark:text-white"
      : "text-gray-600 hover:bg-gray-50 hover:text-black dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
  );

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-950/95">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" onClick={closeMenu}>
            <CarZoneLogo />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={desktopNavLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <ThemeToggle />
            <NavLink
              to={authNavItems[0].to}
              className={({ isActive }) =>
                cn(
                  "inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm transition-colors dark:border-slate-700",
                  isActive
                    ? "border-black text-black dark:border-slate-400 dark:text-white"
                    : "text-gray-700 hover:border-black hover:text-black dark:text-slate-200 dark:hover:border-slate-400 dark:hover:text-white",
                )
              }
            >
              <LogIn size={18} />
              {authNavItems[0].label}
            </NavLink>
            <NavLink
              to={authNavItems[1].to}
              className={({ isActive }) =>
                cn(
                  "inline-flex h-10 items-center gap-2 rounded-lg bg-black px-4 text-sm text-white transition-colors hover:bg-gray-800",
                  isActive && "bg-gray-800",
                )
              }
            >
              <UserPlus size={18} />
              {authNavItems[1].label}
            </NavLink>
          </div>

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-gray-300 text-gray-700 transition-colors hover:border-black hover:text-black dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-400 dark:hover:text-white lg:hidden"
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((current) => !current)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="mt-4 border-t border-gray-200 pt-4 dark:border-slate-800 lg:hidden">
            <div className="grid gap-1">
              {primaryNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={mobileNavLinkClass}
                  onClick={closeMenu}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] gap-3">
              <ThemeToggle />
              <NavLink
                to={authNavItems[0].to}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 transition-colors hover:border-black hover:text-black dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-400 dark:hover:text-white"
                onClick={closeMenu}
              >
                <LogIn size={18} />
                {authNavItems[0].label}
              </NavLink>
              <NavLink
                to={authNavItems[1].to}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-black px-4 text-sm text-white transition-colors hover:bg-gray-800"
                onClick={closeMenu}
              >
                <UserPlus size={18} />
                {authNavItems[1].label}
              </NavLink>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
