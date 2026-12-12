import { User, LogOut } from "lucide-react";

export default function Header({
  screen,
  canDiscover,
  savedCount,
  onLogoClick,
  onDiscoverClick,
  onMyPlaces,
  user,
  onSignOut,
  onSignIn,
}) {
  const navBtn = (active) =>
    `h-9 px-3.5 rounded-full text-sm font-medium transition-all inline-flex items-center gap-1.5 cursor-pointer ${
      active
        ? "bg-[#2E3430] text-white border border-white/15 shadow-xs"
        : "text-[#C9CFCA] border border-transparent hover:text-white hover:bg-white/6"
    }`;

  const renderMyPlacesBtn = (extraClass = "") => {
    const active = screen === "my_places";
    return (
      <button
        type="button"
        onClick={onMyPlaces}
        aria-current={active ? "page" : undefined}
        className={`${navBtn(active)} ${extraClass}`}>
        <span className="leading-none">My Places</span>
        {savedCount > 0 && (
          <span
            className={`h-4 min-w-4 px-1 rounded-full text-[11px] font-semibold tabular-nums leading-none inline-flex items-center justify-center ${
              active ? "bg-[#C84B31] text-white" : "bg-white/10 text-[#E58A76]"
            }`}>
            {savedCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-[#232724] border-b border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 group focus:outline-none cursor-pointer">
          <img
            src="/favicon.png"
            alt=""
            className="w-7 h-7 object-contain transition-transform group-hover:scale-105"
          />
          <span className="text-[18px] font-semibold tracking-tight text-white">
            forkful
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <nav
            aria-label="Primary"
            className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={onLogoClick}
              aria-current={screen === "search" ? "page" : undefined}
              className={navBtn(screen === "search")}>
              Explore
            </button>

            {canDiscover && (
              <button
                type="button"
                onClick={onDiscoverClick}
                aria-current={screen === "cards" ? "page" : undefined}
                className={navBtn(screen === "cards")}>
                Discover
              </button>
            )}

            {renderMyPlacesBtn()}
          </nav>

          {renderMyPlacesBtn("sm:hidden")}

          <span className="hidden sm:block h-4 w-px bg-white/15 mx-1.5" />

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-[#C9CFCA] hover:text-white hover:bg-white/6 transition-colors cursor-pointer">
              <LogOut size={14} strokeWidth={2} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              title="Sign in to sync"
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-[#C9CFCA] hover:text-white hover:bg-white/6 transition-colors cursor-pointer">
              <User size={14} strokeWidth={2} />
              <span className="hidden sm:inline">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
