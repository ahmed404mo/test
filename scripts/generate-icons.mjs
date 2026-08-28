import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = "C:/Users/SMART/AppData/Local/Temp/opencode/game-icons";

const ICONS = [
  { name: "WateringCan", author: "delapouite", slug: "watering-can", color: "#38bdf8" },
  { name: "Seed", author: "delapouite", slug: "plant-seed", color: "#a16207" },
  { name: "Sprout", author: "delapouite", slug: "seedling", color: "#22c55e" },
  { name: "Sunflower", author: "delapouite", slug: "sunflower", color: "#f59e0b" },
  { name: "FlowerPot", author: "lorc", slug: "flower-pot", color: "#e11d48" },
  { name: "Carrot", author: "delapouite", slug: "carrot", color: "#fb923c" },
  { name: "DigHole", author: "delapouite", slug: "dig-hole", color: "#92400e" },
  { name: "Blender", author: "caro-asercion", slug: "blender", color: "#64748b" },
  { name: "Orange", author: "delapouite", slug: "orange", color: "#fb923c" },
  { name: "Apple", author: "lorc", slug: "shiny-apple", color: "#ef4444" },
  { name: "Juicer", author: "delapouite", slug: "manual-juicer", color: "#22c55e" },
  { name: "CoffeeCup", author: "delapouite", slug: "coffee-cup", color: "#f59e0b" },
  { name: "DrinkMe", author: "lorc", slug: "drink-me", color: "#f472b6" },
  { name: "Sparkles", author: "delapouite", slug: "sparkles", color: "#facc15" },
  { name: "BreadSlice", author: "delapouite", slug: "bread-slice", color: "#d97706" },
  { name: "CheeseWedge", author: "lorc", slug: "cheese-wedge", color: "#eab308" },
  { name: "Pickle", author: "delapouite", slug: "pickle", color: "#4ade80" },
  { name: "CarWheel", author: "delapouite", slug: "car-wheel", color: "#334155" },
  { name: "SoccerBall", author: "delapouite", slug: "soccer-ball", color: "#22c55e" },
  { name: "BeachBall", author: "delapouite", slug: "beach-ball", color: "#ef4444" },
  { name: "Matryoshka", author: "delapouite", slug: "matryoshka-dolls", color: "#e11d48" },
  { name: "Bookshelf", author: "delapouite", slug: "bookshelf", color: "#8b5cf6" },
  { name: "BookCover", author: "delapouite", slug: "book-cover", color: "#f43f5e" },
  { name: "Broom", author: "delapouite", slug: "broom", color: "#d97706" },
  { name: "Basket", author: "delapouite", slug: "basket", color: "#b45309" },
  { name: "Puzzle", author: "delapouite", slug: "puzzle", color: "#f472b6" },
  { name: "Tshirt", author: "delapouite", slug: "t-shirt", color: "#3b82f6" },
  { name: "Sunglasses", author: "delapouite", slug: "sunglasses", color: "#1e293b" },
  { name: "Shorts", author: "delapouite", slug: "shorts", color: "#0ea5e9" },
  { name: "Sandal", author: "delapouite", slug: "sandal", color: "#d97706" },
  { name: "BilledCap", author: "delapouite", slug: "billed-cap", color: "#f59e0b" },
  { name: "WinterHat", author: "delapouite", slug: "winter-hat", color: "#ef4444" },
  { name: "WinterGloves", author: "delapouite", slug: "winter-gloves", color: "#3b82f6" },
  { name: "Socks", author: "delapouite", slug: "socks", color: "#a855f7" },
  { name: "Island", author: "delapouite", slug: "island", color: "#16a34a" },
  { name: "PalmTree", author: "delapouite", slug: "palm-tree", color: "#16a34a" },
  { name: "Sailboat", author: "delapouite", slug: "sailboat", color: "#0ea5e9" },
  { name: "SkeletonKey", author: "lorc", slug: "skeleton-key", color: "#f59e0b" },
  { name: "LockedChest", author: "lorc", slug: "locked-chest", color: "#92400e" },
  { name: "OpenChest", author: "skoll", slug: "open-treasure-chest", color: "#f59e0b" },
  { name: "TreasureMap", author: "lorc", slug: "treasure-map", color: "#ca8a04" },
  { name: "Coconuts", author: "delapouite", slug: "coconuts", color: "#a16207" },
  { name: "Panda", author: "delapouite", slug: "panda", color: "#334155" },
  { name: "ChatBubble", author: "delapouite", slug: "chat-bubble", color: "#ffffff" },
  { name: "Happy", author: "badges", slug: "happy", color: "#22c55e" },
  { name: "Sad", author: "badges", slug: "sad", color: "#94a3b8" },
  { name: "Heart", author: "badges", slug: "heart", color: "#ef4444" },
  { name: "Star", author: "badges", slug: "star", color: "#fbbf24" },
  { name: "StarStruck", author: "delapouite", slug: "star-struck", color: "#fbbf24" },
  { name: "PartyHat", author: "delapouite", slug: "party-hat", color: "#f472b6" },
  { name: "TrophyCup", author: "delapouite", slug: "trophy-cup", color: "#fbbf24" },
  { name: "Sun", author: "lorc", slug: "sun", color: "#fbbf24" },
  { name: "SunCloud", author: "delapouite", slug: "sun-cloud", color: "#f59e0b" },
  { name: "Raining", author: "lorc", slug: "raining", color: "#3b82f6" },
  { name: "RainbowStar", author: "lorc", slug: "rainbow-star", color: "#f43f5e" },
  { name: "FluffyCloud", author: "lorc", slug: "fluffy-cloud", color: "#e2e8f0" },
  { name: "Butterfly", author: "lorc", slug: "butterfly", color: "#f472b6" },
  { name: "Fox", author: "caro-asercion", slug: "fox", color: "#fb923c" },
  { name: "Rabbit", author: "delapouite", slug: "rabbit", color: "#94a3b8" },
  { name: "SeaTurtle", author: "delapouite", slug: "sea-turtle", color: "#16a34a" },
  { name: "Bee", author: "lorc", slug: "bee", color: "#f59e0b" },
  { name: "Elephant", author: "delapouite", slug: "elephant", color: "#94a3b8" },
  { name: "FrogPrince", author: "delapouite", slug: "frog-prince", color: "#22c55e" },
  { name: "WhaleTail", author: "delapouite", slug: "whale-tail", color: "#3b82f6" },
  { name: "StarMedal", author: "delapouite", slug: "star-medal", color: "#fbbf24" },
  { name: "GraduateCap", author: "delapouite", slug: "graduate-cap", color: "#8b5cf6" },
  { name: "BeveledStar", author: "lorc", slug: "beveled-star", color: "#fbbf24" },
  { name: "Cog", author: "lorc", slug: "cog", color: "#64748b" },
  { name: "Gears", author: "lorc", slug: "gears", color: "#64748b" },
  { name: "PlayButton", author: "guard13007", slug: "play-button", color: "#22c55e" },
  { name: "Speaker", author: "delapouite", slug: "speaker", color: "#22c55e" },
  { name: "SpeakerOff", author: "delapouite", slug: "speaker-off", color: "#ef4444" },
  { name: "Silence", author: "lorc", slug: "silence", color: "#ef4444" },
  { name: "NextButton", author: "delapouite", slug: "next-button", color: "#0ea5e9" },
  { name: "Cancel", author: "sbed", slug: "cancel", color: "#64748b" },
  { name: "VideoCamera", author: "delapouite", slug: "video-camera", color: "#ef4444" },
  { name: "Clapperboard", author: "delapouite", slug: "clapperboard", color: "#ef4444" },
  { name: "FilmStrip", author: "delapouite", slug: "film-strip", color: "#8b5cf6" },
  { name: "Lock", author: "badges", slug: "lock", color: "#92400e" },
  { name: "Padlock", author: "lorc", slug: "padlock", color: "#92400e" },
  { name: "CheckMark", author: "delapouite", slug: "check-mark", color: "#22c55e" },
  { name: "Question", author: "badges", slug: "question", color: "#94a3b8" },
  { name: "Megaphone", author: "delapouite", slug: "megaphone", color: "#f59e0b" },
  { name: "ClockwiseRotation", author: "delapouite", slug: "clockwise-rotation", color: "#0ea5e9" },
  { name: "SettingsKnobs", author: "delapouite", slug: "settings-knobs", color: "#64748b" },
];

