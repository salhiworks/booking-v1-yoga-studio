import { ArrowUpRight, Sparkles } from "lucide-react";
import { heroImages } from "@/lib/images";
import type { BusinessSettings } from "@/types/database";

interface Props {
  settings: BusinessSettings | null;
  onBookClick: () => void;
}

export function Hero({ settings, onBookClick }: Props) {
  const studio = settings?.business_name || "Sāva Yoga";

  return (
    <section className="relative pt-[112px] pb-20 lg:pt-[140px] lg:pb-28 overflow-hidden">
      {/* Soft warm background wash */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-100 via-ivory-50 to-ivory-50" />
      <div className="absolute -top-32 -left-32 -z-10 w-[480px] h-[480px] rounded-full bg-sage-100/60 blur-3xl" />
      <div className="absolute -top-12 right-1/4 -z-10 w-[320px] h-[320px] rounded-full bg-clay-100/60 blur-3xl" />

      <div className="container-edge grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 animate-fadeUp">
          <div className="eyebrow mb-7">A Sanctuary in {settings?.business_address?.split(",")[0] || "the city"}</div>

          <h1 className="font-display text-[44px] leading-[1.05] sm:text-[56px] lg:text-[72px] tracking-tight text-ink text-balance">
            Move with breath.
            <span className="italic text-sage-500 block">Return to stillness.</span>
          </h1>

          <p className="mt-7 max-w-[520px] text-[17px] leading-relaxed text-ink-muted text-pretty">
            {studio} is a calm, modern yoga studio for thoughtful practice — guided
            Vinyasa flows, restorative classes, mindful breathwork, and private
            sessions held in a space designed for ease.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={onBookClick} className="btn-primary group">
              Reserve your class
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <a href="#practice" className="btn-outline">
              Explore the practice
            </a>
          </div>

          <div className="mt-12 flex items-center gap-8">
            <Stat label="Class booking" value="Online" />
            <div className="w-px h-10 bg-stone-200" />
            <Stat label="Levels welcome" value="All" />
            <div className="w-px h-10 bg-stone-200" />
            <Stat label="Sessions too" value="Private" />
          </div>
        </div>

        <div className="lg:col-span-6 relative animate-fadeUp" style={{ animationDelay: "120ms" }}>
          <div className="relative">
            {/* Main image */}
            <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden shadow-deep ring-1 ring-stone-200/70">
              <img
                src={heroImages.primary}
                alt="Calm yoga studio interior with soft natural light and yoga mats"
                className="w-full h-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <div className="text-ivory-50">
                  <div className="text-[11px] uppercase tracking-wider2 opacity-90 mb-1">Today, 7:00 AM</div>
                  <div className="font-display text-[22px] leading-tight">Sunrise Vinyasa</div>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-ivory-50/95 text-ink rounded-full px-3 py-1.5 text-[11px] uppercase tracking-wider2 backdrop-blur">
                  <Sparkles className="w-3 h-3" /> Open class
                </span>
              </div>
            </div>

            {/* Floating secondary image */}
            <div className="hidden md:block absolute -left-10 bottom-10 w-[220px] aspect-[3/4] rounded-2xl overflow-hidden shadow-card ring-1 ring-stone-200/80 animate-fadeUp" style={{ animationDelay: "240ms" }}>
              <img
                src={heroImages.secondary}
                alt="Restorative yoga setup with bolsters and props"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Floating note card */}
            <div className="hidden lg:flex absolute -right-4 -top-4 w-[230px] surface-raised p-5 flex-col gap-3 animate-fadeUp" style={{ animationDelay: "360ms" }}>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-sage-100 text-sage-500 flex items-center justify-center text-xs font-medium"><Sparkles className="w-3.5 h-3.5" /></span>
                <div className="text-[11px] text-stone-400 uppercase tracking-wider2">Before your class</div>
              </div>
              <p className="text-[13px] leading-relaxed text-ink-soft italic">
                Arrive a few minutes early, settle onto your mat, and follow the breath.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee strip */}
      <div className="container-edge mt-20">
        <div className="flex flex-wrap gap-x-12 gap-y-3 items-center justify-between border-t border-stone-200/70 pt-8 text-[11px] uppercase tracking-wider2 text-stone-400">
          <span>Vinyasa Flow</span>
          <span>·</span>
          <span>Restorative</span>
          <span>·</span>
          <span>Prenatal</span>
          <span>·</span>
          <span>Meditation</span>
          <span>·</span>
          <span>Breathwork</span>
          <span>·</span>
          <span>Private Sessions</span>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-display text-[28px] leading-none text-ink">{value}</div>
      <div className="mt-1 text-[11px] uppercase tracking-wider2 text-stone-400">{label}</div>
    </div>
  );
}
