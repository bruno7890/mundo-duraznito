import * as THREE from "three";
import { gardenStickVector, stepGardenPose, type GardenInput, type GardenPose } from "./navigation.ts";
import {
  CENTRAL_STEM,
  COMPANION_BLOOM_POSITIONS,
  VILLAGE_SIGN,
  VILLAGE_SIGN_TEXT,
  WILDFLOWER_POSITIONS,
} from "./village.ts";
import { castSpell, createScorpions, remainingScorpions, type ScorpionState } from "./wand-game.ts";

const flowerColors = [0xf4a1a0, 0xf6c57b, 0xd5a9c9, 0xf3e1c5, 0xe88782, 0xe8b7aa];

function createStem(height: number, color = 0x527354) {
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.06, height, 7),
    new THREE.MeshStandardMaterial({ color, roughness: 0.84 }),
  );
  stem.position.y = height / 2;
  return stem;
}

function createLeaf(color = 0x78936a) {
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 7),
    new THREE.MeshStandardMaterial({ color, roughness: 0.8 }),
  );
  leaf.scale.set(0.65, 0.14, 1.9);
  return leaf;
}

function createTulip(color: number) {
  const flower = new THREE.Group();
  flower.add(createStem(2.25));
  for (const side of [-1, 1]) {
    const leaf = createLeaf();
    leaf.position.set(side * 0.16, 0.65 + (side === 1 ? 0.4 : 0), 0);
    leaf.rotation.z = side * -0.38;
    flower.add(leaf);
  }

  const petals = new THREE.Group();
  const petalMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.48,
    emissive: color,
    emissiveIntensity: 0.08,
  });
  for (let index = 0; index < 5; index += 1) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10), petalMaterial);
    petal.scale.set(0.78, 1.08, 0.62);
    petal.position.set(Math.cos((index / 5) * Math.PI * 2) * 0.18, 2.32, Math.sin((index / 5) * Math.PI * 2) * 0.18);
    petals.add(petal);
  }
  flower.add(petals);
  flower.userData.petals = petals;
  return flower;
}

function createPeony(color: number) {
  const flower = new THREE.Group();
  flower.add(createStem(1.05, 0x627951));
  for (const side of [-1, 1]) {
    const leaf = createLeaf(0x84936a);
    leaf.position.set(side * 0.14, 0.52, 0.04);
    leaf.rotation.z = side * -0.5;
    flower.add(leaf);
  }

  const bloom = new THREE.Group();
  const petalMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    emissive: color,
    emissiveIntensity: 0.035,
  });
  const petalGeometry = new THREE.SphereGeometry(0.24, 9, 7);
  for (let ring = 0; ring < 3; ring += 1) {
    const petalCount = ring === 0 ? 1 : ring === 1 ? 7 : 11;
    for (let index = 0; index < petalCount; index += 1) {
      const angle = (index / petalCount) * Math.PI * 2 + ring * 0.3;
      const petal = new THREE.Mesh(petalGeometry, petalMaterial);
      const radius = ring === 0 ? 0 : ring === 1 ? 0.15 : 0.26;
      petal.position.set(Math.cos(angle) * radius, 1.16 + (ring === 0 ? 0.08 : 0), Math.sin(angle) * radius);
      petal.scale.set(ring === 2 ? 0.95 : 0.8, ring === 2 ? 0.52 : 0.72, ring === 2 ? 0.72 : 0.8);
      petal.rotation.y = -angle;
      bloom.add(petal);
    }
  }
  flower.add(bloom);
  flower.userData.bloom = bloom;
  return flower;
}

