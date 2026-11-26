// script.js - this is everything for page 1
// three sections: the info box, the challenge, and the 3D model


// =============== INFO BOX ===============

// all 6 parts of the machine (these match the ids in index.html)
const partNames = ["plates", "bottom", "shield", "wires", "chip", "calibration"];

// runs when you click a part (on the model or on one of the buttons)
function showPart(name) {
  // first hide the starting text and ALL the part text
  document.getElementById("info-start").style.display = "none";
  for (let i = 0; i < partNames.length; i++) {
    document.getElementById("info-" + partNames[i]).style.display = "none";
    document.getElementById("btn-" + partNames[i]).className = "";
  }

  // then show only the one we want
  document.getElementById("info-" + name).style.display = "block";
  document.getElementById("btn-" + name).className = "selected";  // makes the button turn blue

  // and make that part glow on the 3D model
  highlight(name);
}


// =============== THE CHALLENGE ===============

// the temp slider only has 6 spots, going from hot to cold
const temps = [300, 77, 4, 2.7, 0.1, 0.015];
const tempNames = [
  "Room temperature",
  "Liquid nitrogen",
  "Liquid helium",
  "Outer space",
  "Colder than space, but not cold enough",
  "Cold enough for qubits"
];

const tempSlider = document.getElementById("temp");
const shieldBox = document.getElementById("shield");
const calibrateButton = document.getElementById("calibrate");
const output = document.getElementById("output");
let calibrated = false;  // starts false bc you haven't calibrated yet

// turns a Kelvin number into text like "300 K (80 °F)"
function showTemp(kelvin) {
  const fahrenheit = (kelvin - 273.15) * 9 / 5 + 32;

  // the really cold ones need 2 decimals, otherwise they all just say -460
  if (kelvin < 1) {
    return kelvin + " K (" + fahrenheit.toFixed(2) + " °F)";
  } else {
    return kelvin + " K (" + fahrenheit.toFixed(0) + " °F)";
  }
}

// when the slider moves, update the number and the description under it
tempSlider.oninput = function () {
  const spot = tempSlider.value;  // which of the 6 spots it's on (0 to 5)
  document.getElementById("temp-reading").textContent = showTemp(temps[spot]);
  document.getElementById("temp-text").textContent = tempNames[spot];
};

// shielding checkbox
shieldBox.onchange = function () {
  if (shieldBox.checked) {
    document.getElementById("shield-text").textContent = "On";
  } else {
    document.getElementById("shield-text").textContent = "Off";
  }
};

// calibrate button - fills up the progress bar over about 2 seconds
calibrateButton.onclick = function () {
  const bar = document.getElementById("calib-bar");
  bar.value = 0;
  calibrateButton.disabled = true;  // so you can't click it again halfway through
  document.getElementById("calib-text").textContent = "Tuning each qubit...";

  // setInterval runs this function over and over, every 40 milliseconds
  const timer = setInterval(function () {
    bar.value = bar.value + 2;

    if (bar.value >= 100) {
      clearInterval(timer);  // stop repeating, it's full
      calibrated = true;
      calibrateButton.disabled = false;
      document.getElementById("calib-text").textContent = "Calibrated (for now)";
    }
  }, 40);
};

// the big Run Program button
document.getElementById("run").onclick = function () {
  const temp = temps[tempSlider.value];

  // check each setting and add a message for anything that's wrong
  let problems = "";

  if (temp > 0.015) {
    problems = problems + "<li>It's too warm. At " + showTemp(temp) + ", heat shakes the qubits out of their quantum state. They need to be at " + showTemp(0.015) + ".</li>";
  }
  if (shieldBox.checked === false) {
    problems = problems + "<li>There's no shielding. Outside radio signals and vibration got to the qubits and scrambled them (decoherence).</li>";
  }
  if (calibrated === false) {
    problems = problems + "<li>The qubits aren't calibrated. The control pulses were slightly off, so every step of the program added a small error.</li>";
  }

  // if there were any problems, show them in a red box and stop here
  if (problems !== "") {
    output.innerHTML = '<div class="fail"><strong>The program failed with too many errors.</strong><ul>' + problems + "</ul></div>";
    return;
  }

  // everything was right! show "Running..." for 1 second, then the result
  output.innerHTML = '<div class="running">Running...</div>';

  setTimeout(function () {
    output.innerHTML = '<div class="ok"><strong>Success!</strong> Result returned in 0.000002 seconds! The actual calculation was almost instant. Getting the machine ready was the hard part.</div>';
  }, 1000);
};


