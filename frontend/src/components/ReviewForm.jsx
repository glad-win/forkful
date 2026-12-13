import { X } from "lucide-react";

const SCORE_TEXT = {
  1: "1 / 5 · Rough",
  2: "2 / 5 · Below average",
  3: "3 / 5 · Solid",
  4: "4 / 5 · Great",
  5: "5 / 5 · Standout",
};

export default function ReviewForm({
  restaurant,
  rating,
  onRatingChange,
  note,
  onNoteChange,
  onSave,
  onCancel,
  showClose = true,
}) {
  const neighbourhood =
    restaurant?.location?.neighborhood?.[0] || restaurant?.location?.locality;
  const address = [restaurant?.location?.address, neighbourhood]
    .filter(Boolean)
    .join(", ");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
      className="bg-white rounded-none p-5 flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#111312]/10">
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#111312] truncate">
            {restaurant?.name}
          </h3>
          {address && (
            <p className="text-sm text-[#5C6660] truncate mt-0.5">{address}</p>
          )}
        </div>

        {showClose && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to card"
            className="w-8 h-8 rounded-lg text-[#5C6660] hover:text-[#111312] hover:bg-[#F3F1EC] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer">
            <X size={15} />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#5C6660]">Rating</span>
          <span className="text-xs font-medium text-[#C84B31] tabular-nums">
            {SCORE_TEXT[rating] || `${rating} / 5`}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((value) => {
            const active = rating === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onRatingChange(value)}
                aria-pressed={active}
                className={`h-9 rounded-lg border text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C84B31] border-[#C84B31] text-white"
                    : "bg-[#FAF9F6] border-[#111312]/12 text-[#111312] hover:bg-[#F3F1EC]"
                }`}>
                {value}
              </button>
            );
          })}
        </div>
      </div>

      <textarea
        value={note}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="Optional note (dish to order, vibe...)"
        rows={3}
        className="w-full min-h-[84px] rounded-lg bg-[#FAF9F6] border border-[#111312]/12 focus:border-[#C84B31] focus:bg-white focus:outline-none px-3 py-2 text-base sm:text-sm leading-snug text-[#111312] placeholder:text-[#8E9590] resize-none transition-colors"
      />

      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#111312]/10">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 px-3 rounded-lg bg-[#F3F1EC] hover:bg-[#EAE8E3] text-[#111312] text-xs sm:text-sm font-medium transition-colors cursor-pointer">
          Cancel
        </button>
        <button
          type="submit"
          className="h-10 px-3 rounded-lg bg-[#C84B31] hover:bg-[#B03F27] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer">
          Save visit
        </button>
      </div>
    </form>
  );
}
