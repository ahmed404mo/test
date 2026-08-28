import { Sun, FluffyCloud, Sailboat, Coconuts } from "./icons";

export function OceanBackground({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative min-h-[100dvh] overflow-hidden bg-gradient-to-b from-sky-200 via-sky-300 to-sky-500 ${className}`}
    >
      <Sun
        size={96}
        color="#fde047"
        className="absolute left-[8%] top-8 animate-float opacity-90"
      />
      <FluffyCloud
        size={72}
        color="#ffffff"
        className="absolute right-[12%] top-14 animate-float opacity-90"
      />
      <FluffyCloud
        size={52}
        color="#e0f2fe"
        className="absolute right-[35%] top-4 animate-float opacity-80"
      />
      <Sailboat
        size={64}
        color="#0ea5e9"
        className="absolute bottom-[22%] left-[12%] animate-float opacity-80"
      />
      <Coconuts
        size={40}
        color="#a16207"
        className="absolute bottom-[30%] right-[8%] animate-float opacity-70"
      />
      <div className="waves top-[30%] rotate-180" aria-hidden="true" />
      <div className="waves-deep bottom-[18%] rotate-180" aria-hidden="true" />
      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center">
        {children}
      </div>
    </div>
  );
}
