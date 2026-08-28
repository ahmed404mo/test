import { Panda } from "./icons";

export function Mascot({
  size = 72,
  speech,
  className = "",
}: {
  size?: number;
  speech?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {speech ? (
        <div className="relative rounded-3xl rounded-tr-sm bg-white px-4 py-3 shadow-lg ring-2 ring-sky-200">
          <p className="text-lg font-bold leading-relaxed text-slate-800">{speech}</p>
          <span
            aria-hidden="true"
            className="absolute -left-2 top-5 h-4 w-4 rotate-45 border-b-2 border-l-2 border-sky-200 bg-white"
          />
        </div>
      ) : null}
      <div className="shrink-0 animate-bounce-slow rounded-full bg-gradient-to-b from-orange-200 to-amber-300 p-1 shadow-lg ring-4 ring-white/70">
        <Panda size={size} color="#374151" className="drop-shadow" />
      </div>
    </div>
  );
}

export function SpeechLine({ text }: { text: string }) {
  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl bg-white/90 px-5 py-4 text-center shadow-lg ring-2 ring-sky-200 backdrop-blur">
      <p className="text-xl font-bold leading-relaxed text-slate-800 sm:text-2xl">{text}</p>
    </div>
  );
}
