import { useState, useRef, useEffect } from "react";
import { Undo2, X, Heart, CircleCheckBig } from "lucide-react";
import ReviewForm from "./ReviewForm";

export default function CardScreen({
  restaurants,
  searchTerm,
  onWantToTry,
  onTried,
  onDone,
  onMyPlaces,
  categoryCount,
  categoryLimit,
}) {
  const [index, setIndex] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [rating, setRating] = useState(3);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [animDir, setAnimDir] = useState(null); // 'left' | 'right' | null
  const [entering, setEntering] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const animating = useRef(false);

  useEffect(() => {
    setMapLoaded(false);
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
    }, 280);
  }

  function advance(dir = "left") {
    animateAdvance(dir, () => {
      if (index + 1 >= total) onDone();
      else setIndex((i) => i + 1);
    });
  }

  function openReview() {
    setRating(3);
    setNote("");
    setReviewing(true);
  }

  function handleSave() {
    onTried(current, rating, note);
    setReviewing(false);
    advance("left");
  }

  if (categoryCount >= categoryLimit)
    return (
      <div className="flex flex-col gap-4">
        <div className="px-1">
          <h2 className="text-2xl font-bold capitalize">{searchTerm}</h2>
          <p className="text-2xl font-medium mt-1">
            Select {categoryLimit} you will try.
          </p>
        </div>
        <div className="flex gap-2 px-1">
          {Array.from({ length: categoryLimit }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-2.5 rounded-full transition-colors duration-300"
              style={{ background: "#4D4DE9" }}
            />
          ))}
        </div>
        <div className="flex flex-col items-center justify-center gap-5 pt-5 pb-8 px-4 text-center">
          <img src="/checkmark.avif" alt="done" className="w-44 h-44" />
          <div className="flex flex-col gap-0">
            <p className="text-lg font-medium">
              You have {categoryLimit}{" "}
              <span className="capitalize">{searchTerm}</span> spots saved.
            </p>
            <p className="text-lg font-medium">
              Go try one first before adding more.
            </p>
          </div>
          <div className="flex flex-col gap-2 items-center w-full">
            <button
              onClick={onMyPlaces}
              className="w-64 bg-[#4D4DE9] hover:bg-[#3d3dd9] text-white font-semibold py-3.5 rounded-full transition-colors text-base">
              View My Places
            </button>
            <button
              onClick={onDone}
              className="w-64 bg-[#EBEBF8] hover:bg-[#ddddf2] font-semibold py-3.5 rounded-full transition-colors text-base">
              Back to search
            </button>
          </div>
        </div>
      </div>
    );

  if (!current) return null;

  const neighbourhood =
    current.location?.neighborhood?.[0] || current.location?.locality;
  const address = [current.location?.address, neighbourhood]
    .filter(Boolean)
    .join(" · ");
  const cardTransform =
    animDir === "left"
      ? "translateX(-115%) rotate(-8deg)"
      : animDir === "right"
        ? "translateX(115%) rotate(8deg)"
        : entering
          ? "scale(0.94)"
          : "translateX(0) rotate(0deg) scale(1)";

  const cardOpacity = animDir ? 0 : entering ? 0 : 1;

  return (
    <div className="flex flex-col gap-4">
      {/* Title + subtitle */}
      <div className="px-1">
        <h2 className="text-2xl font-bold capitalize">{searchTerm}</h2>
        <p className="text-2xl font-medium mt-1">
          Select {categoryLimit} you will try.
        </p>
      </div>

      {/* Save slots */}
      <div className="flex gap-2 px-1">
        {Array.from({ length: categoryLimit }).map((_, i) => (
          <div
            key={i}
            className="flex-1 h-2.5 rounded-full transition-colors duration-300"
            style={{ background: i < categoryCount ? "#4D4DE9" : "#EBEBF8" }}
          />
        ))}
      </div>

      <>
            {/* Main card */}
            <div
              className="relative rounded-3xl overflow-hidden flex flex-col min-h-[410px]"
              style={{
                boxShadow:
                  "-12px 0 24px rgba(0,0,0,0.08), 12px 0 24px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)",
                transform: cardTransform,
                opacity: cardOpacity,
                transition: animDir
                  ? "transform 0.28s cubic-bezier(0.4,0,0.6,1), opacity 0.28s ease"
                  : "transform 0.22s cubic-bezier(0.2,0,0,1), opacity 0.22s ease",
              }}>
              {reviewing ? (
                /* ── Review UI inside card ── */
                <div className="flex flex-col bg-white">
                  <ReviewForm
                    restaurant={current}
                    rating={rating}
                    onRatingChange={setRating}
                    note={note}
                    onNoteChange={setNote}
                    onSave={handleSave}
                    onCancel={() => setReviewing(false)}
                    edgeHeader
                  />
                </div>
              ) : (
                /* ── Map UI ── */
                <>
                  {/* Skeleton placeholder shown until map loads */}
                  {!mapLoaded && (
                    <div className="absolute inset-0 bg-[#EBEBF8] flex flex-col justify-end p-5 gap-3 pointer-events-none">
                      <div className="h-6 w-48 bg-[#D6D6F5] rounded-full opacity-60" />
                      <div className="h-4 w-32 bg-[#D6D6F5] rounded-full opacity-40" />
                    </div>
                  )}
                  <iframe
                    key={index}
                    title="map"
                    className="absolute inset-0 w-full h-full"
                    style={{ border: 0 }}
                    loading="eager"
                    onLoad={() => setMapLoaded(true)}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(address + ", Toronto")}&output=embed`}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.75) 70%)",
                    }}
                  />
                  <button
                    onClick={onDone}
                    className="absolute top-4 right-4 bg-white/80 hover:bg-white transition-colors w-10 h-10 flex items-center justify-center rounded-full shadow z-10">
                    <Undo2 size={22} className="text-indigo-600" />
                  </button>
                  <div className="relative z-10 mt-auto flex flex-col gap-3 p-5">
                    <div
                      className="cursor-pointer"
                      onClick={() => setExpanded((e) => !e)}>
                      <p
                        className={`font-bold text-2xl text-white leading-tight ${expanded ? "" : "truncate"}`}>
                        {current.name}
                      </p>
                      {address && (
                        <p
                          className={`text-xl font-medium text-white/80 ${expanded ? "" : "truncate"}`}>
                          {address}
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

          {/* Action buttons */}
          <div
            className={`flex items-center justify-center gap-6 transition-opacity ${reviewing ? "opacity-30 pointer-events-none" : ""}`}>
            <button
              onClick={() => advance("left")}
              className="w-16 h-16 flex items-center justify-center rounded-full bg-[#EBEBF8] hover:bg-[#ddddf2] transition-colors flex-shrink-0">
              <X size={26} strokeWidth={2.5} className="text-[#4D4DE9]" />
            </button>

            <div className="flex flex-col items-center gap-1">
              <button
                disabled={categoryCount >= categoryLimit}
                onClick={() => {
                  onWantToTry(current);
                  advance("right");
                }}
                className={`w-[75px] h-[75px] flex items-center justify-center rounded-full transition-colors flex-shrink-0 shadow-lg ${categoryCount >= categoryLimit ? "bg-[#EBEBF8] cursor-not-allowed" : "bg-[#4D4DE9] hover:bg-[#3d3dd9]"}`}>
                <Heart
                  size={28}
                  strokeWidth={2}
                  className={
                    categoryCount >= categoryLimit
                      ? "text-[#9292B4] fill-[#9292B4]"
                      : "text-white fill-white"
                  }
                />
              </button>
              {categoryCount >= categoryLimit && (
                <span className="text-xs font-semibold text-[#9292B4]">
                  List full
                </span>
              )}
            </div>

            <button
              onClick={openReview}
              className="w-16 h-16 flex items-center justify-center rounded-full bg-[#EBEBF8] hover:bg-[#ddddf2] transition-colors flex-shrink-0">
              <CircleCheckBig
                size={26}
                strokeWidth={2.5}
                className="text-[#4D4DE9]"
              />
            </button>
          </div>
      </>
    </div>
  );
}
