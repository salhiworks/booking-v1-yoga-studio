import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lotus } from "@/components/icons/Lotus";
import { cn } from "@/lib/utils";
import type { BusinessSettings } from "@/types/database";

interface Props {
  settings: BusinessSettings | null;
  onBookClick: () => void;
}

const links = [
  { href: "#practice", label: "Practice" },
  { href: "#about", label: "Studio" },
  { href: "#book", label: "Schedule" },
  { href: "#visit", label: "Visit" },
];

export function Navbar({ settings, onBookClick }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const name = settings?.business_name || "Sāva Yoga";

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500",
        scrolled
          ? "backdrop-blur-md bg-ivory-50/80 border-b border-stone-200/60"
          : "bg-transparent"
      )}
    >
      <div className="container-edge flex items-center justify-between h-[72px]">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-full bg-sage-500/10 border border-sage-300/40 flex items-center justify-center text-sage-500 group-hover:bg-sage-500 group-hover:text-ivory-50 transition-colors duration-300">
            <Lotus className="w-5 h-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[19px] tracking-tight text-ink">
              {name}
            </span>
            <span className="text-[10px] uppercase tracking-wider2 text-stone-400 mt-0.5">
              Yoga Sanctuary
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[13px] text-ink-muted hover:text-ink relative transition-colors duration-200 group"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-ink group-hover:w-full transition-all duration-300" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onBookClick}
            className="hidden md:inline-flex btn-primary !py-2.5 !px-5 text-[13px]"
          >
            Reserve a class
          </button>
          <button
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full border border-stone-200 text-ink"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <div className="flex flex-col gap-1.5">
              <span className={cn("block w-4 h-px bg-ink transition-transform", open && "translate-y-[3px] rotate-45")} />
              <span className={cn("block w-4 h-px bg-ink transition-transform", open && "-translate-y-[3px] -rotate-45")} />
            </div>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-ivory-50/95 backdrop-blur-md animate-fadeIn">
          <div className="container-edge py-6 flex flex-col gap-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-ink text-[15px]"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                onBookClick();
              }}
              className="btn-primary mt-2 self-start"
            >
              Reserve a class
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
