import { useState, useEffect } from "react";
import SearchScreen from "./components/SearchScreen";
import CardScreen from "./components/CardScreen";
import MyPlacesScreen from "./components/MyPlacesScreen";
import AuthModal from "./components/AuthModal";
import { supabase } from "./lib/supabase";
import { User, UserCheck } from "lucide-react";

const SCREENS = { SEARCH: "search", CARDS: "cards", MY_PLACES: "my_places" };

function loadStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

export default function App() {
  const [screen, setScreen] = useState(SCREENS.SEARCH);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [wantToTry, setWantToTry] = useState(() =>
    loadStorage("nom-nom:want-to-try"),
  );
  const [tried, setTried] = useState(() => loadStorage("nom-nom:tried"));
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "/api";

  useEffect(() => {
    localStorage.setItem("nom-nom:want-to-try", JSON.stringify(wantToTry));
  }, [wantToTry]);

  useEffect(() => {
    localStorage.setItem("nom-nom:tried", JSON.stringify(tried));
  }, [tried]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) syncFromSupabase(session.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const newUser = session?.user ?? null;
      setUser(newUser);
      if (event === "SIGNED_IN") {
        await uploadLocalToSupabase(newUser);
        await syncFromSupabase(newUser);
        setShowAuth(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function syncFromSupabase(u) {
    const [{ data: wttData }, { data: triedData }] = await Promise.all([
      supabase
        .from("want_to_try")
        .select("*")
        .eq("user_id", u.id)
        .order("added_at", { ascending: false }),
      supabase
        .from("tried")
        .select("*")
        .eq("user_id", u.id)
        .order("tried_at", { ascending: false }),
    ]);
    if (wttData)
      setWantToTry(
        wttData.map((r) => ({ ...r.restaurant_data, addedAt: r.added_at })),
      );
    if (triedData)
      setTried(
        triedData.map((r) => ({
          ...r.restaurant_data,
          myRating: r.my_rating,
          myNote: r.my_note,
          triedAt: r.tried_at,
        })),
      );
  }

  async function uploadLocalToSupabase(u) {
    const localWtt = loadStorage("nom-nom:want-to-try");
    const localTried = loadStorage("nom-nom:tried");

    if (localWtt.length > 0) {
      await supabase.from("want_to_try").upsert(
        localWtt.map((r) => ({
          user_id: u.id,
          fsq_place_id: r.fsq_place_id,
          restaurant_data: r,
          category: r.categories?.[0]?.name || null,
          added_at: r.addedAt || new Date().toISOString(),
        })),
        { onConflict: "user_id,fsq_place_id" },
      );
    }

    if (localTried.length > 0) {
      await supabase.from("tried").upsert(
        localTried.map((r) => ({
          user_id: u.id,
          fsq_place_id: r.fsq_place_id,
          restaurant_data: r,
          category: r.categories?.[0]?.name || null,
          my_rating: r.myRating || null,
          my_note: r.myNote || "",
          tried_at: r.triedAt || new Date().toISOString(),
        })),
        { onConflict: "user_id,fsq_place_id" },
      );
    }
  }

  const NEXT_UP_PER_CATEGORY = 3;

  async function handleSearch(cuisine) {
    const inCategory = wantToTry.filter(
      (r) => r.searchCategory === cuisine,
    ).length;
    if (inCategory >= NEXT_UP_PER_CATEGORY) {
      setSearchTerm(cuisine);
      setRestaurants([]);
      setScreen(SCREENS.CARDS);
      return;
    }
    setLoading(true);
    setError(null);
    setSearchTerm(cuisine);
    try {
      const excludeIds = [
        ...tried.map((r) => r.fsq_place_id),
        ...wantToTry.map((r) => r.fsq_place_id),
      ].join(",");
      const res = await fetch(
        `${API_URL}/restaurants?cuisine=${encodeURIComponent(cuisine)}&exclude=${encodeURIComponent(excludeIds)}`,
      );
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      const results = data.results || [];
      if (results.length === 0) {
        setError("No restaurants found. Try a different craving!");
        setLoading(false);
        return;
      }
      setRestaurants(results);
      setScreen(SCREENS.CARDS);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addToWantToTry(restaurant) {
    const inCategory = wantToTry.filter(
      (r) => r.searchCategory === searchTerm,
    ).length;
    if (inCategory >= NEXT_UP_PER_CATEGORY) return;
    if (wantToTry.find((r) => r.fsq_place_id === restaurant.fsq_place_id))
      return;
    const entry = {
      ...restaurant,
      searchCategory: searchTerm,
      addedAt: new Date().toISOString(),
    };
    setWantToTry((prev) => [entry, ...prev]);
    if (user) {
      await supabase.from("want_to_try").upsert(
        {
          user_id: user.id,
          fsq_place_id: restaurant.fsq_place_id,
          restaurant_data: entry,
          category: searchTerm,
          added_at: entry.addedAt,
        },
        { onConflict: "user_id,fsq_place_id" },
      );
    }
  }

  async function addToTried(restaurant, myRating, myNote) {
    setWantToTry((prev) =>
      prev.filter((r) => r.fsq_place_id !== restaurant.fsq_place_id),
    );
    const entry = {
      ...restaurant,
      searchCategory: restaurant.searchCategory || searchTerm,
      myRating,
      myNote,
      triedAt: new Date().toISOString(),
    };
    setTried((prev) => {
      const idx = prev.findIndex(
        (r) => r.fsq_place_id === restaurant.fsq_place_id,
      );
      if (idx >= 0) {
        const u = [...prev];
        u[idx] = entry;
        return u;
      }
      return [entry, ...prev];
    });
    if (user) {
      await Promise.all([
        supabase
          .from("want_to_try")
          .delete()
          .match({ user_id: user.id, fsq_place_id: restaurant.fsq_place_id }),
        supabase.from("tried").upsert(
          {
            user_id: user.id,
            fsq_place_id: restaurant.fsq_place_id,
            restaurant_data: entry,
            category: entry.searchCategory,
            my_rating: myRating || null,
            my_note: myNote || "",
            tried_at: entry.triedAt,
          },
          { onConflict: "user_id,fsq_place_id" },
        ),
      ]);
    }
  }

  async function removeFromWantToTry(id) {
    setWantToTry((prev) => prev.filter((r) => r.fsq_place_id !== id));
    if (user)
      await supabase
        .from("want_to_try")
        .delete()
        .match({ user_id: user.id, fsq_place_id: id });
  }

  async function removeFromTried(id) {
    setTried((prev) => prev.filter((r) => r.fsq_place_id !== id));
    if (user)
      await supabase
        .from("tried")
        .delete()
        .match({ user_id: user.id, fsq_place_id: id });
  }

  const totalSaved = wantToTry.length + tried.length;

  return (
    <div
      className={`h-dvh flex flex-col overflow-hidden ${screen === SCREENS.MY_PLACES ? "" : "bg-white"}`}
      style={
        screen === SCREENS.MY_PLACES
          ? {
              background: "linear-gradient(to bottom, #ffffff 0%, #F5F5FE 30%)",
            }
          : {}
      }>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      <header className="w-full bg-white border-b border-gray-100 py-3">
        <div className="max-w-sm mx-auto px-4 flex items-center gap-2">
          <button
            onClick={() => setScreen(SCREENS.SEARCH)}
            className="flex items-center gap-1.5">
            <h1 className="text-lg font-bold tracking-tight">nom-nom</h1>
          </button>
          <span className="flex-1" />

          <div className="flex items-center gap-3">
            <button
              onClick={() => setScreen(SCREENS.MY_PLACES)}
              className="relative text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors">
              My Places
            </button>

            {user ? (
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  setUser(null);
                  setWantToTry([]);
                  setTried([]);
                  localStorage.removeItem("nom-nom:want-to-try");
                  localStorage.removeItem("nom-nom:tried");
                  setScreen(SCREENS.SEARCH);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                title="Sign out">
                <UserCheck size={18} strokeWidth={2.5} />
              </button>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                title="Sign in">
                <User size={18} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="w-full flex-1 overflow-y-auto">
        <div className="max-w-sm mx-auto px-4 py-6">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {screen === SCREENS.SEARCH && (
            <SearchScreen onSearch={handleSearch} loading={loading} />
          )}
          {screen === SCREENS.CARDS && (
            <CardScreen
              restaurants={restaurants}
              searchTerm={searchTerm}
              onWantToTry={addToWantToTry}
              onTried={addToTried}
              onDone={() => setScreen(SCREENS.SEARCH)}
              onMyPlaces={() => setScreen(SCREENS.MY_PLACES)}
              categoryCount={
                wantToTry.filter((r) => r.searchCategory === searchTerm).length
              }
              categoryLimit={NEXT_UP_PER_CATEGORY}
            />
          )}
          {screen === SCREENS.MY_PLACES && (
            <MyPlacesScreen
              wantToTry={wantToTry}
              tried={tried}
              onRemoveWantToTry={removeFromWantToTry}
              onRemoveTried={removeFromTried}
              onTried={addToTried}
            />
          )}
        </div>
      </main>

    </div>
  );
}
