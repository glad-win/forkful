import { useState, useEffect } from "react";
import {
  Search,
  Shuffle,
  Trash2,
  Plus,
  Bookmark,
  CheckCircle2,
  X,
  MapPin,
} from "lucide-react";
import ReviewForm from "./ReviewForm";

const NEXT_UP_LIMIT = 3;

function getMapQuery(restaurant) {
  if (!restaurant) return "";
  const neighborhood =
    restaurant.location?.neighborhood?.[0] || restaurant.location?.locality;
  const parts = [restaurant.location?.address, neighborhood].filter(Boolean);
  const query = parts.length > 0 ? parts.join(", ") : restaurant.name;
  return `${query}, Toronto`;
}

function ReviewSheet({ open, restaurant, onClose, children }) {
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    setMapLoaded(false);
  }, [restaurant?.fsq_place_id, open]);

  if (!open || !restaurant) return null;

  const mapQuery = getMapQuery(restaurant);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="absolute inset-0 bg-[#111312]/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-xl sm:rounded-xl border border-[#111312]/15 shadow-lg">
        <div className="relative h-56 sm:h-64 w-full bg-[#EAE8E3] border-b border-[#111312]/10 overflow-hidden">
          {!mapLoaded && (
            <div className="absolute inset-0 bg-[#EAE8E3] flex flex-col items-center justify-center gap-1.5 text-[#5C6660]">
              <MapPin size={18} className="animate-pulse" />
              <span className="text-xs font-medium">Loading map...</span>
            </div>
          )}
          <iframe
            key={restaurant.fsq_place_id || restaurant.name}
            title={`Map for ${restaurant.name}`}
            className="absolute inset-0 w-full h-full touch-pan-x touch-pan-y"
            style={{ border: 0 }}
            loading="eager"
            onLoad={() => setMapLoaded(true)}
            src={`https://www.google.com/maps?q=${encodeURIComponent(
              mapQuery,
            )}&output=embed`}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review"
            className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-lg bg-white/90 hover:bg-white border border-[#111312]/15 flex items-center justify-center text-[#111312] shadow-2xs transition-colors cursor-pointer">
            <X size={14} />
          </button>
        </div>

        <div className="[&>*]:rounded-none [&>*]:border-0 [&>*]:shadow-none">
          {children}
        </div>
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatLocation(location) {
  const street = location?.address;
  const neighborhood = location?.neighborhood?.[0];
  return [street, neighborhood].filter(Boolean).join(" · ");
}

function EmptyState({ isBeenHere, onExplore }) {
  return (
    <div className="bg-white rounded-xl border border-[#111312]/12 p-10 text-center flex flex-col items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-[#FDF8F6] border border-[#C84B31]/20 flex items-center justify-center text-[#C84B31]">
        {isBeenHere ? <CheckCircle2 size={20} /> : <Bookmark size={20} />}
      </div>
      <div className="max-w-sm flex flex-col gap-1">
        <h3 className="text-base font-semibold tracking-tight text-[#111312]">
          {isBeenHere ? "No places logged yet" : "Your shortlist is empty"}
        </h3>
        <p className="text-sm text-[#5C6660] leading-relaxed">
          {isBeenHere
            ? "Once you visit a spot, log a rating and note so you remember what to order next time."
            : "Search for a craving and save up to 3 spots per category to try next."}
        </p>
      </div>
      <button
        type="button"
        onClick={onExplore}
        className="h-9 px-4 rounded-lg bg-[#C84B31] hover:bg-[#B03F27] text-white text-sm font-medium transition-colors cursor-pointer">
        Find spots
      </button>
    </div>
  );
}

export default function MyPlacesScreen({
  wantToTry,
  tried,
  onRemoveWantToTry,
  onRemoveTried,
  onTried,
  onExplore,
  onSearchCategory,
}) {
  const [activeTab, setActiveTab] = useState("next-up");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCats, setSelectedCats] = useState(new Set());
  const [randomPick, setRandomPick] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(4);
  const [note, setNote] = useState("");

  const items = activeTab === "next-up" ? wantToTry : tried;

  const visibleItems = searchQuery.trim()
    ? items.filter((r) =>
        r.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : items;

  const grouped = visibleItems.reduce((acc, r) => {
    const key = r.searchCategory || "other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  const categories = Object.keys(grouped);
  const activeCategories =
    selectedCats.size > 0
      ? categories.filter((c) => selectedCats.has(c))
      : categories;

  function toggleCategory(cat) {
    setSelectedCats((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  function handleTabSwitch(tab) {
    setActiveTab(tab);
    setSelectedCats(new Set());
    setSearchQuery("");
    setRandomPick(null);
  }

  function handleRandomize() {
    const pool =
      selectedCats.size > 0
        ? [...selectedCats].flatMap((c) => grouped[c] || [])
        : visibleItems;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setRandomPick(pick);
  }

  function openReview(restaurant) {
    setReviewTarget(restaurant);
    setRating(restaurant.myRating || 4);
    setNote(restaurant.myNote || "");
  }

  function handleSaveReview() {
    if (!reviewTarget) return;
    onTried(reviewTarget, rating, note);
    setReviewTarget(null);
    setRandomPick(null);
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-4">
      {/* Review Modal / Sheet */}
      <ReviewSheet
        open={Boolean(reviewTarget)}
        restaurant={reviewTarget}
        onClose={() => setReviewTarget(null)}>
        {reviewTarget && (
          <ReviewForm
            restaurant={reviewTarget}
            rating={rating}
            onRatingChange={setRating}
            note={note}
            onNoteChange={setNote}
            onSave={handleSaveReview}
            onCancel={() => setReviewTarget(null)}
            showClose={false}
          />
        )}
      </ReviewSheet>

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#F3F1EC] border border-[#111312]/10">
          <button
            type="button"
            onClick={() => handleTabSwitch("next-up")}
            className={`pl-3.5 pr-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
              activeTab === "next-up"
                ? "bg-white text-[#111312] shadow-2xs"
                : "text-[#5C6660] hover:text-[#111312]"
            }`}>
            <span>Next Up</span>
            <span
              className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-semibold tabular-nums leading-none shrink-0 ${
                activeTab === "next-up"
                  ? "bg-[#C84B31] text-white"
                  : "bg-white/80 text-[#5C6660]"
              }`}>
              {wantToTry.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch("been-here")}
            className={`pl-3.5 pr-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
              activeTab === "been-here"
                ? "bg-white text-[#111312] shadow-2xs"
                : "text-[#5C6660] hover:text-[#111312]"
            }`}>
            <span>Been Here</span>
            <span
              className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-semibold tabular-nums leading-none shrink-0 ${
                activeTab === "been-here"
                  ? "bg-[#C84B31] text-white"
                  : "bg-white/80 text-[#5C6660]"
              }`}>
              {tried.length}
            </span>
          </button>
        </div>

        {activeTab === "next-up" && wantToTry.length > 0 && (
          <button
            type="button"
            onClick={handleRandomize}
            className="h-9 px-3 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#111312]/12 hover:border-[#111312]/25 text-[13px] font-medium text-[#111312] transition-colors inline-flex items-center gap-1.5 cursor-pointer">
            <Shuffle size={13} className="text-[#C84B31]" />
            Pick for me
          </button>
        )}
      </div>

      {/* Random Pick Banner */}
      {activeTab === "next-up" && randomPick && (
        <div className="bg-[#FAF9F6] border border-[#111312]/12 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C84B31] shrink-0">
              Tonight’s pick
            </span>
            <span className="h-3.5 w-px bg-[#111312]/15 shrink-0" />
            <p className="text-[13px] font-semibold text-[#111312] truncate">
              {randomPick.name}
              {randomPick.searchCategory ? (
                <span className="font-normal text-[#5C6660] capitalize">
                  {" "}
                  · {randomPick.searchCategory}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openReview(randomPick)}
              className="h-8 px-3 rounded-lg bg-[#C84B31] hover:bg-[#B03F27] text-white text-xs font-medium transition-colors cursor-pointer">
              Log visit
            </button>
            <button
              type="button"
              onClick={() => setRandomPick(null)}
              aria-label="Dismiss pick"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5C6660] hover:text-[#111312] hover:bg-[#111312]/5 transition-colors cursor-pointer">
              <X size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 ? (
        <EmptyState
          isBeenHere={activeTab === "been-here"}
          onExplore={onExplore}
        />
      ) : (
        <>
          {/* Filter + Search Row */}
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
            <div className="sm:w-60 flex items-center gap-2 px-3 h-9 bg-white rounded-lg border border-[#111312]/12 focus-within:border-[#C84B31]/60 transition-colors">
              <Search size={13.5} className="text-[#6E7872] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter saved places..."
                className="w-full bg-transparent text-base sm:text-[13px] text-[#111312] placeholder:text-[#8E9590] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear filter"
                  className="text-[#6E7872] hover:text-[#111312] cursor-pointer">
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
              <button
                type="button"
                onClick={() => setSelectedCats(new Set())}
                className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedCats.size === 0
                    ? "bg-[#111312] text-white border-[#111312]"
                    : "bg-white text-[#5C6660] border-[#111312]/12 hover:text-[#111312]"
                }`}>
                All
              </button>
              {categories.map((cat) => {
                const active = selectedCats.has(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap capitalize border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#111312] text-white border-[#111312]"
                        : "bg-white text-[#5C6660] border-[#111312]/12 hover:text-[#111312]"
                    }`}>
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {activeCategories.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#111312]/12 p-8 text-center text-[13px] text-[#5C6660]">
              No places match “{searchQuery}”.
            </div>
          ) : activeTab === "next-up" ? (
            <div className="flex flex-col gap-3">
              {activeCategories.map((cat) => {
                const spots = grouped[cat];
                const isFull = spots.length >= NEXT_UP_LIMIT;

                return (
                  <div
                    key={cat}
                    className="bg-white rounded-xl border border-[#111312]/12 px-4 py-3.5 sm:p-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold tracking-tight capitalize text-[#111312]">
                        {cat}
                      </h3>
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          isFull ? "text-[#C84B31]" : "text-[#6E7872]"
                        }`}>
                        {spots.length}/{NEXT_UP_LIMIT} saved
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {Array.from({ length: NEXT_UP_LIMIT }).map((_, i) => {
                        const spot = spots[i];
                        if (spot) {
                          const isPicked =
                            randomPick?.fsq_place_id === spot.fsq_place_id;
                          return (
                            <div
                              key={spot.fsq_place_id}
                              onClick={() => openReview(spot)}
                              title={`${spot.name}${
                                formatLocation(spot.location)
                                  ? ` · ${formatLocation(spot.location)}`
                                  : ""
                              } — Tap to log visit`}
                              className={`h-10 px-3 rounded-lg border flex items-center justify-between gap-2 min-w-0 cursor-pointer transition-colors ${
                                isPicked
                                  ? "bg-[#FDF8F6] border-[#C84B31]"
                                  : "bg-[#FAF9F6] border-[#111312]/10 hover:border-[#111312]/25"
                              }`}>
                              <span className="text-[13px] font-medium text-[#111312] truncate">
                                {spot.name}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveWantToTry(spot.fsq_place_id);
                                }}
                                title="Remove from Next Up"
                                className="w-5 h-5 rounded flex items-center justify-center text-[#6E7872] hover:text-red-600 transition-colors shrink-0 cursor-pointer">
                                <X size={12} />
                              </button>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={`empty-${i}`}
                            type="button"
                            onClick={() => onSearchCategory(cat)}
                            className="h-10 px-3 rounded-lg border border-dashed border-[#111312]/15 hover:border-[#111312]/35 hover:bg-[#FAF9F6] transition-colors flex items-center justify-between text-[13px] text-[#6E7872] hover:text-[#111312] cursor-pointer">
                            <span>Add {cat}</span>
                            <Plus size={13} className="shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activeCategories.map((cat) => {
                const spots = grouped[cat];
                return (
                  <div
                    key={cat}
                    className="bg-white rounded-xl border border-[#111312]/12 px-4 py-3.5 sm:p-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between pb-2 border-b border-[#111312]/8">
                      <h3 className="text-sm font-semibold tracking-tight capitalize text-[#111312]">
                        {cat}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {spots.map((r) => {
                        const ratingVal = r.myRating || 0;
                        const isPositive = ratingVal >= 3;
                        const loc = formatLocation(r.location);

                        return (
                          <div
                            key={r.fsq_place_id}
                            onClick={() => openReview(r)}
                            className="group cursor-pointer rounded-lg p-3.5 bg-[#FAF9F6] border border-[#111312]/10 hover:border-[#111312]/25 transition-colors flex flex-col justify-between gap-2.5">
                            {/* Top: Name + Address + Delete */}
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="min-w-0">
                                <h4 className="text-[13px] font-semibold tracking-tight text-[#111312] leading-snug truncate">
                                  {r.name}
                                </h4>
                                {loc && (
                                  <p className="text-xs text-[#6E7872] mt-0.5 truncate">
                                    {loc}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveTried(r.fsq_place_id);
                                }}
                                title="Delete"
                                className="w-6 h-6 rounded-md flex items-center justify-center text-[#6E7872] sm:opacity-0 sm:group-hover:opacity-100 hover:text-red-600 hover:bg-red-50 transition-all shrink-0 cursor-pointer">
                                <Trash2 size={12.5} />
                              </button>
                            </div>

                            {/* Middle: Note */}
                            {r.myNote ? (
                              <p className="text-[13px] text-[#5C6660] leading-snug line-clamp-2">
                                “{r.myNote}”
                              </p>
                            ) : (
                              <p className="text-xs text-[#8E9590] italic">
                                Tap to add a note
                              </p>
                            )}

                            {/* Bottom: Rating bar + Date */}
                            {(ratingVal > 0 || r.triedAt) && (
                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111312]/8">
                                {ratingVal > 0 ? (
                                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                    <div className="flex items-center gap-1 flex-1 max-w-[76px]">
                                      {[1, 2, 3, 4, 5].map((step) => (
                                        <span
                                          key={step}
                                          className={`h-1 flex-1 rounded-full transition-colors ${
                                            step <= ratingVal
                                              ? isPositive
                                                ? "bg-[#C84B31]"
                                                : "bg-[#111312]/60"
                                              : "bg-[#111312]/10"
                                          }`}
                                        />
                                      ))}
                                    </div>
                                    <span
                                      className={`text-xs font-medium tabular-nums ${
                                        isPositive
                                          ? "text-[#C84B31]"
                                          : "text-[#5C6660]"
                                      }`}>
                                      {ratingVal}/5
                                    </span>
                                  </div>
                                ) : (
                                  <span />
                                )}
                                {r.triedAt && (
                                  <span className="text-xs text-[#6E7872] shrink-0">
                                    {formatDate(r.triedAt)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
