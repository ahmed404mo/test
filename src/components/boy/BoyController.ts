import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  BOY_ACTION_FILES,
  BOY_DEFAULT_ACTION,
  BOY_LOOP_ACTIONS,
  BOY_MODEL_FILE,
  type BoyAction,
} from "@/lib/boy/actions";

const CAMERA_FOV = 40;
const CAMERA_DISTANCE = 5;
const FEET_FRACTION = 0.04;
const BOY_HEIGHT_FRACTION = 1.15;
const HORIZONTAL_MARGIN = 0.85;
const WALK_SPEED_FRACTION = 0.4;
const ARRIVE_EPSILON = 0.001;
const FADE_TIME = 0.2;

export type BoyMode = "mascot" | "fullscreen" | "hidden";

const MODEL_URL = `/model/${BOY_MODEL_FILE}`;

let sharedLoader: GLTFLoader | null = null;

function getSharedLoader(): GLTFLoader {
  if (!sharedLoader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/");
    sharedLoader = new GLTFLoader();
    sharedLoader.setDRACOLoader(draco);
  }
  return sharedLoader;
}

const modelScenes = new Map<string, Promise<THREE.Object3D>>();
const actionClips = new Map<BoyAction, Promise<THREE.AnimationClip>>();

function loadModelScene(url: string): Promise<THREE.Object3D> {
  let promise = modelScenes.get(url);
  if (!promise) {
    promise = getSharedLoader()
      .loadAsync(url)
      .then((gltf) => gltf.scene);
    promise.catch(() => modelScenes.delete(url));
    modelScenes.set(url, promise);
  }
  return promise;
}

function loadActionClip(action: BoyAction): Promise<THREE.AnimationClip> {
  let promise = actionClips.get(action);
  if (!promise) {
    promise = (async () => {
      const file = BOY_ACTION_FILES[action];
      const gltf = await getSharedLoader().loadAsync(`/model/${file}`);
      const clip = gltf.animations[0];
      if (!clip) {
        throw new Error(`[Boy] no animation clip inside ${file}`);
      }
      clip.name = action;
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose?.();
          const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
          if (Array.isArray(material)) material.forEach((m) => m.dispose?.());
          else material?.dispose?.();
        }
      });
      return clip;
    })();
    promise.catch(() => actionClips.delete(action));
    actionClips.set(action, promise);
  }
  return promise;
}

export function preloadBoyAssets(
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const jobs: Promise<unknown>[] = [
    loadModelScene(MODEL_URL),
    ...(Object.keys(BOY_ACTION_FILES) as BoyAction[]).map((action) =>
      loadActionClip(action),
    ),
  ];
  const total = jobs.length;
  let done = 0;
  onProgress?.(0, total);
  return Promise.all(
    jobs.map((job) =>
      job
        .catch(() => {})
        .then(() => {
          done += 1;
          onProgress?.(done, total);
        }),
    ),
  ).then(() => undefined);
}

const FACE_RIGHT_ROTATION_Y = Math.PI / 2;
const FACE_LEFT_ROTATION_Y = -Math.PI / 2;

type BoyState =
  | { kind: "idle" }
  | { kind: "walking"; targetX: number; fx: number; speed: number; onArrive?: () => void; isSlide?: boolean }
  | { kind: "playing"; action: BoyAction; once: boolean };

export class BoyController {
  private container: HTMLElement;
  private onReady?: () => void;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private mixer: THREE.AnimationMixer | null = null;
  private model: THREE.Object3D | null = null;
  private group: THREE.Group | null = null;
  private shadowMesh: THREE.Mesh | null = null;
  private shadowTexture: THREE.Texture | null = null;

  private halfWidth = 1;
  private halfHeight = 1;
  private targetHeight = 1;
  private facing = 1;
  private ready = false;
  private disposed = false;
  private raf = 0;
  private last = 0;
  private mode: BoyMode = "mascot";
  private yFraction: number | null = null;
  private xFraction: number | null = null;
  private heightScale = 1;

  private pendingTasks: Array<() => void> = [];
  private state: BoyState = { kind: "idle" };
  private currentAction: BoyAction | null = null;
  private activeAction: THREE.AnimationAction | null = null;
  private defaultClip: THREE.AnimationClip | null = null;
  private fps = 0;
  private frameCount = 0;
  private fpsWindowStart = 0;

