import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b101b);

const camera = new THREE.PerspectiveCamera(
  40,
  1,
  0.1,
  100
);

camera.position.set(5, 4, 7);

// RENDERER
const viewer = document.getElementById("viewer");

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

viewer.appendChild(renderer.domElement);

// CAMERA CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 13;
controls.target.set(0, 0, 0);

// LIGHTS
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(4, 7, 5);
scene.add(mainLight);

const blueLight = new THREE.PointLight(0x00aaff, 35, 15);
blueLight.position.set(-4, 2, -3);
scene.add(blueLight);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({
    color: 0x0c1421,
    roughness: 0.9
  })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -2.2;
scene.add(floor);

// MATERIALS
const materials = {
  frame: new THREE.MeshStandardMaterial({
    color: 0x8995a6,
    metalness: 0.85,
    roughness: 0.25
  }),

  glass: new THREE.MeshPhysicalMaterial({
    color: 0x15263c,
    metalness: 0.3,
    roughness: 0.12,
    clearcoat: 1
  }),

  screen: new THREE.MeshStandardMaterial({
    color: 0x07121e,
    metalness: 0.25,
    roughness: 0.15,
    emissive: 0x071b32,
    emissiveIntensity: 0.8
  }),

  battery: new THREE.MeshStandardMaterial({
    color: 0x202d40,
    metalness: 0.5,
    roughness: 0.35
  }),

  board: new THREE.MeshStandardMaterial({
    color: 0x08784d,
    metalness: 0.25,
    roughness: 0.5
  }),

  camera: new THREE.MeshStandardMaterial({
    color: 0x151a24,
    metalness: 0.7,
    roughness: 0.2
  }),

  lens: new THREE.MeshStandardMaterial({
    color: 0x071c4b,
    metalness: 0.5,
    roughness: 0.1
  }),

  speaker: new THREE.MeshStandardMaterial({
    color: 0x343e4c,
    metalness: 0.6,
    roughness: 0.5
  })
};

// PHONE GROUP
const phone = new THREE.Group();
scene.add(phone);

const parts = {};

function createPart(name, geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  phone.add(mesh);

  parts[name] = {
    mesh,
    original: mesh.position.clone()
  };

  return mesh;
}

function roundedBox(w, h, d, radius = 0.08) {
  return new RoundedBoxGeometry(w, h, d, 4, radius);
}

// MAIN FRAME
createPart(
  "frame",
  roundedBox(2.15, 4.35, 0.28, 0.14),
  materials.frame,
  [0, 0, 0]
);

// BACK GLASS
createPart(
  "back",
  roundedBox(2.08, 4.27, 0.08, 0.12),
  materials.glass,
  [0, 0, -0.17]
);

// DISPLAY
createPart(
  "screen",
  roundedBox(1.98, 4.12, 0.035, 0.11),
  materials.screen,
  [0, 0, 0.17]
);

// BATTERY
createPart(
  "battery",
  roundedBox(1.05, 1.95, 0.13, 0.07),
  materials.battery,
  [0, -0.35, 0.02]
);

// MOTHERBOARD
createPart(
  "board",
  roundedBox(1.45, 0.85, 0.12, 0.05),
  materials.board,
  [0.12, 1.35, 0.02]
);

// CAMERA MODULE
const cameraGroup = new THREE.Group();
cameraGroup.position.set(-0.58, 1.55, -0.28);
phone.add(cameraGroup);

parts.camera = {
  mesh: cameraGroup,
  original: cameraGroup.position.clone()
};

const cameraBase = new THREE.Mesh(
  roundedBox(0.85, 1.05, 0.14, 0.1),
  materials.camera
);
cameraGroup.add(cameraBase);

const lensPositions = [
  [-0.23, 0.28],
  [0.23, 0.28],
  [-0.23, -0.25]
];

lensPositions.forEach(([x, y]) => {
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.08, 32),
    materials.lens
  );

  lens.rotation.x = Math.PI / 2;
  lens.position.set(x, y, 0.11);
  cameraGroup.add(lens);

  const shine = new THREE.Mesh(
    new THREE.CircleGeometry(0.065, 24),
    new THREE.MeshBasicMaterial({ color: 0x36aaff })
  );

  shine.position.set(x, y, 0.155);
  cameraGroup.add(shine);
});

