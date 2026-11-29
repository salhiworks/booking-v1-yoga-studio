import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { BusinessSettings } from "@/types/database";

interface State {
  settings: BusinessSettings | null;
  loading: boolean;
  // "setup": the table is missing (a new, empty Supabase project); "failed": anything else.
  error: "setup" | "failed" | null;
  refresh: () => Promise<void>;
}

export function useBusinessSettings(): State {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"setup" | "failed" | null>(null);

  const load = async () => {
    try {
      const { data, error: e } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      setError(e ? (e.code === "PGRST205" || e.code === "42P01" ? "setup" : "failed") : null);
      setSettings(data ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { settings, loading, error, refresh: load };
}
