import Image from "next/image";

export function StageBackground({
  children,
  className = "",
  dim = 0.35,
}: {
  children: React.ReactNode;
  className?: string;
  dim?: number;
}) {
  return (
    <div className={`relative min-h-[100dvh] overflow-hidden bg-slate-900 ${className}`}>
      <Image
        src="/image/stage.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-slate-950/40" style={{ opacity: dim }} />
      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center">
        {children}
      </div>
    </div>
  );
}
