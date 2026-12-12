import { useState } from "react";
import { X } from "lucide-react";

const RATING_LABELS = ["Skip", "Fair", "Good", "Great", "Must-go"];

export default function ReviewForm({
  restaurant,
  rating,
  onRatingChange,
  note,
  onNoteChange,
  onSave,
  onCancel,
  compact = false,
}) {
  const [expanded, setExpanded] = useState(false);

  const nb =
    restaurant.location?.neighborhood?.[0] || restaurant.location?.locality;
  const address = [restaurant.location?.address, nb]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col bg-white rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-[#F5F2EB] border-b border-[#E0D9CD] flex items-start justify-between gap-3">
        <div
          className="min-w-0 flex-1 cursor-pointer"
          onClick={() => setExpanded((e) => !e)}>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1E6B52]">
            Log your visit
          </span>
          <h3
            className={`font-semibold tracking-tight text-[#16201C] leading-tight mt-0.5 ${
              compact ? "text-base" : "text-lg"
            } ${expanded ? "" : "truncate"}`}>
            {restaurant.name}
          </h3>
          {address && (
            <p
              className={`text-xs text-[#64706A] mt-0.5 ${
                expanded ? "" : "truncate"
              }`}>
              {address}
            </p>
          )}
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white border border-[#E0D9CD] flex items-center justify-center text-[#64706A] hover:text-[#16201C] transition-colors flex-shrink-0">
            <X size={15} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className={`flex flex-col gap-5 ${compact ? "p-4" : "p-5"}`}>
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-[#16201C]">
              How was it?
            </span>
            <span className="text-xs font-semibold text-[#1E6B52] tabular-nums">
              {RATING_LABELS[(rating || 3) - 1]} ({rating || 3}/5)
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((n) => {
              const active = rating === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => onRatingChange(n)}
                  className={`py-2.5 rounded-2xl text-xs font-semibold tabular-nums border transition-all flex flex-col items-center gap-0.5 ${
                    active
                      ? "bg-[#1E6B52] text-white border-[#1E6B52] shadow-sm"
                      : "bg-[#F5F2EB]/60 text-[#16201C] border-[#E0D9CD] hover:bg-[#EAE5DC]"
                  }`}>
                  <span className="text-sm">{n}</span>
                  <span
                    className={`text-[10px] font-medium ${
                      active ? "text-white/85" : "text-[#64706A]"
                    }`}>
                    {RATING_LABELS[n - 1]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#16201C] mb-2">
            Notes for next time
          </label>
          <textarea
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="What did you order? Worth coming back?"
            rows={compact ? 3 : 4}
            className="w-full bg-[#F5F2EB] border border-[#E0D9CD] rounded-2xl px-3.5 py-3 text-sm text-[#16201C] placeholder:text-[#64706A]/70 focus:outline-none focus:border-[#1E6B52] resize-none transition-colors"
          />
        </div>

        <div className="flex gap-2.5">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 rounded-2xl border border-[#E0D9CD] bg-white hover:bg-[#EAE5DC]/60 text-xs font-semibold text-[#16201C] transition-colors">
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            className="flex-1 py-3 rounded-2xl bg-[#1E6B52] hover:bg-[#175440] text-white text-xs font-semibold transition-colors shadow-sm">
            Save to Been Here
          </button>
        </div>
      </div>
    </div>
  );
}