// SPEAKER
createPart(
  "speaker",
  new THREE.BoxGeometry(0.65, 0.12, 0.09),
  materials.speaker,
  [0, -1.93, 0.02]
);

// SMALL DETAILS
const port = new THREE.Mesh(
  new THREE.BoxGeometry(0.35, 0.07, 0.12),
  materials.speaker
);
port.position.set(0, -2.18, 0);
phone.add(port);

// EXPLODED VIEW
let exploded = false;
let autoRotate = false;

const explodeButton = document.getElementById("explode");
const assembleButton = document.getElementById("assemble");
const rotateButton = document.getElementById("rotate");
const resetButton = document.getElementById("reset");

function moveParts(isExploded) {
  exploded = isExploded;

  const offsets = {
    frame: [0, 0, 0],
    back: [0, 0, -1.1],
    screen: [0, 0, 1.1],
    battery: [0, -0.1, 0.85],
    board: [0.1, 0.5, -0.85],
    camera: [-0.5, 0.7, -1.2],
    speaker: [0, -0.7, 0.8]
  };

  Object.keys(parts).forEach(name => {
    const part = parts[name];
    const offset = isExploded ? offsets[name] : [0, 0, 0];

    part.mesh.position.set(
      part.original.x + offset[0],
      part.original.y + offset[1],
      part.original.z + offset[2]
    );
  });
}

explodeButton.addEventListener("click", () => moveParts(true));
assembleButton.addEventListener("click", () => moveParts(false));

rotateButton.addEventListener("click", () => {
  autoRotate = !autoRotate;
  rotateButton.textContent =
    `Auto Rotate: ${autoRotate ? "ON" : "OFF"}`;
});

resetButton.addEventListener("click", () => {
  moveParts(false);
  phone.rotation.set(0, 0, 0);
  camera.position.set(5, 4, 7);
  controls.target.set(0, 0, 0);
  controls.update();
});

// COMPONENT DETAILS
const descriptions = {
  screen: "Display: Shows images, videos and touch input. This prototype uses a simplified display panel.",
  battery: "Battery: Stores electrical energy to power the smartphone.",
  board: "Motherboard: Connects the processor, memory and other electronic circuits.",
  camera: "Camera: Contains camera lenses and the simplified camera module.",
  speaker: "Speaker: Produces audio output from the smartphone.",
  frame: "Frame: Main structural body that supports the phone components."
};

document.querySelectorAll("[data-part]").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.part;

    document.getElementById("details").textContent =
      descriptions[name];

    Object.values(parts).forEach(part => {
      part.mesh.scale.set(1, 1, 1);
    });

    parts[name].mesh.scale.set(1.08, 1.08, 1.08);
  });
});

// BRAND AND MODEL SELECTORS
const models = {
  Apple: ["iPhone 17 Pro", "iPhone 16 Pro", "iPhone 15 Pro", "iPhone 14"],
  Samsung: ["Galaxy S26", "Galaxy S25", "Galaxy S24"],
  Vivo: ["Vivo X200", "Vivo V50", "Vivo V40"],
  OPPO: ["Find X8", "Reno 14", "Reno 13"],
  Realme: ["GT 7", "Realme 14"],
  Xiaomi: ["Xiaomi 15", "Xiaomi 14", "Redmi Note 14"],
  OnePlus: ["OnePlus 15", "OnePlus 13"],
  Motorola: ["Edge 60", "Moto G"],
  "Google Pixel": ["Pixel 10", "Pixel 9"],
  Nothing: ["Phone 3", "Phone 2"],
  iQOO: ["iQOO 13", "iQOO Neo 10"]
};

const brandSelect = document.getElementById("brand");
const modelSelect = document.getElementById("model");

brandSelect.addEventListener("change", () => {
  const list = models[brandSelect.value];

  modelSelect.innerHTML = "";

  list.forEach(name => {
    const option = document.createElement("option");
    option.textContent = name;
    option.value = name;
    modelSelect.appendChild(option);
  });
});

modelSelect.addEventListener("change", () => {
  document.getElementById("details").textContent =
    `${modelSelect.value} selected. The current 3D geometry is a generic educational smartphone model, not factory CAD for this device.`;
});

// RESPONSIVE RESIZE
function resize() {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(viewer);
resize();

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  if (autoRotate) {
    phone.rotation.y += 0.005;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

document.getElementById("loading").style.display = "none";
