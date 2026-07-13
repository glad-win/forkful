export default function DesktopBackdrop() {
  return (
    <>
      {/* Faint starfield */}
      <div
        className="hidden md:block absolute inset-0 -z-20 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(1.5px 1.5px at 20% 30%, rgba(255,255,255,0.9), transparent 100%),
            radial-gradient(1px 1px at 65% 15%, rgba(255,255,255,0.7), transparent 100%),
            radial-gradient(1.5px 1.5px at 85% 60%, rgba(255,255,255,0.8), transparent 100%),
            radial-gradient(1px 1px at 40% 80%, rgba(255,255,255,0.6), transparent 100%),
            radial-gradient(1px 1px at 10% 65%, rgba(255,255,255,0.7), transparent 100%),
            radial-gradient(1.5px 1.5px at 55% 45%, rgba(255,255,255,0.6), transparent 100%),
            radial-gradient(1px 1px at 92% 25%, rgba(255,255,255,0.8), transparent 100%),
            radial-gradient(1px 1px at 30% 10%, rgba(255,255,255,0.5), transparent 100%)
          `,
          backgroundRepeat: "repeat",
          backgroundSize:
            "220px 220px, 180px 180px, 260px 260px, 200px 200px, 240px 240px, 190px 190px, 210px 210px, 170px 170px",
        }}
      />

      {/* Soft blurred glass backdrop */}
      <div className="hidden md:block absolute -z-10 -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-500/40 blur-3xl" />
      <div className="hidden md:block absolute -z-10 top-1/4 -right-32 w-[26rem] h-[26rem] rounded-full bg-purple-500/35 blur-3xl" />
      <div className="hidden md:block absolute -z-10 -bottom-24 left-1/3 w-96 h-96 rounded-full bg-pink-500/25 blur-3xl" />
    </>
  );
}
