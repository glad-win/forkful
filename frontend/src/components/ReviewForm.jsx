import { useState } from "react";

export default function ReviewForm({
  restaurant,
  rating,
  onRatingChange,
  note,
  onNoteChange,
  onSave,
  onCancel,
  compact = false,
  edgeHeader = false,
}) {
  const [expanded, setExpanded] = useState(false);

  const nb =
    restaurant.location?.neighborhood?.[0] || restaurant.location?.locality;
  const address = [restaurant.location?.address, nb]
    .filter(Boolean)
    .join(" · ");

  const pct = ((rating - 1) / 4) * 100;

  const header = (
    <div
      className={`flex items-center gap-3 cursor-pointer ${
        edgeHeader
          ? "px-5 py-5"
          : `rounded-2xl ${compact ? "px-3 py-4" : "px-3 py-5"}`
      }`}
      onClick={() => setExpanded((e) => !e)}
      style={{
        background:
          "linear-gradient(to right, #FFDD99 0%, #FFDD99 25%, #FFF5CC 50%, #FFDD99 75%, #FFDD99 100%)",
      }}>
      <img
        src="/clipboard.png"
        alt=""
        className={`flex-shrink-0 ${compact ? "w-10 h-10" : "w-12 h-12"}`}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`font-semibold leading-tight ${compact ? "text-base" : "text-lg"} ${expanded ? "" : "truncate"}`}>
          {restaurant.name}
        </p>
        {address && (
          <p
            className={`font-medium ${compact ? "text-sm" : "text-base"} ${expanded ? "" : "truncate"}`}>
            {address}
          </p>
        )}
      </div>
    </div>
  );

  const body = (
    <>
      <p className="text-lg font-bold">Did you enjoy it?</p>

      <div className="flex flex-col gap-3">
        <div className="relative flex items-center">
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={rating}
            onChange={(e) => onRatingChange(Number(e.target.value))}
            className="w-full rating-slider relative z-10"
            style={{
              background: `linear-gradient(to right, #4D4DE9 ${pct}%, #EBEBF8 ${pct}%)`,
            }}
          />
          <img
            src={`/${rating}-emoji.png`}
            alt={`${rating}`}
            className="absolute w-8 h-8 pointer-events-none z-20"
            style={{
              left: `calc(${pct}% + ${11 - pct * 0.22}px)`,
              transform: "translateX(-50%)",
            }}
          />
        </div>
        <div className="flex justify-between">
          <span className="text-xs font-semibold text-[#9292B4]">Very low</span>
          <span className="text-xs font-semibold text-[#9292B4]">
            Very high
          </span>
        </div>
      </div>

      <textarea
        value={note}
        onChange={(e) => onNoteChange(e.target.value)}
        placeholder="Example: I'm coming back tomorrow."
        rows={compact ? 3 : 4}
        className={`w-full bg-[#EBEBF8] rounded-xl px-4 text-base font-semibold placeholder:font-semibold placeholder:text-[#9292B4] focus:outline-none resize-none ${compact ? "py-3" : "py-3.5"}`}
      />

      {onCancel ? (
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className={`flex-1 bg-[#EBEBF8] font-semibold rounded-full text-base hover:bg-[#ddddf2] transition-colors ${compact ? "py-3" : "py-3.5"}`}>
            Cancel
          </button>
          <button
            onClick={onSave}
            className={`flex-1 bg-[#4D4DE9] hover:bg-[#3d3dd9] text-white text-base font-semibold rounded-full transition-colors ${compact ? "py-3" : "py-3.5"}`}>
            Save
          </button>
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            onClick={onSave}
            className={`w-64 bg-[#4D4DE9] hover:bg-[#3d3dd9] text-white text-base font-semibold rounded-full transition-colors ${compact ? "py-3" : "py-3.5"}`}>
            Save
          </button>
        </div>
      )}
    </>
  );

  if (edgeHeader) {
    return (
      <div className="flex flex-col">
        {header}
        <div className="flex flex-col gap-4 px-5 py-5">{body}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {header}
      {body}
    </div>
  );
}
