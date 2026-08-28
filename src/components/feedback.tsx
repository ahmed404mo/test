import { Happy, Sad } from "./icons";

export function FeedbackOverlay({
  status,
  message,
  onNext,
  nextLabel = "متابعة",
  onRetry,
  retryLabel = "حاول مرة أخرى",
}: {
  status: "success" | "error";
  message: string;
  onNext?: () => void;
  nextLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  const isSuccess = status === "success";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div
        className={`animate-pop w-full max-w-md rounded-[2rem] bg-white p-8 text-center shadow-2xl ring-8 ${
          isSuccess ? "ring-emerald-200" : "ring-rose-200"
        }`}
      >
        <div
          className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full ${
            isSuccess ? "bg-emerald-100" : "bg-rose-100"
          }`}
        >
          {isSuccess ? (
            <Happy size={64} color="#22c55e" className="animate-wiggle" />
          ) : (
            <Sad size={64} color="#e11d48" className="animate-shake" />
          )}
        </div>
        <h3
          className={`mb-2 text-2xl font-extrabold ${
            isSuccess ? "text-emerald-600" : "text-rose-500"
          }`}
        >
          {isSuccess ? "أحسنت!" : "أووه!"}
        </h3>
        <p className="mb-6 text-lg font-semibold leading-relaxed text-slate-700">{message}</p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-sky-500 px-8 py-3 text-lg font-extrabold text-white shadow-lg transition hover:bg-sky-600 active:scale-95"
            >
              {retryLabel}
            </button>
          ) : null}
          {onNext ? (
            <button
              type="button"
              onClick={onNext}
              className="rounded-full bg-emerald-500 px-8 py-3 text-lg font-extrabold text-white shadow-lg transition hover:bg-emerald-600 active:scale-95"
            >
              {nextLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
