
const phones = {
  Apple: ["iPhone 14", "iPhone 15", "iPhone 16", "iPhone 17"],
  Samsung: ["Galaxy S24", "Galaxy S25", "Galaxy S26"],
  Vivo: ["Vivo V40", "Vivo V50", "Vivo X200"],
  OPPO: ["Reno 13", "Reno 14", "Find X8"],
  Realme: ["Realme 14", "GT 7"],
  Xiaomi: ["Xiaomi 14", "Xiaomi 15", "Redmi Note 14"],
  OnePlus: ["OnePlus 13", "OnePlus 15"],
  Motorola: ["Edge 60", "Razr 60"],
  "Google Pixel": ["Pixel 9", "Pixel 10"],
  Nothing: ["Phone 2a", "Phone 3"],
  iQOO: ["iQOO 13", "iQOO 15"]
};

const components = {
  Battery: "Stores electrical energy and powers the phone.",
  Motherboard: "Main electronic circuit board.",
  Camera: "Captures photos and videos.",
  Display: "Screen and touch assembly.",
  Speaker: "Produces audio.",
  "Charging Port": "Provides wired charging and data connection.",
  "Flex Cable": "Connects internal electronic components.",
  Sensors: "Detects environmental and movement information."
};

const brand = document.getElementById("brand");
const model = document.getElementById("model");
const search = document.getElementById("search");

function loadModels() {
  model.innerHTML = "";

  phones[brand.value].forEach(name => {
    const option = document.createElement("option");
    option.textContent = name;
    model.appendChild(option);
  });
}

brand.addEventListener("change", loadModels);
loadModels();

search.addEventListener("input", () => {
  const query = search.value.toLowerCase();

  for (const [brandName, models] of Object.entries(phones)) {
    const match = models.find(
      item => item.toLowerCase().includes(query)
    );

    if (match || brandName.toLowerCase().includes(query)) {
      brand.value = brandName;
      loadModels();

      if (match) model.value = match;
      break;
    }
  }
});

const partsList = document.getElementById("partsList");

Object.entries(components).forEach(([name, info]) => {
  const button = document.createElement("button");

  button.className = "part-button";
  button.textContent = name;

  button.addEventListener("click", () => {
    document.getElementById("partName").textContent = name;
    document.getElementById("partInfo").textContent = info;
  });

  partsList.appendChild(button);
});

document.getElementById("explode").onclick = () => {
  document.getElementById("phone").classList.add("exploded");
};

document.getElementById("assemble").onclick = () => {
  document.getElementById("phone").classList.remove("exploded");
};

let angle = 0;

document.getElementById("rotate").onclick = () => {
  angle += 45;
  document.getElementById("phone").style.transform =
    `rotateY(${angle}deg)`;
};
