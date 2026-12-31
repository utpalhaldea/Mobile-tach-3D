
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const viewer = document.getElementById("viewer");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#080e19");

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(5, 4, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
viewer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 15;

scene.add(new THREE.HemisphereLight(0xffffff, 0x25334a, 2));

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(5, 8, 6);
scene.add(light);

const blueLight = new THREE.PointLight(0x008cff, 30);
blueLight.position.set(-4, 2, -3);
scene.add(blueLight);

const phone = new THREE.Group();
scene.add(phone);

const parts = [];
const selectable = [];

function material(color, metalness = 0.2, roughness = 0.45) {
  return new THREE.MeshStandardMaterial({
    color, metalness, roughness
  });
}

const frameMat = material("#8996a8", 0.85, 0.25);
const boardMat = material("#075b3e", 0.3, 0.5);
const chipMat = material("#111824", 0.6, 0.25);
const silver = material("#b7c4d1", 0.8, 0.3);
const gold = material("#d7a83e", 0.7, 0.3);
const batteryMat = material("#303b4c", 0.55, 0.35);

function addPart(name, type, geometry, mat, position, size) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  phone.add(mesh);

  const item = {
    name,
    type,
    mesh,
    original: mesh.position.clone(),
    size
  };

  parts.push(item);
  selectable.push(mesh);
  return mesh;
}

function box(w, h, d, radius = 0.02) {
  return new RoundedBoxGeometry(w, h, d, 2, radius);
}

// PHONE FRAME
addPart(
  "Aluminium Frame",
  "Structural Body",
  box(2.15, 4.35, 0.28, 0.14),
  frameMat,
  [0, 0, 0]
);

// DISPLAY
addPart(
  "OLED Display",
  "Display Assembly",
  box(1.98, 4.12, 0.045, 0.1),
  material("#07182d", 0.4, 0.12),
  [0, 0, 0.17]
);

// BATTERY
addPart(
  "Lithium Battery",
  "Power Supply",
  box(1.05, 1.95, 0.14, 0.07),
  batteryMat,
  [0, -0.45, 0.01]
);

// MOTHERBOARD
const board = addPart(
  "Main Logic Board",
  "PCB Assembly",
  box(1.55, 2.15, 0.12, 0.05),
  boardMat,
  [0.08, 0.9, -0.22]
);

// COMPONENT GROUP
const electronics = new THREE.Group();
electronics.position.copy(board.position);
phone.add(electronics);

function component(name, type, x, y, w, h, depth, color = "#121b29") {
  const mesh = new THREE.Mesh(
    box(w, h, depth, 0.012),
    material(color, 0.5, 0.32)
  );

  mesh.position.set(x, y, 0.095);
  mesh.castShadow = true;
  electronics.add(mesh);

  const item = {
    name,
    type,
    mesh,
    original: mesh.position.clone(),
    parent: electronics
  };

  parts.push(item);
  selectable.push(mesh);
  return mesh;
}

// LARGE IC PACKAGES
component("CPU / Application Processor", "Processor IC", -0.1, 0.62, 0.55, 0.55, 0.12, "#10141d");
component("RAM Memory IC", "LPDDR RAM", 0.48, 0.62, 0.36, 0.48, 0.1);
component("NAND Storage IC", "Flash Memory", -0.52, 0.12, 0.42, 0.5, 0.1);
component("Power Management IC", "PMIC", 0.45, 0.08, 0.38, 0.35, 0.1);
component("Charging Controller IC", "Charging IC", -0.5, -0.48, 0.34, 0.3, 0.1);
component("Audio Codec IC", "Audio IC", 0.4, -0.48, 0.34, 0.3, 0.1);
component("RF Network IC", "Radio Frequency IC", 0, -0.9, 0.45, 0.25, 0.1);

