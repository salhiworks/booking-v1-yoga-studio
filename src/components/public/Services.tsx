import { ArrowUpRight, Clock } from "lucide-react";
import type { Service } from "@/types/database";
import { formatDuration, formatPrice } from "@/lib/utils";
import { imageForService } from "@/lib/images";

interface Props {
  services: Service[];
  loading: boolean;
  onBook: (service: Service) => void;
}

export function Services({ services, loading, onBook }: Props) {
  return (
    <section id="practice" className="relative py-24 lg:py-32">
      <div className="container-edge">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <div className="eyebrow mb-5">The Practice</div>
            <h2 className="font-display text-[40px] sm:text-[52px] leading-[1.05] tracking-tight text-ink text-balance">
              Classes shaped for every body,
              <span className="italic text-sage-500"> every season of life.</span>
            </h2>
          </div>
          <p className="lg:max-w-sm text-[15px] leading-relaxed text-ink-muted">
            From slow, grounding restorative sessions to vibrant Vinyasa flows
            — each class is taught by certified instructors who hold space with
            care and intention.
          </p>
        </div>

        {loading ? (
          <ServicesSkeleton />
        ) : services.length === 0 ? (
          <EmptyServices />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {services.map((service, idx) => (
              <ServiceCard
                key={service.id}
                service={service}
                onBook={onBook}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  onBook,
  index,
}: {
  service: Service;
  onBook: (s: Service) => void;
  index: number;
}) {
  return (
    <article
      className="group surface-raised overflow-hidden flex flex-col animate-fadeUp"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative aspect-[5/4] overflow-hidden">
        <img
          src={imageForService(service.name)}
          alt={`${service.name} — yoga class scene`}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="bg-ivory-50/95 text-ink-soft text-[11px] uppercase tracking-wider2 px-2.5 py-1 rounded-full backdrop-blur">
            <Clock className="inline w-3 h-3 mr-1 -mt-0.5" />
            {formatDuration(service.duration_minutes)}
          </span>
        </div>
        <div className="absolute bottom-4 right-4">
          <span className="bg-ink/85 text-ivory-50 text-[12px] tracking-wide px-3 py-1.5 rounded-full backdrop-blur">
            {formatPrice(service.price)}
          </span>
        </div>
      </div>

      <div className="p-7 flex flex-col flex-1">
        <h3 className="font-display text-[24px] leading-tight text-ink">
          {service.name}
        </h3>
        {service.description && (
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted line-clamp-3">
            {service.description}
          </p>
        )}

        <div className="mt-6 pt-5 border-t border-stone-100 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider2 text-stone-400">
            Open enrollment
          </span>
          <button
            onClick={() => onBook(service)}
            className="inline-flex items-center gap-1.5 text-[13px] text-ink hover:text-sage-500 font-medium group/btn"
          >
            Reserve
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="surface-raised overflow-hidden">
          <div className="aspect-[5/4] bg-stone-100 animate-pulse" />
          <div className="p-7 space-y-3">
            <div className="h-5 w-2/3 bg-stone-100 animate-pulse rounded" />
            <div className="h-3 w-full bg-stone-100 animate-pulse rounded" />
            <div className="h-3 w-4/5 bg-stone-100 animate-pulse rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyServices() {
  return (
    <div className="surface-raised p-12 text-center">
      <p className="font-display text-2xl text-ink">Class schedule coming soon</p>
      <p className="mt-2 text-ink-muted">
        Our weekly class offerings will appear here shortly.
      </p>
    </div>
  );
}
