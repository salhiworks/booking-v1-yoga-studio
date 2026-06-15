import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Overview } from "@/components/admin/Overview";
import { Appointments } from "@/components/admin/Appointments";
import { ServicesAdmin } from "@/components/admin/ServicesAdmin";
import { BusinessHoursAdmin } from "@/components/admin/BusinessHoursAdmin";
import { BlockedDatesAdmin } from "@/components/admin/BlockedDatesAdmin";
import { BusinessSettingsAdmin } from "@/components/admin/BusinessSettingsAdmin";
import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import { Lotus } from "@/components/icons/Lotus";

type AdminCheckState = "idle" | "checking" | "allowed" | "denied";

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminState, setAdminState] = useState<AdminCheckState>("idle");
  const { settings, refresh: refreshSettings } = useBusinessSettings();

  // Initial session check and subscription
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session ?? null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      // Keep session in sync but never sign anyone out automatically here.
      setSession(newSession ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Verify admin membership whenever we have a session
  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (!session) {
        setAdminState("idle");
        return;
      }
      setAdminState("checking");
      try {
        const { data: userRes } = await supabase.auth.getUser();
        const userId = userRes?.user?.id;
        if (!userId) {
          if (!cancelled) setAdminState("denied");
          return;
        }
        const { data, error } = await supabase
          .from("admin_users")
          .select("id, user_id")
          .eq("user_id", userId)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          // Do not sign out automatically — keep the session, mark denied for clarity.
          setAdminState("denied");
          return;
        }

        setAdminState(data ? "allowed" : "denied");
      } catch {
        if (!cancelled) setAdminState("denied");
      }
    }

    check();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setAdminState("idle");
  }

  if (authLoading) {
    return <FullPageLoader label="Preparing your studio…" />;
  }

  if (!session) {
    return <AdminLogin />;
  }

  if (adminState === "checking" || adminState === "idle") {
    return <FullPageLoader label="Verifying access…" />;
  }

  if (adminState === "denied") {
    return <NotAuthorized email={session.user?.email ?? null} onSignOut={handleSignOut} />;
  }

  const studioName = settings?.business_name || "Sāva Yoga";

  return (
    <AdminLayout
      email={session.user?.email ?? null}
      studioName={studioName}
      onSignOut={handleSignOut}
    >
      <Routes>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="services" element={<ServicesAdmin />} />
        <Route path="hours" element={<BusinessHoursAdmin />} />
        <Route path="blocked-dates" element={<BlockedDatesAdmin />} />
        <Route path="settings" element={<BusinessSettingsAdmin onSaved={refreshSettings} />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}

function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ivory-100 text-ink-muted">
      <div className="w-14 h-14 rounded-full bg-ink text-ivory-50 flex items-center justify-center mb-5 shadow-soft">
        <Lotus className="w-7 h-7" />
      </div>
      <div className="inline-flex items-center gap-2 text-[14px]">
        <Loader2 className="w-4 h-4 animate-spin" /> {label}
      </div>
    </div>
  );
}

function NotAuthorized({ email, onSignOut }: { email: string | null; onSignOut: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-100 px-6">
      <div className="max-w-md w-full text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-clay-50 border border-clay-100 text-clay-500 flex items-center justify-center mb-6">
          <Lotus className="w-7 h-7" />
        </div>
        <h1 className="font-display text-[30px] leading-tight text-ink">
          Not authorized
        </h1>
        <p className="mt-3 text-ink-muted text-[14.5px] leading-relaxed">
          You are signed in{email ? ` as ${email}` : ""}, but you are not authorized as an admin.
          Please contact the studio owner if you believe this is a mistake.
        </p>
        <div className="mt-7 flex flex-col gap-3">
          <button onClick={onSignOut} className="btn-primary">Sign out</button>
          <a href="/" className="btn-ghost">Return to the public site</a>
        </div>
      </div>
    </div>
  );
}
