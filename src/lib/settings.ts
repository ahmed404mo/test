export interface AppSettings {
  music: boolean;
  sfx: boolean;
}

const DEFAULTS: AppSettings = { music: true, sfx: true };
const KEY = "raki-settings";

export { DEFAULTS };

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return { ...DEFAULTS };
  
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      
      // التوافقية (Migration): 
      // إذا كان المستخدم لديه الإعداد القديم "sound" في المتصفح،
      // نستخدم قيمته لتعيين الموسيقى والمؤثرات، ثم نتجاهله مستقبلاً.
      if (parsed.sound !== undefined && parsed.music === undefined && parsed.sfx === undefined) {
        return { music: parsed.sound, sfx: parsed.sound };
      }
      
      return { ...DEFAULTS, ...parsed };
    }
  } catch {
    // تجاهل الإعدادات التالفة والعودة للافتراضي
  }
  
  return { ...DEFAULTS };
}

export function saveSettings(settings: AppSettings) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // التخزين غير متاح (مثلاً في وضع التصفح المتخفي)
  }
}

type Listener = () => void;

let current: AppSettings = loadSettings();
const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSettingsSnapshot(): AppSettings {
  return current;
}

export function updateSettings(next: AppSettings) {
  current = next;
  saveSettings(next);
  listeners.forEach((l) => l());
}