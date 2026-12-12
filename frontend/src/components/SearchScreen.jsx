import { useState } from "react";
import { Search, Loader2, X } from "lucide-react";

const QUICK_PICKS = [
  { id: "pizza", label: "Pizza", icon: "/pizza.png" },
  { id: "ramen", label: "Ramen", icon: "/ramen.png" },
  { id: "tacos", label: "Tacos", icon: "/taco.png" },
  { id: "thai", label: "Thai", icon: "/thai.png" },
  { id: "burgers", label: "Burgers", icon: "/burger.png" },
  { id: "brunch", label: "Brunch", icon: "/brunch.png" },
  { id: "shawarma", label: "Shawarma", icon: "/shawarma.png" },
  { id: "pasta", label: "Pasta", icon: "/pasta.png" },
];

export default function SearchScreen({ onSearch, loading }) {
  const [craving, setCraving] = useState("");

  function handleSubmit(e) {
    e?.preventDefault();
    const term = craving.trim();
    if (!term || loading) return;
    onSearch(term);
  }

  function pickQuick(id) {
    if (loading) return;
    setCraving(id);
    onSearch(id);
  }

  const hasText = Boolean(craving.trim());

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-7 pt-14 sm:pt-24">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-[40px] font-bold tracking-[-0.03em] text-[#111312] leading-[1.08]">
          Where are we eating?
        </h1>
        <p className="text-[15px] sm:text-base text-[#5C6660] leading-relaxed max-w-xl">
          Pick a craving, save up to 3 spots to try, and log where you’ve been.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 p-1.5 pl-4 bg-white rounded-xl border border-[#111312]/15 focus-within:border-[#C84B31]/65 focus-within:ring-2 focus-within:ring-[#C84B31]/15 transition-all">
        <Search size={18} className="text-[#666C68] shrink-0" />
        <input
          type="text"
          value={craving}
          onChange={(e) => setCraving(e.target.value)}
          placeholder="Search a dish, spot, or vibe..."
          className="w-full bg-transparent text-base text-[#111312] placeholder:text-[#7B827D] focus:outline-none py-1.5"
        />
        {craving && (
          <button
            type="button"
            onClick={() => setCraving("")}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#666C68] hover:text-[#111312] hover:bg-[#F2F1ED] transition-colors shrink-0"
            aria-label="Clear search">
            <X size={14} />
          </button>
        )}
        <button
          type="submit"
          disabled={loading || !hasText}
          className={`h-9 px-4 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 shrink-0 ${
            hasText
              ? "bg-[#C84B31] hover:bg-[#B03F27] text-white cursor-pointer"
              : "bg-[#F2F1ED] text-[#8E9590] cursor-not-allowed"
          }`}>
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Finding</span>
            </>
          ) : (
            "Find"
          )}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {QUICK_PICKS.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => pickQuick(id)}
            disabled={loading}
            className="h-10 px-3.5 bg-white hover:bg-[#F7F6F2] active:bg-[#EFECE6] rounded-lg border border-[#111312]/15 hover:border-[#111312]/35 disabled:opacity-50 transition-colors inline-flex items-center gap-2.5 cursor-pointer">
            <img
              src={icon}
              alt=""
              className="w-5 h-5 object-contain shrink-0"
            />
            <span className="text-sm font-medium text-[#111312]">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
