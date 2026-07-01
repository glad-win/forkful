import { useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronUp,
  Check,
  Plus,
  MoreHorizontal,
  Trash2,
  Shuffle,
} from "lucide-react";
import ReviewForm from "./ReviewForm";

function BottomSheet({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-sm mx-auto bg-white rounded-t-3xl overflow-hidden">
        {children}
      </div>
    </div>
  );
}

const NEXT_UP_LIMIT = 3;

function NextUpSkeleton() {
  return (
    <div className="flex flex-col gap-4 opacity-40 pointer-events-none select-none">
      {[
        ["w-16", "w-12"],
        ["w-20", "w-14"],
      ].map(([w1, w2], i) => (
        <div key={i}>
          <div className={`h-3 ${w1} bg-[#EBEBF8] rounded-full mb-2`} />
          <div className="grid grid-cols-3 gap-2">
            {[w1, w2, "w-10"].map((w, j) => (
              <div
                key={j}
                className="bg-white rounded-2xl p-3 flex flex-col items-center gap-2 shadow-sm">
                <div className="w-10 h-10 rounded-full bg-[#EBEBF8]" />
                <div className={`h-2.5 ${w} bg-[#EBEBF8] rounded-full`} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BeenHereSkeleton() {
  return (
    <div className="flex flex-col gap-2 opacity-40 pointer-events-none select-none">
      <div className="bg-white rounded-2xl px-4 shadow-sm">
        <div className="flex items-center justify-between py-4">
          <div className="h-4 w-24 bg-[#EBEBF8] rounded-full" />
          <div className="w-7 h-7 bg-[#EBEBF8] rounded" />
        </div>
      </div>
      {[
        ["w-40", "w-28", 60],
        ["w-32", "w-20", 80],
      ].map(([w1, w2, pct], i) => (
        <div key={i} className="bg-white rounded-2xl px-4 shadow-sm py-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full flex-shrink-0 bg-[#EBEBF8]" />
            <div className="flex-1 flex flex-col gap-2">
              <div className={`h-4 ${w1} bg-[#EBEBF8] rounded-full`} />
              <div className={`h-3 ${w2} bg-[#EBEBF8] rounded-full`} />
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-[#EBEBF8] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-1.5 rounded-full bg-[#BDF6CC]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="w-4 h-3 bg-[#EBEBF8] rounded-full" />
              </div>
            </div>
          </div>
        </div>
      ))}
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

/* ── Next Up grid cell ── */
function NextUpCell({ restaurant, onRemove, onTap, isActive, isRandom }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className={`relative bg-white rounded-2xl p-3 flex flex-col items-center gap-2 shadow-sm cursor-pointer transition-colors ${isActive ? "ring-2 ring-[#4D4DE9]" : isRandom ? "ring-2 ring-yellow-400" : ""}`}
      onClick={onTap}>
      {/* Three-dot menu */}
      <div
        className="absolute top-2 right-2"
        onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#EBEBF8] transition-colors">
          <MoreHorizontal
            size={13}
            strokeWidth={2.5}
            className="text-[#9292B4]"
          />
        </button>
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 top-7 z-20 bg-white rounded-xl shadow-lg py-1 min-w-[100px] border border-gray-100">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onRemove();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-50 text-sm font-semibold transition-colors">
                <Trash2 size={13} strokeWidth={2.5} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>

      {/* Emoji */}
      <div className="relative mt-1">
        <div className="w-11 h-11 rounded-full overflow-hidden">
          <img src="/next-up-emoji.png" alt="next up" className="w-12 h-12" />
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#4D4DE9] rounded-full flex items-center justify-center">
          <Plus size={9} strokeWidth={3} className="text-white" />
        </span>
      </div>

      {/* Name */}
      <p className="text-xs font-semibold text-center leading-tight line-clamp-2 w-full px-0.5">
        {restaurant.name}
      </p>
    </div>
  );
}

/* ── Empty slot ── */
function EmptyCell() {
  return (
    <div className="bg-[#EBEBF8]/60 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 min-h-[96px] border-2 border-dashed border-[#D6D6F5]">
      <div className="w-11 h-11 rounded-full bg-[#D6D6F5] flex items-center justify-center">
        <Plus size={16} strokeWidth={2.5} className="text-[#9292B4]" />
      </div>
    </div>
  );
}

/* ── Next Up category row (grid) ── */
function NextUpCategoryRow({
  category,
  items,
  onRemove,
  onReview,
  randomPickId,
  forceOpen,
  onClearForce,
  onClearRandom,
  onOpen,
  onClose,
  activeReviewId,
  onSetActiveReview,
  collapseKey,
}) {
  const [open, setOpen] = useState(false);
  const isOpen = open || forceOpen;

  useEffect(() => {
    setOpen(false);
  }, [collapseKey]);
  const [rating, setRating] = useState(3);
  const [note, setNote] = useState("");

  const activeRestaurant = items.find((r) => r.fsq_place_id === activeReviewId);

  function handleCellTap(restaurant) {
    if (activeReviewId === restaurant.fsq_place_id) {
      onSetActiveReview(null);
    } else {
      onSetActiveReview(restaurant.fsq_place_id);
      setRating(restaurant.myRating || 3);
      setNote(restaurant.myNote || "");
    }
  }

  function handleSave() {
    onReview(activeRestaurant, rating, note);
    onSetActiveReview(null);
  }

  const emptySlots = NEXT_UP_LIMIT - items.length;

  return (
    <div className="flex flex-col gap-2">
      {/* Accordion header */}
      <div className="bg-white rounded-2xl px-4 shadow-sm">
        <button
          onClick={() => {
            onClearForce?.();
            onClearRandom?.();
            const next = forceOpen ? false : !open;
            setOpen(next);
            next ? onOpen?.() : onClose?.();
          }}
          className="w-full flex items-center justify-between py-4 text-left">
          <span className="font-semibold text-lg capitalize">{category}</span>
          <div className="flex items-center gap-2">
            <div className="flex gap-1 items-center">
              {Array.from({ length: NEXT_UP_LIMIT }).map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-colors duration-300"
                  style={{
                    background: i < items.length ? "#4D4DE9" : "#EBEBF8",
                  }}
                />
              ))}
            </div>
            {isOpen ? (
              <ChevronUp size={16} className="text-[#9292B4]" />
            ) : (
              <ChevronDown size={16} className="text-[#9292B4]" />
            )}
          </div>
        </button>
      </div>

      {isOpen && (
        <div className="grid grid-cols-3 gap-2">
          {items.map((r) => (
            <NextUpCell
              key={r.fsq_place_id}
              restaurant={r}
              onRemove={() => onRemove(r.fsq_place_id)}
              onTap={() => {
                onClearRandom?.();
                handleCellTap(r);
              }}
              isActive={activeReviewId === r.fsq_place_id}
              isRandom={randomPickId === r.fsq_place_id}
            />
          ))}
          {Array.from({ length: emptySlots }).map((_, i) => (
            <EmptyCell key={i} />
          ))}
        </div>
      )}

      <BottomSheet
        open={!!activeRestaurant}
        onClose={() => onSetActiveReview(null)}>
        {activeRestaurant && (
          <ReviewForm
            restaurant={activeRestaurant}
            rating={rating}
            onRatingChange={setRating}
            note={note}
            onNoteChange={setNote}
            onSave={handleSave}
            onCancel={() => onSetActiveReview(null)}
            edgeHeader
          />
        )}
      </BottomSheet>
    </div>
  );
}

/* ── Been Here row (unchanged) ── */
function PlaceRow({ restaurant, onRemove, onReview }) {
  const [rating, setRating] = useState(restaurant.myRating || 3);
  const [note, setNote] = useState(restaurant.myNote || "");
  const [sliderOpen, setSliderOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function handleSave() {
    onReview(restaurant, rating, note);
    setSliderOpen(false);
  }

  return (
    <div className="py-3">
      <BottomSheet open={sliderOpen} onClose={() => setSliderOpen(false)}>
        <ReviewForm
          restaurant={restaurant}
          rating={rating}
          onRatingChange={setRating}
          note={note}
          onNoteChange={setNote}
          onSave={handleSave}
          onCancel={() => setSliderOpen(false)}
          edgeHeader
        />
      </BottomSheet>
      <div className="flex items-start gap-3 py-3">
        <button
          onClick={() => setSliderOpen((o) => !o)}
          className="relative w-11 h-11 rounded-full flex-shrink-0 overflow-visible bg-[#EBEBF8] hover:bg-indigo-100 transition-colors">
          <div className="w-11 h-11 rounded-full overflow-hidden">
            {restaurant.myRating ? (
              <img
                src={`/${restaurant.myRating}-emoji.png`}
                alt={`${restaurant.myRating}`}
                className="w-12 h-12"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Check
                  size={16}
                  strokeWidth={2.5}
                  className="text-indigo-600"
                />
              </div>
            )}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#4D4DE9] text-white rounded-full flex items-center justify-center">
            <Check size={9} strokeWidth={3} className="text-white" />
          </span>
        </button>
        <div className="flex-1 min-w-0 flex flex-col gap-px">
          <div className="flex items-center justify-between gap-2">
            <p
              className={`font-semibold text-lg leading-tight cursor-pointer ${expanded ? "" : "truncate"}`}
              onClick={() => setExpanded((e) => !e)}>
              {restaurant.name}
            </p>
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-[#EBEBF8] hover:bg-indigo-200 transition-colors">
                <MoreHorizontal size={14} strokeWidth={2.5} />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-8 z-20 bg-white rounded-xl shadow-lg py-1 min-w-[110px] border border-gray-100">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onRemove();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-50 text-sm font-semibold transition-colors">
                      <Trash2 size={14} strokeWidth={2.5} />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
          {restaurant.myNote ? (
            <p
              className={`text-base font-medium text-[#5f5f79] cursor-pointer ${expanded ? "" : "truncate"}`}
              onClick={() => setExpanded((e) => !e)}>
              {restaurant.myNote}
            </p>
          ) : (
            restaurant.triedAt && (
              <p className="text-base font-medium text-[#5f5f79]">
                {formatDate(restaurant.triedAt)}
              </p>
            )
          )}
          {restaurant.myRating && (
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-[#EBEBF8] rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: `${(restaurant.myRating / 5) * 100}%`,
                    background:
                      restaurant.myRating >= 3 ? "#BDF6CC" : "#F9B9D9",
                  }}
                />
              </div>
              <span className="text-xs font-semibold text-[#9292B4]">
                {restaurant.myRating}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CategoryGroup({ category, items, onRemove, onReview, open, onToggle }) {
  return (
    <>
      <div className="bg-white rounded-2xl px-4 shadow-sm">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between py-4 text-left">
          <span className="font-semibold text-lg capitalize">{category}</span>
          <div className="flex items-center gap-2">
            <span
              className="bg-[#EBEBF8] text-sm font-semibold rounded"
              style={{
                width: 28,
                height: 28,
                display: "grid",
                placeItems: "center",
                paddingTop: 2,
              }}>
              {items.length}
            </span>
            {open ? (
              <ChevronUp size={16} className="text-[#9292B4]" />
            ) : (
              <ChevronDown size={16} className="text-[#9292B4]" />
            )}
          </div>
        </button>
      </div>
      {open &&
        items.map((r) => (
          <div
            key={r.fsq_place_id}
            className="bg-white rounded-2xl px-4 shadow-sm">
            <PlaceRow
              restaurant={r}
              onRemove={() => onRemove(r.fsq_place_id)}
              onReview={onReview}
            />
          </div>
        ))}
    </>
  );
}

function Section({ items, onRemove, onReview, showReview, randomizeTrigger }) {
  const [openCat, setOpenCat] = useState(null);
  const [openCats, setOpenCats] = useState(new Set());
  const [collapseKey, setCollapseKey] = useState(0);
  const [openNextUpCount, setOpenNextUpCount] = useState(0);
  const [randomPickId, setRandomPickId] = useState(null);
  const [filterCats, setFilterCats] = useState(new Set());
  const [activeReviewId, setActiveReviewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  function handleToggle(cat) {
    setOpenCats((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  function handleRandomize() {
    const pool =
      filterCats.size > 0
        ? [...filterCats].flatMap((c) => grouped[c] || [])
        : visibleItems;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setRandomPickId(pick.fsq_place_id);
    setOpenCat(pick.searchCategory || "other");
    setOpenNextUpCount((n) => n + 1);
  }

  useEffect(() => {
    if (randomizeTrigger > 0) handleRandomize();
  }, [randomizeTrigger]);

  function handleCollapseAll() {
    setOpenCat(null);
    setOpenNextUpCount(0);
    setCollapseKey((k) => k + 1);
    setOpenCats(new Set());
    setFilterCats(new Set());
  }

  const visibleItems = searchQuery.trim()
    ? items.filter((r) =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : items;

  const grouped = visibleItems.reduce((acc, r) => {
    const key = r.searchCategory || "other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});
  const categories = Object.keys(grouped);
  const filteredCategories =
    filterCats.size > 0
      ? categories.filter((c) => filterCats.has(c))
      : categories;
  const hasOpenAccordions = showReview
    ? openCats.size > 0
    : openNextUpCount > 0;

  function toggleFilter(cat) {
    setFilterCats((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  return (
    <div>
      {items.length === 0 ? (
        showReview ? (
          <BeenHereSkeleton />
        ) : (
          <NextUpSkeleton />
        )
      ) : (
        <>
          {/* Search bar */}
          <div className="relative mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places"
              className="w-full px-4 py-2.5 rounded-xl bg-[#EBEBF8] text-base font-semibold placeholder-[#9292B4] outline-none"
            />
          </div>

          {/* Filter + actions bar */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar flex-1">
              {(hasOpenAccordions || filterCats.size > 0) && (
                <button
                  onClick={handleCollapseAll}
                  className="flex-shrink-0 px-3 py-2 rounded-xl text-sm font-semibold bg-[#F9B9D9] text-[#c0547a] hover:bg-[#f7a8cc] shadow-sm transition-colors">
                  Clear
                </button>
              )}
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleFilter(cat)}
                  className={`flex-shrink-0 px-3 py-2.5 rounded-xl text-base font-semibold leading-normal transition-colors capitalize shadow-sm flex items-center justify-center ${
                    filterCats.has(cat)
                      ? "bg-[#4D4DE9] text-white"
                      : "bg-[#EBEBF8] hover:bg-[#ddddf2]"
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {filteredCategories.map((cat) =>
              showReview ? (
                <CategoryGroup
                  key={cat}
                  category={cat}
                  items={grouped[cat]}
                  onRemove={onRemove}
                  onReview={onReview}
                  open={openCats.has(cat)}
                  onToggle={() => handleToggle(cat)}
                />
              ) : (
                <NextUpCategoryRow
                  key={cat}
                  category={cat}
                  items={grouped[cat]}
                  onRemove={onRemove}
                  onReview={onReview}
                  randomPickId={randomPickId}
                  forceOpen={openCat === cat}
                  onClearForce={() => setOpenCat(null)}
                  collapseKey={collapseKey}
                  onClearRandom={() => setRandomPickId(null)}
                  onOpen={() => setOpenNextUpCount((n) => n + 1)}
                  onClose={() => setOpenNextUpCount((n) => Math.max(0, n - 1))}
                  activeReviewId={activeReviewId}
                  onSetActiveReview={setActiveReviewId}
                />
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function MyPlacesScreen({
  wantToTry,
  tried,
  onRemoveWantToTry,
  onRemoveTried,
  onTried,
}) {
  const [activeSection, setActiveSection] = useState("next-up");
  const [randomizeTrigger, setRandomizeTrigger] = useState(0);

  return (
    <div className="flex flex-col gap-5 mt-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveSection("next-up")}
          className={`font-semibold px-4 py-3.5 rounded-full text-base transition-colors ${
            activeSection === "next-up"
              ? "bg-[#4D4DE9] text-white"
              : "bg-[#EBEBF8] hover:bg-[#ddddf2]"
          }`}>
          Next Up
        </button>
        <button
          onClick={() => setActiveSection("been-here")}
          className={`font-semibold px-4 py-3.5 rounded-full text-base transition-colors ${
            activeSection === "been-here"
              ? "bg-[#4D4DE9] text-white"
              : "bg-[#EBEBF8] hover:bg-[#ddddf2]"
          }`}>
          Been Here
        </button>
        {activeSection === "next-up" && (
          <button
            onClick={() => setRandomizeTrigger((n) => n + 1)}
            className="ml-auto w-12 h-12 bg-indigo-50 hover:bg-indigo-100 rounded-full flex items-center justify-center transition-colors flex-shrink-0">
            <Shuffle size={20} strokeWidth={2.5} className="text-indigo-600" />
          </button>
        )}
      </div>

      {activeSection === "next-up" && (
        <Section
          items={wantToTry}
          onRemove={onRemoveWantToTry}
          onReview={onTried}
          showReview={false}
          randomizeTrigger={randomizeTrigger}
        />
      )}

      {activeSection === "been-here" && (
        <Section
          items={tried}
          onRemove={onRemoveTried}
          onReview={onTried}
          showReview={true}
        />
      )}
    </div>
  );
}
