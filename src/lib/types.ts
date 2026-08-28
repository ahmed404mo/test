export type ActivityType = "drag-to-slot" | "drag-sort" | "tap-select" | "tap-missing-part";

export interface IconRef {
  icon: string;
  color: string;
  label?: string;
}

export interface DragItem {
  id: string;
  icon: string;
  color: string;
  label?: string;
}

export interface DragSlot {
  id: string;
  label: string;
  icon?: string;
  iconColor?: string;
  accepts: string[];
}

export interface DragToSlotActivity {
  id: string;
  type: "drag-to-slot";
  scene: "room" | "puzzle";
  title: string;
  instruction: string;
  success: string;
  items: DragItem[];
  slots: DragSlot[];
}

export interface DragSortStep {
  id: string;
  icon: string;
  color: string;
  label: string;
}

export interface DragSortActivity {
  id: string;
  type: "drag-sort";
  title: string;
  instruction: string;
  success: string;
  steps: DragSortStep[];
  firstFixed?: boolean;
}

export interface TapOption {
  id: string;
  icon: string;
  color: string;
  label: string;
}

export interface TapSelectActivity {
  id: string;
  type: "tap-select";
  scene: "sandwich" | "outfit";
  header?: string;
  title: string;
  instruction: string;
  success: string;
  options: TapOption[];
  correctIds: string[];
  maxSelections?: number;
}

export interface StorySceneCard {
  id: string;
  icon: string;
  color: string;
  label: string;
  bg: string;
}

export interface TapMissingPartActivity {
  id: string;
  type: "tap-missing-part";
  scene: "car" | "story";
  title: string;
  instruction: string;
  success: string;
  correctId: string;
  options: TapOption[];
  story?: StorySceneCard[];
}

export type Activity =
  | DragToSlotActivity
  | DragSortActivity
  | TapSelectActivity
  | TapMissingPartActivity;

export interface IslandLevel {
  id: string;
  title: string;
  description?: string;
  activity: Activity;
}

export interface Island {
  id: string;
  name: string;
  subtitle: string;
  skillName: string;
  gradient: string;
  image: string;
  icon: string;
  iconColor: string;
  locked: boolean;
  mascot: string;
  levels: IslandLevel[];
}

export interface ActivityResult {
  activityId: string;
  attempts: number;
  points: number;
  firstTry: boolean;
}
