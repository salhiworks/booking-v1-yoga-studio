import { useEffect, useState } from "react";
import { Loader2, Plus, Pencil, Power, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { cn, formatDuration, formatPrice } from "@/lib/utils";
import type { Service } from "@/types/database";

interface FormState {
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}

const emptyForm: FormState = {
  name: "",
  description: "",
  duration_minutes: 60,
  price: 25,
  is_active: true,
};

export function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });
    setServices(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(s: Service) {
    const next = !s.is_active;
    setServices((cur) => cur.map((x) => (x.id === s.id ? { ...x, is_active: next } : x)));
    await supabase.from("services").update({ is_active: next }).eq("id", s.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Classes & sessions"
        title="Services"
        description="Add, edit, and manage every class you offer. Deactivated classes are hidden from the public site but kept here."
        actions={
          <button onClick={() => setCreating(true)} className="btn-primary !py-2.5 !px-5 text-[13px]">
            <Plus className="w-4 h-4" /> Add a class
          </button>
        }
      />

      {loading ? (
        <div className="surface-raised p-12 text-center text-ink-muted">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading classes…
        </div>
      ) : services.length === 0 ? (
        <div className="surface-raised p-12 text-center">
          <p className="font-display text-[22px] text-ink">No classes yet</p>
          <p className="mt-2 text-[13.5px] text-ink-muted">
            Create your first class — it'll appear on the public site immediately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((s) => (
            <article
              key={s.id}
              className={cn(
                "surface-raised p-6 flex flex-col gap-4 transition-all",
                !s.is_active && "opacity-70"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[22px] text-ink truncate">{s.name}</h3>
                  <div className="mt-1 flex items-center gap-2 text-[12px] text-stone-400">
                    <span>{formatDuration(s.duration_minutes)}</span>
                    <span className="w-1 h-1 rounded-full bg-stone-300" />
                    <span className="text-ink-soft">{formatPrice(s.price)}</span>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex text-[10.5px] uppercase tracking-wider2 px-2.5 py-1 rounded-full border",
                    s.is_active
                      ? "bg-sage-50 text-sage-500 border-sage-100"
                      : "bg-stone-100 text-stone-500 border-stone-200"
                  )}
                >
                  {s.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              {s.description && (
                <p className="text-[13.5px] leading-relaxed text-ink-muted line-clamp-3">{s.description}</p>
              )}

              <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between">
                <button
                  onClick={() => toggleActive(s)}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[12.5px] px-3 py-1.5 rounded-full border transition",
                    s.is_active
                      ? "border-stone-200 text-ink-muted hover:bg-stone-100"
                      : "border-sage-200 text-sage-500 hover:bg-sage-50"
                  )}
                >
                  <Power className="w-3.5 h-3.5" />
                  {s.is_active ? "Deactivate" : "Activate"}
                </button>
                <button
                  onClick={() => setEditing(s)}
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-ink hover:text-sage-500"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {(creating || editing) && (
        <ServiceModal
          initial={editing ?? null}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={() => {
            setCreating(false);
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function ServiceModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Service | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<FormState>(
    initial
      ? {
          name: initial.name,
          description: initial.description ?? "",
          duration_minutes: initial.duration_minutes,
          price: Number(initial.price),
          is_active: initial.is_active,
        }
      : emptyForm
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm({ ...form, [k]: v });
  }

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: Math.max(5, Math.round(form.duration_minutes)),
      price: Math.max(0, Number(form.price) || 0),
      is_active: form.is_active,
    };
    const op = initial
      ? supabase.from("services").update(payload).eq("id", initial.id)
      : supabase.from("services").insert(payload);
    const { error } = await op;
    if (error) {
      setError(error.message);
    } else {
      onSaved();
    }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button className="absolute inset-0 bg-ink/40 backdrop-blur-[2px] animate-fadeIn" onClick={onClose} aria-label="Close" />
      <div className="relative bg-ivory-50 w-full max-w-lg rounded-3xl shadow-deep animate-fadeUp overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">{initial ? "Edit class" : "New class"}</div>
            <h2 className="font-display text-[26px] text-ink leading-tight">
              {initial ? initial.name : "Add a yoga class"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full border border-stone-200 text-ink-muted hover:text-ink hover:bg-stone-100 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="field-label">Class name</label>
            <input
              className="field-input"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Vinyasa Flow"
            />
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea
              className="field-textarea"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="A breath-led flow suitable for students of all levels…"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Duration (minutes)</label>
              <input
                type="number"
                min={5}
                step={5}
                className="field-input"
                value={form.duration_minutes}
                onChange={(e) => set("duration_minutes", Number(e.target.value))}
              />
            </div>
            <div>
              <label className="field-label">Price</label>
              <input
                type="number"
                min={0}
                step={1}
                className="field-input"
                value={form.price}
                onChange={(e) => set("price", Number(e.target.value))}
              />
            </div>
          </div>
          <label className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-ivory-50">
            <div>
              <div className="text-[14px] text-ink font-medium">Active on public site</div>
              <div className="text-[12.5px] text-stone-400">Students can book this class.</div>
            </div>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => set("is_active", e.target.checked)}
              className="w-5 h-5 accent-sage-500"
            />
          </label>

          {error && (
            <div className="rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
              {error}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-stone-100 flex items-center justify-end gap-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button
            disabled={saving || !form.name.trim()}
            onClick={save}
            className={cn("btn-primary", (saving || !form.name.trim()) && "opacity-60 cursor-not-allowed")}
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : initial ? "Save changes" : "Create class"}
          </button>
        </div>
      </div>
    </div>
  );
}