// IC PIN DETAIL
function addPins(parent, x, y, w, h) {
  const pinMat = gold;

  for (let i = 0; i < 8; i++) {
    const px = x - w / 2 + (i + 0.5) * w / 8;

    for (const side of [-1, 1]) {
      const pin = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.045, 0.025),
        pinMat
      );

      pin.position.set(px, y + side * (h / 2 + 0.025), 0.08);
      parent.add(pin);
    }
  }

  for (let i = 0; i < 6; i++) {
    const py = y - h / 2 + (i + 0.5) * h / 6;

    for (const side of [-1, 1]) {
      const pin = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.025, 0.025),
        pinMat
      );

      pin.position.set(
        x + side * (w / 2 + 0.025),
        py,
        0.08
      );

      parent.add(pin);
    }
  }
}

addPins(electronics, -0.1, 0.62, 0.55, 0.55);
addPins(electronics, 0.48, 0.62, 0.36, 0.48);

// MICRO COMPONENTS
const passiveMaterials = [
  material("#222b39"),
  material("#c4c9ce", 0.8),
  material("#a58c64", 0.6)
];

function addPassive(name, type, x, y, color, w, h) {
  const mesh = new THREE.Mesh(
    new BoxGeometrySafe(w, h, 0.045),
    color
  );

  mesh.position.set(x, y, 0.105);
  electronics.add(mesh);

  const item = {
    name,
    type,
    mesh,
    original: mesh.position.clone(),
    parent: electronics
  };

  parts.push(item);
  selectable.push(mesh);
}

function BoxGeometrySafe(w, h, d) {
  return new THREE.BoxGeometry(w, h, d);
}

// RESISTORS
for (let i = 0; i < 18; i++) {
  addPassive(
    `Resistor R${i + 1}`,
    "Resistor",
    -0.65 + (i % 6) * 0.23,
    -0.05 - Math.floor(i / 6) * 0.2,
    passiveMaterials[0],
    0.12,
    0.055
  );
}

// CAPACITORS
for (let i = 0; i < 20; i++) {
  addPassive(
    `Capacitor C${i + 1}`,
    "Capacitor",
    -0.68 + (i % 5) * 0.27,
    0.95 - Math.floor(i / 5) * 0.25,
    passiveMaterials[1],
    0.075,
    0.075
  );
}

// INDUCTORS
for (let i = 0; i < 5; i++) {
  addPassive(
    `Inductor L${i + 1}`,
    "Inductor",
    0.5 + (i % 2) * 0.2,
    -0.7 + Math.floor(i / 2) * 0.2,
    passiveMaterials[2],
    0.13,
    0.12
  );
}

// CAMERA MODULE
const cameraGroup = new THREE.Group();
cameraGroup.position.set(-0.55, 1.75, -0.25);
phone.add(cameraGroup);

const cameraBase = new THREE.Mesh(
  box(0.9, 0.85, 0.15),
  chipMat
);
cameraGroup.add(cameraBase);

for (const [x, y] of [[-0.23, 0.2], [0.23, 0.2], [0, -0.2]]) {
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.08, 32),
    material("#123a72", 0.7, 0.12)
  );

  lens.rotation.x = Math.PI / 2;
  lens.position.set(x, y, 0.12);
  cameraGroup.add(lens);
}

parts.push({
  name: "Triple Camera Assembly",
  type: "Camera",
  mesh: cameraGroup,
  original: cameraGroup.position.clone()
});

// SPEAKER
addPart(
  "Bottom Speaker",
  "Audio Output",
  box(0.65, 0.14, 0.1),
  silver,
  [0, -2.0, 0]
);

// CHARGING PORT
addPart(
  "USB Charging Connector",
  "Connector",
  box(0.4, 0.12, 0.12),
  silver,
  [0, -2.18, 0]
);

// EXPLODED VIEW
let exploded = false;
let autoRotate = false;

