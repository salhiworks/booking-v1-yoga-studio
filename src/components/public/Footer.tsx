import { Link } from "react-router-dom";
import { MapPin, Mail, Phone, Instagram, Facebook } from "lucide-react";
import { Lotus } from "@/components/icons/Lotus";
import type { BusinessSettings } from "@/types/database";

// Social profiles: add your profile URL to show its icon. Entries without a URL stay hidden.
const SOCIAL_LINKS: { label: string; href: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { label: "Instagram", href: "", Icon: Instagram },
  { label: "Facebook", href: "", Icon: Facebook },
];

export function Footer({ settings }: { settings: BusinessSettings | null }) {
  const name = settings?.business_name || "Sāva Yoga";
  const socialLinks = SOCIAL_LINKS.filter((link) => link.href);
  return (
    <footer id="visit" className="relative pt-24 pb-10 bg-stone-600 text-ivory-50 overflow-hidden">
      <div className="absolute inset-0 -z-0 opacity-10 bg-grain pointer-events-none" />
      <div className="container-edge relative">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-ivory-50/10 border border-ivory-50/20 flex items-center justify-center">
                <Lotus className="w-5 h-5 text-ivory-50" />
              </span>
              <div>
                <div className="font-display text-[22px] text-ivory-50">{name}</div>
                <div className="text-[10px] uppercase tracking-wider2 text-ivory-50/60">
                  Yoga Sanctuary
                </div>
              </div>
            </div>
            <p className="mt-6 text-[15px] leading-relaxed text-ivory-50/70 max-w-md">
              A quiet, modern studio for thoughtful yoga practice — breath,
              movement, and stillness, held with care.
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-7 flex gap-3">
                {socialLinks.map(({ label, href, Icon }) => (
                  <SocialLink key={label} Icon={Icon} label={label} href={href} />
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-3">
            <div className="text-[11px] uppercase tracking-wider2 text-ivory-50/50 mb-4">
              Studio
            </div>
            <ul className="space-y-3 text-[14px]">
              <li><a href="#practice" className="text-ivory-50/80 hover:text-ivory-50">Practice</a></li>
              <li><a href="#about" className="text-ivory-50/80 hover:text-ivory-50">About</a></li>
              <li><a href="#book" className="text-ivory-50/80 hover:text-ivory-50">Schedule</a></li>
              <li><Link to="/admin" className="text-ivory-50/80 hover:text-ivory-50">Studio admin</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-[11px] uppercase tracking-wider2 text-ivory-50/50 mb-4">
              Visit
            </div>
            <ul className="space-y-3.5 text-[14px]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-ivory-50/60" />
                <span className="text-ivory-50/85">
                  {settings?.business_address || "12 Linden Lane, Old Town"}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-ivory-50/60" />
                <a
                  className="text-ivory-50/85 hover:text-ivory-50"
                  href={`mailto:${settings?.business_email ?? "hello@savayoga.com"}`}
                >
                  {settings?.business_email || "hello@savayoga.com"}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-ivory-50/60" />
                <a
                  className="text-ivory-50/85 hover:text-ivory-50"
                  href={`tel:${settings?.business_phone ?? ""}`}
                >
                  {settings?.business_phone || "(555) 010-2487"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-ivory-50/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-[12px] text-ivory-50/60">
          <p>© {new Date().getFullYear()} {name}. All practice, no pressure.</p>
          <p className="italic">"Yoga is the journey of the self, through the self, to the self."</p>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({
  Icon,
  label,
  href,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="w-10 h-10 rounded-full border border-ivory-50/15 bg-ivory-50/5 flex items-center justify-center text-ivory-50/80 hover:bg-ivory-50 hover:text-ink transition-colors"
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}
