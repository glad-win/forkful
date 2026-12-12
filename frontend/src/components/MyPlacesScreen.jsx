import { useState } from "react";
import {
  Search,
  Shuffle,
  Trash2,
  Plus,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  X,
} from "lucide-react";
import ReviewForm from "./ReviewForm";

const NEXT_UP_LIMIT = 3;

function ReviewSheet({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="absolute inset-0 bg-[#111312]/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-t-xl sm:rounded-xl border border-[#111312]/15 shadow-lg overflow-hidden">
        {children}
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
    <div className="max-w-4xl mx-auto flex flex-col gap-5 pt-3 sm:pt-5">
      {/* Review Modal / Sheet */}
      <ReviewSheet
        open={Boolean(reviewTarget)}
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
          />
        )}
      </ReviewSheet>

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#F3F1EC] border border-[#111312]/10">
          <button
            type="button"
            onClick={() => handleTabSwitch("next-up")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "next-up"
                ? "bg-white text-[#111312] shadow-2xs"
                : "text-[#5C6660] hover:text-[#111312]"
            }`}>
            Next Up
            <span className="tabular-nums text-xs text-[#6E7872]">
              {wantToTry.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch("been-here")}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === "been-here"
                ? "bg-white text-[#111312] shadow-2xs"
                : "text-[#5C6660] hover:text-[#111312]"
            }`}>
            Been Here
            <span className="tabular-nums text-xs text-[#6E7872]">
              {tried.length}
            </span>
          </button>
        </div>

        {activeTab === "next-up" && wantToTry.length > 0 && (
          <button
            type="button"
            onClick={handleRandomize}
            className="h-9 px-3.5 rounded-lg bg-white hover:bg-[#FAF9F6] border border-[#111312]/12 hover:border-[#111312]/25 text-sm font-medium text-[#111312] transition-colors inline-flex items-center gap-2 cursor-pointer">
            <Shuffle size={14} className="text-[#C84B31]" />
            Pick for me
          </button>
        )}
      </div>

      {/* Random Pick Banner */}
      {activeTab === "next-up" && randomPick && (
        <div className="bg-[#FDF8F6] border border-[#C84B31]/30 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C84B31]">
              Tonight’s pick
            </span>
            <p className="text-sm font-semibold text-[#111312] truncate mt-0.5">
              {randomPick.name}
              {randomPick.searchCategory ? (
                <span className="font-normal text-[#5C6660] capitalize">
                  {" "}
                  · {randomPick.searchCategory}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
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
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#5C6660] hover:text-[#111312] hover:bg-[#111312]/5 transition-colors cursor-pointer">
              <X size={14} />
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
              <Search size={14} className="text-[#6E7872] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter saved places..."
                className="w-full bg-transparent text-sm text-[#111312] placeholder:text-[#8E9590] focus:outline-none"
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
            <div className="bg-white rounded-xl border border-[#111312]/12 p-8 text-center text-sm text-[#5C6660]">
              No places match “{searchQuery}”.
            </div>
          ) : activeTab === "next-up" ? (
            <div className="flex flex-col gap-4">
              {activeCategories.map((cat) => {
                const spots = grouped[cat];
                const emptySlots = Math.max(0, NEXT_UP_LIMIT - spots.length);

                return (
                  <div
                    key={cat}
                    className="bg-white rounded-xl border border-[#111312]/12 p-4 sm:p-5 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#111312]/8">
                      <h3 className="text-base font-semibold tracking-tight capitalize text-[#111312]">
                        {cat}
                      </h3>
                      <span className="text-xs font-medium text-[#6E7872] tabular-nums">
                        {spots.length} / {NEXT_UP_LIMIT}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {spots.map((r) => {
                        const isPicked =
                          randomPick?.fsq_place_id === r.fsq_place_id;
                        const nb =
                          r.location?.neighborhood?.[0] || r.location?.locality;

                        return (
                          <div
                            key={r.fsq_place_id}
                            onClick={() => openReview(r)}
                            className={`group cursor-pointer rounded-xl p-3.5 border transition-colors flex flex-col justify-between gap-3 ${
                              isPicked
                                ? "bg-[#FDF8F6] border-[#C84B31]"
                                : "bg-[#FAF9F6] border-[#111312]/10 hover:border-[#111312]/25"
                            }`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#111312] leading-snug line-clamp-2">
                                  {r.name}
                                </p>
                                {nb && (
                                  <p className="text-xs text-[#6E7872] mt-0.5 truncate">
                                    {nb}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveWantToTry(r.fsq_place_id);
                                }}
                                title="Remove from Next Up"
                                className="w-7 h-7 rounded-md flex items-center justify-center text-[#6E7872] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer">
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <div className="flex items-center justify-between text-xs font-medium text-[#C84B31] pt-1">
                              <span>Log visit</span>
                              <ArrowRight
                                size={13}
                                className="group-hover:translate-x-0.5 transition-transform"
                              />
                            </div>
                          </div>
                        );
                      })}

                      {Array.from({ length: emptySlots }).map((_, i) => (
                        <button
                          key={`empty-${i}`}
                          type="button"
                          onClick={() => onSearchCategory(cat)}
                          className="rounded-xl p-3.5 border border-dashed border-[#111312]/15 hover:border-[#111312]/35 hover:bg-[#FAF9F6] transition-colors flex items-center justify-center gap-1.5 text-xs font-medium text-[#6E7872] hover:text-[#111312] min-h-[92px] cursor-pointer">
                          <Plus size={14} />
                          Add {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {activeCategories.map((cat) => {
                const spots = grouped[cat];
                return (
                  <div
                    key={cat}
                    className="bg-white rounded-xl border border-[#111312]/12 p-4 sm:p-5 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#111312]/8">
                      <h3 className="text-base font-semibold tracking-tight capitalize text-[#111312]">
                        {cat}
                      </h3>
                      <span className="text-xs font-medium text-[#6E7872] tabular-nums">
                        {spots.length} {spots.length === 1 ? "spot" : "spots"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {spots.map((r) => {
                        const ratingVal = r.myRating || 0;
                        const isPositive = ratingVal >= 3;
                        const nb =
                          r.location?.neighborhood?.[0] || r.location?.locality;

                        return (
                          <div
                            key={r.fsq_place_id}
                            onClick={() => openReview(r)}
                            className="group cursor-pointer rounded-xl p-3.5 bg-[#FAF9F6] border border-[#111312]/10 hover:border-[#111312]/25 transition-colors flex flex-col justify-between gap-3">
                            {/* Top: Name + Delete */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h4 className="text-sm font-medium text-[#111312] leading-snug line-clamp-2">
                                  {r.name}
                                </h4>
                                {nb && (
                                  <p className="text-xs text-[#6E7872] mt-0.5 truncate">
                                    {nb}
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
                                className="w-7 h-7 rounded-md flex items-center justify-center text-[#6E7872] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer">
                                <Trash2 size={13} />
                              </button>
                            </div>

                            {/* Middle: Note */}
                            {r.myNote ? (
                              <p className="text-xs text-[#5C6660] leading-relaxed line-clamp-3">
                                “{r.myNote}”
                              </p>
                            ) : (
                              <p className="text-xs text-[#8E9590] italic">
                                Tap to add a note
                              </p>
                            )}

                            {/* Bottom: Rating bar + Date */}
                            <div className="flex flex-col gap-2 pt-2.5 border-t border-[#111312]/8">
                              {ratingVal > 0 && (
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1 flex-1">
                                    {[1, 2, 3, 4, 5].map((step) => (
                                      <span
                                        key={step}
                                        className={`h-1.5 flex-1 rounded-full transition-colors ${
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
                              )}
                              {r.triedAt && (
                                <div className="text-xs text-[#6E7872]">
                                  <span>{formatDate(r.triedAt)}</span>
                                </div>
                              )}
                            </div>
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
