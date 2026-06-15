import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { BusinessSettings } from "@/types/database";

interface State {
  settings: BusinessSettings | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

export function useBusinessSettings(): State {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      setSettings(data ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { settings, loading, refresh: load };
}
