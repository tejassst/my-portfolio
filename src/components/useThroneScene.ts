import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { PROJECTS } from './projects';

// Builds the throne-room scene once: loads the GLB, drives the camera from page
// scroll, flickers the torches, blooms the shards and turns prism clicks into
// onPick(index). activeRef is non-null while a scroll is open, which pauses picking.
// onStops reports, per project index, the scroll progress (0–1) at which the
// camera has that shard best in view plus its glow colour, or null if it never
// comes into view.
export type ShardStop = { progress: number; color: string };

export function useThroneScene(
  containerRef: RefObject<HTMLDivElement | null>,
  activeRef: RefObject<number | null>,
  onPick: (index: number) => void,
  onLoaded: () => void,
  onStops: (stops: (ShardStop | null)[]) => void,
) {
  const scrollProgress = useRef(0);
  // The scene is built once, so handlers go through a ref to stay current.
  const handlers = useRef({ onPick, onLoaded, onStops });
  useEffect(() => {
    handlers.current = { onPick, onLoaded, onStops };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const mainCamera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // --- Selective bloom: ONLY the shards bloom, not the torch flames. Objects
    // tagged onto BLOOM_LAYER are rendered (with everything else blacked out) into
    // a bloom pass; that glow is then added back over the normally-lit scene.
    const BLOOM_LAYER = 1;
    const bloomLayer = new THREE.Layers();
    bloomLayer.set(BLOOM_LAYER);
    const darkMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
    // Meshes to black out during the bloom pass, with their real material.
    // Built once after the GLB loads so the render loop never walks the scene.
    const dimmed: { mesh: THREE.Mesh; material: THREE.Material | THREE.Material[] }[] = [];

    const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
    const bloomPass = new UnrealBloomPass(size, 0.5, 0.5, 0.0);
    bloomPass.strength = 0.4; // shard glow spread
    bloomPass.radius = 0.3;
    bloomPass.threshold = 0.0; // scene is already blacked out, so no threshold needed

    // Pass 1: render only the bloom-layer objects and blur them.
    const bloomComposer = new EffectComposer(renderer);
    bloomComposer.renderToScreen = false;
    bloomComposer.setPixelRatio(1); // the glow is a blur, so full DPR buys nothing
    bloomComposer.setSize(window.innerWidth, window.innerHeight);
    bloomComposer.addPass(new RenderPass(scene, mainCamera));
    bloomComposer.addPass(bloomPass);

    // Pass 2: render the full scene, then add the bloom texture on top.
    const mixPass = new ShaderPass(
      new THREE.ShaderMaterial({
        uniforms: {
          baseTexture: { value: null },
          bloomTexture: { value: bloomComposer.renderTarget2.texture },
        },
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'uniform sampler2D baseTexture; uniform sampler2D bloomTexture; varying vec2 vUv; void main(){ gl_FragColor = texture2D(baseTexture, vUv) + texture2D(bloomTexture, vUv); }',
      }),
      'baseTexture',
    );
    mixPass.needsSwap = true;

    const finalComposer = new EffectComposer(renderer);
    finalComposer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    finalComposer.setSize(window.innerWidth, window.innerHeight);
    finalComposer.addPass(new RenderPass(scene, mainCamera));
    finalComposer.addPass(mixPass);
    finalComposer.addPass(new OutputPass());

    // Black out everything that isn't on the bloom layer, then restore it.
    const darkenNonBloomed = () => {
      for (const d of dimmed) d.mesh.material = darkMaterial;
    };
    const restoreMaterial = () => {
      for (const d of dimmed) d.mesh.material = d.material;
    };

    let blenderCamera: THREE.PerspectiveCamera | undefined;
    let scrollMixer: THREE.AnimationMixer | undefined;
    let clockMixer: THREE.AnimationMixer | undefined;
    let camActions: THREE.AnimationAction[] = [];
    const timer = new THREE.Timer();

    // --- Picking (click/hover) setup ---
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(); // mouse in normalized device coords
    const clickable: THREE.Object3D[] = []; // prisms, filled in once GLB loads
    let hoveredNode: THREE.Object3D | null = null;
    // Torch point lights, with their steady base intensity + a random phase so
    // each sconce flickers independently.
    const torches: { light: THREE.PointLight; base: number; phase: number }[] = [];
    // Flame emissive materials, so the visible flames flicker too (not just the
    // light they cast).
    const flameMats: { mat: THREE.MeshStandardMaterial; base: number }[] = [];
    const HOVER_FLARE = 2.0; // hover multiplies a shard's built-in emissive glow

    // Flare (or reset) a shard's own emissive glow relative to its baseline.
    const setFlare = (node: THREE.Object3D | null, on: boolean) => {
      const mats = node?.userData.glowMats as THREE.MeshStandardMaterial[] | undefined;
      mats?.forEach((m) => {
        m.emissiveIntensity = (m.userData.baseEmissive as number) * (on ? HOVER_FLARE : 1);
      });
    };

    // True when the pointer is on an HTML overlay marked data-ui.
    const isOverUI = (e: Event) =>
      e.target instanceof Element && e.target.closest('[data-ui]') !== null;

    // Walk up from a hit mesh to the tagged prism node (the ray hits a child mesh).
    const projectNodeOf = (obj: THREE.Object3D | null): THREE.Object3D | null => {
      let o: THREE.Object3D | null = obj;
      while (o) {
        if (o.userData.projectIndex !== undefined) return o;
        o = o.parent;
      }
      return null;
    };

    // Convert a screen click to a ray and return the prism under it, if any.
    const pickAt = (clientX: number, clientY: number): THREE.Object3D | null => {
      pointer.x = (clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, mainCamera);
      const hits = raycaster.intersectObjects(clickable, true);
      return hits.length ? projectNodeOf(hits[0].object) : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // hover is mouse-only; touch taps to open
      if (activeRef.current !== null) return; // modal open: ignore
      const node = isOverUI(e) ? null : pickAt(e.clientX, e.clientY);
      if (node === hoveredNode) return; // nothing changed
      // reset the previously hovered prism to its base size + glow
      if (hoveredNode) {
        hoveredNode.scale.copy(hoveredNode.userData.baseScale);
        setFlare(hoveredNode, false);
      }
      hoveredNode = node;
      if (node) {
        node.scale.copy(node.userData.baseScale).multiplyScalar(1.25);
        setFlare(node, true);
      }
      document.body.style.cursor = node ? 'pointer' : '';
    };

    const onClick = (e: MouseEvent) => {
      if (activeRef.current !== null) return; // modal open: ignore
      // Clicks on overlays (ledger, backdrop) must not fall through to a prism.
      if (isOverUI(e)) return;
      const node = pickAt(e.clientX, e.clientY);
      if (node) handlers.current.onPick(node.userData.projectIndex as number);
    };

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      '/portfolio.glb?v=7',
      (gltf) => {
      scene.add(gltf.scene);

      const cam = gltf.scene.getObjectByName('Camera');
      if (cam instanceof THREE.PerspectiveCamera) {
        blenderCamera = cam;
      }
      // Light both walls from the torches themselves: warm + brighten every
      // TorchLight so the glow radiates from each sconce. Also tone down the
      // single off-center "Light" fill so the room isn't lopsided.
      const worldPos = new THREE.Vector3();
      gltf.scene.traverse((o) => {
        const light = o as THREE.Light;
        if (!light.isLight) return;
        if (o instanceof THREE.PointLight && o.name.startsWith('TorchLight')) {
          o.getWorldPosition(worldPos);
          // The camera faces the +x wall, so it appears on the viewer's LEFT
          // (the -x wall is on their right). Verified with a color diagnostic.
          const onViewerLeft = worldPos.x > 0;
          o.color.set(0xffb040); // warm yellow flame
          o.decay = 1.0; // near-linear falloff so pools overlap between sconces
          o.intensity = onViewerLeft ? 26 : 10; // brighter left, dimmer right
          torches.push({ light: o, base: o.intensity, phase: Math.random() * Math.PI * 2 });
        } else if (o.name === 'Light') {
          light.intensity *= 0.1; // all but remove the lopsided fill
        } else {
          light.intensity *= 0.6; // dim the rest (pedestal spots, throne, sun)
        }
      });
      // Collect the flame emissive material(s) so the flames themselves flicker.
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          const std = m as THREE.MeshStandardMaterial;
          if (std?.name === 'FlameEmissive' && !flameMats.some((f) => f.mat === std)) {
            flameMats.push({ mat: std, base: std.emissiveIntensity });
          }
        });
      });

      // Faint warm base so gaps between torches never go pure black.
      scene.add(new THREE.AmbientLight(0x2a1c0a, 0.12));

      const DROP = 0.5; // tune, reload, repeat
      for (let i = 0; i < 8; i++) {
        const node = gltf.scene.getObjectByName(`Artifact_${i}`);
        if (!node) continue;
        const offset = new THREE.Group();
        offset.position.y = -DROP; // Y-up: negative = down
        node.parent!.add(offset); // group sit where prism's parent is
        offset.add(node); // move prism under group, keep its local transform

        // Tag every shard onto the bloom layer so its emissive glows — and only
        // the shards do (the torch flames are deliberately left out).
        node.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) child.layers.enable(BLOOM_LAYER);
        });

        // Make this prism clickable only if it has project content.
        if (PROJECTS[i]) {
          node.userData.projectIndex = i; // tag: how we recover which prism was hit
          node.userData.baseScale = node.scale.clone(); // remember size for hover

          // These shards already ship with per-color emissive materials
          // (ArtifactMat_i, emissiveStrength 4) — bloom picks that up. Don't
          // override the look; just remember each material's base intensity so
          // hover can flare it, and stash them on the node.
          const glowMats: THREE.MeshStandardMaterial[] = [];
          node.traverse((child) => {
            const mesh = child as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              const std = m as THREE.MeshStandardMaterial;
              std.userData.baseEmissive = std.emissiveIntensity;
              glowMats.push(std);
            });
          });
          node.userData.glowMats = glowMats;

          clickable.push(node);
        }
      }
      if (gltf.animations.length > 0) {
        scrollMixer = new THREE.AnimationMixer(gltf.scene);
        clockMixer = new THREE.AnimationMixer(gltf.scene);

        gltf.animations.forEach((clip) => {
          if (clip.name === 'Camera' || clip.name === 'CameraTarget') {
            const action = scrollMixer!.clipAction(clip);
            action.paused = true;
            action.play();
            camActions.push(action);
          } else {
            const action = clockMixer!.clipAction(clip);
            action.setLoop(THREE.LoopRepeat, Infinity);
            action.play();
          }
        });
      }
      // Shards are tagged by now, so everything else gets dimmed for bloom.
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && !bloomLayer.test(mesh.layers)) {
          dimmed.push({ mesh, material: mesh.material });
        }
      });
      computeStops();
      handlers.current.onLoaded(); // hall is dressed: lift the loader veil
      },
      undefined,
      (error) => {
        console.error('[ThroneRoom] GLB failed to load:', error);
        handlers.current.onLoaded(); // don't trap the visitor behind the veil on failure
      },
    );
    // Replay the scroll-driven camera path offline and, for each shard, find
    // the progress where it sits closest and most centred in frame. The nav
    // uses these stops to scroll the camera to a shard.
    const computeStops = () => {
      if (!scrollMixer || !camActions.length || !blenderCamera) return;
      const duration = camActions[0].getClip().duration;
      const probe = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      const pos = new THREE.Vector3();
      const best = PROJECTS.map(() => ({ progress: null as number | null, score: Infinity }));
      const SAMPLES = 240;
      for (let s = 0; s <= SAMPLES; s++) {
        const progress = s / SAMPLES;
        camActions.forEach((a) => (a.time = progress * duration));
        scrollMixer.update(0);
        blenderCamera.updateWorldMatrix(true, false);
        blenderCamera.getWorldPosition(probe.position);
        blenderCamera.getWorldQuaternion(probe.quaternion);
        probe.fov = blenderCamera.fov;
        probe.updateProjectionMatrix();
        probe.updateMatrixWorld();
        for (const node of clickable) {
          const i = node.userData.projectIndex as number;
          node.getWorldPosition(pos);
          const dist = probe.position.distanceTo(pos);
          const ndc = pos.project(probe);
          if (ndc.z > 1 || Math.abs(ndc.x) > 0.8 || Math.abs(ndc.y) > 0.8) continue;
          const score = dist * (1 + 2 * Math.abs(ndc.x));
          if (score < best[i].score) best[i] = { progress, score };
        }
      }
      handlers.current.onStops(
        best.map((b, i) => {
          if (b.progress === null) return null;
          const node = clickable.find((n) => n.userData.projectIndex === i);
          const mat = (node?.userData.glowMats as THREE.MeshStandardMaterial[] | undefined)?.[0];
          return { progress: b.progress, color: mat ? `#${mat.emissive.getHexString()}` : '#ffc901' };
        }),
      );
    };

    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Update animation based on scroll progress (0 to 1)
      if (scrollMixer && camActions.length > 0) {
        const duration = camActions[0].getClip().duration;
        const targetTime = scrollProgress.current * duration;
        camActions.forEach((action) => {
          action.time = targetTime;
          action.timeScale = 0;
        });
        scrollMixer.update(0);
      }
      if (clockMixer) {
        timer.update();
        const delta = timer.getDelta();
        clockMixer?.update(delta);
      }

      if (blenderCamera) {
        blenderCamera.getWorldPosition(mainCamera.position);
        blenderCamera.getWorldQuaternion(mainCamera.quaternion);

        if (mainCamera.fov !== blenderCamera.fov) {
          mainCamera.fov = blenderCamera.fov;
          mainCamera.updateProjectionMatrix();
        }
      }
      // Torch flicker: overlay two out-of-sync sines plus a little jitter on each
      // sconce's base intensity so the flames feel alive without strobing.
      if (torches.length || flameMats.length) {
        const t = performance.now() * 0.001;
        for (const { light, base, phase } of torches) {
          const flicker =
            1 +
            0.14 * Math.sin(t * 11 + phase) +
            0.09 * Math.sin(t * 27 + phase * 1.7) +
            (Math.random() - 0.5) * 0.1;
          light.intensity = base * flicker;
        }
        // The visible flame pulses in step (shared phase 0 keeps it coherent).
        const flameFlicker =
          1 + 0.18 * Math.sin(t * 12) + 0.1 * Math.sin(t * 29) + (Math.random() - 0.5) * 0.12;
        for (const { mat, base } of flameMats) {
          mat.emissiveIntensity = base * flameFlicker;
        }
      }

      // Selective bloom: render the shards-only glow, then the full scene + glow.
      darkenNonBloomed();
      bloomComposer.render();
      restoreMaterial();
      finalComposer.render();
    };
    animate();

    // Handle scroll events
    const handleScroll = () => {
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.current =
        scrollHeight > 0 ? window.scrollY / scrollHeight : 0;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      mainCamera.aspect = window.innerWidth / window.innerHeight;
      mainCamera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      bloomComposer.setSize(window.innerWidth, window.innerHeight);
      finalComposer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Listen on window (not the canvas): the scrollable content div sits on top
    // of the canvas, but events still bubble up to window, so picking works.
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      document.body.style.cursor = '';
      bloomComposer.dispose();
      finalComposer.dispose();
      darkMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [containerRef, activeRef]);
}
