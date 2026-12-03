/* Surendiran B J — hero identity graph (Three.js) */
/* global THREE */
(() => {
  "use strict";

  const canvas = document.getElementById("scene");
  const hero = document.getElementById("home");

  if (canvas && hero) {
    try {
      start();
    } catch (error) {
      console.warn("3D scene unavailable:", error);
    }
  }

function start() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 820px)").matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 140);
  camera.position.set(0, 0, isSmall ? 23 : 17);

  const world = new THREE.Group();
  world.rotation.x = 0.12;
  scene.add(world);

  const dotTexture = makeDotTexture();

  /* ---- nodes ---- */
  const count = isSmall ? 44 : 78;
  const palette = ["#5ff5e4", "#7ee8ff", "#8b7cff", "#c4b5fd", "#eaf7ff"].map(
    (hex) => new THREE.Color(hex)
  );
  const nodes = [];
  const positions = [];
  const colors = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const radius = 4.6 + Math.random() * 2.6;
    const node = new THREE.Vector3(
      Math.cos(theta) * ring * radius,
      y * radius,
      Math.sin(theta) * ring * radius
    );
    nodes.push(node);
    positions.push(node.x, node.y, node.z);
    const color = palette[Math.floor(Math.random() * palette.length)];
    colors.push(color.r, color.g, color.b);
  }

  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  nodeGeometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const nodeMaterial = new THREE.PointsMaterial({
    size: isSmall ? 0.36 : 0.3,
    map: dotTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  world.add(new THREE.Points(nodeGeometry, nodeMaterial));

  /* ---- edges ---- */
  const threshold = isSmall ? 3.7 : 3.15;
  const edgePositions = [];
  const edgeColors = [];
  const a = new THREE.Color();
  const b = new THREE.Color();

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      if (nodes[i].distanceTo(nodes[j]) < threshold) {
        edgePositions.push(
          nodes[i].x, nodes[i].y, nodes[i].z,
          nodes[j].x, nodes[j].y, nodes[j].z
        );
        a.fromArray(colors, i * 3);
        b.fromArray(colors, j * 3);
        edgeColors.push(a.r * 0.7, a.g * 0.7, a.b * 0.7, b.r * 0.7, b.g * 0.7, b.b * 0.7);
      }
    }
  }

  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
  edgeGeometry.setAttribute("color", new THREE.Float32BufferAttribute(edgeColors, 3));

  const edgeMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  world.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));

  /* ---- core ---- */
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.9, 1),
    new THREE.MeshBasicMaterial({
      color: 0x5ff5e4,
      wireframe: true,
      transparent: true,
      opacity: 0.07,
    })
  );
  world.add(core);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: dotTexture,
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.scale.set(13, 13, 1);
  world.add(glow);

  /* ---- orbit rings ---- */
  const rings = new THREE.Group();
  const ringOne = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.008, 6, 220),
    new THREE.MeshBasicMaterial({
      color: 0x8b7cff,
      transparent: true,
      opacity: 0.22,
    })
  );
  ringOne.rotation.x = Math.PI * 0.42;
  ringOne.rotation.y = Math.PI * 0.12;

  const ringTwo = new THREE.Mesh(
    new THREE.TorusGeometry(7.6, 0.006, 6, 240),
    new THREE.MeshBasicMaterial({
      color: 0x5ff5e4,
      transparent: true,
      opacity: 0.13,
    })
  );
  ringTwo.rotation.x = Math.PI * 0.62;
  ringTwo.rotation.z = Math.PI * 0.3;
  rings.add(ringOne, ringTwo);
  world.add(rings);

  /* ---- starfield ---- */
  const starCount = isSmall ? 260 : 520;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const radius = 26 + Math.random() * 32;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi);
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      size: 0.15,
      map: dotTexture,
      color: 0xbcd6ff,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stars);

  /* ---- sizing ---- */
  const resize = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  if (reduceMotion) {
    renderer.render(scene, camera);
    window.addEventListener("resize", () => renderer.render(scene, camera));
    return;
  }

  /* ---- pointer parallax ---- */
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  /* ---- loop ---- */
  const clock = new THREE.Clock();
  let rafId = null;
  let heroVisible = true;
  let pageVisible = !document.hidden;

  const sync = () => {
    if (heroVisible && pageVisible) {
      if (rafId === null) {
        clock.getDelta();
        rafId = requestAnimationFrame(frame);
      }
    } else if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  function frame() {
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    pointer.x += (pointer.targetX - pointer.x) * 0.045;
    pointer.y += (pointer.targetY - pointer.y) * 0.045;

    world.rotation.y += dt * 0.055;
    world.rotation.x += (0.12 + pointer.y * 0.2 - world.rotation.x) * 0.04;
    world.position.x += (pointer.x * 0.85 - world.position.x) * 0.04;
    world.position.y += (-pointer.y * 0.55 - world.position.y) * 0.04;

    core.rotation.y -= dt * 0.11;
    core.rotation.x += dt * 0.035;
    core.scale.setScalar(1 + Math.sin(t * 0.8) * 0.03);

    rings.rotation.y += dt * 0.05;
    rings.rotation.z -= dt * 0.018;
    stars.rotation.y += dt * 0.006;
    edgeMaterial.opacity = 0.14 + Math.sin(t * 0.9) * 0.035;

    renderer.render(scene, camera);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          heroVisible = entry.isIntersecting;
          sync();
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    pageVisible = !document.hidden;
    sync();
  });

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  sync();
}

function makeDotTexture() {
  const size = 64;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.45, "rgba(190,245,255,0.4)");
  gradient.addColorStop(1, "rgba(120,200,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(sprite);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
})();
