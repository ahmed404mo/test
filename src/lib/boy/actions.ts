export type BoyAction =
  | "idle"
  | "walk"
  | "point"
  | "talk"
  | "think"
  | "victory"
  | "wave";

export const BOY_MODEL_FILE = "kidBoy.glb";

export const BOY_ACTION_FILES: Record<BoyAction, string> = {
  idle: "Breathing Idle.glb",
  walk: "Female Start Walking.glb",
  point: "Pointing.glb",
  talk: "Talking.glb",
  think: "Thinking.glb",
  victory: "Victory.glb",
  wave: "Waving.glb",
};

export const BOY_LOOP_ACTIONS: ReadonlySet<BoyAction> = new Set(["idle", "walk", "talk"]);

export const BOY_DEFAULT_ACTION: BoyAction = "idle";
