import { User, UserCheck } from "lucide-react";

export default function Header({ onLogoClick, onMyPlaces, user, onSignOut, onSignIn }) {
  return (
    <header className="w-full bg-white border-b border-gray-100 py-3 md:pt-4 flex-shrink-0">
      <div className="max-w-sm mx-auto px-4 flex items-center gap-2">
        <button onClick={onLogoClick} className="flex items-center gap-1.5">
          <h1 className="text-lg font-bold tracking-tight">nom-nom</h1>
        </button>
        <span className="flex-1" />

        <div className="flex items-center gap-3">
          <button
            onClick={onMyPlaces}
            className="relative text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-full transition-colors">
            My Places
          </button>

          {user ? (
            <button
              onClick={onSignOut}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
              title="Sign out">
              <UserCheck size={18} strokeWidth={2.5} />
            </button>
          ) : (
            <button
              onClick={onSignIn}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
              title="Sign in">
              <User size={18} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
