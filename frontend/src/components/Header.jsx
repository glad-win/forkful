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
    `px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition-all ${
      active
        ? "bg-white text-[#16201C] shadow-[0_1px_2px_rgba(22,32,28,0.06)] border border-[#E0D9CD]/80"
        : "text-[#64706A] hover:text-[#16201C] border border-transparent"
    }`;

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F5F2EB]/90 backdrop-blur-md border-b border-[#E0D9CD]/70">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <button
          onClick={onLogoClick}
          className="flex items-center gap-2.5 group focus:outline-none">
          <img
            src="/favicon.png"
            alt=""
            className="w-8 h-8 object-contain transition-transform group-hover:scale-105"
          />
          <span className="text-[18px] font-semibold tracking-tight text-[#16201C]">
            forkful
          </span>
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="hidden sm:flex items-center gap-1">
            <button
              onClick={onLogoClick}
              className={navBtn(screen === "search")}>
              Explore
            </button>
            {canDiscover && (
              <button
                onClick={onDiscoverClick}
                className={navBtn(screen === "cards")}>
                Discover
              </button>
            )}
            <button
              onClick={onMyPlaces}
              className={`${navBtn(screen === "my_places")} flex items-center gap-1.5`}>
              My Places
              {savedCount > 0 && (
                <span className="tabular-nums text-xs text-[#1E6B52] font-semibold">
                  {savedCount}
                </span>
              )}
            </button>
          </nav>

          {/* Mobile My Places button */}
          <button
            onClick={onMyPlaces}
            className={`sm:hidden ${navBtn(screen === "my_places")} flex items-center gap-1.5`}>
            My Places
            {savedCount > 0 && (
              <span className="tabular-nums text-xs text-[#1E6B52] font-semibold">
                {savedCount}
              </span>
            )}
          </button>

          <span className="hidden sm:block h-4 w-px bg-[#E0D9CD] mx-1" />

          {user ? (
            <button
              onClick={onSignOut}
              title="Sign out"
              className="h-8 px-3 flex items-center gap-1.5 rounded-xl text-[13px] font-medium text-[#64706A] hover:text-[#16201C] hover:bg-white/70 transition-colors">
              <LogOut size={14} strokeWidth={2} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <button
              onClick={onSignIn}
              title="Sign in to sync"
              className="h-8 px-3 flex items-center gap-1.5 rounded-xl text-[13px] font-medium text-[#64706A] hover:text-[#16201C] hover:bg-white/70 transition-colors">
              <User size={14} strokeWidth={2} />
              <span className="hidden sm:inline">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
