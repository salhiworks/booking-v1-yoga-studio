// Production build without Supabase config: never show a broken site or a
// dashboard. Tell the site owner what to add instead.
export function SetupScreen() {
  return (
    <div className="min-h-screen bg-ivory-50 flex items-center justify-center px-6">
      <div className="surface-raised max-w-lg w-full p-8 md:p-10 text-center">
        <h1 className="font-display text-[30px] leading-tight text-ink">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-ink-muted">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
