import { useState } from "react";

const QUICK_CHIPS = [
  "pizza",
  "sushi",
  "ramen",
  "tacos",
  "burgers",
  "brunch",
  "pho",
  "shawarma",
  "pasta",
];

export default function SearchScreen({ onSearch, loading }) {
  const [craving, setCraving] = useState("");

  function submit(value) {
    const term = (value || craving).trim();
    if (!term) return;
    onSearch(term);
  }

  return (
    <div className="flex flex-col gap-8 mt-4">
      <div>
        <h2 className="text-2xl font-bold">What are you feeling?</h2>
        <p className="text-2xl font-semibold mt-1">
          Eat your way through Toronto
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={craving}
          onChange={(e) => setCraving(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Example: Pasta"
          className="w-full bg-[#EBEBF8] rounded-xl px-4 py-3.5 text-base font-semibold placeholder:font-semibold placeholder:text-[#9292B4] focus:outline-none"
        />
        <button
          onClick={() => submit()}
          disabled={loading || !craving.trim()}
          className="self-center w-64 bg-[#4D4DE9] hover:bg-[#3d3dd9] disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-full transition-colors text-base">
          {loading ? "Finding..." : "Find"}
        </button>
      </div>

      <div className="mt-6">
        <p className="text-2xl font-bold mb-3">Quick picks</p>
        <div className="flex items-center gap-3 mb-3">
          <img src="/what-emoji.png" alt="" className="w-12 h-12 -mt-2" />
          <p className="text-xl font-semibold leading-snug">
            Pick something and see what's out there
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => submit(chip)}
              disabled={loading}
              className="bg-[#EBEBF8] hover:bg-[#ddddf2] disabled:opacity-40 font-semibold px-4 py-3.5 rounded-xl shadow-sm transition-colors capitalize text-base flex items-center justify-center">
              {chip}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