  constructor(container: HTMLElement, onReady?: () => void, initialMode: BoyMode = "mascot") {
    this.container = container;
    this.onReady = onReady;
    this.mode = initialMode;
    if (typeof window !== "undefined") {
      (window as unknown as { __boy?: BoyController }).__boy = this;
    }
    void this.init();
  }

private async init() {
    try {
      this.setupRenderer();
      this.setupScene();
      this.onResize();
      window.addEventListener("resize", this.onResize);
      document.addEventListener("visibilitychange", this.onVisibility);
      this.raf = requestAnimationFrame(this.tick);

      const scene = await loadModelScene(MODEL_URL);
      if (this.disposed) return;
      this.model = cloneSkinned(scene);
      this.captureOrigBounds();
      this.group = new THREE.Group();
      this.group.add(this.model);
      this.scene.add(this.group);
      this.mixer = new THREE.AnimationMixer(this.model);
      this.mixer.addEventListener("finished", this.onMixerFinished);
      this.normalizeModel();
      if (typeof window !== "undefined" && (window as unknown as { __boyShadowDisabled?: boolean }).__boyShadowDisabled !== true) this.setupShadow();
      
      // ==========================================
      // 🚀 التعديل السحري: عملية التسخين (Pre-warm)
      // ==========================================
      
      // 1. تحميل حركات الوقوف والمشي
      this.defaultClip = await loadActionClip(BOY_DEFAULT_ACTION);
      const walkClip = await loadActionClip("walk");
      
      // 2. تجهيزهم على هيكل الولد العظمي
      const idleAct = this.mixer.clipAction(this.defaultClip, this.model);
      const walkAct = this.mixer.clipAction(walkClip, this.model);
      
      // 3. تشغيلهم في الخلفية "وهمياً"
      idleAct.play();
      walkAct.play();
      this.mixer.update(0.01); // بنجبر المحرك يحسب العظام
      
      // 4. إجبار كارت الشاشة يترجم الأكواد (Compile) قبل ما نعرض أي حاجة
      try {
        this.renderer.compile(this.scene, this.camera);
        this.renderer.render(this.scene, this.camera); 
      } catch {}

      // 5. نوقف المشي، كده كارت الشاشة بقى حافظه صم!
      walkAct.stop(); 

      // ==========================================

      this.state = { kind: "idle" };
      this.ready = true;
      
      if (this.mode !== "hidden") this.applyModeDefaults();
      this.pendingTasks.splice(0).forEach((task) => task());
      this.onReady?.();
      console.info("[Boy] 3D character ready with pre-warmed animations.");
    } catch (err) {
      console.error("[Boy] failed to load character:", err);
    }
  }

  setCanvasVisible(visible: boolean) {
    const el = this.renderer?.domElement;
    if (el) el.style.display = visible ? "" : "none";
  }

  private setupRenderer() {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const el = renderer.domElement;
    el.style.position = "absolute";
    el.style.inset = "0";
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.pointerEvents = "none";
    el.setAttribute("aria-hidden", "true");
    this.container.appendChild(el);
    this.renderer = renderer;
  }

