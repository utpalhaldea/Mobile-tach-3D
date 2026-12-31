
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const viewer = document.getElementById("viewer");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#081525");

const camera = new THREE.PerspectiveCamera(
  45,
  viewer.clientWidth / viewer.clientHeight,
  0.1,
  100
);
camera.position.set(4, 2.5, 6);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(viewer.clientWidth, viewer.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 12;
controls.target.set(0, 0, 0);

scene.add(new THREE.HemisphereLight(0xbde5ff, 0x172238, 2));

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(4, 5, 6);
scene.add(light);

const fill = new THREE.PointLight(0x269dff, 30, 12);
fill.position.set(-4, 1, 3);
scene.add(fill);

const phone = new THREE.Group();
scene.add(phone);

const parts = [];

function material(color, metalness = 0.3, roughness = 0.35) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness
  });
}

function addPart(name, info, geometry, mat, position, explodedOffset) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  phone.add(mesh);

  parts.push({
    name,
    info,
    mesh,
    original: [...position],
    exploded: [
      position[0] + explodedOffset[0],
      position[1] + explodedOffset[1],
      position[2] + explodedOffset[2]
    ]
  });

  return mesh;
}

// Main aluminium frame
addPart(
  "Aluminium Frame",
  "The structural frame supports and protects the internal phone components.",
  new RoundedBoxGeometry(1.65, 3.25, 0.2, 5, 0.12),
  material("#9aa9b8", 0.85, 0.22),
  [0, 0, 0],
  [0, 0, 0]
);

// Rear glass panel
addPart(
  "Rear Glass",
  "The rear glass panel protects the back of the device.",
  new RoundedBoxGeometry(1.55, 3.15, 0.045, 5, 0.1),
  material("#253d58", 0.65, 0.18),
  [0, 0, -0.125],
  [0, 0, -0.65]
);

// Front display
addPart(
  "Display",
  "The OLED display presents images, video and the touch interface.",
  new RoundedBoxGeometry(1.48, 3.02, 0.035, 5, 0.09),
  material("#101c2b", 0.3, 0.12),
  [0, 0, 0.125],
  [0, 0, 0.65]
);

// Battery
addPart(
  "Battery",
  "The rechargeable lithium-ion battery supplies electrical energy to the phone.",
  new RoundedBoxGeometry(0.78, 1.45, 0.12, 4, 0.06),
  material("#b7c5d2", 0.45, 0.3),
  [-0.05, -0.15, 0.22],
  [-0.85, -0.15, 0.65]
);

// Motherboard
addPart(
  "Motherboard",
  "The main circuit board connects the processor, memory and other electronic components.",
  new RoundedBoxGeometry(0.62, 1.05, 0.1, 4, 0.04),
  material("#176b50", 0.35, 0.4),
  [0.42, 0.85, 0.22],
  [0.95, 0.65, 0.6]
);

// Rear camera lenses
const cameraGroup = new THREE.Group();
cameraGroup.position.set(-0.48, 1.12, 0.2);
phone.add(cameraGroup);

const cameraBase = new THREE.Mesh(
  new THREE.BoxGeometry(0.62, 0.72, 0.12),
  material("#273c51")
);
cameraGroup.add(cameraBase);

for (const [x, y] of [[-0.15, 0.17], [0.15, -0.15]]) {
  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.08, 32),
    material("#050b16", 0.8, 0.1)
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(x, y, 0.09);
  cameraGroup.add(lens);

  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.065, 32),
    material("#246a9a", 0.7, 0.12)
  );
  glass.position.set(x, y, 0.14);
  cameraGroup.add(glass);
}

parts.push({
  name: "Camera System",
  info: "The rear camera system captures photos and videos using image sensors and optical lenses.",
  mesh: cameraGroup,
  original: [-0.48, 1.12, 0.2],
  exploded: [-1.3, 1.75, 0.8]
});

// Speaker
addPart(
  "Speaker",
  "The speaker converts electrical signals into sound.",
  new THREE.BoxGeometry(0.55, 0.12, 0.1),
  material("#596b7b"),
  [0, -1.48, 0.2],
  [0, -2.0, 0.6]
);

