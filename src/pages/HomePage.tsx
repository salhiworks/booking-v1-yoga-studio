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
  const { settings } = useBusinessSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [preselectedService, setPreselectedService] = useState<Service | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("price", { ascending: true });
      setServices(data ?? []);
      setLoadingServices(false);
    })();
  }, []);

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
          preselectedService={preselectedService}
          onClearPreselect={() => setPreselectedService(null)}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
