import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft,
  X,
  Heart,
  Check,
  MapPin,
  ExternalLink,
  Globe,
  Phone,
  CheckCircle2,
  Trash2,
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

  function handleSave() {
    onTried(current, rating, note);
    setReviewing(false);
    advance("left");
  }

  function renderTopBar() {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={onDone}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64706A] hover:text-[#16201C] transition-colors mb-1">
            <ArrowLeft size={14} />
            Back to search
          </button>
          <div className="flex items-baseline gap-3">
            <h2 className="text-2xl sm:text-3xl font-semibold capitalize tracking-tight text-[#16201C]">
              {searchTerm}
            </h2>
            <span className="text-xs font-medium text-[#64706A] tabular-nums">
              {categoryCount} of {categoryLimit} saved to Next Up
            </span>
          </div>
        </div>

        {/* 3-slot progress pill bar */}
        <div className="flex items-center gap-2">
          {Array.from({ length: categoryLimit }).map((_, i) => (
            <div
              key={i}
              className={`w-9 h-2.5 rounded-full transition-colors duration-300 ${
                i < categoryCount ? "bg-[#1E6B52]" : "bg-[#EAE5DC]"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  function renderQueueSidebar() {
    return (
      <div className="bg-white rounded-3xl border border-[#E0D9CD] p-5 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64706A]">
            Your {searchTerm} shortlist
          </span>
          <span className="text-xs font-bold text-[#1E6B52] tabular-nums">
            {categoryCount}/{categoryLimit}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {Array.from({ length: categoryLimit }).map((_, i) => {
            const spot = savedSpots[i];
            if (spot) {
              const nb =
                spot.location?.neighborhood?.[0] || spot.location?.locality;
              return (
                <div
                  key={spot.fsq_place_id}
                  className="group flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl bg-[#F5F2EB] border border-[#E0D9CD]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#16201C] truncate">
                      {spot.name}
                    </p>
                    {nb && (
                      <p className="text-xs text-[#64706A] truncate">{nb}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E5F2EC] text-[#1E6B52]">
                      Saved
                    </span>
                    {onRemoveWantToTry && (
                      <button
                        onClick={() => onRemoveWantToTry(spot.fsq_place_id)}
                        title="Remove"
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#64706A] hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              );
            }
            return (
              <div
                key={`empty-${i}`}
                className="flex items-center justify-between px-3.5 py-3 rounded-2xl border border-dashed border-[#E0D9CD] text-[#64706A]">
                <span className="text-xs">Empty slot</span>
                <span className="text-xs tabular-nums">#{i + 1}</span>
              </div>
            );
          })}
        </div>

        <button
          onClick={onMyPlaces}
          className="text-xs font-semibold text-[#1E6B52] hover:underline self-start pt-1">
          Open My Places →
        </button>
      </div>
    );
  }

  if (categoryCount >= categoryLimit) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        {renderTopBar()}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E0D9CD] shadow-sm p-8 text-center flex flex-col items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#E5F2EC] text-[#1E6B52] flex items-center justify-center">
              <CheckCircle2 size={32} strokeWidth={2} />
            </div>
            <div className="max-w-sm flex flex-col gap-1.5">
              <h3 className="text-xl font-bold text-[#16201C]">
                Your <span className="capitalize">{searchTerm}</span> shortlist
                is full
              </h3>
              <p className="text-sm text-[#64706A] leading-relaxed">
                You have {categoryLimit} spots saved for{" "}
                <span className="capitalize">{searchTerm}</span>. Go try one
                first before adding more.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-sm pt-2">
              <button
                onClick={onMyPlaces}
                className="flex-1 bg-[#1E6B52] hover:bg-[#175440] text-white font-semibold py-3 px-4 rounded-2xl transition-colors text-sm">
                View My Places
              </button>
              <button
                onClick={onDone}
                className="flex-1 bg-[#EAE5DC] hover:bg-[#E0D9CD] text-[#16201C] font-semibold py-3 px-4 rounded-2xl transition-colors text-sm">
                Back to search
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">{renderQueueSidebar()}</div>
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
  const mapsQuery = encodeURIComponent(
    `${current.name} ${address || "Toronto"}`,
  );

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
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {renderTopBar()}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Restaurant Card */}
        <div
          className="lg:col-span-7 bg-white rounded-3xl border border-[#E0D9CD] shadow-sm overflow-hidden"
          style={{
            transform: cardTransform,
            opacity: cardOpacity,
            transition: animDir
              ? "transform 0.26s cubic-bezier(0.4,0,0.6,1), opacity 0.26s ease"
              : "transform 0.22s cubic-bezier(0.2,0,0,1), opacity 0.22s ease",
          }}>
          {reviewing ? (
            <ReviewForm
              restaurant={current}
              rating={rating}
              onRatingChange={setRating}
              note={note}
              onNoteChange={setNote}
              onSave={handleSave}
              onCancel={() => setReviewing(false)}
            />
          ) : (
            <>
              {/* Map Header */}
              <div className="relative h-56 sm:h-64 w-full bg-[#EAE5DC] border-b border-[#E0D9CD] overflow-hidden">
                {!mapLoaded && (
                  <div className="absolute inset-0 bg-[#EAE5DC] flex flex-col items-center justify-center gap-2 text-[#64706A]">
                    <MapPin size={22} className="animate-pulse" />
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

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-[#E0D9CD] shadow-sm text-xs font-medium text-[#64706A] hover:text-[#16201C] transition-colors">
                  Maps
                  <ExternalLink size={11} />
                </a>
              </div>

              {/* Restaurant Details */}
              <div className="p-5 sm:p-6 flex flex-col gap-4">
                <div
                  className="cursor-pointer"
                  onClick={() => setExpanded((e) => !e)}>
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className={`text-xl sm:text-2xl font-semibold tracking-tight text-[#16201C] leading-tight ${
                        expanded ? "" : "line-clamp-1"
                      }`}>
                      {current.name}
                    </h3>
                    <span className="text-xs font-semibold text-[#64706A] tabular-nums flex-shrink-0 pt-1">
                      {index + 1}/{total}
                    </span>
                  </div>

                  {address && (
                    <p
                      className={`text-sm text-[#64706A] mt-1 ${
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
                        className="px-2.5 py-1 rounded-full bg-[#F5F2EB] border border-[#E0D9CD] text-xs font-medium text-[#64706A]">
                        {cat.name}
                      </span>
                    ))}
                    {current.website && (
                      <a
                        href={current.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F2EB] border border-[#E0D9CD] text-xs font-medium text-[#1E6B52] hover:bg-[#E5F2EC] transition-colors">
                        <Globe size={11} />
                        Website
                      </a>
                    )}
                    {current.tel && (
                      <a
                        href={`tel:${current.tel}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F2EB] border border-[#E0D9CD] text-xs font-medium text-[#64706A] hover:text-[#16201C] transition-colors">
                        <Phone size={11} />
                        Call
                      </a>
                    )}
                  </div>
                )}

                {/* Action Dock */}
                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#E0D9CD]">
                  <button
                    onClick={() => advance("left")}
                    className="py-3 px-3 rounded-2xl border border-[#E0D9CD] bg-white hover:bg-[#F5F2EB] text-xs sm:text-sm font-semibold text-[#64706A] hover:text-[#16201C] transition-colors flex items-center justify-center gap-1.5">
                    <X size={16} strokeWidth={2.4} />
                    Pass
                  </button>

                  <button
                    disabled={categoryCount >= categoryLimit}
                    onClick={() => {
                      onWantToTry(current);
                      advance("right");
                    }}
                    className="py-3 px-3 rounded-2xl bg-[#1E6B52] hover:bg-[#175440] disabled:bg-[#EAE5DC] disabled:text-[#64706A] disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                    <Heart
                      size={16}
                      strokeWidth={2.2}
                      className={
                        categoryCount < categoryLimit ? "fill-white" : ""
                      }
                    />
                    Save
                  </button>

                  <button
                    onClick={openReview}
                    className="py-3 px-3 rounded-2xl bg-[#EAE5DC] hover:bg-[#E0D9CD] text-[#16201C] text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5">
                    <Check size={16} strokeWidth={2.5} />
                    Been here
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Desktop Queue Sidebar */}
        <div className="lg:col-span-5">{renderQueueSidebar()}</div>
      </div>
    </div>
  );
}