// =============== 3D MODEL (uses three.js) ===============
// this part is at the bottom bc if three.js doesn't load (like no wifi),
// everything above it still works

const box = document.getElementById("model");

// every 3D scene needs 3 things: a scene, a camera, and a renderer
// (the renderer is what actually draws it on the page)
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(40, box.clientWidth / box.clientHeight, 0.1, 100);
camera.position.set(0, 3.5, 19);  // x, y, z -> a little up and pretty far back

const renderer = new THREE.WebGLRenderer({ antialias: true });  // antialias = smoother edges
renderer.setClearColor(0x08102a);  // background color (dark navy)
renderer.setSize(box.clientWidth, box.clientHeight);
box.appendChild(renderer.domElement);

// lights. without these everything is just black
scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1));
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 8, 6);
scene.add(light);

// OrbitControls lets you drag to spin it and scroll to zoom
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.2, 0);  // the point it spins around
controls.autoRotate = true;
controls.autoRotateSpeed = 0.8;

// colors for the metal parts
const gold = { color: 0xe8b04a, metalness: 0.5, roughness: 0.35 };
const copper = { color: 0xc8743a, metalness: 0.6, roughness: 0.4 };

// I keep every piece in this list so I can check what got clicked later
const meshes = [];

// makes one piece of the model.
// "shape" is the geometry, "look" is the color stuff, "part" is which of the 6 parts it belongs to
function addMesh(shape, look, part) {
  const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial(look));
  mesh.name = part;
  scene.add(mesh);
  meshes.push(mesh);
  return mesh;
}


// --- the 5 gold plates ---
// each plate is a flat cylinder, and they get smaller going down
const sizes = [2.4, 2.05, 1.7, 1.35, 1.0];   // radius of each plate
const heights = [5, 3.4, 1.8, 0.2, -1.4];    // how high up each plate is

for (let i = 0; i < 5; i++) {
  let part = "plates";
  if (i === 4) {
    part = "bottom";  // the last one is the bottom plate, which gets its own info
  }
  const plate = addMesh(new THREE.CylinderGeometry(sizes[i], sizes[i], 0.16, 64), gold, part);
  plate.position.y = heights[i];
}


// --- rods + coiled wires in between the plates ---

// a rod is just a really thin cylinder going from one plate to the next
function addRod(x, z, top, bottom) {
  const rod = addMesh(new THREE.CylinderGeometry(0.045, 0.045, top - bottom, 12), gold, "plates");
  rod.position.set(x, (top + bottom) / 2, z);  // put it halfway between the two plates
}

// a coil is a stack of small rings, which ends up looking like a spring
function addCoil(x, z, top, bottom) {
  const gap = (top - bottom) / 12;
  for (let j = 1; j < 12; j++) {
    const ring = addMesh(new THREE.TorusGeometry(0.13, 0.02, 6, 16), copper, "wires");
    ring.rotation.x = Math.PI / 2;  // lay it flat (Math.PI / 2 = 90 degrees)
    ring.position.set(x, top - j * gap, z);
  }
}

for (let i = 0; i < 4; i++) {
  const top = heights[i];
  const bottom = heights[i + 1];
  const r = sizes[i + 1] * 0.75;  // keep the rods inside the smaller plate
  const c = sizes[i + 1] * 0.4;   // coils go a little closer to the middle

  // 4 rods: front, back, left, right
  addRod(r, 0, top, bottom);
  addRod(-r, 0, top, bottom);
  addRod(0, r, top, bottom);
  addRod(0, -r, top, bottom);

  // 3 coils
  addCoil(c, c, top, bottom);
  addCoil(-c, c, top, bottom);
  addCoil(0, -c, top, bottom);
}

