import { Leaf, Sun, HandHeart, Wind } from "lucide-react";
import { aboutImages } from "@/lib/images";

const pillars = [
  {
    icon: Wind,
    title: "Breath-led practice",
    text: "Every class begins with breath — a quiet invitation to slow down before we move.",
  },
  {
    icon: Leaf,
    title: "Grounded environment",
    text: "Natural wood, plants, and warm light shape a space that feels easy to inhabit.",
  },
  {
    icon: HandHeart,
    title: "Skilled instruction",
    text: "Our certified instructors hold space with care, attention, and quiet expertise.",
  },
  {
    icon: Sun,
    title: "Open to all",
    text: "From a first class to a long practice — we meet you where you are today.",
  },
];

export function About() {
  return (
    <section id="about" className="relative py-24 lg:py-32 bg-ivory-100/60">
      <div className="container-edge">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative grid grid-cols-5 grid-rows-6 gap-3 aspect-[5/6] max-w-[540px]">
              <div className="col-span-3 row-span-4 relative rounded-[24px] overflow-hidden shadow-card ring-1 ring-stone-200/60">
                <img
                  src={aboutImages.studio}
                  alt="Modern yoga studio interior with natural light and plants"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-2 row-span-3 col-start-4 relative rounded-[20px] overflow-hidden shadow-card ring-1 ring-stone-200/60">
                <img
                  src={aboutImages.instructor}
                  alt="Yoga instructor guiding a class"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-2 row-span-3 col-start-4 row-start-4 relative rounded-[20px] overflow-hidden shadow-card ring-1 ring-stone-200/60">
                <img
                  src={aboutImages.detail}
                  alt="Detail of yoga props and natural materials"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-3 row-span-2 row-start-5 surface-raised p-5 flex flex-col justify-center">
                <div className="text-[11px] uppercase tracking-wider2 text-stone-400 mb-1">
                  Est. 2014
                </div>
                <p className="font-display text-[20px] leading-tight text-ink italic">
                  A space made simply for the practice.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 animate-fadeUp">
            <div className="eyebrow mb-5">The Studio</div>
            <h2 className="font-display text-[40px] sm:text-[52px] leading-[1.05] tracking-tight text-ink text-balance">
              A quiet place to come back
              <span className="italic text-sage-500"> to yourself.</span>
            </h2>

            <p className="mt-6 text-[16px] leading-relaxed text-ink-muted max-w-xl">
              We built our studio as a refuge — warm wood floors, soft northern
              light, and only the things needed for honest practice. Whether
              you arrive after work, before sunrise, or during a season of
              change, you are welcome here.
            </p>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {pillars.map((p, i) => (
                <div
                  key={p.title}
                  className="animate-fadeUp"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <span className="inline-flex w-10 h-10 rounded-full bg-sage-100 text-sage-500 items-center justify-center">
                    <p.icon className="w-4 h-4" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-medium text-ink">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">
                    {p.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
