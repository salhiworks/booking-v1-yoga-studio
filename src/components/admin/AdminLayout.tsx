import { ReactNode } from "react";
import { Sidebar } from "@/components/admin/Sidebar";

interface Props {
  email: string | null;
  studioName: string;
  onSignOut: () => void;
  children: ReactNode;
}

export function AdminLayout({ email, studioName, onSignOut, children }: Props) {
  return (
    <div className="min-h-screen flex bg-ivory-100/40 text-ink">
      <Sidebar email={email} onSignOut={onSignOut} studioName={studioName} />
      <main className="flex-1 min-w-0">
        <div className="lg:hidden border-b border-stone-200 bg-ivory-50/95 backdrop-blur sticky top-0 z-30 px-5 py-3 flex items-center justify-between">
          <span className="font-display text-[20px] text-ink">{studioName}</span>
          <button onClick={onSignOut} className="text-[12px] text-ink-muted hover:text-ink">
            Sign out
          </button>
        </div>
        <div className="p-6 md:p-10 max-w-[1240px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
