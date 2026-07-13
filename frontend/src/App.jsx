import { useState, useEffect } from "react";
import SearchScreen from "./components/SearchScreen";
import CardScreen from "./components/CardScreen";
import MyPlacesScreen from "./components/MyPlacesScreen";
import AuthModal from "./components/AuthModal";
import StickyNotes from "./components/StickyNote";
import DesktopBackdrop from "./components/DesktopBackdrop";
import Header from "./components/Header";
import { supabase } from "./lib/supabase";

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

  async function handleSignOut() {
    await supabase.auth.signOut();
    setUser(null);
    setWantToTry([]);
    setTried([]);
    localStorage.removeItem("nom-nom:want-to-try");
    localStorage.removeItem("nom-nom:tried");
    setScreen(SCREENS.SEARCH);
  }

  return (
    <div className="min-h-dvh w-full bg-white md:relative md:z-0 md:overflow-hidden md:bg-gradient-to-br md:from-[#000018] md:via-[#0c0530] md:to-[#1c0a45] md:flex md:items-center md:justify-center md:p-8">
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      <DesktopBackdrop />

      <div className="md:relative md:z-10">
        <div className="hidden md:block absolute -z-10 -inset-6 rounded-[3rem] bg-indigo-400/40 blur-2xl" />

        <StickyNotes />

        <div
          className={`h-dvh w-full flex flex-col overflow-hidden md:h-[88dvh] md:w-[400px] md:flex-none md:rounded-[2.2rem] md:border md:border-white/60 md:shadow-[0_30px_70px_-20px_rgba(99,102,241,0.35)] ${screen === SCREENS.MY_PLACES ? "" : "bg-white"}`}
          style={
            screen === SCREENS.MY_PLACES
              ? {
                  background:
                    "linear-gradient(to bottom, #ffffff 0%, #F5F5FE 30%)",
                }
              : {}
          }>
          <Header
            onLogoClick={() => setScreen(SCREENS.SEARCH)}
            onMyPlaces={() => setScreen(SCREENS.MY_PLACES)}
            user={user}
            onSignOut={handleSignOut}
            onSignIn={() => setShowAuth(true)}
          />

          <main className="w-full flex-1 overflow-y-auto">
            <div className="max-w-sm mx-auto px-4 py-6 md:pt-5 md:pb-8">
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
                    wantToTry.filter((r) => r.searchCategory === searchTerm)
                      .length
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
      </div>
    </div>
  );
}
