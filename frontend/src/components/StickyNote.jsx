import { useEffect, useRef, useState } from "react";

const NOTES = [
  {
    number: "01",
    color: "from-rose-100/85 to-rose-50/75",
    glow: "bg-rose-400/25",
    tape: "bg-rose-300",
    tapePos: "-top-3 left-8 rotate-[-8deg]",
    numberColor: "text-rose-500",
    rotate: "-rotate-6",
    position:
      "hidden min-[900px]:block absolute -left-[clamp(210px,20vw,240px)] top-[104px]",
    text: "Tell us what you're craving and we'll pull up nearby spots",
  },
  {
    number: "02",
    color: "from-amber-100/85 to-amber-50/75",
    glow: "bg-amber-400/25",
    tape: "bg-amber-300",
    tapePos: "-top-2 left-10 rotate-[11deg]",
    numberColor: "text-amber-600",
    rotate: "rotate-3",
    position:
      "hidden min-[900px]:block absolute -right-[clamp(210px,20vw,240px)] top-[144px]",
    text: "Pick the ones you want to try and save them for later",
  },
  {
    number: "03",
    color: "from-teal-100/85 to-teal-50/75",
    glow: "bg-teal-400/25",
    tape: "bg-teal-300",
    tapePos: "-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]",
    numberColor: "text-teal-600",
    rotate: "rotate-2",
    position:
      "hidden min-[900px]:block absolute -left-[clamp(210px,20vw,240px)] bottom-[144px]",
    text: "See exactly where each spot is before you commit",
  },
  {
    number: "04",
    color: "from-blue-100/85 to-blue-50/75",
    glow: "bg-blue-400/25",
    tape: "bg-blue-300",
    tapePos: "-top-2 left-5 rotate-[14deg]",
    numberColor: "text-blue-600",
    rotate: "-rotate-3",
    position:
      "hidden min-[900px]:block absolute -right-[clamp(210px,20vw,240px)] bottom-[104px]",
    text: "Track everywhere you've been and rate it after",
  },
];

function StickyNote({ noteRef, number, color, glow, tape, tapePos, numberColor, rotate, position, children }) {
  return (
    <div ref={noteRef} className={`${position} ${rotate}`}>
      <div className={`absolute -z-10 -inset-3 rounded-2xl ${glow} blur-xl`} />
      <div
        className={`relative w-[190px] rounded-2xl bg-gradient-to-br ${color} backdrop-blur-md border border-white/50 shadow-lg p-4`}>
        <div
          className={`absolute w-8 h-5 rounded-sm shadow-sm ${tapePos} ${tape}`}
        />
        <span className={`text-xs font-bold ${numberColor}`}>{number}</span>
        <p className="text-sm font-semibold text-[#1c1c3a] mt-1 leading-snug">
          {children}
        </p>
      </div>
    </div>
  );
}

export default function StickyNotes() {
  const svgRef = useRef(null);
  const noteEls = useRef([]);
  const [points, setPoints] = useState(null);

  useEffect(() => {
    function measure() {
      const svg = svgRef.current;
      if (!svg || noteEls.current.some((el) => !el)) return;
      const svgRect = svg.getBoundingClientRect();
      const next = noteEls.current.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - svgRect.left,
          y: r.top + r.height / 2 - svgRect.top,
        };
      });
      setPoints(next);
    }
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <>
      <svg
        ref={svgRef}
        className="hidden min-[900px]:block absolute inset-0 -z-10 overflow-visible pointer-events-none">
        {points && (
          <polyline
            points={points.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            strokeLinecap="round"
          />
        )}
      </svg>
      {NOTES.map(({ text, ...note }, i) => (
        <StickyNote
          key={note.number}
          noteRef={(el) => (noteEls.current[i] = el)}
          {...note}>
          {text}
        </StickyNote>
      ))}
    </>
  );
}