function createOrchid(color: number) {
  const flower = new THREE.Group();
  flower.add(createStem(1.5, 0x647951));
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.74, 6),
    new THREE.MeshStandardMaterial({ color: 0x647951, roughness: 0.85 }),
  );
  stem.position.set(0.1, 1.32, 0);
  stem.rotation.z = -0.35;
  flower.add(stem);

  const petalMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.42,
    emissive: color,
    emissiveIntensity: 0.065,
  });
  const centerMaterial = new THREE.MeshStandardMaterial({ color: 0xf5cc83, roughness: 0.5 });
  const bloom = (x: number, y: number, z: number, scale: number) => {
    const blossom = new THREE.Group();
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 9, 7), petalMaterial);
      petal.scale.set(0.85, 1.28, 0.42);
      petal.position.set(Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, 0);
      petal.rotation.z = angle;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 6), centerMaterial);
    center.position.z = 0.12;
    blossom.add(center);
    blossom.position.set(x, y, z);
    blossom.scale.setScalar(scale);
    flower.add(blossom);
  };
  bloom(0.17, 1.72, 0.02, 0.86);
  bloom(0.35, 1.36, 0.08, 0.66);
  flower.userData.sway = flower;
  return flower;
}

function createWildflower(color: number) {
  const flower = new THREE.Group();
  flower.add(createStem(0.72, 0x748254));
  const petals = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), material);
    petal.scale.set(0.8, 0.52, 0.7);
    petal.position.set(Math.cos(angle) * 0.12, 0.77, Math.sin(angle) * 0.12);
    petals.add(petal);
  }
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 7, 5),
    new THREE.MeshStandardMaterial({ color: 0xf2ce79, roughness: 0.65 }),
  );
  center.position.y = 0.8;
  petals.add(center);
  flower.add(petals);
  return flower;
}

function createButterfly(color: number) {
  const butterfly = new THREE.Group();
  const wingGeometry = new THREE.SphereGeometry(0.16, 8, 6);
  const wingMaterial = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.38,
    emissive: color,
    emissiveIntensity: 0.12,
    side: THREE.DoubleSide,
  });
  const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
  leftWing.scale.set(1.15, 0.8, 0.18);
  leftWing.position.x = -0.13;
  const rightWing = leftWing.clone();
  rightWing.position.x = 0.13;
  butterfly.add(leftWing, rightWing);
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.035, 0.2, 3, 5),
    new THREE.MeshStandardMaterial({ color: 0x392932, roughness: 0.75 }),
  );
  butterfly.add(body);
  butterfly.userData.wings = [leftWing, rightWing];
  return butterfly;
}

function createScorpion(index: number) {
  const scorpion = new THREE.Group();
  scorpion.userData.scorpionIndex = index;
  const shellMaterial = new THREE.MeshStandardMaterial({
    color: [0x57364b, 0x6a3f43, 0x463d66, 0x704c38, 0x49364c][index]!,
    roughness: 0.48,
    metalness: 0.08,
  });
  const underMaterial = new THREE.MeshStandardMaterial({ color: 0x30232f, roughness: 0.72 });
  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), shellMaterial);
  abdomen.scale.set(1.25, 0.72, 1.05);
  abdomen.position.set(0, 0.34, -0.22);
  scorpion.add(abdomen);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 7), shellMaterial);
  head.scale.set(1.1, 0.75, 0.9);
  head.position.set(0, 0.32, 0.26);
  scorpion.add(head);

  function segment(start: THREE.Vector3, end: THREE.Vector3, radius: number, material: THREE.Material) {
    const direction = new THREE.Vector3().subVectors(end, start);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.8, radius, direction.length(), 6), material);
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg += 1) {
      const z = 0.14 - leg * 0.2;
      scorpion.add(segment(
        new THREE.Vector3(side * 0.14, 0.28, z),
        new THREE.Vector3(side * (0.48 + leg * 0.035), 0.1, z + (leg - 1) * 0.14),
        0.045,
        underMaterial,
      ));
    }
    const claw = new THREE.Group();
    claw.position.set(side * 0.37, 0.3, 0.38);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), shellMaterial);
    palm.scale.set(0.85, 0.72, 1.1);
    claw.add(palm);
    claw.add(segment(
      new THREE.Vector3(side * 0.08, 0, 0.06),
      new THREE.Vector3(side * 0.21, -0.02, 0.28),
      0.045,
      underMaterial,
    ));
    claw.add(segment(
      new THREE.Vector3(side * -0.08, 0, 0.06),
      new THREE.Vector3(side * -0.21, -0.02, 0.28),
      0.045,
      underMaterial,
    ));
    scorpion.add(claw);
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0.38, -0.4);
  for (let joint = 0; joint < 4; joint += 1) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.12 - joint * 0.012, 8, 6),
      shellMaterial,
    );
    bead.position.set(0, 0.12 + joint * 0.12, -joint * 0.12);
    tail.add(bead);
  }
  const stinger = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 7),
    new THREE.MeshStandardMaterial({ color: 0xf2bf70, emissive: 0x5c2c55, emissiveIntensity: 0.3, roughness: 0.35 }),
  );
  stinger.position.set(0, 0.62, -0.48);
  stinger.rotation.x = -0.35;
  tail.add(stinger);
  scorpion.add(tail);
  scorpion.userData.tail = tail;

  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.035, 6, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe38f, transparent: true, opacity: 0.9 }),
  );
  selectionRing.rotation.x = Math.PI / 2;
  selectionRing.position.y = 0.06;
  selectionRing.visible = false;
  scorpion.add(selectionRing);
  scorpion.userData.selectionRing = selectionRing;
  return scorpion;
}

