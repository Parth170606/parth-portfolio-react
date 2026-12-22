import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Tune the feel here (seconds)
const OPEN_TIME = 4.2;
const CLOSE_TIME = 2;
const MORPH_TIME = 2.2;
const BLEND = 0.6;          // crossfade into and out of the loop
const FLOAT_HEIGHT = 0.1;
const FLOAT_SPEED = 2.2;

// smootherstep: starts and stops with zero speed
const ease = (x) => {
  const k = Math.min(Math.max(x, 0), 1);
  return k * k * k * (k * (k * 6 - 15) + 10);
};

// "magic" is the relic, "tech" is the reactor.
// onReady(mode) fires once that object is fully built.
export function createCoreController(gltf, { onReady } = {}) {
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const action = (name) => {
    const clip = THREE.AnimationClip.findByName(gltf.animations, name);
    if (!clip) throw new Error(`Clip "${name}" is missing from the GLB`);
    return mixer.clipAction(clip);
  };
  const sides = {
    magic: { open: action("RelicOpen"), loop: action("RelicLoop") },
    tech: { open: action("ReactorOpen"), loop: action("ReactorLoop") },
  };
  const morph = action("Morph");
  const morphTime = { magic: 0, tech: morph.getClip().duration };
  const length = (a) => a.getClip().duration;

  // freeze an action on one moment of its clip
  function hold(a, time, weight = 1) {
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    if (!a.isScheduled()) a.reset().play();
    a.paused = true;
    a.time = time;
    a.setEffectiveWeight(weight);
  }

  let current = "tech", target = "tech";
  let phase = "waiting", t = 0, clock = 0;
  hold(morph, morphTime[current]);
  hold(sides[current].open, 0);
  mixer.update(0);

  function go(next) {
    phase = next;
    t = 0;
  }

  function step(delta) {
    const { open, loop } = sides[current];
    t += delta;

    if (phase === "opening") {
      hold(open, length(open) * ease(t / OPEN_TIME));
      if (t >= OPEN_TIME) {
        loop.reset().setEffectiveWeight(0).play();
        go("settling");
        onReady?.(current);
      }
    } else if (phase === "settling") {
      // the finished pose fades into the idle loop
      const k = ease(t / BLEND);
      hold(open, length(open), 1 - k);
      loop.setEffectiveWeight(k);
      if (k === 1) {
        open.stop();
        go("loop");
      }
    } else if (phase === "loop") {
      if (target !== current) go("closing");
    } else if (phase === "closing") {
      if (t < BLEND) {
        const k = ease(t / BLEND);
        hold(open, length(open), k);
        loop.setEffectiveWeight(1 - k);
        return;
      }
      loop.stop();
      const u = (t - BLEND) / CLOSE_TIME;
      hold(open, length(open) * (1 - ease(u)));
      if (u >= 1) go(target === current ? "opening" : "morphing");
    } else if (phase === "morphing") {
      const next = current === "magic" ? "tech" : "magic";
      const u = t / MORPH_TIME;
      hold(morph, THREE.MathUtils.lerp(morphTime[current], morphTime[next], ease(u)));
      if (u >= 1) {
        open.stop();
        current = next;
        hold(sides[current].open, 0);
        go("opening");
      }
    }
  }

  return {
    // ask for "magic" or "tech": it closes, transforms, then opens
    setMode(mode) {
      target = mode;
    },
    // begin the first opening (call when the model is on screen)
    start() {
      if (phase === "waiting") go("opening");
    },
    // jump straight to an open object, without animation
    snap(mode) {
      mixer.stopAllAction();
      current = target = mode;
      hold(morph, morphTime[mode]);
      sides[mode].loop.reset().setEffectiveWeight(1).play();
      go("loop");
      mixer.update(0);
      onReady?.(mode);
    },
    // call every frame
    update(delta) {
      if (phase === "waiting") return;
      clock += delta;
      gltf.scene.position.y = Math.sin(clock * FLOAT_SPEED) * FLOAT_HEIGHT;
      step(delta);
      mixer.update(delta);
    },
  };
}

export async function loadCore(url = "/dual_core.glb", options) {
  const gltf = await new GLTFLoader().loadAsync(url);
  return { model: gltf.scene, ...createCoreController(gltf, options) };
}