/**
 * Centralized image URLs for easy replacement. All URLs are stable Unsplash
 * sources chosen for premium yoga studio imagery: calm interiors, natural
 * light, instructor-led classes, restorative setups, meditation, and props.
 */

export const heroImages = {
  primary:
    "https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=1600&q=80",
  secondary:
    "https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&w=900&q=80",
  accent:
    "https://images.unsplash.com/photo-1604881991720-f91add269bed?auto=format&fit=crop&w=900&q=80",
};

export const aboutImages = {
  studio:
    "https://images.unsplash.com/photo-1593810450967-f9c42742e326?auto=format&fit=crop&w=1200&q=80",
  detail:
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
  instructor:
    "https://images.unsplash.com/photo-1588286840104-8957b019727f?auto=format&fit=crop&w=900&q=80",
};

export const bookingImage =
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1400&q=80";

export const ambientImages = {
  candles:
    "https://images.unsplash.com/photo-1532798442725-41036acc7489?auto=format&fit=crop&w=900&q=80",
  plants:
    "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=80",
};

/**
 * Match a service name to a niche-relevant image. Falls back to a calm
 * studio interior when nothing matches, so the layout always looks complete.
 */
export function imageForService(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("beginner") || n.includes("foundation"))
    return "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("vinyasa") || n.includes("flow") || n.includes("hatha"))
    return "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("restor") || n.includes("yin") || n.includes("gentle"))
    return "https://images.unsplash.com/photo-1593810450967-f9c42742e326?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("private") || n.includes("one-on-one") || n.includes("1-on-1"))
    return "https://images.unsplash.com/photo-1599447421416-3414500d18a5?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("prenatal") || n.includes("mother"))
    return "https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("medit") || n.includes("breath") || n.includes("mindful"))
    return "https://images.unsplash.com/photo-1474418397713-7ede21d49118?auto=format&fit=crop&w=1000&q=80";
  if (n.includes("power") || n.includes("ashtanga") || n.includes("dynamic"))
    return "https://images.unsplash.com/photo-1588286840104-8957b019727f?auto=format&fit=crop&w=1000&q=80";
  return "https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=1000&q=80";
}
