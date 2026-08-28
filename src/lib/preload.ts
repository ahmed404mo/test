import { BOY_ACTION_FILES } from "@/lib/boy/actions";

export interface PreloadProgress {
  loaded: number;
  total: number;
  percent: number;
}

const HTTP_ASSETS = [
  "/model/kidBoy.glb",
  "/sound/soundModel/sceneOne/intro.mp3",
  ...Object.values(BOY_ACTION_FILES).map((file) => `/model/${file}`),
];

export async function preloadAssets(
  onProgress?: (p: PreloadProgress) => void,
): Promise<void> {
  // +1 step for decoding the GLBs into the shared in-memory cache.
  const total = HTTP_ASSETS.length + 1;
  let loaded = 0;

  const update = () => {
    loaded++;
    onProgress?.({ loaded, total, percent: Math.round((loaded / total) * 100) });
  };

  await Promise.all(
    HTTP_ASSETS.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "force-cache" });
        if (res.body) {
          const reader = res.body.getReader();
          while (true) {
            const { done } = await reader.read();
            if (done) break;
          }
        } else {
          await res.arrayBuffer();
        }
      } catch {
        // silently skip failed assets
      }
      update();
    }),
  );

  // Decode every GLB once into BoyController's shared caches so mounting the
  // 3D character after navigation is instant (no jank on the map screen).
  try {
    const { preloadBoyAssets } = await import("@/components/boy/BoyController");
    await preloadBoyAssets();
  } catch {
    // decode failures surface later at use time
  }
  update();
}
