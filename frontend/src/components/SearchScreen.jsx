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

  function submit(value) {
    const term = (value ?? craving).trim();
    if (!term || loading) return;
    onSearch(term);
  }

  const hasText = Boolean(craving.trim());

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-9 pt-2 sm:pt-4">
      {/* Hero */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#16201C] leading-[1.15]">
          What are you craving tonight?
        </h1>
        <p className="text-sm sm:text-base text-[#64706A] leading-relaxed">
          Shortlist up to 3 Toronto spots per craving, then log where you’ve
          been.
        </p>
      </div>

      {/* Unified Search Bar */}
      <div className="flex items-center gap-2 p-1.5 pl-4 bg-white rounded-2xl border border-[#E0D9CD] shadow-[0_1px_3px_rgba(22,32,28,0.05)] focus-within:border-[#1E6B52]/60 focus-within:ring-2 focus-within:ring-[#1E6B52]/10 transition-all">
        <Search size={17} className="text-[#64706A] flex-shrink-0" />
        <input
          type="text"
          value={craving}
          onChange={(e) => setCraving(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Pasta, tacos, coffee..."
          className="w-full bg-transparent text-sm sm:text-[15px] font-medium text-[#16201C] placeholder:text-[#64706A]/65 focus:outline-none py-2"
        />
        {craving && (
          <button
            type="button"
            onClick={() => setCraving("")}
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#64706A] hover:bg-[#EAE5DC] transition-colors flex-shrink-0"
            aria-label="Clear search">
            <X size={14} />
          </button>
        )}
        <button
          onClick={() => submit()}
          disabled={loading || !hasText}
          className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-2 flex-shrink-0 ${
            hasText
              ? "bg-[#1E6B52] hover:bg-[#175440] text-white shadow-sm"
              : "bg-[#F5F2EB] text-[#64706A]/70 cursor-not-allowed"
          }`}>
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Finding...</span>
            </>
          ) : (
            "Find spots"
          )}
        </button>
      </div>

      {/* Quick Picks */}
      <div className="flex flex-col gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64706A]/80">
          Quick picks
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {QUICK_PICKS.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => submit(id)}
              disabled={loading}
              className="group text-left py-3.5 px-4 bg-white rounded-2xl border border-[#E0D9CD] shadow-[0_1px_2px_rgba(22,32,28,0.04)] hover:border-[#1E6B52]/45 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-50 transition-all flex items-center gap-3">
              <img
                src={icon}
                alt=""
                className="w-9 h-9 object-contain flex-shrink-0 group-hover:scale-110 transition-transform"
              />
              <span className="text-sm sm:text-[15px] font-medium text-[#16201C]">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
