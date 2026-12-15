/**
 * Kulineriku — Ambient 3D Background
 * ---------------------------------------------------------------
 * Lightweight, scroll-responsive floating shapes rendered with Three.js.
 * - Prefers WebGPU renderer when supported, automatically falls back to WebGL.
 * - If both are unavailable (or Three.js fails to load), the page simply
 *   shows the warm CSS gradient background — site stays 100% functional.
 * - Respects `prefers-reduced-motion`: renders one static frame, no RAF loop.
 * - Pauses rendering when the tab is hidden, and caps DPR for performance.
 *
 * Loaded as an ES module. The matching importmap is declared in index.html
 * and admin.html, so `three` and `three/addons/` resolve from the CDN.
 */
import * as THREE from 'three';

const KulinerikuBG = (() => {
  const PALETTE = {
    cream: 0xf7f3ee,
    sand: 0xd3bba3,
    olive: 0x8b865c,
    terracotta: 0xd87355,
    navy: 0x0f1b36,
  };

  const state = {
    renderer: null,
    scene: null,
    camera: null,
    shapes: [],
    clock: null,
    rafId: null,
    running: false,
    reduced: false,
    canvas: null,
    scrollTarget: 0,
    scrollCurrent: 0,
    pointer: { x: 0, y: 0, tx: 0, ty: 0 },
  };

  const prefersReducedMotion = () =>
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ----------------------------------------------------------------
  // Renderer init: try WebGPU first, fall back to WebGL.
  // ----------------------------------------------------------------
  async function createRenderer(canvas) {
    const hasWebGPU = typeof navigator !== 'undefined' && !!navigator.gpu;
    if (hasWebGPU) {
      try {
        const mod = await import('three/addons/renderers/webgpu/WebGPURenderer.js');
        const Renderer = mod.WebGPURenderer || mod.default;
        if (Renderer) {
          const renderer = new Renderer({ canvas, antialias: true, alpha: true });
          // WebGPURenderer init is async; guard if available.
          if (typeof renderer.initAsync === 'function') {
            await renderer.initAsync();
          }
          renderer.setClearColor(0x000000, 0);
          return { renderer, kind: 'webgpu' };
        }
      } catch (err) {
        console.info('[Kulineriku BG] WebGPU unavailable, falling back to WebGL.', err);
      }
    }
    // WebGL fallback
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    return { renderer, kind: 'webgl' };
  }

  // ----------------------------------------------------------------
  // Build stylized, food-inspired floating shapes.
  // ----------------------------------------------------------------
  function buildShapes() {
    const group = new THREE.Group();
    const shapes = [];

    const configs = [
      // large terracotta sphere — like an olive / tomato
      { geo: 'sphere', size: 1.6, color: PALETTE.terracotta, pos: [-4.2, 1.8, -2], mat: 'standard', metalness: 0.1, roughness: 0.55 },
      // olive torus — donut / ring
      { geo: 'torus', size: 1.1, color: PALETTE.olive, pos: [4.5, 2.2, -1.5], mat: 'standard', metalness: 0.05, roughness: 0.7 },
      // sand capsule — grain / bread
      { geo: 'capsule', size: 1.0, color: PALETTE.sand, pos: [-3, -1.6, -1.5], mat: 'standard', metalness: 0.0, roughness: 0.85 },
      // navy cone — sprinkle / mountain
      { geo: 'cone', size: 0.9, color: PALETTE.navy, pos: [3.4, -1.9, -2], mat: 'standard', metalness: 0.1, roughness: 0.5 },
      // cream box — package
      { geo: 'box', size: 1.2, color: PALETTE.cream, pos: [0.4, 2.6, -2.5], mat: 'standard', metalness: 0.0, roughness: 0.95 },
      // small terracotta dodecahedron — peppercorn / spice
      { geo: 'dodec', size: 0.55, color: PALETTE.terracotta, pos: [-1.8, 0.3, -1], mat: 'standard', metalness: 0.15, roughness: 0.45 },
      // small olive icosahedron — seed / herb cluster
      { geo: 'icos', size: 0.5, color: PALETTE.olive, pos: [2.0, 0.6, -1], mat: 'standard', metalness: 0.1, roughness: 0.6 },
      // sand torus knot — pastry twist
      { geo: 'knot', size: 0.7, color: PALETTE.sand, pos: [-0.6, -2.4, -1.2], mat: 'standard', metalness: 0.05, roughness: 0.8 },
    ];

    configs.forEach((cfg, i) => {
      let geo;
      const r = Math.max(0.1, cfg.size);
      switch (cfg.geo) {
        case 'sphere': geo = new THREE.SphereGeometry(r, 32, 24); break;
        case 'torus': geo = new THREE.TorusGeometry(r, Math.max(0.1, r * 0.36), 16, 64); break;
        case 'capsule': geo = new THREE.CapsuleGeometry(Math.max(0.1, r * 0.45), Math.max(0.1, r), 8, 16); break;
        case 'cone': geo = new THREE.ConeGeometry(Math.max(0.1, r * 0.6), Math.max(0.2, r * 1.8), 24); break;
        case 'box': geo = new THREE.BoxGeometry(r, r, r, 2, 2, 2); break;
        case 'dodec': geo = new THREE.DodecahedronGeometry(r); break;
        case 'icos': geo = new THREE.IcosahedronGeometry(r); break;
        case 'knot': geo = new THREE.TorusKnotGeometry(Math.max(0.1, r * 0.5), Math.max(0.05, r * 0.18), 64, 8); break;
        default: geo = new THREE.SphereGeometry(r, 16, 12);
      }
      const material = new THREE.MeshStandardMaterial({
        color: cfg.color,
        metalness: cfg.metalness,
        roughness: cfg.roughness,
        transparent: true,
        opacity: 0.92,
        flatShading: cfg.geo === 'dodec' || cfg.geo === 'icos',
      });
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.userData.spin = {
        x: (Math.random() - 0.5) * 0.18,
        y: (Math.random() - 0.5) * 0.18,
        z: (Math.random() - 0.5) * 0.1,
      };
      mesh.userData.drift = {
        amp: 0.18 + Math.random() * 0.28,
        speed: 0.25 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        baseY: cfg.pos[1],
      };
      group.add(mesh);
      shapes.push(mesh);
    });

    return { group, shapes };
  }

  // ----------------------------------------------------------------
  // Resize handling
  // ----------------------------------------------------------------
  function resize() {
    if (!state.renderer || !state.camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    state.renderer.setSize(w, h, false);
    state.camera.aspect = w / h;
    state.camera.updateProjectionMatrix();
  }

  // ----------------------------------------------------------------
  // Animation loop
  // ----------------------------------------------------------------
  function animate() {
    if (!state.running) return;
    state.rafId = requestAnimationFrame(animate);

    const t = state.clock.getElapsedTime();
    // Smooth scroll & pointer toward target
    state.scrollCurrent += (state.scrollTarget - state.scrollCurrent) * 0.06;
    state.pointer.x += (state.pointer.tx - state.pointer.x) * 0.04;
    state.pointer.y += (state.pointer.ty - state.pointer.y) * 0.04;

    state.shapes.forEach((m) => {
      m.rotation.x += m.userData.spin.x;
      m.rotation.y += m.userData.spin.y;
      m.rotation.z += m.userData.spin.z;
      m.position.y = m.userData.drift.baseY +
        Math.sin(t * m.userData.drift.speed + m.userData.drift.phase) * m.userData.drift.amp;
    });

    // gentle parallax tied to scroll + pointer
    const px = state.pointer.x * 0.8 + state.scrollCurrent * 0.002;
    const py = state.pointer.y * 0.5 - state.scrollCurrent * 0.0012;
    state.scene.position.x += (px - state.scene.position.x) * 0.05;
    state.scene.position.y += (py - state.scene.position.y) * 0.05;

    state.renderer.render(state.scene, state.camera);
  }

  function renderStatic() {
    if (!state.renderer || !state.scene || !state.camera) return;
    // One frame, no motion.
    state.renderer.render(state.scene, state.camera);
  }

  // ----------------------------------------------------------------
  // Event wiring
  // ----------------------------------------------------------------
  function bindEvents() {
    window.addEventListener('resize', resize, { passive: true });

    window.addEventListener('scroll', () => {
      state.scrollTarget = window.scrollY || 0;
    }, { passive: true });

    window.addEventListener('pointermove', (e) => {
      state.pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      state.pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        state.running = false;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        state.rafId = null;
      } else if (!state.reduced) {
        state.running = true;
        state.clock.start();
        animate();
      }
    });
  }

  // ----------------------------------------------------------------
  // Public init
  // ----------------------------------------------------------------
  async function init(canvas) {
    if (!canvas) return { ok: false, reason: 'no-canvas' };
    state.canvas = canvas;
    state.reduced = prefersReducedMotion();

    try {
      const { renderer, kind } = await createRenderer(canvas);
      state.renderer = renderer;
      console.info(`[Kulineriku BG] Renderer aktif: ${kind}`);
    } catch (err) {
      console.warn('[Kulineriku BG] Renderer gagal dibuat, background nonaktif.', err);
      canvas.style.display = 'none';
      return { ok: false, reason: 'renderer-failed' };
    }

    state.scene = new THREE.Scene();
    state.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    state.camera.position.set(0, 0, 9);

    // soft warm lighting to read the palette
    const amb = new THREE.AmbientLight(0xffffff, 0.85);
    state.scene.add(amb);
    const key = new THREE.DirectionalLight(0xffe8d6, 0.7);
    key.position.set(5, 6, 6);
    state.scene.add(key);
    const rim = new THREE.DirectionalLight(0x8b865c, 0.4);
    rim.position.set(-6, -3, -2);
    state.scene.add(rim);

    const { group, shapes } = buildShapes();
    state.scene.add(group);
    state.shapes = shapes;

    state.clock = new THREE.Clock();
    resize();
    bindEvents();

    if (state.reduced) {
      renderStatic();
      console.info('[Kulineriku BG] prefers-reduced-motion aktif — render statis.');
      return { ok: true, kind: 'static' };
    }

    state.running = true;
    animate();
    return { ok: true, kind: state.renderer.isWebGPURenderer ? 'webgpu' : 'webgl' };
  }

  return { init };
})();

// Expose globally & auto-init if a canvas with id="bg-canvas" exists.
window.KulinerikuBG = KulinerikuBG;
if (document.currentScript && document.currentScript.type === 'module') {
  // Module scripts are deferred — DOM is ready when this runs.
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    KulinerikuBG.init(canvas).catch((e) =>
      console.warn('[Kulineriku BG] Auto-init gagal:', e)
    );
  }
}

export default KulinerikuBG;