export interface SunsetGardenOptions {
  flowerControls: HTMLElement;
  moveStick: HTMLButtonElement;
  wandControls: HTMLElement;
  castSpellButton: HTMLButtonElement;
  exitWandGameButton: HTMLButtonElement;
  wandStatus: HTMLElement;
  onFlowerPicked: (index: number, startWandGame: () => void) => void;
}

export function createSunsetGarden(canvas: HTMLCanvasElement, options: SunsetGardenOptions) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xefa68f);
  scene.fog = new THREE.Fog(0xe7a18f, 22, 48);

  const camera = new THREE.PerspectiveCamera(80, 1, 0.1, 90);
  camera.rotation.order = "YXZ";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizon: { value: new THREE.Color(0xffb58f) },
      blush: { value: new THREE.Color(0xa76579) },
      dusk: { value: new THREE.Color(0x453653) },
    },
    vertexShader: `
      varying float skyHeight;
      void main() {
        skyHeight = normalize(position).y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 blush;
      uniform vec3 dusk;
      varying float skyHeight;
      void main() {
        float lowerBlend = smoothstep(-0.18, 0.20, skyHeight);
        float upperBlend = smoothstep(0.04, 0.72, skyHeight);
        vec3 sunset = mix(horizon, blush, lowerBlend);
        vec3 color = mix(sunset, dusk, upperBlend);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(65, 24, 16), skyMaterial);
  sky.renderOrder = -1;
  scene.add(sky);

  scene.add(new THREE.HemisphereLight(0xffe5d4, 0x56614c, 2.1));
  const sunsetLight = new THREE.DirectionalLight(0xffc28e, 2.5);
  sunsetLight.position.set(-4, 8, 7);
  scene.add(sunsetLight);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x75836b, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  scene.add(ground);
  const gardenPath = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 32, 1, 24),
    new THREE.MeshStandardMaterial({ color: 0xb19a79, roughness: 1 }),
  );
  gardenPath.rotation.x = -Math.PI / 2;
  gardenPath.position.set(0, -0.005, 0);
  scene.add(gardenPath);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.25, 28, 20),
    new THREE.MeshBasicMaterial({ color: 0xffd2a1 }),
  );
  sun.position.set(0, 6.2, -22);
  scene.add(sun);

  const centralStem = createStem(CENTRAL_STEM.height, 0x476347);
  centralStem.position.set(CENTRAL_STEM.x, CENTRAL_STEM.y, CENTRAL_STEM.z);
  scene.add(centralStem);

  const signCanvas = document.createElement("canvas");
  signCanvas.width = 512;
  signCanvas.height = 512;
  const signContext = signCanvas.getContext("2d");
  if (signContext) {
    signContext.fillStyle = "#5b382d";
    signContext.fillRect(0, 0, signCanvas.width, signCanvas.height);
    signContext.strokeStyle = "#e6bf79";
    signContext.lineWidth = 14;
    signContext.strokeRect(12, 12, signCanvas.width - 24, signCanvas.height - 24);
    signContext.textAlign = "center";
    signContext.textBaseline = "middle";
    signContext.fillStyle = "#fff0d2";
    signContext.font = "bold 64px Georgia, serif";
    signContext.fillText(VILLAGE_SIGN_TEXT.split(" ").slice(0, 2).join(" "), signCanvas.width / 2, 204);
    signContext.font = "bold 72px Georgia, serif";
    signContext.fillText(VILLAGE_SIGN_TEXT.split(" ").slice(2).join(" "), signCanvas.width / 2, 316);
  }
  const signTexture = new THREE.CanvasTexture(signCanvas);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  const signMaterial = new THREE.MeshStandardMaterial({
    map: signTexture,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });
  const signSide = new THREE.MeshStandardMaterial({ color: 0x684534, roughness: 0.9 });
  const villageSign = new THREE.Mesh(
    new THREE.BoxGeometry(VILLAGE_SIGN.width, VILLAGE_SIGN.height, 0.16),
    [signSide, signSide, signSide, signSide, signMaterial, signSide],
  );
  villageSign.position.set(VILLAGE_SIGN.x, VILLAGE_SIGN.y, VILLAGE_SIGN.z);
  scene.add(villageSign);

  const flowers: THREE.Group[] = [];
  const companionFlowers: THREE.Group[] = [];
  const positions = [
    [-2.5, 0, 3.2], [-2.5, 0, 0], [-2.5, 0, -3.2],
    [2.5, 0, 3.2], [2.5, 0, 0], [2.5, 0, -3.2],
  ];
  positions.forEach(([x, y, z], index) => {
    const flower = createTulip(flowerColors[index]);
    flower.position.set(x, y, z);
    flower.rotation.z = x < 0 ? 0.08 : -0.08;
    flower.userData.flowerIndex = index;
    scene.add(flower);
    flowers.push(flower);
  });

  COMPANION_BLOOM_POSITIONS.forEach(({ type, color, x, z, scale }) => {
    const flower = type === "peony" ? createPeony(color) : createOrchid(color);
    flower.position.set(x, 0, z);
    flower.scale.setScalar(scale);
    scene.add(flower);
    companionFlowers.push(flower);
  });

  WILDFLOWER_POSITIONS.forEach(([x, z], index) => {
    const flower = createWildflower([0xe9cba0, 0xd9a5bd, 0xf2d6c3, 0xc7c0de][index % 4]!);
    flower.position.set(x, 0, z);
    flower.scale.setScalar(0.7 + (index % 3) * 0.1);
    scene.add(flower);
    companionFlowers.push(flower);
  });

  const butterflies = [
    createButterfly(0xf6c46f),
    createButterfly(0xf0a8b8),
    createButterfly(0xcbb1df),
    createButterfly(0xffdf9a),
    createButterfly(0xf4a1a0),
    createButterfly(0xb7d9ce),
    createButterfly(0xf0c6ca),
  ];
  butterflies.forEach((butterfly) => {
    butterfly.scale.setScalar(1.35);
    scene.add(butterfly);
  });

  const scorpionLayout = [
    [-2.2, 0, 8], [2.6, 0, 5], [-3.2, 0, 0],
    [3.2, 0, -4], [-2.6, 0, -8.8],
  ] as const;
  const scorpionMeshes = scorpionLayout.map(([x, y, z], index) => {
    const scorpion = createScorpion(index);
    scorpion.position.set(x, y, z);
    scorpion.scale.setScalar(1.35);
    scorpion.visible = false;
    scene.add(scorpion);
    return scorpion;
  });
  let scorpionStates: ScorpionState[] = createScorpions();

  const fireflyCount = 18;
  const fireflyPositions = new Float32Array(fireflyCount * 3);
  for (let index = 0; index < fireflyCount; index += 1) {
    const angle = index * 2.399;
    fireflyPositions[index * 3] = Math.cos(angle) * (3 + (index % 4) * 1.2);
    fireflyPositions[index * 3 + 1] = 0.45 + (index % 5) * 0.43;
    fireflyPositions[index * 3 + 2] = Math.sin(angle) * (3 + (index % 3) * 1.5);
  }
  const fireflyGeometry = new THREE.BufferGeometry();
  fireflyGeometry.setAttribute("position", new THREE.BufferAttribute(fireflyPositions, 3));
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 32;
  glowCanvas.height = 32;
  const glowContext = glowCanvas.getContext("2d");
  if (glowContext) {
    const glow = glowContext.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255,255,220,1)");
    glow.addColorStop(0.2, "rgba(255,224,132,.95)");
    glow.addColorStop(1, "rgba(255,201,94,0)");
    glowContext.fillStyle = glow;
    glowContext.fillRect(0, 0, 32, 32);
  }
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  const fireflies = new THREE.Points(
    fireflyGeometry,
    new THREE.PointsMaterial({
      color: 0xffe8a8,
      map: glowTexture,
      size: 11,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(fireflies);

  const pose: GardenPose = { x: 0, z: 13.2, yaw: 0, pitch: -0.08 };
  const applyCamera = () => {
    camera.position.set(pose.x, 1.65, pose.z);
    camera.rotation.set(pose.pitch, pose.yaw, 0);
    camera.updateMatrixWorld();
  };
  const buttons = [...options.flowerControls.querySelectorAll<HTMLButtonElement>(".flower-hotspot")];
  const keys = new Set<string>();
  const keyMap: Record<string, { x: number; y: number }> = {
    KeyW: { x: 0, y: 1 }, ArrowUp: { x: 0, y: 1 },
    KeyS: { x: 0, y: -1 }, ArrowDown: { x: 0, y: -1 },
    KeyA: { x: -1, y: 0 }, ArrowLeft: { x: -1, y: 0 },
    KeyD: { x: 1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  };
  let stickPointer: number | null = null;
  let stickCenter = { x: 0, y: 0 };
  let stick = { x: 0, y: 0 };
  let pointerGesture: { id: number; x: number; y: number; lastX: number; lastY: number; moved: boolean } | null = null;
  let activeBloom: { index: number; started: number } | null = null;
  let gameActive = false;
  let selectedScorpionId: number | null = null;
  let activeSpell: {
    beam: THREE.Mesh;
    target: THREE.Group;
    started: number;
    initialScale: THREE.Vector3;
  } | null = null;
  let frame = 0;
  let lastFrame = performance.now();
  let observer: ResizeObserver | undefined;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const fireflyAttribute = fireflyGeometry.getAttribute("position") as THREE.BufferAttribute;
  const fireflyBaseY = Array.from({ length: fireflyCount }, (_, index) => fireflyAttribute.getY(index));
  const gardenInput: GardenInput = { x: 0, y: 0, lookX: 0, lookY: 0 };

  function inputFromKeys() {
    gardenInput.x = stick.x;
    gardenInput.y = stick.y;
    gardenInput.lookX = 0;
    gardenInput.lookY = 0;
    for (const key of keys) {
      const vector = keyMap[key];
      if (vector) {
        gardenInput.x += vector.x;
        gardenInput.y += vector.y;
      }
    }
  }

  function activateFlower(index: number) {
    if (activeBloom || index < 0 || index >= flowers.length) return;
    activeBloom = { index, started: performance.now() };
  }

  function pickFlower(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(flowers, true);
    for (const hit of hits) {
      let object: THREE.Object3D | null = hit.object;
      while (object && typeof object.userData.flowerIndex !== "number") object = object.parent;
      if (object) {
        activateFlower(object.userData.flowerIndex as number);
        return;
      }
    }
  }

  function releaseObjectResources(object: THREE.Object3D) {
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    });
  }

  function pickScorpion(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scorpionMeshes, true);
    for (const hit of hits) {
      let object: THREE.Object3D | null = hit.object;
      while (object && typeof object.userData.scorpionIndex !== "number") object = object.parent;
      if (!object) continue;
      const id = object.userData.scorpionIndex as number;
      if (!scorpionStates[id]?.alive) continue;
      selectedScorpionId = id;
      scorpionMeshes.forEach((scorpion, index) => {
        const ring = scorpion.userData.selectionRing as THREE.Mesh;
        ring.visible = index === id;
      });
      options.castSpellButton.disabled = false;
      options.wandStatus.textContent = `Escorpión ${id + 1} elegido. Pulsa «Lanzar hechizo».`;
      return;
    }
  }

  function startWandGame() {
    gameActive = true;
    selectedScorpionId = null;
    scorpionStates = createScorpions();
    scorpionMeshes.forEach((scorpion) => {
      scorpion.visible = true;
      scorpion.scale.setScalar(1.35);
      (scorpion.userData.selectionRing as THREE.Mesh).visible = false;
    });
    options.castSpellButton.disabled = true;
    options.wandStatus.textContent = "Toca un escorpión para apuntar. Quedan 5.";
    options.wandControls.hidden = false;
    options.wandControls.closest(".screen")?.classList.add("wand-active");
  }

  function exitWandGame() {
    gameActive = false;
    selectedScorpionId = null;
    scorpionStates = createScorpions();
    scorpionMeshes.forEach((scorpion) => {
      scorpion.visible = false;
      scorpion.scale.setScalar(1.35);
      (scorpion.userData.selectionRing as THREE.Mesh).visible = false;
    });
    if (activeSpell) {
      scene.remove(activeSpell.beam);
      releaseObjectResources(activeSpell.beam);
      activeSpell = null;
    }
    options.castSpellButton.disabled = true;
    options.wandControls.hidden = true;
    options.wandControls.closest(".screen")?.classList.remove("wand-active");
  }

  function launchSpell() {
    if (!gameActive) return;
    const result = castSpell(scorpionStates, selectedScorpionId);
    if (result.defeatedId === null) {
      options.wandStatus.textContent = "Primero toca un escorpión para apuntar.";
      return;
    }

    const target = scorpionMeshes[result.defeatedId]!;
    scorpionStates = result.scorpions;
    selectedScorpionId = null;
    options.castSpellButton.disabled = true;
    scorpionMeshes.forEach((scorpion) => {
      (scorpion.userData.selectionRing as THREE.Mesh).visible = false;
    });
    const from = camera.position.clone();
    camera.getWorldDirection(projected);
    from.addScaledVector(projected, 0.55);
    const to = target.position.clone().add(new THREE.Vector3(0, 0.42, 0));
    const direction = new THREE.Vector3().subVectors(to, from);
    const beamGeometry = new THREE.CylinderGeometry(0.055, 0.045, direction.length(), 8);
    const beamMaterial = new THREE.MeshStandardMaterial({
      color: 0xe3c3ff,
      emissive: 0xc777ff,
      emissiveIntensity: 2.2,
      transparent: true,
      opacity: 0.98,
      roughness: 0.24,
    });
    const beam = new THREE.Mesh(beamGeometry, beamMaterial);
    beam.position.copy(from).add(to).multiplyScalar(0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    scene.add(beam);
    activeSpell = {
      beam,
      target,
      started: performance.now(),
      initialScale: target.scale.clone(),
    };
    const defeated = 5 - remainingScorpions(scorpionStates);
    options.wandStatus.textContent = `¡Hechizo lanzado! ${defeated} de 5 escorpiones derrotados.`;
  }

  function updateFlowerButtons() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    buttons.forEach((button, index) => {
      const flower = flowers[index];
      if (!flower) return;
      flower.getWorldPosition(projected);
      projected.y += 2.32;
      projected.project(camera);
      const x = ((projected.x + 1) * width) / 2;
      const y = ((1 - projected.y) * height) / 2;
      const visible = projected.z > -1 && projected.z < 1 && x > 28 && x < width - 28 && y > 28 && y < height - 28;
      button.hidden = !visible;
      if (visible) {
        button.style.left = `${x}px`;
        button.style.top = `${y}px`;
      }
    });
  }

  function onCanvasDown(event: PointerEvent) {
    if (activeBloom || document.querySelector<HTMLDialogElement>("#gift-card")?.open) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    pointerGesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
    };
  }

  function onCanvasMove(event: PointerEvent) {
    const gesture = pointerGesture;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.lastX;
    const dy = event.clientY - gesture.lastY;
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 7) gesture.moved = true;
    if (gesture.moved) {
      gardenInput.lookX = dx;
      gardenInput.lookY = dy;
      Object.assign(pose, stepGardenPose(pose, gardenInput, 0));
      gardenInput.lookX = 0;
      gardenInput.lookY = 0;
    }
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
  }

  function onCanvasUp(event: PointerEvent) {
    const gesture = pointerGesture;
    if (!gesture || gesture.id !== event.pointerId) return;
    pointerGesture = null;
    if (!gesture.moved) {
      if (gameActive) pickScorpion(event.clientX, event.clientY);
      else pickFlower(event.clientX, event.clientY);
    }
  }

  function updateStick(event: PointerEvent) {
    const radius = options.moveStick.clientWidth * 0.36;
    const dx = event.clientX - stickCenter.x;
    const dy = event.clientY - stickCenter.y;
    const distance = Math.hypot(dx, dy);
    const scale = distance > radius ? radius / distance : 1;
    const x = dx * scale;
    const y = dy * scale;
    stick = gardenStickVector(dx, dy, radius);
    const knob = options.moveStick.querySelector<HTMLElement>(".move-stick__knob");
    if (knob) knob.style.transform = `translate(${x}px, ${y}px)`;
  }

  function onStickDown(event: PointerEvent) {
    if (activeBloom || document.querySelector<HTMLDialogElement>("#gift-card")?.open) return;
    event.preventDefault();
    stickPointer = event.pointerId;
    options.moveStick.setPointerCapture(event.pointerId);
    const rect = options.moveStick.getBoundingClientRect();
    stickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateStick(event);
  }

  function onStickMove(event: PointerEvent) {
    if (event.pointerId === stickPointer) updateStick(event);
  }

  function releaseStick(event: PointerEvent) {
    if (event.pointerId !== stickPointer) return;
    stickPointer = null;
    stick = { x: 0, y: 0 };
    const knob = options.moveStick.querySelector<HTMLElement>(".move-stick__knob");
    if (knob) knob.style.transform = "";
  }

  function onKeyDown(event: KeyboardEvent) {
    if (document.querySelector<HTMLDialogElement>("#gift-card")?.open || !keyMap[event.code]) return;
    keys.add(event.code);
    event.preventDefault();
  }
  const onKeyUp = (event: KeyboardEvent) => keys.delete(event.code);
  const onBlur = () => {
    keys.clear();
    pointerGesture = null;
    if (stickPointer !== null) {
      stickPointer = null;
      stick = { x: 0, y: 0 };
    }
    const knob = options.moveStick.querySelector<HTMLElement>(".move-stick__knob");
    if (knob) knob.style.transform = "";
  };
  const onVisibility = () => {
    if (document.hidden) onBlur();
    else lastFrame = performance.now();
  };
  const onButtonClick = (event: Event) => {
    const button = event.currentTarget as HTMLButtonElement;
    if (!gameActive) activateFlower(Number(button.dataset.flower));
  };
  const onPointerCancel = () => { pointerGesture = null; };
  const onCastSpell = () => launchSpell();

  buttons.forEach((button) => button.addEventListener("click", onButtonClick));
  canvas.addEventListener("pointerdown", onCanvasDown);
  canvas.addEventListener("pointermove", onCanvasMove);
  canvas.addEventListener("pointerup", onCanvasUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  options.moveStick.addEventListener("pointerdown", onStickDown);
  options.moveStick.addEventListener("pointermove", onStickMove);
  options.moveStick.addEventListener("pointerup", releaseStick);
  options.moveStick.addEventListener("pointercancel", releaseStick);
  options.castSpellButton.addEventListener("click", onCastSpell);
  options.exitWandGameButton.addEventListener("click", exitWandGame);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);

  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const time = now * 0.0007;
    inputFromKeys();
    Object.assign(pose, stepGardenPose(pose, gardenInput, dt));
    applyCamera();

    flowers.forEach((flower, index) => {
      const baseLean = flower.position.x < 0 ? 0.08 : -0.08;
      flower.rotation.z = baseLean + (reducedMotion ? 0 : Math.sin(time + index) * 0.025);
    });
    companionFlowers.forEach((flower, index) => {
      const sway = flower.userData.sway as THREE.Group | undefined;
      if (sway && !reducedMotion) sway.rotation.z = Math.sin(time * 0.75 + index) * 0.018;
      const bloom = flower.userData.bloom as THREE.Group | undefined;
      if (bloom && !reducedMotion) bloom.rotation.y = Math.sin(time + index) * 0.045;
    });

    butterflies.forEach((butterfly, index) => {
      const phase = (reducedMotion ? 0 : time * 0.9) + index * 1.7;
      butterfly.position.set(Math.cos(phase) * (3.8 + index * 0.28), 1.8 + Math.sin(phase * 1.8) * 0.65, Math.sin(phase) * 5.5);
      const wings = butterfly.userData.wings as THREE.Mesh[];
      if (!reducedMotion) {
        wings[0]!.rotation.z = Math.sin(now * 0.018 + index) * 0.55;
        wings[1]!.rotation.z = -Math.sin(now * 0.018 + index) * 0.55;
      }
    });
    scorpionMeshes.forEach((scorpion, index) => {
      const tail = scorpion.userData.tail as THREE.Group;
      tail.rotation.x = reducedMotion ? 0 : Math.sin(time * 1.8 + index) * 0.09;
    });
    if (!reducedMotion) {
      for (let index = 0; index < fireflyCount; index += 1) {
        fireflyAttribute.setY(index, fireflyBaseY[index]! + Math.sin(now * 0.0015 + index * 1.8) * 0.18);
      }
      fireflyAttribute.needsUpdate = true;
    }

    if (activeBloom) {
      const progress = reducedMotion ? 1 : Math.min((now - activeBloom.started) / 680, 1);
      const flower = flowers[activeBloom.index]!;
      const petals = flower.userData.petals as THREE.Group;
      const opening = Math.sin(progress * Math.PI);
      petals.scale.setScalar(1 + opening * 0.36);
      flower.rotation.z += Math.sin(progress * Math.PI * 2) * 0.14 * (1 - progress);
      if (progress >= 1) {
        petals.scale.setScalar(1);
        const selectedIndex = activeBloom.index;
        activeBloom = null;
        options.onFlowerPicked(selectedIndex, startWandGame);
      }
    }

    if (activeSpell) {
      const progress = reducedMotion ? 1 : Math.min((now - activeSpell.started) / 560, 1);
      const beamMaterial = activeSpell.beam.material as THREE.MeshStandardMaterial;
      beamMaterial.opacity = Math.max(0, 1 - progress * 1.2);
      activeSpell.beam.scale.setScalar(1 - Math.max(0, progress - 0.42) * 1.7);
      activeSpell.target.scale.copy(activeSpell.initialScale).multiplyScalar(Math.max(0.025, 1 - progress));
      activeSpell.target.rotation.y += reducedMotion ? 0 : dt * 5;
      if (progress >= 1) {
        const beam = activeSpell.beam;
        const target = activeSpell.target;
        scene.remove(beam);
        releaseObjectResources(beam);
        target.visible = false;
        target.scale.copy(activeSpell.initialScale);
        activeSpell = null;
        const remaining = remainingScorpions(scorpionStates);
        options.wandStatus.textContent = remaining === 0
          ? "¡El jardín está a salvo! Derrotaste los cinco escorpiones."
          : `¡Escorpión derrotado! Quedan ${remaining} de 5.`;
      }
    }

    updateFlowerButtons();
    renderer.render(scene, camera);
  }

  applyCamera();
  observer = new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  });
  observer.observe(canvas);
  frame = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    buttons.forEach((button) => button.removeEventListener("click", onButtonClick));
    canvas.removeEventListener("pointerdown", onCanvasDown);
    canvas.removeEventListener("pointermove", onCanvasMove);
    canvas.removeEventListener("pointerup", onCanvasUp);
    canvas.removeEventListener("pointercancel", onPointerCancel);
    options.moveStick.removeEventListener("pointerdown", onStickDown);
    options.moveStick.removeEventListener("pointermove", onStickMove);
    options.moveStick.removeEventListener("pointerup", releaseStick);
    options.moveStick.removeEventListener("pointercancel", releaseStick);
    options.castSpellButton.removeEventListener("click", onCastSpell);
    options.exitWandGameButton.removeEventListener("click", exitWandGame);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("visibilitychange", onVisibility);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        geometries.add(object.geometry);
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
        objectMaterials.forEach((material) => {
          materials.add(material);
          for (const value of Object.values(material)) {
            if (value instanceof THREE.Texture) textures.add(value);
          }
        });
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    renderer.dispose();
  };
}
