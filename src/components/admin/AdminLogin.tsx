import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Lock, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Lotus } from "@/components/icons/Lotus";

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message || "Sign in failed. Check your credentials and try again.");
      }
      // success path handled by onAuthStateChange in AdminPage
    } catch (e: any) {
      setError(e?.message ?? "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-100 px-6 py-16 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-sage-100/60 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-[480px] h-[480px] rounded-full bg-clay-100/50 blur-3xl" />

      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-[13px] text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="w-4 h-4" /> Back to studio
      </Link>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-9">
          <div className="inline-flex w-14 h-14 rounded-full bg-ink text-ivory-50 items-center justify-center mb-5 shadow-soft">
            <Lotus className="w-7 h-7" />
          </div>
          <div className="eyebrow !text-stone-400 mb-3 !justify-center !flex">Studio Admin</div>
          <h1 className="font-display text-[34px] leading-tight text-ink">
            Welcome back.
          </h1>
          <p className="mt-2 text-ink-muted text-[14.5px]">
            Sign in to manage your studio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="surface-raised p-7 space-y-5">
          <div>
            <label htmlFor="login-email" className="field-label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                id="login-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input pl-10"
                placeholder="you@studio.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="field-label">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input pl-10"
                placeholder="Your password"
              />
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full !rounded-xl"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[12.5px] text-stone-400">
          Access is limited to authorized studio staff.
        </p>
      </div>
    </div>
  );
}