function buildComponent(icon) {
  const file = join(REPO, icon.author, `${icon.slug}.svg`);
  let svg;
  try {
    svg = readFileSync(file, "utf8");
  } catch {
    throw new Error(`Icon not found: ${icon.author}/${icon.slug}`);
  }
  const paths = [...svg.matchAll(/<path([^>]*)>/g)]
    .map((m) => {
      const attrs = m[1];
      const dMatch = attrs.match(/\sd="([^"]*)"/);
      if (!dMatch) return null;
      const d = dMatch[1];
      if (d.startsWith("M0 0h512v512H0z")) return null;
      const fillMatch = attrs.match(/\sfill="([^"]*)"/);
      const fill = fillMatch ? fillMatch[1] : "#000";
      return { d, fill };
    })
    .filter(Boolean);
  const body = paths
    .map((p) => {
      const fill = p.fill === "#fff" ? "{color}" : p.fill === "#000" ? "#111827" : `"${p.fill}"`;
      return `      <path fill=${fill} d="${p.d}"/>`;
    })
    .join("\n");
  return `export function ${icon.name}({ size = 24, color = "${icon.color}", className }: IconProps) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} className={className} aria-hidden="true">
${body}
    </svg>
  );
}`;
}

const header = `// Generated by scripts/generate-icons.mjs — do not edit manually.
// Icons from game-icons.net (https://game-icons.net) by Lorc, Delapouite & contributors.
// Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).
import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

`;

const components = ICONS.map(buildComponent).join("\n\n");

const outDir = join(__dirname, "..", "src", "components");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "icons.tsx"), header + components + "\n");
console.log(`Generated ${ICONS.length} icons in src/components/icons.tsx`);