  private setupScene() {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x335577, 2.5));
    const key = new THREE.DirectionalLight(0xffffff, 3.5);
    key.position.set(2, 4, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xaaccff, 1.5);
    rim.position.set(-3, 2, -2);
    scene.add(rim);
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
    camera.position.set(0, 0, CAMERA_DISTANCE);
    camera.lookAt(0, 0, 0);
    this.scene = scene;
    this.camera = camera;
  }

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.halfHeight = Math.tan((CAMERA_FOV / 2) * (Math.PI / 180)) * CAMERA_DISTANCE;
    this.halfWidth = this.halfHeight * this.camera.aspect;
    if (this.model && this.group) {
      this.normalizeModel();
    }
  };

  private origMinY = 0;
  private origSizeY = 1;
  private origMinX = 0;
  private origSizeX = 1;
  private animatedFeetLocal: number | null = null;
  private animatedHeadLocal: number | null = null;

  private captureOrigBounds() {
    if (!this.model) return;
    this.model.scale.setScalar(1);
    this.model.position.set(0, 0, 0);
    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    this.origSizeY = Math.max(size.y, 0.001);
    this.origMinY = box.min.y;
    this.origSizeX = Math.max(size.x, 0.001);
    this.origMinX = box.min.x;
    this.model.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (mesh.isMesh) mesh.frustumCulled = false;
    });
  }

  private normalizeModel() {
    if (!this.model || !this.group) return;
    if (this.mode === "fullscreen") {
      this.targetHeight = this.halfHeight * 2;
    } else {
      this.targetHeight = this.halfHeight * BOY_HEIGHT_FRACTION * this.heightScale;
    }
    const animatedHeight =
      this.animatedFeetLocal != null && this.animatedHeadLocal != null
        ? this.animatedHeadLocal - this.animatedFeetLocal
        : null;
    const scale =
      animatedHeight != null && animatedHeight > 0.001
        ? this.targetHeight / animatedHeight
        : this.targetHeight / this.origSizeY;
    this.model.scale.setScalar(scale);
    let feetWorldY: number;
    if (this.yFraction !== null) {
      feetWorldY = this.halfHeight * (1 - 2 * this.yFraction);
    } else if (this.mode === "fullscreen") {
      feetWorldY = this.halfHeight * -1;
    } else {
      feetWorldY = this.halfHeight * (2 * FEET_FRACTION - 1);
    }
    this.model.position.y =
      animatedHeight != null
        ? -this.animatedFeetLocal! * scale
        : -this.origMinY * scale;
    this.model.position.x = 0;
    this.group.position.y = feetWorldY;
    this.group.position.z = 0;
    this.group.rotation.z = 0;
    if (this.xFraction !== null && this.state.kind !== "walking") {
      this.group.position.x = this.fractionToWorldX(this.xFraction);
    }
    if (this.mode === "fullscreen") {
      this.group.rotation.y = THREE.MathUtils.degToRad(-8);
    } else if (this.state.kind === "walking") {
      this.group.rotation.y = this.facing > 0 ? FACE_RIGHT_ROTATION_Y : FACE_LEFT_ROTATION_Y;
    } else {
        this.group.rotation.y = THREE.MathUtils.degToRad(35);
    }
  }

  setMode(mode: BoyMode, skipDefaults = false) {
    this.mode = mode;
    if (!this.ready || !this.group) return;
    this.normalizeModel();
    if (!skipDefaults) this.applyModeDefaults();
  }

  setHeightScale(scale: number) {
    this.heightScale = Math.max(0.05, scale);
    if (!this.ready || !this.group) return;
    this.normalizeModel();
  }

  private applyModeDefaults() {
    if (this.mode === "fullscreen") {
      this.play("talk", false);
    } else if (this.mode === "mascot") {
      this.play(BOY_DEFAULT_ACTION, false);
    }
  }

  private makeShadowTexture(): THREE.Texture {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      g.addColorStop(0, "rgba(15,23,42,0.4)");
      g.addColorStop(0.6, "rgba(15,23,42,0.22)");
      g.addColorStop(1, "rgba(15,23,42,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  private setupShadow() {
    if (!this.group) return;
    this.shadowTexture = this.makeShadowTexture();
    this.shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({
        map: this.shadowTexture,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.scale.setScalar(this.targetHeight * 0.6);
    this.shadowMesh.position.y = 0.02;
    this.group.add(this.shadowMesh);
  }

  private async ensureClip(action: BoyAction): Promise<THREE.AnimationClip> {
    const clip = await loadActionClip(action);
    return clip;
  }

private async ensureAction(action: BoyAction, once: boolean, fadeTime: number = FADE_TIME) {
    if (!this.mixer || !this.model || this.disposed) return;
    const clip = await this.ensureClip(action);
    if (this.disposed) return;

    // لو نفس الحركة المطلوبة هي اللي شغالة أصلاً، ماتعملش حاجة عشان ماتعملش نتشة
    if (this.currentAction === action && this.activeAction) return;

    const loops = BOY_LOOP_ACTIONS.has(action) && !once;
    const act = this.mixer.clipAction(clip, this.model);
    
    act.reset();
    act.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, loops ? Infinity : 1);
    act.clampWhenFinished = !loops;
    act.timeScale = 1;

    if (this.activeAction && this.currentAction !== null) {
      // 🚀 التعديل هنا: استخدام دمج الحركات الأصلي بتاع Three.js 
      act.play();
      this.activeAction.crossFadeTo(act, fadeTime, true);
    } else {
      act.setEffectiveWeight(1);
      act.play();
    }

    this.activeAction = act;
    this.currentAction = action;
  }

  private onMixerFinished = (event: { action: THREE.AnimationAction }) => {
    if (this.state.kind !== "playing" || !this.state.once) return;
    if (!this.mixer || !this.model) return;
    if (event.action.getClip().name === this.state.action) {
      this.play(BOY_DEFAULT_ACTION);
    }
  };

  play(action: BoyAction, once = false) {
    const task = () => {
      this.state = { kind: "playing", action, once };
      if (this.group) this.group.rotation.y = 0;
      void this.ensureAction(action, once);
    };
    this.enqueue(task);
  }

  private fractionToWorldX(fx: number): number {
    const marginX = this.halfWidth * HORIZONTAL_MARGIN;
    const x = (fx * 2 - 1) * marginX;
    if (fx < 0 || fx > 1) return x;
    return Math.max(-marginX, Math.min(marginX, x));
  }

walkToX(fx: number, onArrive?: () => void, speed: number = WALK_SPEED_FRACTION) {
    const task = () => {
      const targetX = this.fractionToWorldX(fx);
      if (this.state.kind === "walking") {
        this.state.targetX = targetX;
        this.state.fx = fx;
        this.state.speed = speed;
        this.state.onArrive = onArrive;
        this.state.isSlide = false;
        // التأكيد على تشغيل الأنيميشن مرة واحدة لو كان في وضع تاني
        if (this.currentAction !== "walk") void this.ensureAction("walk", false);
        return;
      }
      this.state = { kind: "walking", targetX, fx, speed, onArrive, isSlide: false };
      void this.ensureAction("walk", false); // يشتغل مرة واحدة بس هنا!
    };
    this.enqueue(task);
  }

  // الدالة الجديدة الخاصة بالانزلاق
  slideToFraction(fx: number, onArrive?: () => void, speed: number = 0.2) {
    const task = () => {
      const targetX = this.fractionToWorldX(fx);
      if (this.state.kind === "walking") {
        this.state.targetX = targetX;
        this.state.fx = fx;
        this.state.speed = speed;
        this.state.onArrive = onArrive;
        this.state.isSlide = true;
        return;
      }
      this.state = { kind: "walking", targetX, fx, speed, onArrive, isSlide: true };
      void this.ensureAction(BOY_DEFAULT_ACTION, false); // نشغل الأنيميشن الافتراضي
    };
    this.enqueue(task);
  }

  setPositionFraction(fx: number) {
    this.xFraction = fx;
    if (this.group) {
      this.group.position.x = this.fractionToWorldX(fx);
    }
  }

  setPositionFractionY(fy: number) {
    this.yFraction = fy;
    if (this.group) {
      this.group.position.y = this.halfHeight * (1 - 2 * fy);
    }
  }

  private enqueue(task: () => void) {
    if (this.ready) task();
    else this.pendingTasks.push(task);
  }

  private tick = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const now = performance.now();
    const dt = Math.min((now - (this.last || now)) / 1000, 0.1);
    this.last = now;

    this.frameCount++;
    if (now - this.fpsWindowStart >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.fpsWindowStart));
      this.frameCount = 0;
      this.fpsWindowStart = now;
    }

    if (!this.ready || !this.group || !this.mixer || !this.model) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (this.mode === "hidden") {
      this.renderer.clear();
      return;
    }

    if (this.state.kind === "walking") {
      const dx = this.state.targetX - this.group.position.x;
      const step = this.halfWidth * this.state.speed * dt;
      if (Math.abs(dx) <= Math.max(step * 3, ARRIVE_EPSILON)) {
        this.group.position.x = this.state.targetX;
        this.xFraction = this.state.fx;
        const onArrive = this.state.onArrive;
        this.state = { kind: "idle" };
        this.group.rotation.y = THREE.MathUtils.degToRad(35);
        if (onArrive) {
          onArrive();
        } else if (this.defaultClip && this.mixer && this.model) {
          const loops = BOY_LOOP_ACTIONS.has(BOY_DEFAULT_ACTION);
          const idleAct = this.mixer.clipAction(this.defaultClip, this.model);
          idleAct.reset();
          idleAct.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, loops ? Infinity : 1);
          idleAct.clampWhenFinished = !loops;
          idleAct.setEffectiveWeight(1);
          idleAct.timeScale = 1;
          if (this.currentAction !== BOY_DEFAULT_ACTION && this.activeAction) {
            this.activeAction.fadeOut(FADE_TIME);
            idleAct.fadeIn(FADE_TIME);
          } else {
            idleAct.setEffectiveWeight(1);
          }
          this.activeAction = idleAct;
          this.currentAction = BOY_DEFAULT_ACTION;
          idleAct.play();
        }
} else {
        const dir = dx > 0 ? 1 : -1;
        if (dir !== this.facing) {
          this.facing = dir;
          this.group.rotation.y = dir > 0 ? FACE_RIGHT_ROTATION_Y : FACE_LEFT_ROTATION_Y;
        }

        // 🚀 التعديل هنا: لو دي حركة مشي، استنى الأنيميشن يشبك الأول قبل ما تحرك المجسم!
        if (!this.state.isSlide && this.currentAction !== "walk") {
          return; // ماتعملش حاجة، استنى التحميل والشبك يخلص
        }

        // لو الأنيميشن جاهز وشغال، حرك المجسم بقى
        this.group.position.x += dir * step;
        
        if (!this.state.isSlide) {
          if (this.activeAction && this.activeAction.getClip().name === "walk") {
            const base = this.state.speed / WALK_SPEED_FRACTION;
            const boosted = base < 1 ? base * 2.6 : base;
            this.activeAction.timeScale = Math.min(Math.max(boosted, 0.7), 1.8);
          }
        }
      }
    }

    this.mixer.update(dt);
    if (this.animatedFeetLocal == null && this.mixer.time > 0 && this.currentAction) {
      this.measureAnimatedSkeleton();
    }
    this.model.updateWorldMatrix(true, true);
    this.renderer.render(this.scene, this.camera);
  }

  private measureAnimatedSkeleton() {
    if (!this.model || !this.group) return;
    let minY = Infinity;
    let maxY = -Infinity;
    const g = this.group.position.y;
    const my = this.model.position.y;
    const s = this.model.scale.y || 1;
    this.model.updateWorldMatrix(true, true);
    this.model.traverse((o) => {
      const b = o as THREE.Bone;
      if (b.isBone) {
        const p = b.getWorldPosition(new THREE.Vector3());
        const localY = (p.y - g - my) / s;
        if (localY < minY) minY = localY;
        if (localY > maxY) maxY = localY;
      }
    });
    if (minY !== Infinity) {
      this.animatedFeetLocal = minY;
      this.animatedHeadLocal = maxY;
      this.normalizeModel();
    }
  }

  private onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
    } else {
      this.last = 0;
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  getDebugInfo() {
    return {
      ready: this.ready,
      mode: this.mode,
      action: this.currentAction,
      state: this.state.kind,
      targetX: this.state.kind === "walking" ? this.state.targetX : null,
      facing: this.facing,
      rotationY: this.group?.rotation.y ?? null,
      x: this.group?.position.x ?? null,
      halfWidth: this.halfWidth,
      halfHeight: this.halfHeight,
      targetHeight: this.targetHeight,
      origSizeY: this.origSizeY,
      origMinY: this.origMinY,
      modelPosX: this.model?.position.x ?? null,
      modelScaleY: this.model?.scale.y ?? null,
      modelPosY: this.model?.position.y ?? null,
      groupPosY: this.group?.position.y ?? null,
      animatedFeetLocal: this.animatedFeetLocal,
      animatedHeadLocal: this.animatedHeadLocal,
      clipsLoaded: [...actionClips.keys()],
      fps: this.fps,
    };
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.shadowTexture?.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement?.parentElement) {
        this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
      }
    }
  }
}