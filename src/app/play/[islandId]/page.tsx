import { notFound, redirect } from "next/navigation";
import { ISLANDS } from "@/lib/data/islands";
import { IslandRunner } from "@/components/island/IslandRunner";
import { StageBackground } from "@/components/StageBackground";
import { PlayGuard } from "@/components/PlayGuard";

export function generateStaticParams() {
  return ISLANDS.map((island) => ({ islandId: island.id }));
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ islandId: string }>;
}) {
  const { islandId } = await params;
  const island = ISLANDS.find((i) => i.id === islandId);

  if (!island) {
    notFound();
  }
  if (island.locked) {
    redirect("/map");
  }

  return (
    <StageBackground dim={0.3}>
      <PlayGuard islandId={island.id}>
        <div className="w-full max-w-3xl px-2 py-4 sm:px-4">
          <IslandRunner key={island.id} island={island} />
        </div>
      </PlayGuard>
    </StageBackground>
  );
}