// Charging port
addPart(
  "Charging Port",
  "The charging port connects the phone to a compatible charging cable and accessories.",
  new THREE.BoxGeometry(0.32, 0.1, 0.12),
  material("#aebdca", 0.9, 0.2),
  [0, -1.58, 0.12],
  [0, -2.4, 0.6]
);

// Display component controls
const partsList = document.getElementById("partsList");
const partName = document.getElementById("partName");
const partInfo = document.getElementById("partInfo");

let selectedPart = null;

parts.forEach((part) => {
  const button = document.createElement("button");
  button.className = "part-button";
  button.textContent = part.name;

  button.addEventListener("click", () => {
    selectedPart = part;

    partName.textContent = part.name;
    partInfo.textContent = part.info;

    parts.forEach(p => {
      if (p.mesh.material && p.mesh.material.emissive) {
        p.mesh.material.emissive.set("#000000");
      }
    });

    const target = part.mesh;
    if (target.material && target.material.emissive) {
      target.material.emissive.set("#174b80");
    }
  });

  partsList.appendChild(button);
});

// Exploded view
let exploded = false;

function setExploded(value) {
  exploded = value;

  parts.forEach(part => {
    const target = exploded ? part.exploded : part.original;

    part.mesh.position.set(...target);
  });

  document.getElementById("explode").classList.toggle("active", exploded);
  document.getElementById("assemble").classList.toggle("active", !exploded);
}

document.getElementById("explode").onclick = () => setExploded(true);
document.getElementById("assemble").onclick = () => setExploded(false);

// Auto rotation
let autoRotate = false;

document.getElementById("rotate").onclick = (event) => {
  autoRotate = !autoRotate;
  controls.autoRotate = autoRotate;
  event.target.textContent = `Auto Rotate: ${autoRotate ? "ON" : "OFF"}`;
};

document.getElementById("reset").onclick = () => {
  setExploded(false);
  phone.rotation.set(0, 0, 0);
  camera.position.set(4, 2.5, 6);
  controls.target.set(0, 0, 0);
  controls.update();
};

// Model catalogue - sample entries
const catalogue = {
  Apple: ["iPhone 14", "iPhone 13", "iPhone 15"],
  Samsung: ["Galaxy S24", "Galaxy S23", "Galaxy A55"],
  Vivo: ["Vivo X100", "Vivo V30"],
  OPPO: ["OPPO Reno 12", "OPPO Find X7"],
  Realme: ["Realme GT 6", "Realme 12 Pro"],
  Xiaomi: ["Xiaomi 14", "Redmi Note 13"],
  OnePlus: ["OnePlus 12", "OnePlus 11"],
  Motorola: ["Edge 50 Pro", "Moto G85"],
  "Google Pixel": ["Pixel 9", "Pixel 8"],
  Nothing: ["Nothing Phone 2", "Nothing Phone 2a"],
  iQOO: ["iQOO 12", "iQOO Neo 9"]
};

const brandSelect = document.getElementById("brand");
const modelSelect = document.getElementById("model");
const search = document.getElementById("search");

function updateModels() {
  const models = catalogue[brandSelect.value] || [];

  modelSelect.innerHTML = "";

  models.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    modelSelect.appendChild(option);
  });
}

brandSelect.addEventListener("change", updateModels);

search.addEventListener("input", () => {
  const query = search.value.toLowerCase();

  for (const option of modelSelect.options) {
    option.hidden = !option.textContent.toLowerCase().includes(query);
  }
});

modelSelect.addEventListener("change", () => {
  partName.textContent = modelSelect.value;
  partInfo.textContent =
    "This is currently an illustrative iPhone 14-style 3D model. Other catalogue entries are sample selections and do not yet have their own verified 3D geometry.";
});

// Initial selection
updateModels();

// Responsive renderer
const resizeObserver = new ResizeObserver(() => {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});

resizeObserver.observe(viewer);

document.getElementById("loading").style.display = "none";

// Animation
function animate() {
  requestAnimationFrame(animate);

  controls.update();
  renderer.render(scene, camera);
}

animate();
