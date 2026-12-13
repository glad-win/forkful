import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  X,
  Heart,
  Check,
  MapPin,
  Globe,
  Phone,
  CheckCircle2,
} from "lucide-react";
import ReviewForm from "./ReviewForm";

export default function CardScreen({
  restaurants,
  searchTerm,
  savedSpots = [],
  onWantToTry,
  onTried,
  onRemoveWantToTry,
  onDone,
  onMyPlaces,
  categoryCount,
  categoryLimit,
}) {
  const [index, setIndex] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [rating, setRating] = useState(4);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [animDir, setAnimDir] = useState(null);
  const [entering, setEntering] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const animating = useRef(false);

  useEffect(() => {
    setMapLoaded(false);
    setExpanded(false);
  }, [index]);

  const total = restaurants.length;
  const current = restaurants[index];

  function animateAdvance(dir, callback) {
    if (animating.current) return;
    animating.current = true;
    setAnimDir(dir);
    setTimeout(() => {
      callback();
      setAnimDir(null);
      setEntering(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setEntering(false);
          animating.current = false;
        }),
      );
    }, 260);
  }

  function advance(dir = "left") {
    animateAdvance(dir, () => {
      if (index + 1 >= total) onDone();
      else setIndex((i) => i + 1);
    });
  }

  function openReview() {
    setRating(4);
    setNote("");
    setReviewing(true);
  }

  function closeReview() {
    setMapLoaded(false);
    setReviewing(false);
  }

  function handleSave() {
    onTried(current, rating, note);
    setReviewing(false);
    advance("left");
  }

  function renderShortlistBar() {
    return (
      <div className="bg-white rounded-xl border border-[#111312]/12 px-4 py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#5C6660] capitalize">
            {searchTerm} shortlist
          </span>
          <span className="text-xs font-semibold text-[#C84B31] tabular-nums">
            {categoryCount}/{categoryLimit} saved
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2">
          {Array.from({ length: categoryLimit }).map((_, i) => {
            const spot = savedSpots[i];
            if (spot) {
              return (
                <div
                  key={spot.fsq_place_id}
                  className="h-8 px-2.5 rounded-lg bg-[#FDF8F6] border border-[#C84B31]/25 flex items-center justify-between gap-1.5 min-w-0">
                  <span className="text-xs font-medium text-[#111312] truncate">
                    {spot.name}
                  </span>
                  {onRemoveWantToTry && (
                    <button
                      type="button"
                      onClick={() => onRemoveWantToTry(spot.fsq_place_id)}
                      title="Remove"
                      className="w-4 h-4 rounded flex items-center justify-center text-[#6E7872] hover:text-red-600 transition-colors shrink-0 cursor-pointer">
                      <X size={11} />
                    </button>
                  )}
                </div>
              );
            }
            return (
              <div
                key={`empty-${i}`}
                className="h-8 px-2.5 rounded-lg border border-dashed border-[#111312]/15 flex items-center justify-between text-[#8E9590]">
                <span className="text-[11px]">Slot {i + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (categoryCount >= categoryLimit) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-3">
        {renderShortlistBar()}

        <div className="bg-white rounded-xl border border-[#111312]/12 p-8 text-center flex flex-col items-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-[#FDF8F6] border border-[#C84B31]/25 text-[#C84B31] flex items-center justify-center">
            <CheckCircle2 size={28} strokeWidth={2} />
          </div>
          <div className="max-w-sm flex flex-col gap-1.5">
            <h3 className="text-lg font-semibold tracking-tight text-[#111312]">
              Your <span className="capitalize">{searchTerm}</span> shortlist is
              full
            </h3>
            <p className="text-sm text-[#5C6660] leading-relaxed">
              You have {categoryLimit} spots saved for{" "}
              <span className="capitalize">{searchTerm}</span>. Go try one first
              before adding more.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-sm pt-2">
            <button
              type="button"
              onClick={onMyPlaces}
              className="w-full sm:flex-1 h-10 shrink-0 bg-[#C84B31] hover:bg-[#B03F27] text-white font-medium px-4 rounded-lg transition-colors text-sm cursor-pointer">
              View My Places
            </button>
            <button
              type="button"
              onClick={onDone}
              className="w-full sm:flex-1 h-10 shrink-0 bg-[#F3F1EC] hover:bg-[#EAE8E3] text-[#111312] font-medium px-4 rounded-lg transition-colors text-sm cursor-pointer">
              New search
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const neighbourhood =
    current.location?.neighborhood?.[0] || current.location?.locality;
  const address = [current.location?.address, neighbourhood]
    .filter(Boolean)
    .join(", ");
  const categories = (current.categories || []).slice(0, 3);

  const cardTransform =
    animDir === "left"
      ? "translateX(-110%) rotate(-5deg)"
      : animDir === "right"
        ? "translateX(110%) rotate(5deg)"
        : entering
          ? "scale(0.96)"
          : "translateX(0) rotate(0deg) scale(1)";

  const cardOpacity = animDir ? 0 : entering ? 0 : 1;

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-3">
      {/* Visible Shortlist Bar Above Card */}
      {renderShortlistBar()}

      {/* Main Restaurant Card */}
      <div
        className="bg-white rounded-xl border border-[#111312]/12 overflow-hidden"
        style={{
          transform: cardTransform,
          opacity: cardOpacity,
          transition: animDir
            ? "transform 0.26s cubic-bezier(0.4,0,0.6,1), opacity 0.26s ease"
            : "transform 0.22s cubic-bezier(0.2,0,0,1), opacity 0.22s ease",
        }}>
        {/* Card Context Header */}
        <div className="px-5 py-2.5 bg-[#FAF9F6] border-b border-[#111312]/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] hover:text-[#111312] transition-colors cursor-pointer">
            <ArrowLeft size={13} />
            <span>All cravings</span>
          </button>

          <span className="text-xs font-semibold capitalize text-[#111312] tracking-tight">
            {searchTerm}
          </span>

          <span className="text-xs font-medium text-[#6E7872] tabular-nums">
            {index + 1} of {total}
          </span>
        </div>

        {/* Map or Review Form */}
        {reviewing ? (
          <div className="bg-white [&>*]:rounded-none [&>*]:border-0 [&>*]:shadow-none">
            <ReviewForm
              restaurant={current}
              rating={rating}
              onRatingChange={setRating}
              note={note}
              onNoteChange={setNote}
              onSave={handleSave}
              onCancel={closeReview}
            />
          </div>
        ) : (
          <>
            {/* Map */}
            <div className="relative h-48 sm:h-52 w-full bg-[#EAE8E3] border-b border-[#111312]/10 overflow-hidden">
              {!mapLoaded && (
                <div className="absolute inset-0 bg-[#EAE8E3] flex flex-col items-center justify-center gap-2 text-[#5C6660]">
                  <MapPin size={20} className="animate-pulse" />
                  <span className="text-xs font-medium">Loading map...</span>
                </div>
              )}
              <iframe
                key={current.fsq_place_id || index}
                title={`Map for ${current.name}`}
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                loading="eager"
                onLoad={() => setMapLoaded(true)}
                src={`https://www.google.com/maps?q=${encodeURIComponent(
                  (address || current.name) + ", Toronto",
                )}&output=embed`}
              />
            </div>

            <div className="p-5 flex flex-col gap-3.5">
              <div
                className="cursor-pointer"
                onClick={() => setExpanded((e) => !e)}>
                <h3
                  className={`text-xl sm:text-2xl font-semibold tracking-tight text-[#111312] leading-tight ${
                    expanded ? "" : "line-clamp-1"
                  }`}>
                  {current.name}
                </h3>

                {address && (
                  <p
                    className={`text-sm text-[#5C6660] mt-1 ${
                      expanded ? "" : "truncate"
                    }`}>
                    {address}
                  </p>
                )}
              </div>

              {/* Category tags & links */}
              {(categories.length > 0 || current.website || current.tel) && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {categories.map((cat) => (
                    <span
                      key={cat.fsq_category_id || cat.name}
                      className="px-2.5 py-1 rounded-md bg-[#F5F5F3] border border-[#111312]/10 text-xs font-medium text-[#5C6660]">
                      {cat.name}
                    </span>
                  ))}
                  {current.website && (
                    <a
                      href={current.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F5F3] border border-[#111312]/10 text-xs font-medium text-[#C84B31] hover:bg-[#FDF8F6] transition-colors">
                      <Globe size={11} />
                      Website
                    </a>
                  )}
                  {current.tel && (
                    <a
                      href={`tel:${current.tel}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5F5F3] border border-[#111312]/10 text-xs font-medium text-[#5C6660] hover:text-[#111312] transition-colors">
                      <Phone size={11} />
                      Call
                    </a>
                  )}
                </div>
              )}

              {/* Action Dock */}
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 pt-3 border-t border-[#111312]/10">
                <button
                  type="button"
                  onClick={() => advance("left")}
                  className="h-10 px-2 sm:px-3 rounded-lg whitespace-nowrap border border-[#111312]/15 bg-white hover:bg-[#FAF9F6] text-xs sm:text-sm font-medium text-[#5C6660] hover:text-[#111312] transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer">
                  <X size={15} strokeWidth={2.2} className="shrink-0 max-[359px]:hidden" />
                  Pass
                </button>

                <button
                  type="button"
                  disabled={categoryCount >= categoryLimit}
                  onClick={() => {
                    onWantToTry(current);
                    advance("right");
                  }}
                  className="h-10 px-2 sm:px-3 rounded-lg whitespace-nowrap bg-[#C84B31] hover:bg-[#B03F27] disabled:bg-[#F3F1EC] disabled:text-[#8E9590] disabled:cursor-not-allowed text-white text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer">
                  <Heart
                    size={15}
                    strokeWidth={2.1}
                    className={`shrink-0 max-[359px]:hidden ${
                      categoryCount < categoryLimit ? "fill-white" : ""
                    }`}
                  />
                  Save
                </button>

                <button
                  type="button"
                  onClick={openReview}
                  className="h-10 px-2 sm:px-3 rounded-lg whitespace-nowrap bg-[#F3F1EC] hover:bg-[#EAE8E3] text-[#111312] text-xs sm:text-sm font-medium transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer">
                  <Check size={15} strokeWidth={2.3} className="shrink-0 max-[359px]:hidden" />
                  Been here
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
