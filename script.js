import * as THREE from "https://unpkg.com/three@0.164.1/build/three.module.js";

const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const bookingForm = document.querySelector("[data-booking-form]");
const statusText = document.querySelector("[data-form-status]");
const serviceButtons = document.querySelectorAll("[data-service]");
const filterButtons = document.querySelectorAll("[data-filter]");
const galleryItems = document.querySelectorAll("[data-category]");

const setHeaderState = () => {
  header.classList.toggle("scrolled", window.scrollY > 24);
};

window.addEventListener("scroll", setHeaderState, { passive: true });
setHeaderState();

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }
});

const today = new Date();
const dateInput = bookingForm.elements.date;
dateInput.min = today.toISOString().slice(0, 10);

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    bookingForm.elements.service.value = button.dataset.service;
    document.querySelector("#booking").scrollIntoView({ behavior: "smooth", block: "start" });
    bookingForm.elements.name.focus({ preventScroll: true });
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    galleryItems.forEach((item) => {
      item.classList.toggle("is-hidden", filter !== "all" && item.dataset.category !== filter);
    });
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(bookingForm).entries());
  const appointmentDate = new Date(`${data.date}T${data.time}`);

  if (Number.isNaN(appointmentDate.getTime()) || appointmentDate < new Date()) {
    statusText.textContent = "Please choose an upcoming date and time.";
    return;
  }

  const appointments = JSON.parse(localStorage.getItem("haikaBookings") || "[]");
  appointments.push({ ...data, createdAt: new Date().toISOString() });
  localStorage.setItem("haikaBookings", JSON.stringify(appointments));

  statusText.textContent = `Thank you, ${data.name}. Your ${data.service} request has been saved.`;
  bookingForm.reset();
  dateInput.min = new Date().toISOString().slice(0, 10);
});

const tiltStack = document.querySelector("[data-tilt]");

if (tiltStack) {
  tiltStack.addEventListener("mousemove", (event) => {
    const rect = tiltStack.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -14;
    tiltStack.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
  });

  tiltStack.addEventListener("mouseleave", () => {
    tiltStack.style.transform = "";
  });
}

const canvas = document.querySelector("#salon-3d");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
const clock = new THREE.Clock();

camera.position.set(0, 1.4, 7.2);

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const gold = new THREE.MeshStandardMaterial({
  color: 0xd3a33b,
  metalness: 0.62,
  roughness: 0.28
});
const rose = new THREE.MeshStandardMaterial({
  color: 0xc85d66,
  metalness: 0.2,
  roughness: 0.45
});
const charcoal = new THREE.MeshStandardMaterial({
  color: 0x242424,
  metalness: 0.34,
  roughness: 0.34
});
const cream = new THREE.MeshStandardMaterial({
  color: 0xfff4df,
  metalness: 0.06,
  roughness: 0.5
});
const mirror = new THREE.MeshPhysicalMaterial({
  color: 0xf9e8c7,
  metalness: 0.9,
  roughness: 0.18,
  clearcoat: 1,
  clearcoatRoughness: 0.1
});

const group = new THREE.Group();
scene.add(group);

const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.04, 18, 140), gold);
ring.position.set(2.2, 1.1, -0.6);
ring.rotation.x = Math.PI / 2;
group.add(ring);

const mirrorDisk = new THREE.Mesh(new THREE.CircleGeometry(1.42, 72), mirror);
mirrorDisk.position.copy(ring.position);
mirrorDisk.rotation.x = Math.PI / 2;
group.add(mirrorDisk);

const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1), charcoal);
chairSeat.position.set(1.1, -0.72, 0.2);
group.add(chairSeat);

const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.18), charcoal);
chairBack.position.set(1.1, -0.07, -0.26);
chairBack.rotation.x = -0.18;
group.add(chairBack);

const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.9, 32), gold);
base.position.set(1.1, -1.25, 0.2);
group.add(base);

const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 48), gold);
foot.position.set(1.1, -1.72, 0.2);
group.add(foot);

const comb = new THREE.Group();
const combSpine = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), rose);
comb.add(combSpine);
for (let i = 0; i < 16; i += 1) {
  const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 0.035), rose);
  tooth.position.set(-0.78 + i * 0.105, -0.27, 0);
  comb.add(tooth);
}
comb.position.set(-1.72, 0.95, 0.3);
comb.rotation.set(0.4, -0.45, -0.5);
group.add(comb);

const scissors = new THREE.Group();
const bladeOne = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.035), cream);
const bladeTwo = bladeOne.clone();
bladeOne.position.x = 0.42;
bladeTwo.position.x = 0.42;
bladeOne.rotation.z = 0.38;
bladeTwo.rotation.z = -0.38;
scissors.add(bladeOne, bladeTwo);

const handleOne = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 12, 36), gold);
const handleTwo = handleOne.clone();
handleOne.position.set(-0.34, 0.28, 0);
handleTwo.position.set(-0.34, -0.28, 0);
scissors.add(handleOne, handleTwo);
scissors.position.set(-1.9, -0.6, 0.25);
scissors.rotation.set(0.2, 0.6, 0.4);
group.add(scissors);

const dryer = new THREE.Group();
const dryerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.62, 32), rose);
dryerBody.rotation.z = Math.PI / 2;
const dryerNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.55, 32), gold);
dryerNozzle.position.set(0.56, 0, 0);
dryerNozzle.rotation.z = Math.PI / 2;
const dryerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.18), charcoal);
dryerHandle.position.set(-0.12, -0.42, 0);
dryerHandle.rotation.z = -0.22;
dryer.add(dryerBody, dryerNozzle, dryerHandle);
dryer.position.set(-0.28, 1.45, -0.15);
dryer.rotation.set(0.16, -0.4, 0.18);
group.add(dryer);

const particles = new THREE.Group();
for (let i = 0; i < 54; i += 1) {
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.025 + Math.random() * 0.03, 12, 12), i % 2 ? gold : cream);
  sphere.position.set(
    (Math.random() - 0.5) * 5.8,
    (Math.random() - 0.5) * 3.8,
    -1.2 + Math.random() * 1.1
  );
  sphere.userData.speed = 0.25 + Math.random() * 0.45;
  particles.add(sphere);
}
scene.add(particles);

const ambient = new THREE.AmbientLight(0xffead0, 1.8);
const key = new THREE.DirectionalLight(0xffd18d, 3.5);
key.position.set(-2, 4, 5);
const rim = new THREE.PointLight(0xc85d66, 14, 8);
rim.position.set(3, 1.3, 2.4);
scene.add(ambient, key, rim);

const resize = () => {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  if (width < 760) {
    group.position.set(0.1, -0.35, 0);
    group.scale.setScalar(0.86);
  } else {
    group.position.set(1.2, -0.1, 0);
    group.scale.setScalar(1);
  }
};

window.addEventListener("resize", resize);
resize();

const animate = () => {
  const elapsed = clock.getElapsedTime();
  group.rotation.y = Math.sin(elapsed * 0.35) * 0.12;
  ring.rotation.z = elapsed * 0.08;
  comb.position.y = 0.95 + Math.sin(elapsed * 1.3) * 0.08;
  scissors.rotation.z = 0.4 + Math.sin(elapsed * 1.1) * 0.08;
  dryer.position.y = 1.45 + Math.cos(elapsed * 1.05) * 0.08;

  particles.children.forEach((particle, index) => {
    particle.position.y += 0.003 * particle.userData.speed;
    particle.position.x += Math.sin(elapsed + index) * 0.0009;
    if (particle.position.y > 2.1) {
      particle.position.y = -2;
    }
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};

animate();
