import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { BusinessSettings } from "@/types/database";

interface State {
  settings: BusinessSettings | null;
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
}

export function useBusinessSettings(): State {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = async () => {
    try {
      const { data, error: e } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      setError(!!e);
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
