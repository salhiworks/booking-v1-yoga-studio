import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/public/Navbar";
import { Hero } from "@/components/public/Hero";
import { Services } from "@/components/public/Services";
import { About } from "@/components/public/About";
import { Booking } from "@/components/public/Booking";
import { Footer } from "@/components/public/Footer";
import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import type { Service } from "@/types/database";

export default function HomePage() {
  const { settings, error: settingsError, refresh: refreshSettings } = useBusinessSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  // "setup": the table is missing (a new, empty Supabase project); "failed": anything else.
  const [servicesError, setServicesError] = useState<"setup" | "failed" | null>(null);
  const [servicesReload, setServicesReload] = useState(0);
  const [preselectedService, setPreselectedService] = useState<Service | null>(null);

  useEffect(() => {
    setServicesError(null);
    (async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true });
      setServicesError(
        error ? (error.code === "PGRST205" || error.code === "42P01" ? "setup" : "failed") : null
      );
      setServices(data ?? []);
      setLoadingServices(false);
    })();
  }, [servicesReload]);

  function scrollToBook() {
    const el = document.getElementById("book");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bookService(service: Service) {
    setPreselectedService(service);
  }

  return (
    <div className="min-h-screen bg-ivory-50">
      <Navbar settings={settings} onBookClick={scrollToBook} />
      <main>
        <Hero settings={settings} onBookClick={scrollToBook} />
        <Services
          services={services}
          loading={loadingServices}
          onBook={bookService}
        />
        <About />
        <Booking
          services={services}
          settings={settings}
          loadError={
            servicesError === "setup" || settingsError === "setup"
              ? "setup"
              : servicesError || settingsError
          }
          onRetryLoad={() => {
            if (servicesError) setServicesReload((n) => n + 1);
            if (settingsError) refreshSettings();
          }}
          preselectedService={preselectedService}
          onClearPreselect={() => setPreselectedService(null)}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