function setExploded(value) {
  exploded = value;

  parts.forEach((part, index) => {
    let offset = new THREE.Vector3();

    if (value) {
      if (part.type === "Display Assembly") offset.set(0, 0, 1.2);
      else if (part.type === "Power Supply") offset.set(0, -0.1, 0.9);
      else if (part.type === "PCB Assembly") offset.set(0, 0.2, -0.8);
      else if (part.type.includes("IC") || part.type.includes("Memory")) {
        offset.set(0, 0.2, 0.45);
      } else if (part.type === "Camera") offset.set(-0.4, 0.6, -1);
      else if (part.type === "Resistor" || part.type === "Capacitor" || part.type === "Inductor") {
        offset.set(0, 0, 0.4);
      } else if (part.type === "Structural Body") {
        offset.set(0, 0, -0.3);
      } else {
        offset.set(0, -0.4, 0.5);
      }
    }

    part.mesh.position.copy(part.original).add(offset);
  });
}

document.getElementById("explode").onclick = () => setExploded(true);
document.getElementById("assemble").onclick = () => setExploded(false);

document.getElementById("rotate").onclick = () => {
  autoRotate = !autoRotate;
  document.getElementById("rotate").textContent =
    `Auto Rotate: ${autoRotate ? "ON" : "OFF"}`;
};

document.getElementById("reset").onclick = () => {
  setExploded(false);
  phone.rotation.set(0, 0, 0);
  camera.position.set(5, 4, 7);
  controls.target.set(0, 0, 0);
  controls.update();
};

// COMPONENT INSPECTOR
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", event => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(selectable, false);

  if (hits.length) {
    const selected = parts.find(p => p.mesh === hits[0].object);

    if (selected) {
      document.getElementById("details").innerHTML =
        `<strong>${selected.name}</strong><br>
        Component type: ${selected.type}<br>
        Educational 3D component representation.`;
    }
  }
});

// COMPONENT LIST
document.querySelectorAll("[data-part]").forEach(button => {
  button.onclick = () => {
    const keyword = button.dataset.part.toLowerCase();

    const match = parts.find(p =>
      p.type.toLowerCase().includes(keyword) ||
      p.name.toLowerCase().includes(keyword)
    );

    document.getElementById("details").textContent = match
      ? `${match.name} — ${match.type}`
      : "Component is part of the educational model.";
  };
});

// BRAND SELECTOR
const models = {
  Apple: ["iPhone 17 Pro", "iPhone 16 Pro", "iPhone 15 Pro", "iPhone 14"],
  Samsung: ["Galaxy S26", "Galaxy S25 Ultra", "Galaxy S24"],
  Vivo: ["Vivo X200", "Vivo V50"],
  OPPO: ["Find X8", "Reno 14"],
  Realme: ["GT 7", "Realme 14"],
  Xiaomi: ["Xiaomi 15", "Redmi Note 14"],
  OnePlus: ["OnePlus 13", "OnePlus 15"],
  Motorola: ["Edge 60", "Moto G"],
  "Google Pixel": ["Pixel 10", "Pixel 9"],
  Nothing: ["Phone 3", "Phone 2"],
  iQOO: ["iQOO 13", "iQOO Neo 10"]
};

const brand = document.getElementById("brand");
const model = document.getElementById("model");

brand.addEventListener("change", () => {
  model.innerHTML = "";

  (models[brand.value] || []).forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    model.appendChild(option);
  });
});

model.addEventListener("change", () => {
  document.getElementById("details").textContent =
    `${model.value}: generic educational component layout. Exact factory CAD is not yet loaded.`;
});

// RESIZE
function resize() {
  const w = viewer.clientWidth;
  const h = viewer.clientHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

const observer = new ResizeObserver(resize);
observer.observe(viewer);
resize();

// ANIMATION
function animate() {
  requestAnimationFrame(animate);

  if (autoRotate) phone.rotation.y += 0.004;

  controls.update();
  renderer.render(scene, camera);
}

animate();

const loading = document.getElementById("loading");
if (loading) loading.style.display = "none";