// 4 straight wires going up from the top plate to the electronics box
const wireSpots = [0.3, -0.3];
for (let i = 0; i < 2; i++) {
  for (let j = 0; j < 2; j++) {
    const wire = addMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), copper, "wires");
    wire.position.set(wireSpots[i], 5.9, wireSpots[j]);
  }
}


// --- the qubit chip at the very bottom ---
const post = addMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 12), gold, "chip");
post.position.y = -1.95;

const chip = addMesh(new THREE.BoxGeometry(0.75, 0.1, 0.75), { color: 0x22d3ee }, "chip");
chip.position.y = -2.45;

// a little blue light under the chip so it looks like it's glowing
const chipLight = new THREE.PointLight(0x22d3ee, 1.5, 5);
chipLight.position.y = -2.8;
scene.add(chipLight);


// --- calibration electronics box on top ---
const electronics = addMesh(new THREE.BoxGeometry(1.8, 0.7, 1.1), { color: 0x1d2c58 }, "calibration");
electronics.position.y = 7;

const screen = addMesh(new THREE.PlaneGeometry(1.2, 0.35), { color: 0x22d3ee }, "calibration");
screen.position.set(0, 7, 0.56);  // right on the front of the box


// --- shielding ---
// a see-through tube around everything (opacity 0.08 = barely visible)
const shield = addMesh(
  new THREE.CylinderGeometry(3, 3, 8.6, 64, 1, true),
  { color: 0x66ccff, transparent: true, opacity: 0.08, side: THREE.DoubleSide },
  "shield"
);
shield.position.y = 1.4;

// plus 5 thin rings so you can actually see where the shield is
for (let i = 0; i < 5; i++) {
  const ring = addMesh(new THREE.TorusGeometry(3, 0.02, 8, 96), { color: 0x5a7fa8 }, "shield");
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -2.9 + i * 2.15;
}


// --- making the clicked part glow ---
function highlight(name) {
  for (let i = 0; i < meshes.length; i++) {
    if (meshes[i].name === name) {
      meshes[i].material.emissive.setHex(0x1a8fa0);  // emissive = glow color
    } else {
      meshes[i].material.emissive.setHex(0x000000);  // black means no glow
    }
  }

  // the shield is almost invisible, so make it easier to see when it's picked
  if (name === "shield") {
    shield.material.opacity = 0.3;
  } else {
    shield.material.opacity = 0.08;
  }
}


// --- clicking on the model ---
// problem: dragging to spin the model also counts as a click.
// so I save where the mouse went down, and if it moved more than a few pixels it was a drag

let startX = 0;
let startY = 0;

renderer.domElement.onpointerdown = function (event) {
  startX = event.clientX;
  startY = event.clientY;
};

renderer.domElement.onpointerup = function (event) {
  if (Math.abs(event.clientX - startX) > 5 || Math.abs(event.clientY - startY) > 5) {
    return;  // it was a drag, so ignore it
  }

  // three.js wants the mouse position as numbers from -1 to 1 instead of pixels
  const rect = renderer.domElement.getBoundingClientRect();
  const mouse = new THREE.Vector2();
  mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
  mouse.y = -(event.clientY - rect.top) / rect.height * 2 + 1;

  // a raycaster shoots an invisible line from the camera through the mouse
  // and gives back a list of everything it hits (closest one first)
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(meshes);

  // the shield is in front of everything, so skip it and find the first thing inside it
  for (let i = 0; i < hits.length; i++) {
    if (hits[i].object.name !== "shield") {
      showPart(hits[i].object.name);
      return;
    }
  }

  // if we only hit the shield, then the shield is what they clicked
  if (hits.length > 0) {
    showPart("shield");
  }
};


// --- animation loop ---
// requestAnimationFrame runs this about 60 times a second, which is what makes it spin
function animate() {
  requestAnimationFrame(animate);
  controls.update();  // needed because of autoRotate
  renderer.render(scene, camera);
}
animate();
