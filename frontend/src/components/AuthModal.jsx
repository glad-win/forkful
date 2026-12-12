import { X } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function AuthModal({ onClose }) {
  async function handleGoogleSignIn() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  }

  return (
    <div className="fixed inset-0 bg-[#16201C]/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-3xl border border-[#E0D9CD] p-6 w-full max-w-sm flex flex-col gap-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#16201C]">
              Sign in to sync
            </h3>
            <p className="text-sm text-[#64706A] mt-0.5">
              Keep your Toronto shortlist across devices
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#F5F2EB] hover:bg-[#EAE5DC] text-[#64706A] hover:text-[#16201C] flex items-center justify-center transition-colors">
            <X size={15} />
          </button>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="flex items-center justify-center gap-3 border border-[#E0D9CD] bg-[#F5F2EB]/60 hover:bg-[#EAE5DC] text-[#16201C] font-semibold py-3 px-4 rounded-2xl transition-colors text-sm">
          <svg width="16" height="16" viewBox="0 0 18 18">
            <path
              fill="#4285F4"
              d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
            />
            <path
              fill="#34A853"
              d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"
            />
            <path
              fill="#FBBC05"
              d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
            />
            <path
              fill="#EA4335"
              d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"
            />
          </svg>
          Continue with Google
        </button>

        <p className="text-xs text-[#64706A] text-center leading-relaxed">
          Or just close this — forkful works without an account and saves your
          places locally on this device.
        </p>
      </div>
    </div>
  );
}
