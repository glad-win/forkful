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
        className="absolute inset-0 bg-[#16201C]/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#E0D9CD] shadow-2xl overflow-hidden">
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
    <div className="bg-white rounded-3xl border border-[#E0D9CD] p-10 text-center flex flex-col items-center gap-4 shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-[#F5F2EB] border border-[#E0D9CD] flex items-center justify-center text-[#1E6B52]">
        {isBeenHere ? <CheckCircle2 size={26} /> : <Bookmark size={26} />}
      </div>
      <div className="max-w-sm flex flex-col gap-1">
        <h3 className="text-lg font-semibold tracking-tight text-[#16201C]">
          {isBeenHere ? "No places logged yet" : "Your shortlist is empty"}
        </h3>
        <p className="text-sm text-[#64706A] leading-relaxed">
          {isBeenHere
            ? "Once you visit a spot, log a quick rating and tasting note so you remember what to order next time."
            : "Search for a craving in Toronto and save up to 3 spots per cuisine to try next."}
        </p>
      </div>
      <button
        onClick={onExplore}
        className="px-5 py-2.5 rounded-2xl bg-[#1E6B52] hover:bg-[#175440] text-white text-xs font-semibold transition-colors shadow-sm">
        Explore Toronto spots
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
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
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
        <div className="inline-flex p-1 rounded-2xl bg-[#EAE5DC] border border-[#E0D9CD]">
          <button
            onClick={() => handleTabSwitch("next-up")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "next-up"
                ? "bg-white text-[#16201C] shadow-sm"
                : "text-[#64706A] hover:text-[#16201C]"
            }`}>
            Next Up
            <span className="tabular-nums text-xs text-[#64706A]">
              {wantToTry.length}
            </span>
          </button>
          <button
            onClick={() => handleTabSwitch("been-here")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === "been-here"
                ? "bg-white text-[#16201C] shadow-sm"
                : "text-[#64706A] hover:text-[#16201C]"
            }`}>
            Been Here
            <span className="tabular-nums text-xs text-[#64706A]">
              {tried.length}
            </span>
          </button>
        </div>

        {activeTab === "next-up" && wantToTry.length > 0 && (
          <button
            onClick={handleRandomize}
            className="px-4 py-2.5 rounded-2xl bg-white border border-[#E0D9CD] hover:border-[#1E6B52]/50 text-xs sm:text-sm font-semibold text-[#16201C] shadow-sm transition-all inline-flex items-center gap-2">
            <Shuffle size={15} className="text-[#1E6B52]" />
            Pick for me
          </button>
        )}
      </div>

      {/* Random Pick Banner */}
      {activeTab === "next-up" && randomPick && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
              Tonight’s pick
            </span>
            <p className="text-sm font-bold text-[#16201C] truncate">
              {randomPick.name}
              {randomPick.searchCategory ? (
                <span className="font-medium text-[#92400E] capitalize">
                  {" "}
                  · {randomPick.searchCategory}
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => openReview(randomPick)}
              className="px-3 py-1.5 rounded-xl bg-[#16201C] text-white text-xs font-semibold hover:opacity-90 transition-opacity">
              Log visit
            </button>
            <button
              onClick={() => setRandomPick(null)}
              aria-label="Dismiss pick"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#92400E] hover:bg-[#F59E0B]/20 transition-colors">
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
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div className="sm:w-64 flex items-center gap-2 px-3.5 py-2.5 bg-white rounded-2xl border border-[#E0D9CD] focus-within:border-[#1E6B52] transition-colors">
              <Search size={15} className="text-[#64706A] flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter saved places..."
                className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#16201C] placeholder:text-[#64706A]/70 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="text-[#64706A] hover:text-[#16201C]">
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
              <button
                onClick={() => setSelectedCats(new Set())}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  selectedCats.size === 0
                    ? "bg-[#1E6B52] text-white border-[#1E6B52]"
                    : "bg-white text-[#64706A] border-[#E0D9CD] hover:text-[#16201C]"
                }`}>
                All
              </button>
              {categories.map((cat) => {
                const active = selectedCats.has(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap capitalize border transition-colors ${
                      active
                        ? "bg-[#1E6B52] text-white border-[#1E6B52]"
                        : "bg-white text-[#64706A] border-[#E0D9CD] hover:text-[#16201C]"
                    }`}>
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {activeCategories.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E0D9CD] p-8 text-center text-sm text-[#64706A]">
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
                    className="bg-white rounded-3xl border border-[#E0D9CD] p-4 sm:p-5 shadow-sm flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold tracking-tight capitalize text-[#16201C]">
                        {cat}
                      </h3>
                      <span className="text-xs font-medium text-[#64706A] tabular-nums">
                        {spots.length} / {NEXT_UP_LIMIT} filled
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
                            className={`group cursor-pointer rounded-2xl p-3.5 border transition-all flex flex-col justify-between gap-3 ${
                              isPicked
                                ? "bg-[#FEF3C7] border-[#F59E0B] shadow-sm"
                                : "bg-[#F5F2EB]/70 border-[#E0D9CD] hover:border-[#1E6B52]/50 hover:bg-[#F5F2EB]"
                            }`}>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#16201C] leading-snug line-clamp-2">
                                  {r.name}
                                </p>
                                {nb && (
                                  <p className="text-xs text-[#64706A] mt-0.5 truncate">
                                    {nb}
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveWantToTry(r.fsq_place_id);
                                }}
                                title="Remove from Next Up"
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[#64706A] hover:text-red-600 hover:bg-red-50 transition-colors flex-shrink-0">
                                <Trash2 size={13} />
                              </button>
                            </div>

                            <div className="flex items-center justify-between text-xs font-semibold text-[#1E6B52]">
                              <span>Tap to log visit</span>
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
                          onClick={() => onSearchCategory(cat)}
                          className="rounded-2xl p-3.5 border border-dashed border-[#E0D9CD] hover:border-[#1E6B52]/50 hover:bg-[#F5F2EB]/50 transition-colors flex items-center justify-center gap-1.5 text-xs font-medium text-[#64706A] min-h-[92px]">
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
                    className="bg-white rounded-3xl border border-[#E0D9CD] p-4 sm:p-5 shadow-sm flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold tracking-tight capitalize text-[#16201C]">
                        {cat}
                      </h3>
                      <span className="text-xs font-medium text-[#64706A] tabular-nums">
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
                            className="group cursor-pointer rounded-2xl p-3.5 bg-[#F5F2EB]/70 border border-[#E0D9CD] hover:border-[#1E6B52]/50 hover:bg-[#F5F2EB] transition-all flex flex-col justify-between gap-3">
                            {/* Top: Name + Delete */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h4 className="text-sm font-semibold text-[#16201C] leading-snug line-clamp-2">
                                  {r.name}
                                </h4>
                                {nb && (
                                  <p className="text-xs text-[#64706A] mt-0.5 truncate">
                                    {nb}
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveTried(r.fsq_place_id);
                                }}
                                title="Delete"
                                className="w-7 h-7 rounded-full flex items-center justify-center text-[#64706A] hover:text-red-600 hover:bg-red-50 transition-colors flex-shrink-0">
                                <Trash2 size={13} />
                              </button>
                            </div>

                            {/* Middle: Note */}
                            {r.myNote ? (
                              <p className="text-xs text-[#64706A] leading-relaxed line-clamp-3">
                                “{r.myNote}”
                              </p>
                            ) : (
                              <p className="text-xs text-[#64706A]/65 italic">
                                Tap to add a note
                              </p>
                            )}

                            {/* Bottom: Rating bar + Date */}
                            <div className="flex flex-col gap-2 pt-2 border-t border-[#E0D9CD]/80">
                              {ratingVal > 0 && (
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1 flex-1">
                                    {[1, 2, 3, 4, 5].map((step) => (
                                      <span
                                        key={step}
                                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                                          step <= ratingVal
                                            ? isPositive
                                              ? "bg-[#1E6B52]"
                                              : "bg-rose-500"
                                            : "bg-[#EAE5DC]"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span
                                    className={`text-[11px] font-semibold tabular-nums ${
                                      isPositive
                                        ? "text-[#1E6B52]"
                                        : "text-rose-600"
                                    }`}>
                                    {ratingVal}/5
                                  </span>
                                </div>
                              )}
                              <div className="flex items-center justify-between text-[11px] text-[#64706A]/80">
                                <span>
                                  {r.triedAt ? formatDate(r.triedAt) : ""}
                                </span>
                                <span className="font-medium text-[#1E6B52] opacity-0 group-hover:opacity-100 transition-opacity">
                                  Edit
                                </span>
                              </div>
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
